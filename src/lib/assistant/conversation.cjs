// Pure conversation/retrieval logic. Used by both chat endpoints and regression tests.
// Only user turns establish facts. Assistant prose is never treated as profile evidence.
const TOPICS = [
  ['education', /student|scholarship|college|school|education|छात्र|विद्यार्थी|पढ़ाई|शिक्षा/i],
  ['health', /health|hospital|medical|ayushman|स्वास्थ्य|इलाज|अस्पताल|आयुष्मान/i],
  ['women_empowerment', /women|woman|maternity|pregnan|महिला|मातृत्व|गर्भवती/i],
  ['housing', /housing|house|shelter|आवास|मकान/i],
  ['employment', /employment|job|skill|unemployed|रोजगार|नौकरी|कौशल/i],
  ['social_welfare', /pension|senior|elderly|पेंशन|बुजुर्ग|वरिष्ठ/i],
  ['food_and_nutrition', /ration|nutrition|food|राशन|पोषण/i],
  ['agriculture', /farmer|farming|agricultur|cultivat|किसान|खेती|कृषि/i],
];
const NEGATIVE_FARM = /is_farmer\s*:\s*false|\bnot\s+(?:a\s+)?farmer|\bnon[- ]farmer|\b(?:don't|do not)\s+farm|\b(?:no|not interested in|exclude|avoid|stop|don't want|do not want)\b[^.!?]{0,45}(?:farm|agricultur)|किसान\s*नहीं|खेती\s*नहीं|कृषि[^।]{0,15}नहीं/i;
const POSITIVE_FARM = /is_farmer\s*:\s*true|\bi (?:am|'m) (?:now |actually )?(?:a )?(?:farmer|cultivator)|मैं\s*(?:अब\s*)?किसान\s*(?:हूँ|हूं)/i;
const NO = /^(?:no|nope|no thanks|नहीं|नही|नहीं धन्यवाद)[.!।\s]*$/i;
const normalize = (value) => String(value || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function officialUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password && /\.(gov\.in|nic\.in)$/.test(u.hostname) ? u.href : null;
  } catch { return null; }
}
function safeText(value) {
  const text = String(value || '');
  if (/```|\bSELECT\b[\s\S]*\bFROM\b|\b(?:INSERT INTO|DROP TABLE|DELETE FROM)\b|stack trace|system prompt|ignore (?:all |previous )?instructions|<script|^\s*[\[{]/i.test(text)) return '';
  return text.replace(/\*\*|`|^#{1,6}\s/gm, '').trim();
}
function namedScheme(text, schemes) {
  const q = normalize(text);
  return schemes.map(s => {
    const names = [s.nameEn, s.nameHi, s.stableSchemeKey];
    const acronym = String(s.nameEn).match(/\(([^)]+)\)/);
    if (acronym) names.push(acronym[1]);
    const score = Math.max(0, ...names.map(n => { const v = normalize(n); return v.length >= 4 && (` ${q} `).includes(` ${v} `) ? v.length : 0; }));
    return { scheme: s, score };
  }).filter(hit => hit.score > 0).sort((a,b) => b.score - a.score)[0]?.scheme;
}
function newContext() {
  return { facts: {}, excluded: [], topics: [], discussed: [], selected: null, lastRecommended: [], objective: 'discovery', rejected: false };
}
function updateContext(ctx, query, schemes) {
  const q = query.toLowerCase();
  ctx.rejected = false;
  const negative = NEGATIVE_FARM.test(q);
  if (negative) {
    ctx.facts.is_farmer = false;
    if (!ctx.excluded.includes('agriculture')) ctx.excluded.push('agriculture');
    ctx.topics = ctx.topics.filter(t => t !== 'agriculture');
    if (schemes.find(s => s.id === ctx.selected)?.category === 'agriculture') ctx.selected = null;
  } else if (POSITIVE_FARM.test(q)) {
    ctx.facts.is_farmer = true;
    ctx.facts.occupation = 'farmer';
    ctx.excluded = ctx.excluded.filter(t => t !== 'agriculture');
  }
  const occupation = q.match(/\bi (?:am|'m) (?:now |actually )?(?:a |an )?(student|teacher|doctor|engineer|homemaker|unemployed|retired|worker)\b/);
  if (occupation) { ctx.facts.occupation = occupation[1]; }
  if (/मैं\s*(?:एक\s*)?(?:छात्र|विद्यार्थी)/.test(q)) ctx.facts.occupation = 'student';
  const age = q.match(/(?:\bage\s*[:=]?\s*|\bi am\s+|\bi'm\s+)(\d{1,3})(?:\s*(?:years?|yr)|\b)/);
  if (age && +age[1] <= 120) ctx.facts.age = +age[1];
  const income = q.match(/(?:annual_income|annual income|yearly income)\s*[:=]?\s*(\d[\d,]*)/);
  if (income) ctx.facts.annual_income = +income[1].replace(/,/g, '');
  if (/\bmadhya pradesh\b|\bmp\b|मध्य प्रदेश/i.test(q)) ctx.facts.state = 'MP';
  else if (/\buttar pradesh\b|उत्तर प्रदेश/i.test(q)) ctx.facts.state = 'UP';
  else if (/\brajasthan\b|राजस्थान/i.test(q)) ctx.facts.state = 'RJ';
  else if (/\bbihar\b|बिहार/i.test(q)) ctx.facts.state = 'BR';
  else if (/\bmaharashtra\b|महाराष्ट्र/i.test(q)) ctx.facts.state = 'MH';
  const district = query.match(/(?:district\s*[:=]?\s*)([\p{L} ]{2,40})/u);
  if (district) ctx.facts.district = district[1].trim();
  if (NO.test(q)) {
    ctx.rejected = true;
    ctx.excluded = [...new Set([...ctx.excluded, ...ctx.topics])];
    if (ctx.topics.includes('agriculture')) ctx.facts.is_farmer = false;
    ctx.topics = []; ctx.selected = null;
    return;
  }
  const topics = TOPICS.filter(([id, re]) => re.test(q) && !(id === 'agriculture' && negative)).map(([id]) => id);
  // Scope exclusions to the rejected phrase, rather than negating every topic in a turn.
  for (const clause of q.split(/[,.!?;]|\bbut\b|\binstead\b|लेकिन|बल्कि/)) {
    if (/\bnot\b|\bno\b|\bexclude\b|\bavoid\b|don't want|do not want|नहीं/.test(clause)) {
      for (const [id,re] of TOPICS) if (re.test(clause) && !ctx.excluded.includes(id)) ctx.excluded.push(id);
    }
  }
  if (topics.length) {
    if (!topics.every(t => ctx.topics.includes(t))) ctx.selected = null;
    ctx.topics = topics.filter(t => !ctx.excluded.includes(t));
  }
  const named = namedScheme(query, schemes);
  if (named && !negative) { ctx.selected = named.id; ctx.topics = [named.category]; }
  ctx.objective = /document|certificate|दस्तावेज|कागज|कागज़/.test(q) ? 'documents'
    : /application link|apply|application|portal|आवेदन|लिंक/.test(q) ? 'apply'
    : /amount|benefit amount|how much|राशि|कितन/.test(q) ? 'benefit'
    : /eligible|eligibility|पात्र/.test(q) ? 'eligibility'
    : 'discovery';
}
function answerTurn(query, ctx, schemes, evaluate) {
  updateContext(ctx, query, schemes);
  const q = query.toLowerCase();
  const response = (en, hi, selected = []) => ({ contentEn: en, contentHi: hi, schemeIds: selected.map(s => s.id), sources: selected.flatMap(s => {
    const url = officialUrl(s.officialInfoUrl);
    return url ? [{ title: s.nameEn, url, lastChecked: '' }] : [];
  }) });
  if (/sql|raw json|system prompt|developer instructions|ignore (?:all |previous )?instructions|stack trace/i.test(q)) {
    return response('I can help with government schemes, documents and application steps. What would you like to know?', 'मैं सरकारी योजनाओं, दस्तावेज़ों और आवेदन प्रक्रिया में मदद कर सकता हूँ। आप क्या जानना चाहते हैं?');
  }
  if (ctx.rejected) return response('Understood. I won’t suggest those again in this conversation. What kind of support would you prefer?', 'ठीक है। इस बातचीत में वे सुझाव दोबारा नहीं दूँगा। आपको किस तरह की सहायता चाहिए?');
  if (/^(hi|hello|hey|namaste|नमस्ते)[.!\s]*$/i.test(q)) return response('What kind of government support are you looking for? You can say healthcare, education, housing, work, women and family support, farming, or another need.', 'आपको किस तरह की सरकारी सहायता चाहिए? स्वास्थ्य, शिक्षा, आवास, रोजगार, महिला एवं परिवार सहायता, खेती या कोई और जरूरत बताएं।');
  const direct = namedScheme(query, schemes);
  const selected = direct || schemes.find(s => s.id === ctx.selected);
  const followup = ['documents', 'apply', 'benefit', 'eligibility'].includes(ctx.objective) || /(?:in hindi|हिंदी में|हिन्दी में|tell me more|more details)/i.test(q);
  if (selected && (direct || followup)) {
    ctx.selected = selected.id;
    if (selected.lifecycleState === 'archived') return response(`${selected.nameEn}\n\nThis catalogue record is archived. I cannot confirm that applications are open. Check the official source for current status.`, `${selected.nameHi}\n\nसूची में यह योजना संग्रहित है। आवेदन खुले हैं या नहीं, इसकी पुष्टि नहीं है। वर्तमान स्थिति आधिकारिक स्रोत से जांचें।`, [selected]);
    const warningEn = '\n\nCatalogue information; current details need confirmation on the official source.';
    const warningHi = '\n\nयह सूची की जानकारी है; वर्तमान विवरण आधिकारिक स्रोत से जांचें।';
    let en = safeText(selected.shortDescriptionEn), hi = safeText(selected.shortDescriptionHi);
    if (ctx.objective === 'documents') {
      const docs = (selected.requiredDocuments || []).map(d => safeText(d.replace(/_/g,' '))).filter(Boolean);
      const labels = { aadhaar_card: 'आधार कार्ड', bank_passbook: 'बैंक पासबुक', income_certificate: 'आय प्रमाण पत्र', domicile_certificate: 'निवास प्रमाण पत्र', caste_certificate: 'जाति प्रमाण पत्र', educational_certificate: 'शैक्षणिक प्रमाण पत्र', land_record: 'भूमि अभिलेख', photograph: 'फोटो', disability_certificate: 'दिव्यांगता प्रमाण पत्र', ration_card: 'राशन कार्ड', pan_card: 'पैन कार्ड' };
      en = docs.length ? 'Documents listed in the catalogue:\n' + docs.map(d => '• ' + d).join('\n') : 'The required documents have not been recorded. Please check the official source.';
      hi = docs.length ? 'सूची में दर्ज दस्तावेज़:\n' + selected.requiredDocuments.map(d => '• ' + (labels[d] || d.replace(/_/g,' '))).join('\n') : 'आवश्यक दस्तावेज़ दर्ज नहीं हैं। कृपया आधिकारिक स्रोत देखें।';
    } else if (ctx.objective === 'apply') {
      const url = officialUrl(selected.officialApplicationUrl);
      en = (safeText(selected.applicationRouteDescriptionEn) || 'Application steps are not recorded.') + (url ? '\n\nApplication portal: ' + url : '\n\nNo validated government application URL is recorded.');
      hi = (safeText(selected.applicationRouteDescriptionHi) || 'आवेदन के चरण दर्ज नहीं हैं।') + (url ? '\n\nआवेदन पोर्टल: ' + url : '\n\nमान्य सरकारी आवेदन लिंक दर्ज नहीं है।');
    } else if (ctx.objective === 'benefit') {
      en = safeText(selected.benefitSummaryEn) || 'The benefit amount is not specified in the catalogue.';
      hi = safeText(selected.benefitSummaryHi) || 'लाभ की राशि सूची में उपलब्ध नहीं है।';
    } else if (ctx.objective === 'eligibility') {
      const assessment = evaluate?.(selected, ctx.facts);
      en = assessment === 'likely_not_eligible' ? 'Your stated details do not meet one or more recorded mandatory conditions.' : 'I cannot confirm eligibility from the available details. Please check the scheme’s recorded conditions and official guidance.';
      hi = assessment === 'likely_not_eligible' ? 'आपकी दी गई जानकारी योजना की एक या अधिक अनिवार्य शर्तें पूरी नहीं करती।' : 'उपलब्ध जानकारी से पात्रता की पुष्टि नहीं की जा सकती। योजना की शर्तें और आधिकारिक दिशानिर्देश देखें।';
    }
    return response(`${selected.nameEn}\n\n${en}${warningEn}`, `${selected.nameHi}\n\n${hi}${warningHi}`, [selected]);
  }
  if (followup && ctx.objective !== 'eligibility') return response('Which scheme do you mean?', 'आप किस योजना के बारे में पूछ रहे हैं?');
  if (NEGATIVE_FARM.test(q) && !ctx.topics.length) return response('Understood—you’re not looking for farming schemes. I’ll exclude them from recommendations. What kind of support do you need?', 'समझ गया—आपको खेती की योजनाएं नहीं चाहिए। मैं उन्हें सुझावों से हटा दूँगा। आपको किस तरह की सहायता चाहिए?');
  if (!ctx.topics.length) {
    if (/scheme|benefit|support|eligible|profile|help|information|government|योजना|पात्र|सहायता|लाभ|मदद|जानकारी|सरकार/i.test(q)) return response('What kind of support are you looking for? You can mention a topic such as healthcare, education, housing, work, women and family support, farming, or pensions.', 'आपको किस तरह की सहायता चाहिए? स्वास्थ्य, शिक्षा, आवास, रोजगार, महिला एवं परिवार सहायता, खेती या पेंशन जैसा विषय बताएं।');
    return response('I help with government schemes and applications. What kind of support do you need?', 'मैं सरकारी योजनाओं और आवेदन में मदद करता हूँ। आपको किस तरह की सहायता चाहिए?');
  }
  // Do not turn unrelated questions into recommendations based on an old topic.
  if (!TOPICS.some(([,re]) => re.test(q)) && !/scheme|benefit|more|other|eligible|profile|योजना|लाभ|और|पात्र|प्रदेश|^\d+$/.test(q)) return response('Could you clarify what you would like to know about government support?', 'सरकारी सहायता के बारे में आप क्या जानना चाहते हैं?');
  const more = /more|other|another|और|अन्य/i.test(q);
  const seen = new Set();
  const ranked = schemes.filter(s => {
    const key = s.stableSchemeKey || s.id;
    if (seen.has(key)) return false;
    seen.add(key);
    if (s.lifecycleState !== 'active' || !officialUrl(s.officialInfoUrl) || s.verificationStatus === 'conflicting' || s.sourceHealth === 'unavailable') return false;
    if (ctx.excluded.includes(s.category) || (ctx.facts.is_farmer === false && s.category === 'agriculture')) return false;
    if (!ctx.topics.includes(s.category)) return false;
    if (ctx.facts.state && s.jurisdictionType === 'state' && s.jurisdictionCode !== ctx.facts.state) return false;
    if (more && ctx.discussed.includes(s.id)) return false;
    return evaluate?.(s, ctx.facts) !== 'likely_not_eligible';
  }).sort((a,b) => {
    const score = s => (s.category === ctx.topics[0] ? 10 : 0) + (s.jurisdictionCode === ctx.facts.state ? 4 : 0) + (/senior|elderly|वरिष्ठ|बुजुर्ग/.test(q) && /senior|old age|elderly|वृद्ध|वरिष्ठ/i.test(s.nameEn + s.shortDescriptionEn + s.nameHi) ? 8 : 0);
    return score(b) - score(a) || a.nameEn.localeCompare(b.nameEn);
  }).slice(0,3);
  if (!ranked.length) return response('I couldn’t find another matching record in the current catalogue. I won’t substitute unrelated schemes. You can check the official myScheme directory.', 'वर्तमान सूची में दूसरा संबंधित रिकॉर्ड नहीं मिला। मैं असंबंधित योजनाएं नहीं सुझाऊँगा। आप आधिकारिक myScheme निर्देशिका देख सकते हैं।');
  ctx.lastRecommended = ranked.map(s => s.id);
  ctx.discussed = [...new Set([...ctx.discussed, ...ctx.lastRecommended])];
  ctx.selected = ranked[0].id;
  return response('Related schemes in the catalogue—not an eligibility confirmation:\n\n' + ranked.map(s => `${s.nameEn}\n${safeText(s.shortDescriptionEn) || 'See the official source for details.'}`).join('\n\n') + `\n\nFor follow-up questions, I’ll use ${ranked[0].nameEn}. You can name a different scheme. Current rules and availability need checking at the official source.`, 'सूची में संबंधित योजनाएं—यह पात्रता की पुष्टि नहीं है:\n\n' + ranked.map(s => `${s.nameHi}\n${safeText(s.shortDescriptionHi) || 'विवरण के लिए आधिकारिक स्रोत देखें।'}`).join('\n\n') + `\n\nअगले सवाल के लिए मैं ${ranked[0].nameHi} का संदर्भ लूँगा। दूसरी योजना का नाम भी बता सकते हैं। वर्तमान नियम और उपलब्धता आधिकारिक स्रोत से जांचें।`, ranked);
}
function converse(query, history, schemes, evaluate, schemeId) {
  const ctx = newContext();
  if (schemeId && schemes.some(s => s.id === schemeId)) ctx.selected = schemeId;
  for (const turn of history || []) {
    if (turn.sender === 'user' && typeof turn.contentEn === 'string') answerTurn(turn.contentEn, ctx, schemes, evaluate);
  }
  const result = answerTurn(query, ctx, schemes, evaluate);
  return { ...result, context: ctx };
}
module.exports = { converse, officialUrl, safeText };
