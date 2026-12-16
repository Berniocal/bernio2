// Real browser/mobile test, intentionally independent from the production app.
// Install Playwright in a local test environment. Serve the repository over HTTP.
// node browser-smoke.cjs http://localhost:8000/
// Add --offline to test the worker, --desktop for mouse input or --narrow for 320px touch input.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const url=new URL(process.argv[2]||'http://localhost:8000/');
 const offline=process.argv.includes('--offline');
 if(offline)url.searchParams.set('offline','1');
 const browser=await chromium.launch({headless:true});
 const desktop=process.argv.includes('--desktop');
 const narrow=process.argv.includes('--narrow');
 const context=await browser.newContext(desktop?{viewport:{width:1280,height:800},deviceScaleFactor:1,isMobile:false,hasTouch:false}:{viewport:narrow?{width:320,height:640}:{width:393,height:873},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 let passed=0;
 const press=(el,options)=>desktop?el.click(options):el.tap(options);
 const tap=sel=>press(page.locator(sel));
 const key=id=>tap('#'+id);
 const num=n=>n===0?key('btn0'):tap('button[data-ins="'+n+'"]');
 const op=t=>tap('button[data-ins="'+t+'"]');
 const ac=()=>tap('[data-act="ac"]');
 const eq=()=>key('btnEq');
 const sh=()=>key('btnSHIFT');
 const menu=()=>key('btnMODE');
 const setup=async()=>{await sh();await menu();};
 const arrow=async(dir)=>{
  const el=page.locator('#btnDpad'),b=await el.boundingBox();
  const pos={left:[.12,.5],right:[.88,.5],up:[.5,.12],down:[.5,.88]}[dir];
  await press(el,{position:{x:b.width*pos[0],y:b.height*pos[1]}});
 };
 const ans=()=>page.evaluate(()=>state.ans);
 const near=async n=>assert.ok(Math.abs((await ans())-n)<1e-8);
 const check=async(name,fn)=>{await fn();passed++;console.log('PASS '+name);};
 const comp=async()=>{await menu();await num(1);await ac();};
 try{
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof state!=='undefined'&&typeof render==='function');
  await check('startup',async()=>{assert.equal(await page.locator('#ceMenu').isVisible(),false);assert.equal(await page.locator('#btnEq').count(),1);assert.deepEqual(errors,[]);});

  await check('fixed full-height viewport and stable LCD/keys',async()=>{
   await comp();
   const geometry=()=>page.evaluate(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x,r.y,r.width,r.height];};return {calc:rect('#calc'),display:rect('.display'),key:rect('#btnEq'),height:document.body.clientHeight,width:document.body.clientWidth};});
   const initial=await geometry();
   assert.ok(Math.abs(initial.calc[3]-initial.height)<=2);
   assert.ok(Math.abs(initial.calc[2]-Math.min(initial.width,440))<=2);
   await num(7);await key('btnFracKey');await num(3);await eq();
   const after=await geometry();
   for(const k of ['calc','display','key'])for(let i=0;i<4;i++)assert.ok(Math.abs(initial[k][i]-after[k][i])<1.5,k+' moved');
   await ac();const cleared=await geometry();
   for(const k of ['calc','display','key'])for(let i=0;i<4;i++)assert.ok(Math.abs(initial[k][i]-cleared[k][i])<1.5,k+' moved on AC');
  });


  await check('main labels and legends fit; paired keys share a vertical level',async()=>{
   const issues=await page.evaluate(()=>{const out=[];for(const row of document.querySelectorAll('.key-legends')){const b=row.getBoundingClientRect(),main=row.parentElement.querySelector('.main').getBoundingClientRect();for(const el of row.children){const l=el.getBoundingClientRect();if(l.right>b.right+.8||l.left<b.left-.8)out.push('legend overflow '+row.textContent);}if(b.bottom>main.top+.8)out.push('legend overlap '+row.textContent);const ls=[...row.children].map(el=>el.getBoundingClientRect());if(ls.length>1&&ls[0].right+1>ls[1].left)out.push('legend collision '+row.textContent);}
   for(const el of document.querySelectorAll('.key,.oval:not(.dpad)')){const b=el.getBoundingClientRect(),m=el.querySelector('.main');if(!m)continue;const r=m.getBoundingClientRect();if(r.left<b.left-.5||r.right>b.right+.5||m.scrollWidth>m.clientWidth+1||r.top<b.top-.5||r.bottom>b.bottom+.5)out.push('main overflow '+m.textContent);}
   for(const [a,b] of [['btnPow2','btnPow'],['btnParL','btnParR'],['btnMODE','btnOn']]){const center=id=>{const r=document.getElementById(id).querySelector('.main').getBoundingClientRect();return (r.top+r.bottom)/2;};if(Math.abs(center(a)-center(b))>1.5)out.push('not aligned '+a+' '+b);}return out;});assert.deepEqual(issues,[]);
  });

  await check('power cursor inside slots and three-stage DEL',async()=>{
   const del=()=>tap('[data-act="del"]');
   const slotCaret=()=>page.locator('#expr .ce-slot > .caret');
   const inSlot=async()=>{assert.equal(await slotCaret().count(),1);assert.ok(await slotCaret().evaluate(c=>{const a=c.getBoundingClientRect(),b=c.parentElement.getBoundingClientRect();return a.left>=b.left-.5&&a.right<=b.right+.5&&a.top>=b.top-.5&&a.bottom<=b.bottom+.5;}));};
   await ac();await key('btnPow');assert.equal(await page.locator('#expr .ce-slot').count(),2);await inSlot();
   await arrow('right');await inSlot();assert.equal(await page.locator('#expr sup .ce-slot > .caret').count(),1);
   await arrow('left');await inSlot();await num(6);await arrow('right');await num(3);await del();
   assert.equal(await page.locator('#expr .ce-slot').count(),1);await inSlot();await del();
   assert.equal(await page.locator('#expr .ce-slot').count(),2);await inSlot();await del();
   assert.equal(await page.locator('#expr .ce-power').count(),0);
   await ac();await num(6);await key('btnPow');await num(3);await del();await del();
   assert.equal(await page.locator('#expr .ce-slot').count(),2);await inSlot();await del();
   assert.equal(await page.locator('#expr .ce-power').count(),0);
  });
  await check('COMP graph and QR preserve expression; exam blocks both',async()=>{
   await comp();await key('btnALPHA');await key('btnParR');await key('btnPow2');
   const raw=await page.evaluate(()=>state.raw);
   await key('btnOptn');await num(3);await num(1);
   assert.ok(await page.locator('#ceExtra .ce-extra-graph').isVisible());
   await arrow('right');await sh();await arrow('up');await eq();
   await ac();assert.equal(await page.evaluate(()=>state.raw),raw);
   await sh();await key('btnOptn');assert.ok(await page.locator('#ceExtra .ce-extra-qr svg').isVisible());
   await page.evaluate(()=>{state.examActive=true;updateExamUI();});
   assert.equal(await page.locator('#ceExtra').isVisible(),false);
   await sh();await key('btnOptn');assert.match(await page.locator('#ceMenu').innerText(),/zakázáno/);await ac();
   await key('btnOptn');await num(3);assert.match(await page.locator('#ceMenu').innerText(),/zakázáno/);await ac();
   assert.equal(await page.locator('#ceExtra').isVisible(),false);
   await page.evaluate(()=>{state.examActive=false;updateExamUI();});
   assert.equal(await page.evaluate(()=>state.raw),raw);await ac();
  });
  await check('shared calculation import',async()=>{
   const p={v:1,d:'DEG',m:'c',a:'2+3',e:true};
   const u=new URL(url.href);u.hash='b2='+Buffer.from(JSON.stringify(p)).toString('base64url');
   await page.goto(u.href,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>state.raw==='2+3');await eq();await near(5);
   assert.equal(new URL(page.url()).hash,'');
  });
  await check('basic arithmetic',async()=>{await num(2);await op('+');await num(3);await eq();await near(5);});
  await check('fraction key stacks numerator and denominator',async()=>{
   const button=page.getByRole('button',{name:'Zlomek',exact:true});
   const box=await button.boundingBox();
   const [numerator,denominator]=await button.locator('.key-fraction rect').all();
   const [n,d,bar,legend]=await Promise.all([numerator.boundingBox(),denominator.boundingBox(),button.locator('.key-fraction path').boundingBox(),button.locator('.key-legends').boundingBox()]);
   assert.ok(n.y+n.height<bar.y&&bar.y<d.y);
   assert.ok(Math.abs(n.x-d.x)<.2&&bar.width>n.width);
   assert.ok(legend.y+legend.height<=n.y&&d.y+d.height<box.y+box.height);
  });
  await check('natural fraction numerator then denominator',async()=>{await ac();await num(2);await key('btnFracKey');await num(3);await eq();await near(2/3);assert.ok((await page.locator('#res').innerHTML()).includes('ce-frac'));});
  await check('S⇔D decimal and exact',async()=>{await key('btnSD');assert.ok(!(await page.locator('#res').innerHTML()).includes('ce-frac'));await key('btnSD');assert.ok((await page.locator('#res').innerHTML()).includes('ce-frac'));});
  await check('DMS toggle from negative exact division',async()=>{await ac();await key('btnNeg');await key('btnParL');await num(5);await op('÷');await num(6);await key('btnParR');await eq();await near(-5/6);await key('btnDMSsym');assert.match(await page.locator('#res').innerText(),/[-−]0°50′0″/);await key('btnDMSsym');assert.doesNotMatch(await page.locator('#res').innerText(),/[°′″]/);assert.ok(!(await page.locator('#res').innerHTML()).includes('ce-frac'));await near(-5/6);await key('btnDMSsym');assert.match(await page.locator('#res').innerText(),/[-−]0°50′0″/);});
  await check('DMS with fractional seconds',async()=>{await ac();await num(1);await op('÷');await num(7);await eq();await key('btnDMSsym');assert.match(await page.locator('#res').innerText(),/0°8′34[.,]285714″/);await near(1/7);});
  await check('cursor, DEL and negative numbers',async()=>{await ac();await num(1);await num(2);await num(4);await arrow('left');await tap('[data-act="del"]');await num(3);await eq();await near(134);});
  await check('multiple expressions',async()=>{await ac();await num(3);await op('+');await num(3);await key('btnALPHA');await key('btnPow3');await num(3);await op('×');await num(3);await eq();await near(6);assert.ok(await page.locator('#bDisp').isVisible());await eq();await near(9);assert.ok(!(await page.locator('#bDisp').isVisible()));});
  await check('line mode',async()=>{await setup();await num(1);await num(3);await ac();await num(4);await key('btnFracKey');await num(5);await op('+');await num(2);await key('btnFracKey');await num(3);await eq();await near(22/15);assert.equal((await page.locator('#res').innerText()).trim(),'22┘15');await setup();await num(1);await num(1);});
  await check('setup contrast and preservation after reset',async()=>{await setup();await arrow('up');await num(3);assert.ok((await page.locator('#ceMenu').innerText()).includes('Kontrast'));await arrow('right');await ac();const val=await page.evaluate(()=>JSON.parse(localStorage.getItem('bernio82.test.setup.v1')).contrast);await sh();await num(9);await num(1);await eq();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('bernio82.test.setup.v1')).contrast),val);});
  await check('CONST speed of light',async()=>{await comp();await sh();await num(7);await num(1);await num(3);await eq();await near(299792458);});
  await check('CONV cm to inches',async()=>{await ac();await num(5);await sh();await num(8);await num(1);await num(2);await eq();await near(5/2.54);});
  await check('statistics data and results',async()=>{await menu();await num(2);await num(1);await num(1);await eq();await num(2);await eq();await num(3);await eq();await key('btnOptn');await num(3);assert.ok((await page.locator('#ceGrid').innerText()).includes('x̄'));assert.ok((await page.locator('#ceGrid').innerText()).includes('=2'));});
  await check('STAT histogram and box plot preserve entered data',async()=>{
   await menu();await num(2);await num(1);await num(1);await eq();await num(2);await eq();await num(3);await eq();
   await key('btnOptn');await num(4);await num(1);assert.ok(await page.locator('#ceExtra .ce-extra-graph').isVisible());await ac();
   assert.ok((await page.locator('#ceGrid').innerText()).includes('3'));
   await key('btnOptn');await num(4);await num(2);assert.ok(await page.locator('#ceExtra .ce-extra-graph').isVisible());await ac();
   await sh();await key('btnOptn');assert.ok(await page.locator('#ceExtra .ce-extra-qr').isVisible());await ac();
  });
  await check('function table',async()=>{await menu();await num(3);await key('btnALPHA');await key('btnParR');await key('btnPow2');await eq();await eq();await eq();await eq();await eq();assert.ok((await page.locator('#ceGrid').innerText()).includes('f(x)'));assert.ok((await page.locator('#ceGrid').innerText()).includes('25'));});
  await check('TABLE graph preserves table',async()=>{const before=await page.locator('#ceGrid').innerText();await key('btnOptn');await num(3);await num(1);assert.ok(await page.locator('#ceExtra .ce-extra-graph').isVisible());await ac();assert.equal(await page.locator('#ceGrid').innerText(),before);});
  if(offline)await check('isolated worker and offline reload',async()=>{
   await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/sw.js'),{},{timeout:20000});
   await context.setOffline(true);await page.reload({waitUntil:'domcontentloaded'});await comp();await num(4);await op('+');await num(5);await eq();await near(9);
  });
  assert.deepEqual(errors,[]);
  console.log(passed+' real browser smoke checks passed.');
 }catch(e){console.error('Failed after '+passed+' checks:',e,errors);await page.screenshot({path:'bernio82-smoke-failure.png'}).catch(()=>{});process.exitCode=1;}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
