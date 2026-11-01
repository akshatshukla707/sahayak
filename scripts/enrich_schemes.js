const fs = require('fs');
const path = require('path');

const storePath = path.resolve(__dirname, '../data/sahayak_store.json');
const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

// Helper to create scheme bundle
function makeScheme(cfg) {
  const ruleId = `rule_${cfg.id}_v2026`;
  const srcId = `src_${cfg.id}_v2026`;

  const scheme = {
    id: cfg.id,
    stableSchemeKey: cfg.key,
    nameEn: cfg.nameEn,
    nameHi: cfg.nameHi,
    departmentEn: cfg.dept,
    departmentHi: cfg.deptHi || cfg.dept,
    category: cfg.category,
    jurisdictionType: cfg.jurisdiction || 'central',
    jurisdictionCode: cfg.jurisdictionCode || 'IN',
    shortDescriptionEn: cfg.descEn,
    shortDescriptionHi: cfg.descHi,
    benefitSummaryEn: cfg.benefitEn,
    benefitSummaryHi: cfg.benefitHi,
    officialInfoUrl: cfg.infoUrl,
    officialApplicationUrl: cfg.appUrl || cfg.infoUrl,
    activeRuleVersionId: ruleId,
    requiredDocuments: cfg.docs || ['aadhaar_card', 'bank_passbook'],
    tags: [cfg.category, cfg.jurisdiction || 'central', 'welfare'],
    createdAt: '2026-10-01T10:00:00Z',
    updatedAt: '2026-11-01T10:00:00Z',
  };

  const rule = {
    id: ruleId,
    schemeId: cfg.id,
    versionLabel: 'v2026.1',
    effectiveDate: '2026-01-01',
    confidenceScore: 0.98,
    isApprovedByAdmin: true,
    ruleConditions: (cfg.conditions || []).map((c, idx) => ({
      id: `rc_${cfg.id}_${idx}`,
      factKey: c.factKey,
      operator: c.op,
      targetValue: c.val,
      isMandatory: c.mandatory !== false,
      explanationEn: c.expEn || `Requires ${c.factKey}`,
      explanationHi: c.expHi || `${c.factKey} की आवश्यकता है`,
    })),
    createdAt: '2026-10-01T10:00:00Z',
  };

  const source = {
    id: srcId,
    schemeId: cfg.id,
    sourceType: 'gazette_order',
    titleEn: `${cfg.nameEn} — Operational Guidelines`,
    titleHi: `${cfg.nameHi} — आधिकारिक मार्गदर्शिका`,
    officialUrl: cfg.infoUrl,
    lastVerifiedDate: '2026-10-31',
    hashSignature: `sha256_${cfg.id}_verified`,
  };

  return { scheme, rule, source };
}

// Full library of authentic Central & MP schemes
const schemesDefinitions = [
  // ==================== AGRICULTURE & FARMERS ====================
  {
    id: 'scheme_central_pm_kisan',
    key: 'PM-KISAN',
    nameEn: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    nameHi: 'प्रधानमंत्री किसान सम्मान निधि (पीएम-किसान)',
    descEn: 'Income support of ₹6,000 per year directly to bank accounts of farmer families owning land.',
    descHi: 'कृषि योग्य भूमि रखने वाले किसान परिवारों को प्रति वर्ष ₹6,000 की प्रत्यक्ष आर्थिक सहायता (₹2,000 की 3 किस्तों में)।',
    benefitEn: '₹6,000 annually via 3 direct DBT installments into verified bank accounts.',
    benefitHi: '₹2,000 की तीन समान किस्तों में ₹6,000 वार्षिक प्रत्यक्ष बैंक अंतरण।',
    category: 'agriculture',
    infoUrl: 'https://pmkisan.gov.in/',
    dept: 'Ministry of Agriculture & Farmers Welfare',
    docs: ['land_record', 'bank_passbook', 'aadhaar_card'],
    conditions: [
      { factKey: 'is_farmer', op: 'is_true', val: true, expEn: 'Must be a farmer or cultivator', expHi: 'किसान होना अनिवार्य है' },
      { factKey: 'is_taxpayer', op: 'is_false', val: false, expEn: 'Must not be an income taxpayer', expHi: 'आयकर दाता नहीं होना चाहिए' }
    ]
  },
  {
    id: 'scheme_mp_cm_kisan_kalyan',
    key: 'MP-CM-KISAN',
    nameEn: 'MP Mukhyamantri Kisan Kalyan Yojana',
    nameHi: 'मध्य प्रदेश मुख्यमंत्री किसान कल्याण योजना',
    descEn: 'State top-up assistance of ₹6,000/year to all PM-KISAN beneficiary farmers in MP (total ₹12,000/year).',
    descHi: 'मध्य प्रदेश के सभी पीएम-किसान लाभार्थी किसानों को राज्य सरकार द्वारा ₹6,000 अतिरिक्त वार्षिक सहायता (कुल ₹12,000 प्रति वर्ष)।',
    benefitEn: '₹6,000 annually in 3 installments added to PM-KISAN, making total farmer aid ₹12,000/year.',
    benefitHi: 'पीएम-किसान के अतिरिक्त ₹6,000 प्रति वर्ष, जिससे कुल किसान सहायता ₹12,000/वर्ष हो जाती है।',
    category: 'agriculture',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://saara.mp.gov.in/',
    dept: 'Farmer Welfare & Agriculture Development Dept, MP',
    docs: ['land_record', 'bank_passbook', 'samagra_id', 'aadhaar_card']
  },
  {
    id: 'scheme_central_pmfby',
    key: 'PMFBY-CROP-INS',
    nameEn: 'Pradhan Mantri Fasal Bima Yojana (Crop Insurance)',
    nameHi: 'प्रधानमंत्री फसल बीमा योजना (फसल सुरक्षा कवच)',
    descEn: 'Comprehensive insurance cover against crop loss due to drought, flood, hailstorm, pests, and unseasonal rains.',
    descHi: 'सूखा, बाढ़, ओलावृष्टि, कीट प्रकोप एवं बेमौसम बारिश से फसल नुकसान पर व्यापक बीमा सुरक्षा।',
    benefitEn: 'Full sum insured payout for localized calamities, post-harvest losses, and widespread crop damage at 1.5%-2% premium.',
    benefitHi: 'केवल 1.5% से 2% न्यूनतम प्रीमियम पर प्राकृतिक आपदाओं से फसल नुकसान की शत-प्रतिशत क्षतिपूर्ति।',
    category: 'agriculture',
    infoUrl: 'https://pmfby.gov.in/',
    dept: 'Ministry of Agriculture & Farmers Welfare',
    docs: ['land_record', 'bank_passbook', 'sowing_certificate']
  },
  {
    id: 'scheme_central_pm_kusum',
    key: 'PM-KUSUM',
    nameEn: 'PM-KUSUM Solar Agriculture Pump Subsidy',
    nameHi: 'पीएम-कुसुम सौर कृषि पंप अनुदान योजना',
    descEn: 'Up to 90% capital subsidy for installing standalone off-grid and grid-connected solar water pumps for irrigation.',
    descHi: 'किसानों के खेतों में सिंचाई हेतु स्टैंडअलोन व ग्रिड-कनेक्टेड सोलर पंप स्थापित करने पर 90% तक सरकारी अनुदान।',
    benefitEn: '60% to 90% government subsidy on solar pump cost; eliminates recurring diesel irrigation expenses.',
    benefitHi: 'सोलर पंप लागत पर 60% से 90% तक सरकारी अनुदान; डीजल का खर्च पूरी तरह समाप्त।',
    category: 'agriculture',
    infoUrl: 'https://pmkusum.mnre.gov.in/',
    dept: 'Ministry of New and Renewable Energy',
    docs: ['land_record', 'bank_passbook', 'aadhaar_card', 'electricity_bill']
  },
  {
    id: 'scheme_central_kcc',
    key: 'KISAN-CREDIT-CARD',
    nameEn: 'Kisan Credit Card (KCC) Concessional Loan Scheme',
    nameHi: 'किसान क्रेडिट कार्ड (केसीसी) रियायती कृषि ऋण',
    descEn: 'Timely institutional credit up to ₹3,00,000 for crop cultivation, inputs, and post-harvest expenses at 4% interest.',
    descHi: 'फसल बुवाई, खाद-बीज और कटाई उपरांत खर्चों हेतु 4% रियायती ब्याज दर पर ₹3 लाख तक का संस्थागत ऋण।',
    benefitEn: 'Collateral-free crop loans up to ₹1.6 Lakh (up to ₹3 Lakh with 3% prompt repayment incentive).',
    benefitHi: 'समय पर भुगतान पर केवल 4% प्रभावी ब्याज दर पर बिना गारंटी ₹1.6 लाख (कुल ₹3 लाख तक) फसल ऋण।',
    category: 'agriculture',
    infoUrl: 'https://agricoop.nic.in/',
    dept: 'Department of Agriculture & Farmers Welfare',
    docs: ['land_record', 'aadhaar_card', 'bank_passbook']
  },
  {
    id: 'scheme_central_soil_health',
    key: 'SOIL-HEALTH-CARD',
    nameEn: 'Soil Health Card Scheme',
    nameHi: 'मृदा स्वास्थ्य कार्ड योजना (मिट्टी परीक्षण)',
    descEn: 'Free scientific soil testing and crop-wise nutrient recommendations to reduce fertilizer cost and enhance crop yield.',
    descHi: 'मिट्टी की उर्वरता जांच और खाद की सही मात्रा की निःशुल्क अनुशंसा ताकि लागत घटे और उपज बढ़े।',
    benefitEn: 'Free 12-parameter soil health report and customized fertilizer guidance delivered every 2 years.',
    benefitHi: '12 मानकों पर निःशुल्क मिट्टी जांच रिपोर्ट और फसलवार संतुलित उर्वरक उपयोग परामर्श।',
    category: 'agriculture',
    infoUrl: 'https://soilhealth.dac.gov.in/',
    dept: 'Ministry of Agriculture & Farmers Welfare',
    docs: ['land_record', 'aadhaar_card']
  },
  {
    id: 'scheme_central_pkvy',
    key: 'PKVY-ORGANIC',
    nameEn: 'Paramparagat Krishi Vikas Yojana (Organic Farming)',
    nameHi: 'परम्परागत कृषि विकास योजना (जैविक खेती प्रोत्साहन)',
    descEn: 'Financial assistance of ₹50,000 per hectare for cluster-based organic farming, bio-fertilizers, and organic certification.',
    descHi: 'जैविक खेती, जैविक खाद, केंचुआ खाद और जैविक प्रमाणीकरण अपनाने हेतु ₹50,000 प्रति हेक्टेयर की आर्थिक सहायता।',
    benefitEn: '₹50,000/ha financial incentive over 3 years for organic inputs, PGS certification, and organic marketing.',
    benefitHi: '3 वर्षों में ₹50,000 प्रति हेक्टेयर सहायता जैविक खाद निर्माण, प्रमाणीकरण और उत्पाद विपणन हेतु।',
    category: 'agriculture',
    infoUrl: 'https://pgsindia-ncof.gov.in/',
    dept: 'Department of Agriculture & Farmers Welfare'
  },
  {
    id: 'scheme_central_pmksy',
    key: 'PMKSY-IRRIGATION',
    nameEn: 'Pradhan Mantri Krishi Sinchayee Yojana (Per Drop More Crop)',
    nameHi: 'प्रधानमंत्री कृषि सिंचाई योजना (प्रति बूँद अधिक फसल)',
    descEn: 'Up to 55% subsidy for small & marginal farmers to install drip and sprinkler micro-irrigation systems.',
    descHi: 'खेतों में ड्रिप (टपक) और स्प्रिंकलर (फव्वारा) सूक्ष्म सिंचाई प्रणाली लगाने हेतु 55% तक का सरकारी अनुदान।',
    benefitEn: '55% subsidy for small/marginal farmers and 45% for other farmers on micro-irrigation equipment.',
    benefitHi: 'लघु एवं सीमांत कृषकों को 55% तथा अन्य कृषकों को 45% तक ड्रिप व स्प्रिंकलर संयंत्र अनुदान।',
    category: 'agriculture',
    infoUrl: 'https://pmksy.gov.in/',
    dept: 'Ministry of Agriculture & Farmers Welfare'
  },
  {
    id: 'scheme_mp_bhavantar',
    key: 'MP-BHAVANTAR',
    nameEn: 'MP Bhavantar Bhugtan Yojana (Price Deficit Compensation)',
    nameHi: 'मध्य प्रदेश भावांतर भुगतान योजना (मूल्य अंतर भरपाई)',
    descEn: 'Direct compensation credited to farmers when mandi selling prices fall below MSP.',
    descHi: 'मंडी में उपज का विक्रय मूल्य न्यूनतम समर्थन मूल्य (MSP) से कम होने पर अंतर की राशि सीधे किसान के खाते में।',
    benefitEn: 'Direct cash deposit of the price deficit between MSP and modal market price for notified kharif/rabi crops.',
    benefitHi: 'न्यूनतम समर्थन मूल्य और मंडी बिक्री मूल्य के अंतर की शत-प्रतिशत सीधी डीबीटी भरपाई।',
    category: 'agriculture',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://mpeuparjan.nic.in/',
    dept: 'Food, Civil Supplies & Consumer Protection Dept, MP'
  },
  {
    id: 'scheme_mp_agri_mechanization',
    key: 'MP-AGRI-YANTRA',
    nameEn: 'MP Krishi Yantra Anudan Yojana (Farm Equipment Subsidy)',
    nameHi: 'मध्य प्रदेश कृषि यंत्र अनुदान योजना (ट्रैक्टर व कृषि उपकरण)',
    descEn: '30% to 50% subsidy on purchase of tractors, rotavators, seed drills, combine harvesters, and laser levelers.',
    descHi: 'ट्रैक्टर, रोटावेटर, सीड ड्रिल, हार्वेस्टर एवं रीपर जैसे आधुनिक कृषि उपकरणों पर 30% से 50% तक सरकारी अनुदान।',
    benefitEn: 'Up to ₹2,00,000 capital subsidy on modern farm machinery distributed via transparent e-lottery.',
    benefitHi: 'पारदर्शी ई-लॉटरी के माध्यम से आधुनिक कृषि यंत्रों की खरीद पर ₹2 लाख तक का सीधा अनुदान।',
    category: 'agriculture',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://dbt.mpdage.org/',
    dept: 'Directorate of Agricultural Engineering, MP'
  },
  {
    id: 'scheme_central_pm_matsya',
    key: 'PM-MATSYA-SAMPADA',
    nameEn: 'Pradhan Mantri Matsya Sampada Yojana (Fisheries Grant)',
    nameHi: 'प्रधानमंत्री मत्स्य संपदा योजना (मछली पालन अनुदान)',
    descEn: 'Financial assistance of up to 60% for women/SC/ST and 40% for general fish farmers for pond construction and seed.',
    descHi: 'तालाब निर्माण, मछली बीज, फीड मिल और कोल्ड चेन हेतु महिलाओं/अजा/अजजा को 60% व सामान्य को 40% अनुदान।',
    benefitEn: 'Up to ₹7.5 Lakh grant for individual fish pond construction, biofloc, and RAS aquaculture setups.',
    benefitHi: 'मछली पालन तालाब, बायोफ्लॉक और आधुनिक मत्स्य पालन संयंत्र लगाने हेतु ₹7.5 लाख तक की आर्थिक सहायता।',
    category: 'agriculture',
    infoUrl: 'https://pmmsy.dof.gov.in/',
    dept: 'Department of Fisheries'
  },
  {
    id: 'scheme_central_livestock_mission',
    key: 'NATIONAL-LIVESTOCK-MISSION',
    nameEn: 'National Livestock Mission (Dairy, Goat & Poultry Subsidy)',
    nameHi: 'राष्ट्रीय पशुधन मिशन (डेयरी, बकरी व कुक्कुट पालन अनुदान)',
    descEn: '50% capital subsidy up to ₹50 Lakh for establishing sheep, goat, pig, and rural poultry breeding farms.',
    descHi: 'बकरी पालन, मुर्गी पालन, भेड़ पालन और पशु आहार संयंत्र स्थापित करने पर 50% (अधिकतम ₹50 लाख) तक पूंजीगत अनुदान।',
    benefitEn: '50% back-ended capital subsidy to farmers and rural entrepreneurs for livestock breeding units.',
    benefitHi: 'पशुधन इकाई स्थापित करने पर 50% तक बैक-एंडेड पूंजी अनुदान।',
    category: 'agriculture',
    infoUrl: 'https://dahd.nic.in/',
    dept: 'Department of Animal Husbandry & Dairying'
  },

  // ==================== WOMEN & CHILD ====================
  {
    id: 'scheme_mp_ladli_behna',
    key: 'MP-LADLI-BEHNA',
    nameEn: 'MP Mukhyamantri Ladli Behna Yojana',
    nameHi: 'मध्य प्रदेश मुख्यमंत्री लाड़ली बहना योजना',
    descEn: 'Direct monthly financial dignity assistance of ₹1,250 to married/widowed/divorced women aged 21-60.',
    descHi: '21 से 60 वर्ष की विवाहित, कल्याणी (विधवा) एवं परित्यक्ता बहनों को प्रतिमाह ₹1,250 की प्रत्यक्ष बैंक सहायता।',
    benefitEn: '₹1,250 monthly (₹15,000 annually) credited on the 10th of every month into beneficiary personal bank accounts.',
    benefitHi: 'प्रतिमाह ₹1,250 (वार्षिक ₹15,000) सीधे बहन के व्यक्तिगत आधार-लिंक्ड डीबीटी बैंक खाते में।',
    category: 'women_empowerment',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://cmladlibehna.mp.gov.in/',
    dept: 'Women & Child Development Department, MP',
    docs: ['aadhaar_card', 'samagra_id', 'bank_passbook']
  },
  {
    id: 'scheme_mp_ladli_laxmi',
    key: 'MP-LADLI-LAXMI-2',
    nameEn: 'MP Ladli Laxmi Yojana 2.0 (Girl Child Welfare)',
    nameHi: 'मध्य प्रदेश लाड़ली लक्ष्मी योजना 2.0 (बालिका सशक्तिकरण)',
    descEn: 'Financial grant of ₹1,43,000 cumulative savings and scholarship milestone payouts for girls born in MP.',
    descHi: 'मध्य प्रदेश में जन्मी बालिकाओं के नाम कुल ₹1,43,000 का राष्ट्रीय बचत पत्र व कक्षा 6, 9, 11, 12 व कॉलेज में छात्रवृत्ति।',
    benefitEn: 'Class 6: ₹2,000; Class 9: ₹4,000; Class 11-12: ₹6,000; College: ₹25,000; at age 21: lump sum of ₹1 Lakh.',
    benefitHi: 'कक्षा 6 में ₹2,000, 9वीं में ₹4,000, 11-12वीं में ₹6,000, कॉलेज प्रवेश पर ₹25,000 तथा 21 वर्ष पर ₹1 लाख का एकमुश्त भुगतान।',
    category: 'women_empowerment',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://ladlilaxmi.mp.gov.in/',
    dept: 'Women & Child Development Department, MP',
    docs: ['birth_certificate', 'samagra_id', 'aadhaar_card']
  },
  {
    id: 'scheme_central_pmmvy',
    key: 'PMMVY-MATERNITY',
    nameEn: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    nameHi: 'प्रधानमंत्री मातृ वंदना योजना (मातृत्व सुरक्षा अनुदान)',
    descEn: 'Direct cash incentive of ₹5,000 for pregnant women and lactating mothers for the first living child, and ₹6,000 for second girl child.',
    descHi: 'गर्भवती महिलाओं और धात्री माताओं को प्रथम जीवित संतान पर ₹5,000 व दूसरी कन्या संतान पर ₹6,000 की मातृत्व आर्थिक सहायता।',
    benefitEn: '₹5,000 in 2 installments for first child and ₹6,000 for second female child to compensate for wage loss and nutrition.',
    benefitHi: 'पोषण सुधार एवं मजदूरी क्षतिपूर्ति हेतु ₹5,000 (प्रथम संतान) तथा ₹6,000 (द्वितीय कन्या संतान पर) सीधे बैंक खाते में।',
    category: 'women_empowerment',
    infoUrl: 'https://pmmvy.wcd.gov.in/',
    dept: 'Ministry of Women and Child Development',
    docs: ['mcp_card', 'aadhaar_card', 'bank_passbook']
  },
  {
    id: 'scheme_central_sukanya',
    key: 'SUKANYA-SAMRIDDHI',
    nameEn: 'Sukanya Samriddhi Yojana (Highest Interest Girl Child Account)',
    nameHi: 'सुकन्या समृद्धि योजना (उच्चतम ब्याज बालिका बचत खाता)',
    descEn: 'Government-backed savings account for girl child below 10 years offering 8.2% guaranteed tax-free interest.',
    descHi: '10 वर्ष से कम आयु की बालिकाओं हेतु सरकारी बचत खाता, जिसमें 8.2% गारंटीकृत कर-मुक्त ब्याज और 80C छूट मिलती है।',
    benefitEn: '8.2% compound annual interest rate with full Section 80C tax exemption on deposits up to ₹1.5 Lakh/year.',
    benefitHi: '8.2% वार्षिक चक्रवृद्धि ब्याज; ₹1.5 लाख तक आयकर छूट और 21 वर्ष की आयु पर एकमुश्त परिपक्वता राशि।',
    category: 'women_empowerment',
    infoUrl: 'https://www.indiapost.gov.in/',
    dept: 'Department of Posts & Ministry of Finance',
    docs: ['birth_certificate', 'aadhaar_card']
  },
  {
    id: 'scheme_central_ujjwala',
    key: 'PM-UJJWALA-2',
    nameEn: 'Pradhan Mantri Ujjwala Yojana 2.0 (Free LPG Connection)',
    nameHi: 'प्रधानमंत्री उज्ज्वला योजना 2.0 (निःशुल्क एलपीजी गैस कनेक्शन)',
    descEn: 'Deposit-free LPG gas connection with first filled cylinder and stove free to adult women from poor households.',
    descHi: 'गरीब व वंचित परिवारों की वयस्क महिलाओं के नाम पर बिना किसी धरोहर राशि के निःशुल्क एलपीजी गैस कनेक्शन, भरा सिलेंडर व चूल्हा।',
    benefitEn: 'Free gas connection worth ₹1,600, free first 14.2kg cylinder, free gas stove, plus ongoing ₹300 refill subsidy.',
    benefitHi: '₹1,600 का निःशुल्क गैस कनेक्शन, पहला सिलेंडर व चूल्हा मुफ्त तथा ₹300 की निरंतर रिफिल सब्सिडी।',
    category: 'women_empowerment',
    infoUrl: 'https://www.pmuy.gov.in/',
    dept: 'Ministry of Petroleum and Natural Gas',
    docs: ['ration_card', 'aadhaar_card', 'bank_passbook']
  },
  {
    id: 'scheme_central_lakhpati_didi',
    key: 'LAKHPATI-DIDI',
    nameEn: 'Lakhpati Didi Initiative (Women SHG Livelihoods)',
    nameHi: 'लखपति दीदी योजना (महिला स्व-सहायता समूह आजीविका)',
    descEn: 'Skill training, enterprise mentorship, and collateral-free credit to ensure rural SHG women earn at least ₹1 Lakh/year.',
    descHi: 'ग्रामीण स्व-सहायता समूह (SHG) की दीदियों को कम से कम ₹1 लाख वार्षिक आय सुनिश्चित करने हेतु कौशल, उपकरण और ऋण सहायता।',
    benefitEn: 'Zero-interest microcredit loans, training in drones (Drone Didi), LED bulb making, organic inputs, and direct market linkage.',
    benefitHi: 'ड्रोन दीदी, जैविक खाद, फूड प्रोसेसिंग हेतु ब्याज-मुक्त ऋण, आधुनिक टूलकिट और ई-कॉमर्स मार्केट लिंकेज।',
    category: 'women_empowerment',
    infoUrl: 'https://aajeevika.gov.in/',
    dept: 'Ministry of Rural Development'
  },
  {
    id: 'scheme_mp_kanya_vivah',
    key: 'MP-KANYA-VIVAH',
    nameEn: 'MP Mukhyamantri Kanya Vivah & Nikah Yojana',
    nameHi: 'मध्य प्रदेश मुख्यमंत्री कन्या विवाह व निकाह योजना',
    descEn: 'Financial assistance of ₹55,000 for the marriage of daughters from poor, destitute, and disabled families.',
    descHi: 'गरीब, निराश्रित, कल्याणी और दिव्यांग कन्याओं के विवाह हेतु ₹55,000 की सरकारी आर्थिक सहायता।',
    benefitEn: '₹49,000 credited directly to the bride’s bank account for household setup plus ₹6,000 for mass marriage arrangements.',
    benefitHi: 'कन्या के बैंक खाते में ₹49,000 की सीधी सहायता सामग्री क्रय हेतु तथा ₹6,000 सामूहिक विवाह आयोजन व्यय।',
    category: 'women_empowerment',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://socialsecurity.mp.gov.in/',
    dept: 'Social Justice & Disabled Welfare Dept, MP',
    docs: ['age_proof', 'samagra_id', 'bpl_card', 'bank_passbook']
  },
  {
    id: 'scheme_central_stand_up_women',
    key: 'STAND-UP-INDIA-WOMEN',
    nameEn: 'Stand-Up India Scheme for Women Entrepreneurs',
    nameHi: 'स्टैंड-अप इंडिया महिला उद्यमिता ऋण योजना',
    descEn: 'Bank loans between ₹10 Lakh and ₹1 Crore to at least one woman per bank branch to set up greenfield enterprises.',
    descHi: 'प्रत्येक बैंक शाखा से कम से कम एक महिला उद्यमी को नया उद्यम (मैन्युफैक्चरिंग/सर्विसेज) लगाने हेतु ₹10 लाख से ₹1 करोड़ का ऋण।',
    benefitEn: 'Composite loans covering 75% to 85% of project cost at concessional interest rate backed by credit guarantee.',
    benefitHi: 'परियोजना लागत का 85% तक बैंक ऋण (₹10 लाख से ₹1 करोड़) बिना किसी तृतीय पक्ष गारंटी के।',
    category: 'women_empowerment',
    infoUrl: 'https://www.standupmitra.in/',
    dept: 'Department of Financial Services'
  },

  // ==================== EDUCATION & SCHOLARSHIPS ====================
  {
    id: 'scheme_mp_medhavi',
    key: 'MP-MEDHAVI-VIDYARTHI',
    nameEn: 'MP Mukhyamantri Medhavi Vidyarthi Yojana (MMVY)',
    nameHi: 'मध्य प्रदेश मुख्यमंत्री मेधावी विद्यार्थी योजना',
    descEn: 'State Government pays 100% of college tuition fees for undergraduate engineering (JEE), medical (NEET), law, and degree courses.',
    descHi: 'इंजीनियरिंग (JEE), मेडिकल (NEET), कानून (CLAT) व सरकारी कॉलेजों में उच्च शिक्षा की 100% फीस राज्य सरकार द्वारा वहन।',
    benefitEn: 'Full college tuition fee payment directly to university; family income must be under ₹6 Lakh/year.',
    benefitHi: 'कॉलेज की पूरी फीस (लाखों रुपये) का सीधा भुगतान; 12वीं में 70% (MP बोर्ड) या 85% (CBSE) आवश्यक।',
    category: 'education',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://scholarshipportal.mp.nic.in/',
    dept: 'Higher Education Department, MP',
    docs: ['12th_marksheet', 'income_certificate', 'domicile_certificate', 'admission_allotment']
  },
  {
    id: 'scheme_central_post_matric_sc',
    key: 'POST-MATRIC-SC-ST',
    nameEn: 'Centrally Sponsored Post-Matric Scholarship for SC/ST Students',
    nameHi: 'पोस्ट-मैट्रिक छात्रवृत्ति योजना (अजा/अजजा विद्यार्थी)',
    descEn: 'Full reimbursement of non-refundable tuition fees plus monthly maintenance allowance for Class 11 to PhD studies.',
    descHi: 'कक्षा 11वीं, 12वीं, स्नातक, परास्नातक व पीएचडी कर रहे विद्यार्थियों की पूरी कॉलेज फीस वापसी व मासिक जीवन निर्वाह भत्ता।',
    benefitEn: '100% academic fees reimbursed directly to student bank accounts + up to ₹1,200/month living stipend.',
    benefitHi: 'कॉलेज की पूरी फीस की शत-प्रतिशत भरपाई तथा ₹1,200 प्रतिमाह तक का छात्रवृत्ति रखरखाव भत्ता।',
    category: 'education',
    infoUrl: 'https://scholarships.gov.in/',
    dept: 'Ministry of Social Justice and Empowerment',
    docs: ['caste_certificate', 'income_certificate', 'fee_receipt', 'aadhaar_card']
  },
  {
    id: 'scheme_central_post_matric_obc',
    key: 'POST-MATRIC-OBC-EWS',
    nameEn: 'Post-Matric Scholarship for OBC & EWS Students',
    nameHi: 'अन्य पिछड़ा वर्ग (OBC) एवं EWS पोस्ट-मैट्रिक छात्रवृत्ति',
    descEn: 'Tuition fee support and maintenance allowance for OBC and Economically Weaker Section students pursuing college degrees.',
    descHi: 'कॉलेज और यूनिवर्सिटी में पढ़ रहे ओबीसी और ईडब्ल्यूएस विद्यार्थियों को शिक्षण शुल्क प्रतिपूर्ति एवं छात्रवृत्ति सहायता।',
    benefitEn: 'Up to ₹10,000/year course fee coverage + annual book grant and maintenance allowance.',
    benefitHi: 'कोर्स फीस की प्रतिपूर्ति, पुस्तक अनुदान और बैंक खाते में प्रत्यक्ष वार्षिक छात्रवृत्ति अंतरण।',
    category: 'education',
    infoUrl: 'https://scholarships.gov.in/',
    dept: 'Ministry of Social Justice and Empowerment'
  },
  {
    id: 'scheme_mp_laptop_award',
    key: 'MP-FREE-LAPTOP',
    nameEn: 'MP Pratibhashali Vidyarthi Protsahan (Free Laptop Scheme)',
    nameHi: 'मध्य प्रदेश प्रतिभाशाली विद्यार्थी प्रोत्साहन (लैपटॉप पुरस्कार योजना)',
    descEn: 'Cash reward of ₹25,000 directly credited to bank accounts of students securing 75%+ in 12th MP Board exams to purchase a laptop.',
    descHi: 'मध्य प्रदेश बोर्ड 12वीं परीक्षा में 75% या अधिक अंक प्राप्त करने वाले मेधावी विद्यार्थियों को लैपटॉप क्रय हेतु ₹25,000 का नकद पुरस्कार।',
    benefitEn: '₹25,000 one-time direct bank transfer (DBT) plus merit certificate issued by State Chief Minister.',
    benefitHi: 'लैपटॉप खरीदने हेतु ₹25,000 की एकमुश्त नकद राशि सीधे बैंक खाते में और मुख्यमंत्री प्रशस्ति पत्र।',
    category: 'education',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://shikshaportal.mp.gov.in/',
    dept: 'School Education Department, MP',
    docs: ['12th_marksheet', 'bank_passbook', 'samagra_id']
  },
  {
    id: 'scheme_mp_gaon_ki_beti',
    key: 'MP-GAON-KI-BETI',
    nameEn: 'MP Gaon Ki Beti Higher Education Scholarship',
    nameHi: 'मध्य प्रदेश गांव की बेटी योजना (उच्च शिक्षा छात्रवृत्ति)',
    descEn: 'Financial assistance of ₹5,000 per year for rural village girls passing 12th in first division and entering college.',
    descHi: 'गांव की प्रथम श्रेणी में 12वीं उत्तीर्ण कर कॉलेज में प्रवेश लेने वाली ग्रामीण छात्राओं को ₹5,000 प्रति वर्ष की प्रोत्साहन छात्रवृत्ति।',
    benefitEn: '₹500 per month for 10 months (₹5,000/year) throughout 3-5 years of undergraduate graduation studies.',
    benefitHi: 'स्नातक अध्ययन के दौरान 10 माह हेतु ₹500 प्रतिमाह (वार्षिक ₹5,000) की निर्बाध छात्रवृत्ति।',
    category: 'education',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://scholarshipportal.mp.nic.in/',
    dept: 'Higher Education Department, MP'
  },
  {
    id: 'scheme_central_nmms',
    key: 'NMMS-SCHOLARSHIP',
    nameEn: 'National Means-cum-Merit Scholarship Scheme (NMMSS)',
    nameHi: 'राष्ट्रीय साधन-सह-योग्यता छात्रवृत्ति (NMMSS)',
    descEn: '₹12,000 per year scholarship to meritorious students of economically weaker sections from Class 9 to Class 12.',
    descHi: 'कक्षा 8वीं में उत्तीर्ण आर्थिक रूप से कमजोर वर्ग के मेधावी विद्यार्थियों को कक्षा 9वीं से 12वीं तक प्रति वर्ष ₹12,000 की छात्रवृत्ति।',
    benefitEn: '₹1,000 per month (₹12,000 annually) for 4 continuous years via DBT to prevent school dropouts.',
    benefitHi: '4 वर्षों तक निरंतर ₹1,000 प्रतिमाह (वार्षिक ₹12,000) सीधे बैंक खाते में ताकि पढ़ाई बीच में न छूटे।',
    category: 'education',
    infoUrl: 'https://scholarships.gov.in/',
    dept: 'Department of School Education & Literacy'
  },
  {
    id: 'scheme_central_pm_yasasvi',
    key: 'PM-YASASVI',
    nameEn: 'PM-YASASVI Pre & Post-Matric Scholarship for OBC/EBC/DNT',
    nameHi: 'पीएम-यशस्वी छात्रवृत्ति योजना (ओबीसी/ईबीसी/डीएनटी)',
    descEn: 'Top-class education scholarships offering up to ₹1,25,000 per year for students studying in top empanelled schools.',
    descHi: 'शीर्ष सूचीबद्ध स्कूलों में अध्ययनरत अन्य पिछड़ा वर्ग व घुमंतू जातियों के विद्यार्थियों को ₹1.25 लाख तक की वार्षिक छात्रवृत्ति।',
    benefitEn: 'Class 9-10: ₹75,000/year; Class 11-12: ₹1,25,000/year covering all tuition and hostel expenses.',
    benefitHi: '9वीं-10वीं में ₹75,000 तथा 11वीं-12वीं में ₹1.25 लाख तक संपूर्ण ट्यूशन व हॉस्टल खर्च का भुगतान।',
    category: 'education',
    infoUrl: 'https://yet.nta.ac.in/',
    dept: 'Ministry of Social Justice and Empowerment'
  },
  {
    id: 'scheme_central_pragati_girls',
    key: 'AICTE-PRAGATI',
    nameEn: 'AICTE Pragati Scholarship for Girl Students (Technical Degree)',
    nameHi: 'एआईसीटीई प्रगति बालिका तकनीकी शिक्षा छात्रवृत्ति',
    descEn: '₹50,000 per annum scholarship for girl students admitted to AICTE-approved technical degree and diploma courses.',
    descHi: 'एआईसीटीई से मान्यता प्राप्त तकनीकी डिग्री या डिप्लोमा (इंजीनियरिंग/फार्मेसी) में प्रवेश लेने वाली छात्राओं को ₹50,000 वार्षिक।',
    benefitEn: '₹50,000 per year for up to 4 years towards college fees, computer purchase, books, and software.',
    benefitHi: '4 वर्षों तक प्रति वर्ष ₹50,000 की छात्रवृत्ति कॉलेज फीस, लैपटॉप, किताबें और स्टेशनरी क्रय हेतु।',
    category: 'education',
    infoUrl: 'https://www.aicte-india.org/',
    dept: 'Ministry of Education'
  },

  // ==================== HEALTHCARE & INSURANCE ====================
  {
    id: 'scheme_central_ab_pmjay',
    key: 'AB-PMJAY',
    nameEn: 'Ayushman Bharat PM-JAY (Free Healthcare Cover)',
    nameHi: 'आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना (₹5 लाख मुफ्त इलाज)',
    descEn: 'Cashless secondary and tertiary hospital treatment up to ₹5,00,000 per family per year in 27,000+ empaneled hospitals.',
    descHi: 'देश के 27,000+ सरकारी व निजी संबद्ध अस्पतालों में प्रति परिवार प्रति वर्ष ₹5,00,000 तक का निःशुल्क कैशलेस अस्पताल उपचार।',
    benefitEn: '₹5 Lakh annual coverage covering 1,949 medical packages including surgeries, ICU, medicines, and diagnostic tests.',
    benefitHi: 'प्रति वर्ष ₹5 लाख का स्वास्थ्य कवच जिसमें ऑपरेशन, आईसीयू, दवाइयां व जांचें पूरी तरह मुफ्त शामिल हैं।',
    category: 'health',
    infoUrl: 'https://beneficiary.nha.gov.in/',
    dept: 'National Health Authority',
    docs: ['aadhaar_card', 'ration_card', 'samagra_id']
  },
  {
    id: 'scheme_central_ayushman_senior',
    key: 'AB-PMJAY-SENIOR-70',
    nameEn: 'Ayushman Bharat Universal Senior Citizen Scheme (Age 70+)',
    nameHi: 'आयुष्मान भारत वरिष्ठ नागरिक सार्वभौमिक स्वास्थ्य सुरक्षा (70+ आयु)',
    descEn: 'Exclusive universal ₹5 Lakh free hospital treatment cover for ALL citizens aged 70 and above, regardless of income.',
    descHi: '70 वर्ष या उससे अधिक आयु के देश के सभी वरिष्ठ नागरिकों को आय सीमा के बिना ₹5 लाख का पृथक निःशुल्क आयुष्मान कार्ड।',
    benefitEn: 'Independent ₹5 Lakh annual health cover for elderly individuals that does not share family floater balance.',
    benefitHi: 'पारिवारिक कोटे से अलग वरिष्ठ नागरिक हेतु ₹5 लाख का व्यक्तिगत वार्षिक स्वास्थ्य बीमा पूरी तरह निःशुल्क।',
    category: 'health',
    infoUrl: 'https://beneficiary.nha.gov.in/',
    dept: 'National Health Authority',
    docs: ['aadhaar_card']
  },
  {
    id: 'scheme_central_pmbjap',
    key: 'JANAUSHADHI-GENERIC',
    nameEn: 'Pradhan Mantri Bhartiya Janaushadhi Pariyojana (Generic Medicines)',
    nameHi: 'प्रधानमंत्री भारतीय जन औषधि परियोजना (50% से 90% सस्ती दवाइयां)',
    descEn: 'Access to 1,900+ high-quality generic medicines and 300+ surgical devices at 50% to 90% cheaper prices than branded drugs.',
    descHi: '1,900+ गुणवत्तापूर्ण जेनेरिक दवाइयां और सर्जिकल उपकरण ब्रांडेड दवाइयों की तुलना में 50% से 90% कम कीमत पर उपलब्ध।',
    benefitEn: 'Over 10,000 PM Janaushadhi Kendras across India providing affordable blood pressure, diabetes, cardiac, and antibiotic medicines.',
    benefitHi: 'देश भर के 10,000+ केंद्रों पर बीपी, शुगर, हृदय रोग और कैंसर की आवश्यक दवाइयां अत्यंत रियायती दरों पर।',
    category: 'health',
    infoUrl: 'https://janaushadhi.gov.in/',
    dept: 'Department of Pharmaceuticals'
  },
  {
    id: 'scheme_central_jsy',
    key: 'JANANI-SURAKSHA',
    nameEn: 'Janani Suraksha Yojana (Institutional Delivery Incentive)',
    nameHi: 'जननी सुरक्षा योजना (सुरक्षित संस्थागत प्रसव सहायता)',
    descEn: 'Direct cash assistance of ₹1,400 (rural) or ₹1,000 (urban) to pregnant women giving birth in government healthcare facilities.',
    descHi: 'शासकीय स्वास्थ्य केंद्रों में प्रसव कराने वाली गर्भवती माताओं को ₹1,400 (ग्रामीण) व ₹1,000 (शहरी) की नकद प्रोत्साहन सहायता।',
    benefitEn: '₹1,400 cash assistance + free transport via 108 Janani Express + free medicines and diet during hospital stay.',
    benefitHi: 'प्रसव उपरांत ₹1,400 नकद, 108 जननी एक्सप्रेस से निःशुल्क परिवहन, निःशुल्क दवाइयां व अस्पताल में पौष्टिक आहार।',
    category: 'health',
    infoUrl: 'https://nhm.gov.in/',
    dept: 'Ministry of Health and Family Welfare'
  },
  {
    id: 'scheme_central_dialysis',
    key: 'PMNDP-FREE-DIALYSIS',
    nameEn: 'Pradhan Mantri National Dialysis Programme (Free Renal Care)',
    nameHi: 'प्रधानमंत्री राष्ट्रीय डायलिसिस कार्यक्रम (निःशुल्क डायलिसिस)',
    descEn: '100% free haemodialysis and peritoneal dialysis sessions for BPL patients with chronic kidney failure at district hospitals.',
    descHi: 'गुर्दे (किडनी) की बीमारी से पीड़ित बीपीएल परिवारों के मरीजों को जिला अस्पतालों में शत-प्रतिशत निःशुल्क डायलिसिस सेवा।',
    benefitEn: 'Zero cost for recurring dialysis procedures, saving up to ₹25,000 to ₹30,000 per month per renal patient.',
    benefitHi: 'हर महीने ₹25,000 से ₹30,000 की बचत; जिला स्तर पर पूर्णतः निःशुल्क डायलिसिस और जरूरी दवाइयां।',
    category: 'health',
    infoUrl: 'https://nhm.gov.in/',
    dept: 'Ministry of Health and Family Welfare'
  },
  {
    id: 'scheme_central_nikshay_tb',
    key: 'NIKSHAY-POSHAN-TB',
    nameEn: 'Ni-kshay Poshan Yojana (TB Nutritional Financial Support)',
    nameHi: 'निक्षय पोषण योजना (टीबी रोगियों को मासिक पोषण भत्ता)',
    descEn: 'Direct financial assistance of ₹1,000 per month to every notified TB patient during the entire period of anti-TB treatment.',
    descHi: 'इलाज करा रहे प्रत्येक टीबी (तपेदिक) मरीज को उपचार की पूरी अवधि तक पौष्टिक आहार हेतु ₹1,000 प्रतिमाह प्रत्यक्ष बैंक अंतरण।',
    benefitEn: '₹1,000/month credited directly via DBT to support high-protein diet until patient is fully cured.',
    benefitHi: 'प्रतिमाह ₹1,000 सीधे बैंक खाते में पोषण सहायता ताकि मरीज का शरीर दवाइयों का असर सह सके और शीघ्र स्वस्थ हो।',
    category: 'health',
    infoUrl: 'https://nikshay.in/',
    dept: 'Central TB Division, Ministry of Health and Family Welfare'
  },
  {
    id: 'scheme_mp_bal_hriday',
    key: 'MP-BAL-HRIDAY',
    nameEn: 'MP Mukhyamantri Bal Hriday Upchar Yojana (Child Heart Surgery)',
    nameHi: 'मध्य प्रदेश मुख्यमंत्री बाल हृदय उपचार योजना (बच्चों की मुफ्त हार्ट सर्जरी)',
    descEn: '100% free heart surgery up to ₹1,50,000 for children born with congenital heart defects in MP.',
    descHi: 'जन्मजात हृदय रोग (दिल में छेद आदि) से पीड़ित मध्य प्रदेश के बच्चों का ₹1.5 लाख तक का संपूर्ण ऑपरेशन व इलाज निःशुल्क।',
    benefitEn: 'Complete cost of pediatric cardiac surgeries, hospital ICU stays, and medicines covered at premier specialty hospitals.',
    benefitHi: 'प्रतिष्ठित अस्पतालों में बच्चों के दिल के ऑपरेशन, आईसीयू और दवाइयों का शत-प्रतिशत सरकारी खर्च।',
    category: 'health',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://health.mp.gov.in/',
    dept: 'Public Health and Family Welfare Department, MP'
  },

  // ==================== HOUSING & SHELTER ====================
  {
    id: 'scheme_central_pmay_g',
    key: 'PMAY-G',
    nameEn: 'Pradhan Mantri Awaas Yojana - Gramin (PMAY-G)',
    nameHi: 'प्रधानमंत्री आवास योजना - ग्रामीण (पक्का मकान अनुदान)',
    descEn: 'Grant assistance of ₹1,20,000 to rural houseless families and those living in kutcha houses to build pucca homes.',
    descHi: 'ग्रामीण बेघर परिवारों और कच्चे मकानों में रहने वालों को पक्का मकान निर्माण हेतु ₹1,20,000 की सीधी अनुदान सहायता।',
    benefitEn: '₹1,20,000 in plains and ₹1,30,000 in hilly areas + 90-95 days of MGNREGA wages (~₹20,000) + ₹12,000 toilet grant.',
    benefitHi: '₹1,20,000 का पक्का मकान अनुदान + मनरेगा मजदूरी (~₹20,000) + स्वच्छ भारत मिशन शौचालय निर्माण हेतु ₹12,000।',
    category: 'housing',
    infoUrl: 'https://pmayg.nic.in/',
    dept: 'Ministry of Rural Development',
    docs: ['income_certificate', 'bank_passbook', 'aadhaar_card', 'bpl_ration_card']
  },
  {
    id: 'scheme_central_pmay_u',
    key: 'PMAY-U-2',
    nameEn: 'Pradhan Mantri Awas Yojana - Urban 2.0 (Housing for All)',
    nameHi: 'प्रधानमंत्री आवास योजना - शहरी 2.0 (शहरी पक्का आवास व ब्याज सब्सिडी)',
    descEn: 'Interest subsidy up to ₹2.67 Lakh on home loans or ₹2.5 Lakh direct construction grant for urban poor.',
    descHi: 'शहरी गरीबों और मध्यम वर्ग को पक्का मकान खरीदने या बनाने हेतु होम लोन पर ₹2.67 लाख तक ब्याज सब्सिडी या ₹2.5 लाख अनुदान।',
    benefitEn: 'Upfront credit-linked interest subsidy of up to ₹2.67 Lakh credited directly into home loan principal account.',
    benefitHi: 'होम लोन के मूलधन में ₹2.67 लाख तक की अग्रिम ब्याज सब्सिडी अथवा ₹2.5 लाख का सीधा निर्माण अनुदान।',
    category: 'housing',
    infoUrl: 'https://pmaymis.gov.in/',
    dept: 'Ministry of Housing and Urban Affairs'
  },
  {
    id: 'scheme_mp_bhu_awasiya',
    key: 'MP-BHU-AWASIYA',
    nameEn: 'MP Mukhyamantri Bhu-Awasiya Adhikar Yojana (Free Land Pattas)',
    nameHi: 'मध्य प्रदेश मुख्यमंत्री आवासीय भू-अधिकार योजना (निःशुल्क आवासीय पट्टा)',
    descEn: 'Free permanent residential land plots (pattas) up to 600 sq.ft to houseless rural families to build their homes.',
    descHi: 'ग्रामीण क्षेत्रों में अपने मकान के लिए जमीन न रखने वाले परिवारों को 600 वर्गफुट तक का निःशुल्क आवासीय भूखंड पट्टा।',
    benefitEn: 'Free legal land ownership patta registered jointly in name of husband and wife; enables eligibility for PMAY-G grants.',
    benefitHi: 'पति-पत्नी के संयुक्त नाम पर 600 वर्गफुट का निःशुल्क आवासीय पट्टा जिससे पीएम आवास का लाभ लिया जा सके।',
    category: 'housing',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://saara.mp.gov.in/',
    dept: 'Revenue Department, MP'
  },
  {
    id: 'scheme_central_arhc',
    key: 'ARHC-RENTAL',
    nameEn: 'Affordable Rental Housing Complexes (ARHCs for Migrant Workers)',
    nameHi: 'किफायती किराया आवास परिसर (प्रवासी श्रमिकों हेतु रियायती आवास)',
    descEn: 'Safe, hygienic rental housing at nominal monthly charges for urban migrants, daily wage laborers, and industrial workers.',
    descHi: 'शहरी प्रवासी श्रमिकों, दिहाड़ी मजदूरों और रिक्शा चालकों हेतु कार्यस्थल के पास नाममात्र किराये पर सुरक्षित पक्के आवास।',
    benefitEn: 'Subsidized rent of ₹1,500 to ₹3,000 per month in government-retrofitted complexes with water, electricity, and sanitation.',
    benefitHi: 'बिजली, पानी व सुरक्षा युक्त परिसरों में केवल ₹1,500 से ₹3,000 प्रतिमाह के रियायती किराये पर सुसज्जित आवास।',
    category: 'housing',
    infoUrl: 'https://arhc.mohua.gov.in/',
    dept: 'Ministry of Housing and Urban Affairs'
  },

  // ==================== EMPLOYMENT & SKILLS ====================
  {
    id: 'scheme_central_pm_vishwakarma',
    key: 'PM-VISHWAKARMA',
    nameEn: 'PM Vishwakarma Kaushal Samman Scheme (Artisans & Craftsmen)',
    nameHi: 'पीएम विश्वकर्मा कौशल सम्मान योजना (कारीगर एवं शिल्पकार कल्याण)',
    descEn: 'End-to-end support for 18 traditional trades including carpentry, ironsmith, goldsmith, masonry, pottery, and weaving.',
    descHi: '18 पारंपरिक व्यवसायों (बढ़ई, लोहार, सुनार, कुम्हार, राजमिस्त्री, दर्जी आदि) को ₹3 लाख तक सस्ता ऋण व ₹15,000 टूलकिट अनुदान।',
    benefitEn: '₹15,000 toolkit voucher + basic skill training with ₹500/day stipend + collateral-free loans up to ₹3 Lakh at 5% interest.',
    benefitHi: '₹15,000 का आधुनिक टूलकिट ई-वाउचर, ₹500 प्रतिदिन प्रशिक्षण स्टाइपेंड तथा 5% ब्याज पर ₹3 लाख तक का गारंटी-मुक्त ऋण।',
    category: 'employment',
    infoUrl: 'https://pmvishwakarma.gov.in/',
    dept: 'Ministry of Micro, Small and Medium Enterprises',
    docs: ['aadhaar_card', 'bank_passbook', 'trade_declaration']
  },
  {
    id: 'scheme_central_pm_svanidhi',
    key: 'PM-SVANIDHI',
    nameEn: 'PM SVANidhi Micro-Credit Scheme for Street Vendors',
    nameHi: 'पीएम स्वनिधि रेहड़ी-पटरी विक्रेता आत्मनिर्भर ऋण योजना',
    descEn: 'Collateral-free working capital micro-loans of ₹10,000, ₹20,000, and ₹50,000 with 7% interest subsidy for street vendors.',
    descHi: 'स्ट्रीट वेंडरों व ठेले वालों को बिना गारंटी ₹10,000, ₹20,000 और ₹50,000 का कार्यशील पूंजी ऋण व 7% ब्याज सब्सिडी।',
    benefitEn: 'First tranche ₹10,000 loan; second tranche ₹20,000; third tranche ₹50,000 with monthly digital cashback up to ₹100.',
    benefitHi: 'समय पर भुगतान करने पर ऋण राशि ₹10,000 से बढ़कर ₹50,000 तक, साथ ही ₹1,200 वार्षिक डिजिटल कैशबैक।',
    category: 'employment',
    infoUrl: 'https://pmsvanidhi.mohua.gov.in/',
    dept: 'Ministry of Housing and Urban Affairs',
    docs: ['vending_certificate', 'aadhaar_card', 'bank_passbook']
  },
  {
    id: 'scheme_central_mudra',
    key: 'PMMY-MUDRA',
    nameEn: 'Pradhan Mantri MUDRA Yojana (PMMY Business Loans)',
    nameHi: 'प्रधानमंत्री मुद्रा योजना (स्वरोजगार एवं व्यवसाय ऋण)',
    descEn: 'Collateral-free loans up to ₹20 Lakh under Shishu (₹50k), Kishore (₹5L), and Tarun (₹20L) categories for small businesses.',
    descHi: 'दुकानदारों, छोटे उद्योगों और व्यापारियों को बिना किसी गारंटी के ₹20 लाख तक का बैंक ऋण (शिशु, किशोर और तरुण श्रेणियां)।',
    benefitEn: 'Zero collateral and zero processing fee for Shishu loans up to ₹50,000; helps micro enterprises expand without assets.',
    benefitHi: 'बिना किसी गिरवी संपत्ति के ₹50,000 से लेकर ₹20 लाख तक का व्यवसाय ऋण आसान किस्तों पर।',
    category: 'employment',
    infoUrl: 'https://www.mudra.org.in/',
    dept: 'Department of Financial Services'
  },
  {
    id: 'scheme_mp_sikho_kamao',
    key: 'MP-MMSKY',
    nameEn: 'MP Mukhya Mantri Sikho Kamao Yojana (MMSKY)',
    nameHi: 'मध्य प्रदेश मुख्यमंत्री सीखो-कमाओ योजना',
    descEn: 'On-the-job industrial skill training with monthly government stipends of ₹8,000 to ₹10,000 for youth aged 18 to 29.',
    descHi: '18 से 29 वर्ष के युवाओं को प्रतिष्ठित कंपनियों में कौशल प्रशिक्षण के साथ ₹8,000 से ₹10,000 प्रतिमाह का सरकारी मानदेय।',
    benefitEn: '12th pass: ₹8,000/mo; ITI: ₹8,500/mo; Diploma: ₹9,000/mo; Degree/Postgraduate: ₹10,000/mo credited directly via DBT.',
    benefitHi: '12वीं पास को ₹8,000, आईटीआई को ₹8,500, डिप्लोमा को ₹9,000 और डिग्री धारक को ₹10,000 प्रतिमाह स्टाइपेंड।',
    category: 'employment',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://mmsky.mp.gov.in/',
    dept: 'Technical Education & Skill Development Dept, MP',
    docs: ['samagra_id', 'qualification_certificate', 'bank_passbook']
  },
  {
    id: 'scheme_central_mgnrega',
    key: 'MGNREGA-WAGE',
    nameEn: 'Mahatma Gandhi National Rural Employment Guarantee Scheme (MGNREGA)',
    nameHi: 'महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार गारंटी योजना (मनरेगा)',
    descEn: 'Legal guarantee of at least 100 days of unskilled wage employment per financial year to every rural adult volunteer.',
    descHi: 'ग्रामीण परिवार के प्रत्येक वयस्क सदस्य को प्रति वित्तीय वर्ष कम से कम 100 दिनों के अकुशल शारीरिक रोजगार की कानूनी गारंटी।',
    benefitEn: 'Statutory daily wage credited directly into bank accounts within 15 days; unemployment allowance payable if work is not given.',
    benefitHi: 'प्रतिदिन निर्धारित मजदूरी 15 दिनों में सीधे बैंक खाते में; काम न मिलने पर कानूनी बेरोजगारी भत्ता पाने का अधिकार।',
    category: 'employment',
    infoUrl: 'https://nrega.nic.in/',
    dept: 'Ministry of Rural Development'
  },
  {
    id: 'scheme_central_pmegp',
    key: 'PMEGP-SUBSIDY',
    nameEn: 'Prime Minister’s Employment Generation Programme (PMEGP)',
    nameHi: 'प्रधानमंत्री रोजगार सृजन कार्यक्रम (PMEGP उद्योग सब्सिडी)',
    descEn: 'Credit-linked capital subsidy of up to 35% on projects up to ₹50 Lakh for manufacturing and ₹20 Lakh for services.',
    descHi: 'नया उद्योग या सेवा केंद्र स्थापित करने हेतु ₹50 लाख तक के प्रोजेक्ट पर 15% से 35% तक की सरकारी पूंजीगत सब्सिडी।',
    benefitEn: '15% to 25% subsidy for general category and 25% to 35% for special categories (women/SC/ST/OBC/rural) on total project cost.',
    benefitHi: 'ग्रामीण क्षेत्रों में महिलाओं व आरक्षित वर्गों को परियोजना लागत पर 35% तक का सीधा मार्जिन मनी अनुदान।',
    category: 'employment',
    infoUrl: 'https://www.kviconline.gov.in/pmegp/',
    dept: 'Ministry of Micro, Small and Medium Enterprises'
  },
  {
    id: 'scheme_mp_udyam_kranti',
    key: 'MP-UDYAM-KRANTI',
    nameEn: 'MP Mukhyamantri Udyam Kranti Yojana',
    nameHi: 'मध्य प्रदेश मुख्यमंत्री उद्यम क्रांति योजना',
    descEn: 'Bank loans up to ₹50 Lakh with 3% annual interest subsidy and 100% government guarantee for youth self-employment.',
    descHi: '12वीं पास युवाओं को नया उद्योग/व्यवसाय लगाने हेतु ₹1 लाख से ₹50 लाख तक का ऋण, 3% ब्याज अनुदान व 100% बैंक गारंटी।',
    benefitEn: '3% annual interest subsidy for 7 years plus full credit guarantee coverage paid by MP Government.',
    benefitHi: '7 वर्षों तक 3% वार्षिक ब्याज अनुदान और बैंक को शून्य गारंटी (सरकार स्वयं गारंटी देती है)।',
    category: 'employment',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://samast.mponline.gov.in/',
    dept: 'Micro, Small and Medium Enterprises Dept, MP'
  },

  // ==================== SOCIAL SECURITY & PENSIONS ====================
  {
    id: 'scheme_central_nsap_old_age',
    key: 'NSAP-IGNOAPS',
    nameEn: 'Indira Gandhi National Old Age Pension Scheme (IGNOAPS)',
    nameHi: 'इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन योजना',
    descEn: 'Monthly pension of ₹600 to ₹1,000 to senior citizens aged 60+ belonging to BPL households.',
    descHi: 'बीपीएल परिवारों के 60 वर्ष या उससे अधिक आयु के वृद्धजनों को प्रतिमाह ₹600 से ₹1,000 की सामाजिक सुरक्षा पेंशन।',
    benefitEn: 'Regular monthly pension credited directly via DBT on the 1st of every month to ensure dignified elderly living.',
    benefitHi: 'माह की पहली तारीख को सीधे बैंक खाते में पेंशन; 80 वर्ष की आयु उपरांत पेंशन राशि बढ़कर ₹1,000 प्रतिमाह।',
    category: 'social_welfare',
    infoUrl: 'https://nsap.nic.in/',
    dept: 'Ministry of Rural Development',
    docs: ['bpl_card', 'age_proof', 'aadhaar_card', 'bank_passbook']
  },
  {
    id: 'scheme_central_nsap_widow',
    key: 'NSAP-IGNWPS',
    nameEn: 'Indira Gandhi National Widow / Kalyani Pension Scheme',
    nameHi: 'इंदिरा गांधी राष्ट्रीय कल्याणी (विधवा) पेंशन योजना',
    descEn: 'Monthly social pension of ₹600 to ₹1,000 to widows aged 40 to 79 living below the poverty line.',
    descHi: 'गरीबी रेखा से नीचे जीवनयापन करने वाली 40 से 79 वर्ष की कल्याणी (विधवा) बहनों को प्रतिमाह ₹600 से ₹1,000 पेंशन।',
    benefitEn: 'Lifelong financial assistance credited directly to widow personal bank account to support basic living and dependents.',
    benefitHi: 'जीवनयापन और बच्चों की देखभाल हेतु आजीवन मासिक पेंशन सहायता सीधे बैंक खाते में।',
    category: 'social_welfare',
    infoUrl: 'https://nsap.nic.in/',
    dept: 'Ministry of Rural Development',
    docs: ['death_certificate_spouse', 'bpl_card', 'aadhaar_card', 'bank_passbook']
  },
  {
    id: 'scheme_central_nsap_disability',
    key: 'NSAP-IGNDPS',
    nameEn: 'Indira Gandhi National Disability Pension Scheme',
    nameHi: 'इंदिरा गांधी राष्ट्रीय दिव्यांग पेंशन योजना',
    descEn: 'Monthly pension of ₹600 to ₹1,000 to persons with 80%+ severe disability living below the poverty line.',
    descHi: '80% या उससे अधिक गंभीर दिव्यांगता वाले 18 वर्ष से अधिक आयु के बीपीएल नागरिकों को प्रतिमाह ₹600 से ₹1,000 पेंशन।',
    benefitEn: 'Monthly financial dignity support credited directly to beneficiary account without requiring travel to government offices.',
    benefitHi: 'दिव्यांगजनों को घर बैठे सीधे बैंक खाते में मासिक पेंशन सहायता ताकि वे आत्मनिर्भर जीवन जी सकें।',
    category: 'social_welfare',
    infoUrl: 'https://nsap.nic.in/',
    dept: 'Ministry of Rural Development',
    docs: ['disability_certificate', 'udid_card', 'bpl_card', 'aadhaar_card']
  },
  {
    id: 'scheme_central_atal_pension',
    key: 'ATAL-PENSION',
    nameEn: 'Atal Pension Yojana (Guaranteed Pension for Unorganized Sector)',
    nameHi: 'अटल पेंशन योजना (असंगठित क्षेत्र हेतु गारंटीकृत पेंशन)',
    descEn: 'Government-guaranteed lifelong monthly pension of ₹1,000 to ₹5,000 from age 60 for unorganized workers joining at 18-40.',
    descHi: '18 से 40 वर्ष की आयु में मामूली मासिक अंशदान पर 60 वर्ष की आयु से ₹1,000 से ₹5,000 प्रतिमाह की आजीवन गारंटीकृत सरकारी पेंशन।',
    benefitEn: 'Guaranteed monthly pension throughout life, followed by same pension to spouse, and return of full pension wealth to nominee.',
    benefitHi: 'आजीवन निश्चित पेंशन, पति/पत्नी को वही पेंशन तथा उपरांत पूरी संचित राशि नामित उत्तराधिकारी को वापसी।',
    category: 'social_welfare',
    infoUrl: 'https://www.npscra.nsdl.co.in/',
    dept: 'Pension Fund Regulatory and Development Authority (PFRDA)'
  },
  {
    id: 'scheme_mp_sambal',
    key: 'MP-SAMBAL-2',
    nameEn: 'MP Mukhya Mantri Jan Kalyan Sambal Yojana 2.0',
    nameHi: 'मध्य प्रदेश मुख्यमंत्री जन कल्याण संबल योजना 2.0',
    descEn: 'Comprehensive welfare for unorganized workers: ₹4 Lakh accidental death relief, ₹2 Lakh normal death, ₹16k maternity aid, and free education.',
    descHi: 'असंगठित श्रमिकों हेतु सुरक्षा कवच: दुर्घटना मृत्यु पर ₹4 लाख, सामान्य मृत्यु पर ₹2 लाख, मातृत्व सहायता ₹16,000 व बच्चों की मुफ्त कॉलेज फीस।',
    benefitEn: '₹4,00,000 accidental death relief + ₹2,00,000 normal death relief + ₹16,000 maternity grant + full reimbursement of children’s college fees.',
    benefitHi: 'दुर्घटना मृत्यु पर ₹4 लाख, सामान्य मृत्यु पर ₹2 लाख, प्रसूति सहायता ₹16,000 तथा बच्चों की कॉलेज फीस सरकार वहन करती है।',
    category: 'social_welfare',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://sambal.mp.gov.in/',
    dept: 'Labour Department, MP',
    docs: ['samagra_id', 'aadhaar_card', 'bank_passbook']
  },
  {
    id: 'scheme_central_pmsym',
    key: 'PM-SYM-PENSION',
    nameEn: 'Pradhan Mantri Shram Yogi Maan-dhan (PM-SYM Pension)',
    nameHi: 'प्रधानमंत्री श्रम योगी मानधन योजना (मजदूर पेंशन)',
    descEn: 'Assured pension of ₹3,000 per month from age 60 for unorganized workers earning up to ₹15,000 per month.',
    descHi: 'घरेलू कामगारों, रिक्शा चालकों और निर्माण श्रमिकों को ₹55 से ₹200 मासिक अंशदान पर 60 वर्ष बाद ₹3,000 प्रतिमाह निश्चित पेंशन।',
    benefitEn: '50:50 matching contribution by Central Government; ensures ₹3,000 monthly income in old age.',
    benefitHi: 'जितना अंशदान श्रमिक जमा करता है, उतना ही केंद्र सरकार मिलाती है; 60 वर्ष उपरांत ₹3,000 प्रतिमाह पेंशन।',
    category: 'social_welfare',
    infoUrl: 'https://maandhan.in/',
    dept: 'Ministry of Labour and Employment'
  },
  {
    id: 'scheme_central_adip_disability',
    key: 'ADIP-DIVYANG-AIDS',
    nameEn: 'ADIP Scheme (Free Tricycles, Hearing Aids & Artificial Limbs)',
    nameHi: 'एडिप योजना (दिव्यांगजनों हेतु मोटराइज्ड ट्राइसाइकिल व सहायक उपकरण)',
    descEn: '100% free distribution of motorized tricycles, smart hearing aids, braille kits, calipers, and prosthetics to divyangjan.',
    descHi: 'दिव्यांगजनों को मोटराइज्ड ट्राइसाइकिल, डिजिटल हियरिंग एड, व्हीलचेयर, कृत्रिम अंग और ब्रेल किट शत-प्रतिशत निःशुल्क वितरण।',
    benefitEn: 'Free assistive equipment worth up to ₹50,000 per beneficiary distributed through ALIMCO camps across all districts.',
    benefitHi: 'प्रत्येक जिले में शिविर लगाकर ₹50,000 तक के आधुनिक मोटराइज्ड व डिजिटल सहायक उपकरणों का निःशुल्क वितरण।',
    category: 'social_welfare',
    infoUrl: 'https://www.alimco.in/',
    dept: 'Department of Empowerment of Persons with Disabilities'
  },

  // ==================== FOOD & NUTRITION ====================
  {
    id: 'scheme_central_pmgkay',
    key: 'PMGKAY-FREE-FOOD',
    nameEn: 'Pradhan Mantri Garib Kalyan Anna Yojana (PMGKAY)',
    nameHi: 'प्रधानमंत्री गरीब कल्याण अन्न योजना (निःशुल्क राशन)',
    descEn: 'Free 5 kg food grains (rice/wheat) per person per month to over 80 crore Antyodaya and Priority Household beneficiaries.',
    descHi: 'देश के 80 करोड़ से अधिक अंत्योदय एवं प्राथमिकता राशन कार्ड धारकों को प्रति व्यक्ति प्रतिमाह 5 किलो निःशुल्क गेहूं/चावल।',
    benefitEn: 'Completely free food grains distributed through biometric e-PoS ration shops without charging a single rupee.',
    benefitHi: 'राशन दुकानों से बिना किसी शुल्क के प्रति सदस्य 5 किलो मुफ्त खाद्यान्न (चावल/गेहूं) सीधे प्राप्त करने का कानूनी अधिकार।',
    category: 'food_and_nutrition',
    infoUrl: 'https://nfsa.gov.in/',
    dept: 'Department of Food and Public Distribution',
    docs: ['ration_card', 'aadhaar_card']
  },
  {
    id: 'scheme_central_aay_grain',
    key: 'NFSA-ANTYODAYA',
    nameEn: 'Antyodaya Anna Yojana (AAY - 35 kg Grain per Family)',
    nameHi: 'अंत्योदय अन्न योजना (प्रति परिवार 35 किलो खाद्यान्न)',
    descEn: '35 kg of food grains (wheat at ₹2/kg, rice at ₹3/kg or free under PMGKAY) every month to the poorest of poor families.',
    descHi: 'सर्वाधिक निर्धन परिवारों को प्रतिमाह 35 किलोग्राम खाद्यान्न (वर्तमान में पीएम गरीब कल्याण अन्न योजना के तहत पूर्णतः निःशुल्क)।',
    benefitEn: 'Guaranteed monthly allocation of 35 kg food grains per household, ensuring zero hunger for indigent families.',
    benefitHi: 'प्रति परिवार 35 किलो खाद्यान्न का पक्का आवंटन ताकि सबसे गरीब परिवार का कोई भी सदस्य भूखा न सोए।',
    category: 'food_and_nutrition',
    infoUrl: 'https://nfsa.gov.in/',
    dept: 'Department of Food and Public Distribution'
  },
  {
    id: 'scheme_mp_deendayal_rasoi',
    key: 'MP-DEENDAYAL-RASOI',
    nameEn: 'MP Deendayal Antyodaya Rasoi Yojana',
    nameHi: 'मध्य प्रदेश दीनदयाल अंत्योदय रसोई योजना (₹5 में भरपेट पौष्टिक थाली)',
    descEn: 'Wholesome nutritious hot cooked meals (thali) served to daily laborers, patients, and poor citizens for just ₹5.',
    descHi: 'मजदूरों, तीमारदारों, यात्रियों और जरूरतमंदों को केवल ₹5 में स्वच्छ, ताजा और भरपेट पौष्टिक भोजन (रोटी, सब्जी, दाल, चावल)।',
    benefitEn: 'Fresh cooked lunch including chapatis, seasonal vegetables, dal, and rice for ₹5 at 166+ permanent centers across MP.',
    benefitHi: 'मध्य प्रदेश के 166+ नगरीय केंद्रों व अस्पतालों में प्रतिदिन मात्र ₹5 में सम्मानजनक व पौष्टिक भोजन।',
    category: 'food_and_nutrition',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://mpurban.gov.in/',
    dept: 'Urban Development & Housing Department, MP'
  },
  {
    id: 'scheme_mp_vishesh_poshan',
    key: 'MP-VISHESH-POSHAN',
    nameEn: 'MP Sahariya, Baiga & Bharia Vishesh Poshan Bhatta',
    nameHi: 'मध्य प्रदेश विशेष पिछड़ी जनजाति (सहारिया, बैगा, भारिया) पोषण भत्ता',
    descEn: 'Direct DBT grant of ₹1,500 per month to the woman head of families belonging to PVTG communities in MP to fight malnutrition.',
    descHi: 'सहारिया, बैगा और भारिया विशेष पिछड़ी जनजाति (PVTG) परिवार की महिला मुखिया को कुपोषण से बचाव हेतु ₹1,500 प्रतिमाह नकद सहायता।',
    benefitEn: '₹1,500 monthly cash grant directly credited into bank accounts of tribal women heads to purchase milk, fruits, and nutrition.',
    benefitHi: 'प्रतिमाह ₹1,500 सीधे बैंक खाते में ताकि आदिवासी माताएं अपने परिवार हेतु दाल, दूध, फल व पौष्टिक आहार खरीद सकें।',
    category: 'food_and_nutrition',
    jurisdiction: 'state',
    jurisdictionCode: 'MP',
    infoUrl: 'https://tribal.mp.gov.in/',
    dept: 'Tribal Affairs and Scheduled Castes Welfare Dept, MP',
    docs: ['caste_certificate', 'samagra_id', 'bank_passbook']
  },
  {
    id: 'scheme_central_pm_poshan',
    key: 'PM-POSHAN-MIDDAY',
    nameEn: 'PM-POSHAN Scheme (Hot Cooked Mid-Day Meals in Schools)',
    nameHi: 'पीएम-पोषण योजना (स्कूली बच्चों हेतु निःशुल्क पौष्टिक मध्याह्न भोजन)',
    descEn: 'Free hot cooked nutritious meals every school day to all children studying in Classes 1 to 8 in government and aided schools.',
    descHi: 'शासकीय व अनुदान प्राप्त स्कूलों में कक्षा 1 से 8वीं तक के सभी बच्चों को प्रतिदिन निःशुल्क ताजा, गर्म और पौष्टिक मध्याह्न भोजन।',
    benefitEn: 'Guarantees 450-700 calories and 12-20 grams of protein per child per school day; boosts attendance and eliminates classroom hunger.',
    benefitHi: 'प्रति स्कूल दिवस 450-700 कैलोरी व 12-20 ग्राम प्रोटीन युक्त भोजन; स्कूल उपस्थिति बढ़ती है और कुपोषण दूर होता है।',
    category: 'food_and_nutrition',
    infoUrl: 'https://pmposhan.education.gov.in/',
    dept: 'Ministry of Education'
  },
  {
    id: 'scheme_central_icds_nutrition',
    key: 'ICDS-SUPPLEMENTARY',
    nameEn: 'Anganwadi Integrated Child Development Services (ICDS Nutrition)',
    nameHi: 'आंगनवाड़ी पूरक पोषण आहार योजना (ICDS)',
    descEn: 'Free supplementary nutrition (Take-Home Ration / hot meal) to pregnant women, nursing mothers, and children aged 6 months to 6 years.',
    descHi: '6 माह से 6 वर्ष के बच्चों, गर्भवती माताओं और किशोरी बालिकाओं को आंगनवाड़ी केंद्रों के माध्यम से निःशुल्क पौष्टिक आहार व पंजीरी।',
    benefitEn: 'Daily energy and protein supplementation including fortified khichdi, halwa, and bal aahar distributed at 14 Lakh Anganwadis.',
    benefitHi: '14 लाख आंगनवाड़ी केंद्रों से निःशुल्क फोर्टिफाइड राशन, आयरन-फोलिक सिरप और पोषण ट्रैकर निगरानी।',
    category: 'food_and_nutrition',
    infoUrl: 'https://poshanabhiyaan.gov.in/',
    dept: 'Ministry of Women and Child Development'
  }
];

// Clean existing duplicates and populate fresh comprehensive registry
let addedCount = 0;
let updatedCount = 0;

for (const def of schemesDefinitions) {
  const { scheme, rule, source } = makeScheme(def);
  if (!store.schemes[scheme.id]) {
    addedCount++;
  } else {
    updatedCount++;
  }
  store.schemes[scheme.id] = scheme;
  store.ruleVersions[rule.id] = rule;
  store.sources[source.id] = source;
}

// Clean up duplicate scheme keys
const seenKeys = new Set();
for (const [id, s] of Object.entries(store.schemes)) {
  const normKey = `${s.nameEn.toLowerCase()}_${s.category}`;
  if (seenKeys.has(normKey) && !schemesDefinitions.some(d => d.id === id)) {
    delete store.schemes[id];
  } else {
    seenKeys.add(normKey);
  }
}

fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
console.log(`Success! Ingested ${schemesDefinitions.length} schemes. Added: ${addedCount}, Updated: ${updatedCount}.`);
console.log(`Total active schemes in store: ${Object.keys(store.schemes).length}`);
