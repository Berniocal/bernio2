// Real browser checks. Run with Playwright installed; no production Teacher requests.
// Serve the repository over HTTP, then node browser-smoke.cjs http://localhost:8000/test/fx-500/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 let passed=0;
 try{
 for(const viewport of [{width:360,height:720},{width:393,height:873},{width:320,height:480}]){
  const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const key=k=>page.locator('button[data-key='+JSON.stringify(k)+']').tap();
  const seq=async ks=>{for(const k of ks)await key(k);};
  const value=()=>page.locator('#value').getAttribute('aria-label');
  const geo=()=>page.evaluate(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x,r.y,r.width,r.height];};return {calc:rect('.calc'),lcd:rect('.lcd'),key:rect('[data-key="="]'),height:document.documentElement.clientHeight};});
  const check=async(name,fn)=>{await fn();passed++;console.log(viewport.width+'x'+viewport.height+' '+name);};
  await page.goto(process.argv[2]||'http://localhost:8000/test/fx-500/',{waitUntil:'domcontentloaded'});
  await check('38 keys and initial LCD',async()=>{assert.equal(await page.locator('button[data-key]').count(),38);assert.equal(await value(),'0');assert.equal(await page.locator('#value svg').count(),1);});
  const initial=await geo();
  await check('arithmetic',async()=>{await seq(['2','+','3','*','4','=']);assert.equal(await value(),'14');});
  await check('scientific exponent',async()=>{await seq(['ac','1','exp','9','9','=']);assert.equal(await value(),'1E99');assert.equal(await page.locator('#value svg').count(),1);});
  await check('fraction',async()=>{await seq(['ac','2','frac','1','frac','3','=']);assert.equal(await value(),'2┘1┘3');});
  await check('QUAD',async()=>{await seq(['mode','1','2','mplus','1','mplus','1','0','neg','mplus']);assert.equal(await value(),'2');await key('mplus');assert.equal(await value(),'−2┘1┘2');});
  await check('fixed geometry',async()=>{const after=await geo();for(const k of ['calc','lcd','key'])for(let i=0;i<4;i++)assert.ok(Math.abs(initial[k][i]-after[k][i])<1.5,k+' moved');assert.ok(Math.abs(after.calc[3]-after.height)<2);});
  await check('no horizontal overflow or overlapping legends',async()=>{const problems=await page.evaluate(()=>{let p=[];for(const b of document.querySelectorAll('button[data-key]')){const r=b.getBoundingClientRect(),m=b.querySelector('.main').getBoundingClientRect(),l=b.querySelector('.legend')?.getBoundingClientRect();if(m.left<r.left-.5||m.right>r.right+.5||m.bottom>r.bottom+.5)p.push(b.dataset.key+' main');if(l&&(l.left<r.left-.5||l.right>r.right+.5||l.bottom>m.top+.5))p.push(b.dataset.key+' legend');}return p;});assert.deepEqual(problems,[]);});
  await check('off/on',async()=>{await key('off');assert.equal(await value(),'');await key('ac');assert.notEqual(await value(),'');});
  assert.deepEqual(errors,[]);await ctx.close();
 }
 console.log(passed+' real browser checks passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
