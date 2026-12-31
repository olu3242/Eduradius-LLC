import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const origin = 'https://joineduradius.com';
const expected = ['fido','cybergents','assurapay','ziplogistics','revstax'];
const brands = {
  'fido.png':'f976903b8e935f326f1bf0a76335c836dd9cc702',
  'cybergents.svg':'d9bd60ade08b8c9a2c04e009870a4e0977f807e1',
  'assurapay.png':'6e3776fe3449a82bf8c233b3116df00cbd70933e',
  'ziplogistics.svg':'48f24b09e7d8af40ff9285015006069ad8c7767e',
  'revstax.svg':'9a2f2fac03a5bc1ff4b2bb6e004dbdcbffe4da4e'
};
const baselineFile=process.env.PORTFOLIO_BASELINE;
assert.ok(baselineFile,'isolated runner path required');
const resultDir='portfolio-live-certification';
function allowed(url) { const u=new URL(url);return u.protocol==='https:' && ['joineduradius.com','www.joineduradius.com'].includes(u.hostname); }
async function get(path) {
  const response=await fetch(origin+path,{cache:'no-store',signal:AbortSignal.timeout(20000)});
  assert.ok(allowed(response.url),'unexpected redirect');
  return response;
}
function canonical(value){if(Array.isArray(value))return value.map(canonical);if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]));return value;}
async function publicProjection(){
  const response=await get('/api/site');
  assert.equal(response.status,200,'public site read API status');
  const json=await response.json();
  assert.ok(Object.hasOwn(json,'data'),'public read contract');
  return {status:response.status,sha256:createHash('sha256').update(JSON.stringify(canonical(json.data))).digest('hex'),hasData:json.data!==null};
}
async function homepage(){
  const r=await get('/');
  assert.equal(r.status,200,'homepage status');
  return await r.text();
}
if(process.argv[2]==='baseline'){
  const publicState=await publicProjection();
  const html=await homepage();
  for(const id of ['about','approach','capabilities','teaming','insights','readiness-kit','contact'])assert.ok(html.includes('id="'+id+'"'),'existing '+id);
  await writeFile(baselineFile,JSON.stringify(publicState));
  console.log('PASS baseline: homepage 200, existing sections present, public site API 200; data digest captured without retaining content');
  process.exit(0);
}
assert.equal(process.argv[2],'verify');
const before=JSON.parse(await readFile(baselineFile,'utf8'));
console.log('Waiting for the approved portfolio at the public production domain');
let appeared=false;
for(let i=0;i<90;i++){
  try {
    const html=await homepage();
    if(expected.every(id=>html.includes('data-portfolio-product="'+id+'"')) && !html.includes('data-portfolio-product="i-way"') && !html.includes('data-portfolio-product="foodify"')){appeared=true;break;}
  } catch(error){ if(i===89)throw error; }
  await delay(4000);
}
assert.ok(appeared,'approved portfolio did not reach the public domain');
console.log('PASS the exact five approved products are served at joineduradius.com');
const after=await publicProjection();
assert.deepEqual(after,before,'public site read data changed during release; investigate before altering anything');
console.log('PASS production public read API 200 and unchanged public data digest');
for(const [filename,sha] of Object.entries(brands)){
  const response=await get('/brand/portfolio/'+filename);
  assert.equal(response.status,200,filename);
  const data=Buffer.from(await response.arrayBuffer());
  assert.equal(createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex'),sha,filename+' original bytes');
}
console.log('PASS all five original logo files match certified Git bytes');
const kit=await get('/resources/eduradius-ai-readiness-kit.pdf');
assert.equal(kit.status,200,'existing readiness kit remains accessible');
assert.ok((kit.headers.get('content-type')||'').includes('pdf'),'readiness kit PDF');
console.log('PASS existing readiness kit download is accessible');
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({headless:true});
await mkdir(resultDir,{recursive:true});
try{
  for(const [width,height] of [[1440,900],[1024,768],[390,844],[320,720]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    // Live verification is read-only. Never send a form, invoke a write API or sign in.
    await page.route('**/*',route=>['GET','HEAD','OPTIONS'].includes(route.request().method())?route.continue():route.abort());
    await page.goto(origin+'/#portfolio',{waitUntil:'domcontentloaded',timeout:60000});
    assert.ok(allowed(page.url()),'live domain');
    const area=page.locator('#portfolio'),cards=area.locator('[data-portfolio-product]');
    await area.waitFor();
    await page.locator('.er-connection').waitFor({state:'hidden',timeout:20000});
    assert.equal(await cards.count(),5);
    assert.deepEqual(await cards.evaluateAll(items=>items.map(x=>x.dataset.portfolioProduct)),expected);
    for(const id of ['about','approach','capabilities','teaming','insights','readiness-kit','contact'])assert.equal(await page.locator('#'+id).count(),1,id);
    assert.ok(await page.locator('a[href="/workspace"]').count()>0,'existing workspace links');
    assert.equal(await area.getByRole('button',{name:'Pause product rotation'}).count(),0);
    const labels=['Fido','Cybergents','AssuraPay','Ziplogistics','RevStaX'];
    for(let i=0;i<5;i++){
      await cards.nth(i).click();
      await page.waitForFunction(name=>document.querySelector('#er-portfolio-current')?.textContent===name,labels[i]);
      assert.equal(await cards.nth(i).getAttribute('aria-pressed'),'true');
    }
    assert.equal(await area.getByRole('button',{name:'Next product'}).isDisabled(),true);
    await area.getByRole('button',{name:'Previous product'}).click();
    await page.waitForFunction(()=>document.querySelector('#er-portfolio-current')?.textContent==='Ziplogistics');
    await area.getByRole('button',{name:'Next product'}).click();
    await page.waitForFunction(()=>document.querySelector('#er-portfolio-current')?.textContent==='RevStaX');
    const loaded=await area.locator('img').evaluateAll(async items=>{items.forEach(x=>x.loading='eager');await Promise.all(items.map(x=>x.decode().catch(()=>null)));return items.length===6&&items.every(x=>x.complete&&x.naturalWidth>0);});
    assert.ok(loaded,'original images rendered');
    for(const card of await cards.all())await card.scrollIntoViewIfNeeded();
    assert.ok(await cards.evaluateAll(items=>items.every(x=>getComputedStyle(x).animationName==='none')),'reduced motion');
    const sizes=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,section:document.querySelector('#portfolio').scrollWidth,client:document.querySelector('#portfolio').clientWidth}));
    assert.ok(sizes.width<=sizes.viewport+1&&sizes.section<=sizes.client+1,JSON.stringify(sizes));
    await area.locator('.er-portfolio-grid').screenshot({path:resultDir+'/'+width+'-gallery.png'});
    await page.getByRole('button',{name:'Switch to dark theme'}).click();
    assert.equal(await page.locator('.er-site').getAttribute('data-theme'),'dark');
    await area.locator('.er-portfolio-spotlight').screenshot({path:resultDir+'/'+width+'-dark-spotlight.png'});
    await page.getByRole('button',{name:'Switch to light theme'}).click();
    if(width<=390){
      await page.getByRole('button',{name:'Open navigation'}).click();
      await page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('link',{name:'Portfolio'}).click();
      await page.getByRole('navigation',{name:'Mobile navigation'}).waitFor({state:'hidden'});
    }else{
      const nav=page.getByRole('navigation',{name:'Main navigation'});
      if(await nav.isVisible())await nav.getByRole('link',{name:'Portfolio'}).click();
    }
    // Regression checks for existing approach and insights controls.
    await page.getByRole('tab',{name:/Assess/}).click();
    assert.equal(await page.getByRole('tab',{name:/Assess/}).getAttribute('aria-selected'),'true');
    const strategy=page.locator('#insights').getByRole('button',{name:'Strategy',exact:true});
    await strategy.click();
    assert.equal(await strategy.getAttribute('aria-pressed'),'true');
    await cards.nth(3).click();
    await area.getByRole('button',{name:'Discuss this initiative'}).click();
    await page.locator('#contact').getByRole('button',{name:'Continue to your details'}).click();
    await page.locator('#briefing-scope').waitFor();
    assert.ok((await page.locator('#briefing-scope').inputValue()).includes('Portfolio initiative: Ziplogistics'),'initiative briefing prefill');
    assert.deepEqual(errors,[],'browser runtime exceptions');
    console.log('PASS live responsive, logos, five selections, playback controls, themes, navigation, existing lifecycle and insights, read-only briefing prefill:',width,height);
    await page.close();
  }
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
  await page.route('**/*',route=>['GET','HEAD','OPTIONS'].includes(route.request().method())?route.continue():route.abort());
  await page.goto(origin+'/#portfolio',{waitUntil:'domcontentloaded',timeout:60000});
  await page.getByRole('button',{name:'Pause product rotation'}).waitFor();
  await page.locator('.er-portfolio-spotlight').scrollIntoViewIfNeeded();
  await page.mouse.move(0,0);
  await page.waitForFunction(()=>document.querySelector('#er-portfolio-current')?.textContent==='Cybergents',{},{timeout:18000});
  await page.getByRole('button',{name:'Pause product rotation'}).click();
  await page.mouse.move(0,0);
  const stopped=await page.locator('#er-portfolio-current').innerText();
  await delay(6600);
  assert.equal(await page.locator('#er-portfolio-current').innerText(),stopped);
  await page.getByRole('button',{name:'Play product rotation'}).click();
  await page.mouse.move(0,0);
  await page.waitForFunction(previous=>document.querySelector('#er-portfolio-current')?.textContent!==previous,stopped,{timeout:18000});
  const gallery=page.locator('.er-portfolio-grid');
  for(const card of await gallery.locator('[data-portfolio-product]').all())await card.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.querySelectorAll('#portfolio .er-portfolio-card-revealed').length===5);
  const motions=await gallery.locator('[data-portfolio-product]').evaluateAll(items=>items.map(x=>({delay:getComputedStyle(x).animationDelay,name:getComputedStyle(x).animationName})));
  assert.equal(new Set(motions.map(x=>x.delay)).size,5);assert.ok(motions.every(x=>x.name==='er-portfolio-reveal'));
  console.log('PASS live automatic spotlight pause/resume and five staggered cascading animations');
  await page.close();
  const finalRead=await publicProjection();
  assert.deepEqual(finalRead,before,'public read data changed during test');
  console.log('PASS final public site API response matches baseline; no write requests executed');
  await writeFile(resultDir+'/result.json',JSON.stringify({url:origin,expectedProducts:expected,viewports:[1440,1024,390,320],publicReadStatus:200,publicProjectionUnchanged:true,originalLogoBytes:true,writeRequests:'blocked',result:'PASS'},null,2));
}finally{await browser.close();}
