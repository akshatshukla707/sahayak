// Integration checks against the real production server and an isolated temporary data store.
const assert=require('node:assert/strict');
const {spawn,execFileSync}=require('node:child_process');
const {mkdtempSync,readFileSync,mkdirSync}=require('node:fs');
const path=require('node:path');
const {randomBytes,createHash}=require('node:crypto');
const root=path.join(process.env.TEMP || '.', 'opencode');mkdirSync(root,{recursive:true});
const dir=mkdtempSync(path.join(root,'sahayak-auth-'));const dataPath=path.join(dir,'test-store.json');
const base='http://localhost:3113';let server,browser;
const env={...process.env,DATA_STORE_PATH:dataPath,SESSION_SECRET:randomBytes(32).toString('hex'),ADMIN_ACCESS_KEY:randomBytes(32).toString('hex')};
async function start(){server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-p','3113'],{cwd:process.cwd(),env,stdio:'ignore'});for(let i=0;i<60;i++){try{if((await fetch(base)).ok)return;}catch{}await new Promise(r=>setTimeout(r,250));}throw Error('Server failed to start');}
function stop(){if(!server)return;try{execFileSync('taskkill',['/pid',String(server.pid),'/T','/F'],{stdio:'ignore'});}catch{}server=null;}
async function api(url,method='GET',body,cookie,origin=base){const r=await fetch(base+url,{method,headers:{'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{}),...(origin?{Origin:origin}:{})},body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0],headers:r.headers};}
const password='Citizen-test-'+randomBytes(16).toString('hex');
(async()=>{
 await start();
 assert.equal((await api('/api/auth/register','POST',{name:'Missing consent',email:'missing@example.test',password})).status,400);
 const a=await api('/api/auth/register','POST',{name:'Asha Test',email:'asha@example.test',password,consent:true});
 assert.equal(a.status,201);assert.equal(a.data.user.role,'citizen');assert.deepEqual(a.data.profile.facts,{});assert.ok(a.cookie);assert.match(a.headers.get('set-cookie'),/HttpOnly/i);assert.match(a.headers.get('set-cookie'),/SameSite=lax/i);
 const b=await api('/api/auth/register','POST',{name:'Bina Test',email:'bina@example.test',password,consent:true});assert.equal(b.status,201);
 const pa=a.data.profile.id,pb=b.data.profile.id;
 const privateUrls=[`/api/citizen/profile?profileId=${pa}`,`/api/documents?profileId=${pa}`,`/api/applications?profileId=${pa}`,`/api/citizen/household?profileId=${pa}`,`/api/privacy/export?profileId=${pa}`,`/api/schemes?profileId=${pa}`,`/api/notifications?userId=${a.data.user.id}`];
 for(const url of privateUrls){assert.equal((await api(url)).status,401,url+' requires sign-in');assert.equal((await api(url,'GET',undefined,b.cookie)).status,404,url+' rejects other account');}
 assert.equal((await api('/api/admin/sources','GET',undefined,a.cookie)).status,403);
 assert.equal((await api('/api/auth/login','POST',{email:'asha@example.test',password:'wrong password'})).status,401);
 assert.equal((await api('/api/auth/register','POST',{name:'Duplicate',email:'ASHA@example.test',password,consent:true})).status,409);
 assert.equal((await api('/api/citizen/profile','PUT',{profileId:pa,factKey:'age',value:21},a.cookie,'https://untrusted.example')).status,403);
 assert.equal((await api('/api/citizen/profile','PUT',{profileId:pa,factKey:'age',value:21},b.cookie)).status,404);
 const updated=await api('/api/citizen/profile','PUT',{profileId:pa,factKey:'is_farmer',value:false,provenance:'officially_verified'},a.cookie);
 assert.equal(updated.status,200);assert.equal(updated.data.fact.value,false);assert.equal(updated.data.fact.provenance,'citizen_entered');
 const doc=await api('/api/documents','POST',{profileId:pa,documentType:'income_certificate',filename:'income.pdf',sizeBytes:100,mimeType:'application/pdf'},a.cookie);
 assert.equal(doc.status,200);assert.deepEqual(doc.data.document.extractedData,{});assert.equal(doc.data.document.extractionState,'none');
 assert.equal((await api(`/api/documents?profileId=${pa}&id=${doc.data.document.id}`,'DELETE',undefined,b.cookie)).status,404);
 assert.equal((await api('/api/documents/confirm-ocr','POST',{profileId:pa,documentId:doc.data.document.id,confirmedFacts:{age:21}},b.cookie)).status,404);
 assert.equal((await api('/api/eligibility/assess','POST',{profileId:pa},b.cookie)).status,404);
 const member=await api('/api/citizen/household','POST',{profileId:pa,fullName:'Child Test',relationship:'child',facts:{age:12},consentConfirmed:true},a.cookie);
 assert.equal(member.status,200);
 assert.equal((await api(`/api/citizen/profile?profileId=${member.data.member.profileId}`,'GET',undefined,a.cookie)).status,200);
 assert.equal((await api(`/api/citizen/profile?profileId=${member.data.member.profileId}`,'GET',undefined,b.cookie)).status,404);
 const catalog=(await api('/api/schemes')).data.schemes;
 const app=await api('/api/applications','POST',{profileId:pa,schemeId:catalog[0].id,referenceNumber:'USER-REPORTED-TEST'},a.cookie);assert.equal(app.status,200);
 assert.equal((await api(`/api/applications/${app.data.application.id}/timeline`,'POST',{profileId:pa,stage:'under_review',titleEn:'Test'},b.cookie)).status,404);
 const persisted=JSON.parse(readFileSync(dataPath,'utf8'));const credential=persisted.credentials[a.data.user.id];
 assert.notEqual(credential.passwordHash,password);assert.ok(!JSON.stringify(persisted).includes(password));
 assert.ok(!JSON.stringify(persisted).includes(a.cookie.split('=')[1]));
 stop();await start();
 const restored=await api('/api/auth/session','GET',undefined,a.cookie);assert.equal(restored.data.user.id,a.data.user.id);assert.equal(restored.data.profile.facts.is_farmer.value,false);
 const loggedOut=await api('/api/auth/session','DELETE',undefined,a.cookie);assert.equal(loggedOut.status,200);
 assert.equal((await api('/api/auth/session','GET',undefined,a.cookie)).data.user,null);
 const login=await api('/api/auth/login','POST',{email:'ASHA@example.test',password});assert.equal(login.status,200);assert.notEqual(login.cookie,a.cookie);
 const tokenHash=createHash('sha256').update(login.cookie.split('=')[1]).digest('hex');assert.ok(JSON.parse(readFileSync(dataPath,'utf8')).citizenSessions[tokenHash]);
 assert.equal((await api(`/api/privacy/delete?profileId=${pa}`,'DELETE',undefined,b.cookie)).status,404);
 const del=await api(`/api/privacy/delete?profileId=${pa}`,'DELETE',undefined,login.cookie);assert.equal(del.status,200);
 assert.equal((await api('/api/auth/session','GET',undefined,login.cookie)).data.user,null);
 assert.equal((await api('/api/auth/login','POST',{email:'asha@example.test',password})).status,401);
 const after=JSON.parse(readFileSync(dataPath,'utf8'));assert.equal(after.credentials[a.data.user.id],undefined);assert.equal(after.profiles[member.data.member.profileId],undefined);assert.equal(after.documents[doc.data.document.id],undefined);assert.equal(after.applications[app.data.application.id],undefined);assert.ok(after.credentials[b.data.user.id]);
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const width of [1440,1280,1024,768,390,360]){await page.setViewportSize({width,height:900});await page.goto(base+'/login');await page.waitForLoadState('networkidle');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'login overflow '+width);await page.getByRole('button',{name:'Create account',exact:true}).click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'registration overflow '+width);}
 await page.getByLabel('Full name',{exact:true}).fill('Citizen Browser');await page.getByLabel('Email',{exact:true}).fill('browser@example.test');await page.getByLabel('Password',{exact:true}).fill(password);await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Create account & continue'}).click();await page.waitForURL('**/profile');await page.getByRole('heading',{name:'Add your details'}).waitFor();
 await page.getByLabel('Occupation or current situation').selectOption('student');await page.getByLabel('Age',{exact:true}).fill('21');await page.getByRole('button',{name:'Save details',exact:true}).click();await page.getByText('Your details have been saved.',{exact:true}).waitFor();
 await page.reload();await page.getByRole('heading',{name:'Add your details'}).waitFor();
 const own=await page.evaluate(async()=>{return(await fetch('/api/citizen/profile')).json();});assert.equal(own.profile.facts.occupation.value,'student');assert.equal(own.profile.facts.age.value,21);
 await page.locator('header').getByRole('button',{name:'Account',exact:true}).click();await page.getByRole('button',{name:'Clear session & sign out'}).click();await page.waitForURL(base+'/');await page.locator('header').getByRole('link',{name:'Sign in',exact:true}).click();await page.waitForURL('**/login');
 await page.getByLabel('Email',{exact:true}).fill('browser@example.test');await page.getByLabel('Password',{exact:true}).fill(password);await page.getByRole('button',{name:'Sign in to your account'}).click();await page.waitForURL('**/profile');await page.getByRole('heading',{name:'Add your details'}).waitFor();
 assert.deepEqual(errors,[]);await page.screenshot({path:path.join(dir,'citizen-profile.png'),fullPage:true});
 console.log('PASS: registration, password hashing, revocable cookies, restart persistence, profile ownership, CSRF, private API isolation, account deletion, browser sign-up/sign-in/logout/profile editing and six viewport sizes.');console.log('Isolated test artifacts:',dir);
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();stop();});
