// Run after npm run build. Optional PLAYWRIGHT_MODULE resolves an external test installation.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { spawn, execFileSync } = require('node:child_process');
const { mkdirSync } = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const {randomBytes}=require('node:crypto');
const staffKey=randomBytes(32).toString('hex');
const port = 3111, base = `http://localhost:${port}`;
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next','start','-p',String(port)], {cwd:process.cwd(),stdio:'pipe',env:{...process.env,SESSION_SECRET:randomBytes(32).toString('hex'),ADMIN_ACCESS_KEY:staffKey,FIRECRAWL_API_KEY:''}});
const output = process.env.BROWSER_OUTPUT || path.join(process.env.TEMP || '.', 'opencode', 'sahayak-browser');
mkdirSync(output,{recursive:true});
let browser;
(async()=>{
  let started=false;
  for(let i=0;i<50;i++){try{const r=await fetch(base);if(r.ok){started=true;break;}}catch{} await new Promise(r=>setTimeout(r,300));}
  assert.ok(started,'Test server started');
  browser=await chromium.launch({channel:'chrome',headless:true});
  const page=await browser.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const width of [1440,1280,1024,768,390,360]) {
    await page.setViewportSize({width,height:900});
    if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)) console.log(await page.evaluate(()=>Array.from(document.querySelectorAll('main *')).filter(e=>e.getBoundingClientRect().right>innerWidth).map(e=>({tag:e.tagName,classes:e.className,width:e.getBoundingClientRect().width,text:e.textContent.slice(0,60)})).slice(0,20)));
    for(const route of ['/','/assistant','/schemes','/staff']) {
      await page.goto(base+route);await page.waitForLoadState('networkidle');
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
      assert.equal(overflow,false,`${route} no horizontal overflow at ${width}`);
    }
    await page.goto(base);await page.waitForLoadState('networkidle');
    await page.screenshot({path:path.join(output,`landing-${width}.png`),fullPage:true});
  }
  await page.setViewportSize({width:1280,height:1000});
  await page.goto(base+'/assistant');
  await page.getByRole('textbox',{name:'Your question'}).fill('Based on my profile: is_farmer: false, age: 12, annual_income: 50000. What schemes am I eligible for?');
  const initialAssistantCount=await page.getByRole('article',{name:'SAHAYAK',exact:true}).count();
  await page.getByRole('button',{name:'Send message',exact:true}).click();
  await page.waitForFunction(n=>document.querySelectorAll('article[aria-label="SAHAYAK"]').length>n,initialAssistantCount);
  await page.waitForFunction(() => document.querySelector('[role="log"]')?.getAttribute('aria-busy') !== 'true');
  assert.ok(!(await page.getByRole('article',{name:'SAHAYAK',exact:true}).last().innerText()).includes('PM-KISAN'));
  assert.equal(await page.getByText('Suggested questions:',{exact:true}).count(),0);
  async function send(text) {
    const count=await page.getByRole('article',{name:'SAHAYAK',exact:true}).count();
    await page.getByRole('textbox',{name:'Your question'}).fill(text);
    await page.getByRole('button',{name:'Send message',exact:true}).click();
    await page.waitForFunction(n=>document.querySelectorAll('article[aria-label="SAHAYAK"]').length>n,count);
    return page.getByRole('article',{name:'SAHAYAK',exact:true}).last().innerText();
  }
  const students=await send('Show me benefits for students');
  assert.ok(!students.includes('PM-KISAN'));
  assert.match(students,/scholar|student|education|विद्यालय/i);
  await page.goto(base+'/schemes');
  await page.waitForLoadState('networkidle');
  const detailLink=page.locator('a[href^="/schemes/"]').filter({hasText:/View|देखें|Criteria|शर्तें/}).first();
  await detailLink.click();
  await page.waitForLoadState('networkidle');
  const signInLink=page.locator('a[href="/login?mode=register"]').first();
  if (await signInLink.count()) {
    await signInLink.click();
    await page.waitForURL('**/login*');
    assert.equal(new URL(page.url()).pathname,'/login');
    assert.equal(new URL(page.url()).searchParams.get('mode'),'register');
    assert.equal(await page.getByRole('button',{name:'Create account',exact:true}).getAttribute('aria-pressed'),'true');
  }
  await page.goto(base+'/register');
  await page.waitForURL('**/login?mode=register');
  assert.equal(await page.getByRole('button',{name:'Create account',exact:true}).getAttribute('aria-pressed'),'true');
  await page.goto(base+'/assistant');
  await page.waitForLoadState('networkidle');
  const docs=await send('What documents do I need?');
  assert.match(docs,/documents/i);
  const link=await send('Give me the application link');
  assert.match(link,/https:\/\//);
  await page.reload();
  await page.getByRole('article',{name:'SAHAYAK',exact:true}).first().waitFor();
  assert.ok(await page.getByRole('article',{name:'SAHAYAK',exact:true}).count()>=4);
  await page.screenshot({path:path.join(output,'chat-desktop.png'),fullPage:true});
  await page.setViewportSize({width:360,height:800});
  await page.screenshot({path:path.join(output,'chat-mobile.png'),fullPage:true});
  await page.getByRole('button',{name:'New chat',exact:true}).click();
  assert.equal(await page.getByRole('article',{name:'SAHAYAK',exact:true}).count(),1);
  assert.match(await page.getByRole('article',{name:'SAHAYAK',exact:true}).first().innerText(),/What kind of government support|किस तरह की सरकारी सहायता/);
  await page.goto(base+'/admin');await page.waitForURL('**/staff');
  const denied=await fetch(base+'/api/admin/sources',{headers:{'x-sahayak-role':'admin'}});
  assert.equal(denied.status,403,'Role header cannot grant admin access');
  const updates=await(await fetch(base+'/api/knowledge/updates')).json();assert.ok(Array.isArray(updates.updates));
  await page.getByLabel('Access key').fill(staffKey);
  await page.getByRole('button',{name:'Sign in',exact:true}).click();
  await page.waitForURL('**/admin');
  await page.getByRole('heading',{name:'Knowledge & verification'}).waitFor();
  const sourceState=await page.evaluate(async()=>{const r=await fetch('/api/admin/sources');return {status:r.status,data:await r.json()};});
  assert.equal(sourceState.status,200);
  assert.equal(sourceState.data.connected,false);
  assert.ok(sourceState.data.sources.length>0);
  for(const width of [1440,1280,1024,768,390,360]) {
    await page.setViewportSize({width,height:900});
    if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)) console.log(await page.evaluate(()=>Array.from(document.querySelectorAll('main *')).filter(e=>e.getBoundingClientRect().right>innerWidth).map(e=>({tag:e.tagName,classes:e.className,width:e.getBoundingClientRect().width,text:e.textContent.slice(0,60)})).slice(0,20)));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`Admin has no page overflow at ${width}`);
  }
  await page.setViewportSize({width:1440,height:1000});
  await page.screenshot({path:path.join(output,'admin-sources.png'),fullPage:true});
  assert.deepEqual(errors,[],'No browser JavaScript errors');
  console.log('PASS: six viewport sizes, four routes, guest regression journey, memory, documents, official link, clear chat, forged-role denial, staff sign-in and disconnected source status.');
  console.log('Screenshots:',output);
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{
  if(browser)await browser.close();
  if(process.platform==='win32'){try{execFileSync('taskkill',['/pid',String(server.pid),'/T','/F'],{stdio:'ignore'});}catch{}}
  else server.kill();
});
