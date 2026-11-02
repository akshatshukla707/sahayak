// Conservative robots policy: apply matching wildcard and named-agent restrictions.
function robotsAllowed(text, pathname) {
  let agents = [], rulesStarted = false, applicable = false;
  const rules = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.split('#')[0].trim();
    if (!line) continue;
    const split = line.indexOf(':'); if (split < 0) continue;
    const key = line.slice(0,split).trim().toLowerCase(), value = line.slice(split+1).trim();
    if (key === 'user-agent') {
      if (rulesStarted) { agents=[];rulesStarted=false; }
      agents.push(value.toLowerCase());
      applicable=agents.some(a => a==='*'||a.includes('sahayak')||a.includes('firecrawl'));
    } else if (key==='disallow'||key==='allow') {
      rulesStarted=true;
      if (applicable && value) rules.push({allow:key==='allow',value});
    }
  }
  const hits=rules.filter(r=> {
    const end=r.value.endsWith('$');const value=end?r.value.slice(0,-1):r.value;
    const pattern=value.split('*').map(p=>p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('.*');
    return new RegExp('^'+pattern+(end?'$':'')).test(pathname);
  }).sort((a,b)=>b.value.length-a.value.length||Number(b.allow)-Number(a.allow));
  return !hits.length||hits[0].allow;
}
module.exports={robotsAllowed};
