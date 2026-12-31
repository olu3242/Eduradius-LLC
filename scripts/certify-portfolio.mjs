import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { mkdir } from 'node:fs/promises';

const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const origin = 'http://127.0.0.1:18349';
// Do not load any production environment or run write-side workflows.
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','18349'], {
  env: { PATH: process.env.PATH, HOME: process.env.HOME, NODE_ENV: 'production', NEXT_TELEMETRY_DISABLED: '1' },
  stdio: ['ignore','inherit','inherit']
});
let browser;
try {
  for(let i=0;i<90;i++){
    try { if((await fetch(origin)).ok) break; } catch {}
    if(i===89) throw Error('Local certification server unavailable');
    await delay(1000);
  }
  browser = await chromium.launch({headless:true});
  await mkdir('portfolio-certification',{recursive:true});
  for (const [width,height] of [[1440,900],[1024,768],[390,844],[320,720]]) {
    const page = await browser.newPage({viewport:{width,height}, reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror', error=>errors.push(error.message));
    await page.goto(origin+'/#portfolio', {waitUntil:'domcontentloaded',timeout:60000});
    const area=page.locator('#portfolio');
    const cards=area.locator('[data-portfolio-product]');
    await area.waitFor();
    await page.locator('#er-portfolio-current').waitFor();
    // Site data may use a credential-free fallback; do not await unrelated network idleness.
    await page.waitForFunction(()=>Array.from(document.scripts).some(s=>s.src.includes('/_next/')) && document.querySelector('[data-portfolio-product]') !== null);
    await page.waitForFunction(()=>document.querySelector('.er-connection')?.textContent?.includes('Retry connection'),{},{timeout:12000}).catch(()=>{});
    assert.equal(await cards.count(),5);
    assert.deepEqual(await cards.evaluateAll(items=>items.map(x=>x.dataset.portfolioProduct)),['fido','cybergents','assurapay','ziplogistics','revstax']);
    assert.equal(await area.locator('.er-portfolio-stream-track span').count(),5);
    assert.equal(await area.locator('[data-portfolio-count]').innerText(),'01 / 5');
    assert.ok((await area.locator('.er-section-heading').innerText()).includes('Commercial availability is not implied.'));
    assert.equal(await page.locator('#er-portfolio-current').innerText(),'Fido');
    assert.equal(await area.getByRole('button',{name:'Pause product rotation'}).count(),0);
    assert.equal(await area.getByRole('button',{name:'Previous product'}).isDisabled(),true);
    await area.getByRole('button',{name:'Next product'}).click();
    await page.waitForFunction(()=>document.querySelector('#er-portfolio-current')?.textContent==='Cybergents');
    await area.getByRole('button',{name:'Previous product'}).click();
    await page.waitForFunction(()=>document.querySelector('#er-portfolio-current')?.textContent==='Fido');
    await cards.last().click();
    await page.waitForFunction(()=>document.querySelector('#er-portfolio-current')?.textContent==='RevStaX');
    assert.equal(await area.getByRole('button',{name:'Next product'}).isDisabled(),true);
    assert.equal(await cards.last().getAttribute('aria-pressed'),'true');
    assert.equal(await area.locator('[data-portfolio-count]').innerText(),'05 / 5');
    assert.equal(await area.locator('.er-portfolio-spotlight img').getAttribute('src'),'/brand/portfolio/revstax.svg');
    assert.equal(await area.locator('.er-portfolio-grid img').count(),5);
    assert.deepEqual(await area.locator('.er-portfolio-grid img').evaluateAll(images=>images.map(img=>img.getAttribute('src'))),['/brand/portfolio/fido.png','/brand/portfolio/cybergents.svg','/brand/portfolio/assurapay.png','/brand/portfolio/ziplogistics.svg','/brand/portfolio/revstax.svg']);
    const loaded=await area.locator('img').evaluateAll(async images=>{
      images.forEach(img=>img.loading='eager');
      await Promise.all(images.map(img=>img.decode().catch(()=>null)));
      return images.length===6 && images.every(img=>img.complete && img.naturalWidth>0);
    });
    assert.equal(loaded,true,'original assets load');
    for(const card of await cards.all()) await card.scrollIntoViewIfNeeded();
    assert.ok(await cards.evaluateAll(items=>items.every(item=>getComputedStyle(item).animationName==='none')),'reduced motion');
    await area.locator('.er-portfolio-grid').screenshot({path:'portfolio-certification/'+width+'-gallery-light.png'});
    const layout=await page.evaluate(()=>({
      pageWidth:document.documentElement.scrollWidth,
      viewport:window.innerWidth,
      sectionWidth:document.querySelector('#portfolio').scrollWidth,
      sectionClient:document.querySelector('#portfolio').clientWidth
    }));
    assert.ok(layout.pageWidth<=layout.viewport+1,JSON.stringify(layout));
    assert.ok(layout.sectionWidth<=layout.sectionClient+1,JSON.stringify(layout));
    await page.getByRole('button',{name:'Switch to dark theme'}).click();
    assert.equal(await page.locator('.er-site').getAttribute('data-theme'),'dark');
    await page.locator('#portfolio').scrollIntoViewIfNeeded();
    await page.screenshot({path:'portfolio-certification/'+width+'-dark.png'});
    await page.getByRole('button',{name:'Switch to light theme'}).click();
    if(width<=390){
      await page.getByRole('button',{name:'Open navigation'}).click();
      await page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('link',{name:'Portfolio'}).click();
      await page.getByRole('navigation',{name:'Mobile navigation'}).waitFor({state:'hidden'});
    } else {
      const nav=page.getByRole('navigation',{name:'Main navigation'});
      if(await nav.isVisible()) await nav.getByRole('link',{name:'Portfolio'}).click();
    }
    await cards.nth(3).click();
    await page.waitForFunction(()=>document.querySelector('#er-portfolio-current')?.textContent==='Ziplogistics');
    assert.equal(await area.locator('.er-portfolio-spotlight img').getAttribute('src'),'/brand/portfolio/ziplogistics.svg');
    await area.getByRole('button',{name:'Discuss this initiative'}).click();
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.locator('#contact').getByRole('button',{name:'Continue to your details'}).click();
    await page.locator('#briefing-scope').waitFor();
    const context=await page.locator('#contact').evaluate(root=>root.innerText+' '+Array.from(root.querySelectorAll('input,textarea')).map(x=>x.value).join(' '));
    assert.ok(context.includes('Portfolio initiative: Ziplogistics'),'briefing scope');
    assert.deepEqual(errors,[]);
    console.log('PASS responsive / assets / manual controls / theme / navigation / briefing:',width,height);
    await page.close();
  }
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
  await page.goto(origin+'/#portfolio',{waitUntil:'domcontentloaded',timeout:60000});
  await page.getByRole('button',{name:'Pause product rotation'}).waitFor();
  await page.locator('.er-portfolio-spotlight').scrollIntoViewIfNeeded();
  await page.mouse.move(0,0);
  await page.waitForFunction(()=>document.querySelector('#er-portfolio-current')?.textContent==='Cybergents',{},{timeout:12000});
  await page.getByRole('button',{name:'Pause product rotation'}).click();
  await page.mouse.move(0,0);
  const stopped=await page.locator('#er-portfolio-current').innerText();
  await delay(6600);
  assert.equal(await page.locator('#er-portfolio-current').innerText(),stopped);
  await page.getByRole('button',{name:'Play product rotation'}).click();
  await page.mouse.move(0,0);
  await page.waitForFunction(previous=>document.querySelector('#er-portfolio-current')?.textContent!==previous,stopped,{timeout:12000});
  console.log('PASS automatic spotlight, pause and resume');
  const gallery=page.locator('.er-portfolio-grid');
  for (const card of await gallery.locator('[data-portfolio-product]').all()) await card.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.querySelectorAll('#portfolio .er-portfolio-card-revealed').length===5);
  const delays=await gallery.locator('[data-portfolio-product]').evaluateAll(items=>items.map(item=>({delay:getComputedStyle(item).animationDelay,animation:getComputedStyle(item).animationName})));
  assert.equal(new Set(delays.map(item=>item.delay)).size,5,'staggered cascade');
  assert.ok(delays.every(item=>item.animation==='er-portfolio-reveal'),'reveal animations');
  await gallery.screenshot({path:'portfolio-certification/cascade-gallery.png'});
  console.log('PASS all five cascading card reveals and distinct staggered timings');
  await page.close();
} finally {
  await browser?.close();
  server.kill('SIGTERM');
}
