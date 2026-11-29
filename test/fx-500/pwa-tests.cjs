// PWA and UI adapter regression checks without network or camera.
async function testPWA(sw,html,URL){
 let passed=0;const check=(name,v)=>{if(!v)throw Error('FAIL '+name);passed++;};
 const map=new Map(),handlers={},deleted=[];let online=true,claims=0;
 class Req{constructor(url,opts={}){this.url=String(url);this.method=opts.method||'GET';}}
 class Resp{constructor(body,ok=true){this.body=body;this.ok=ok;}clone(){return new Resp(this.body,this.ok);}static error(){return new Resp('error',false);}}
 const fetch=async req=>{if(!online)throw Error('offline');return new Resp('network:'+req.url);};
 const caches={open:async k=>{if(!map.has(k))map.set(k,new Map());const m=map.get(k);return {addAll:async reqs=>{for(const r of reqs)m.set(r.url,await fetch(r));},put:async(k,v)=>m.set(k,v),match:async k=>m.get(k)}},keys:async()=>[...map.keys()],delete:async k=>{deleted.push(k);return map.delete(k);}};
 const base='https://bernio.cz/bernio2/test/fx-500/',self={registration:{scope:base},clients:{claim:async()=>{claims++;}},skipWaiting:async()=>{},addEventListener:(k,fn)=>handlers[k]=fn};
 new Function('self','caches','Request','Response','fetch','URL',sw)(self,caches,Req,Resp,fetch,URL);
 map.set('bernio2-pwa-v6',new Map());map.set('calc-static-v81',new Map());map.set('bernio3-test-old',new Map());
 async function lifecycle(k){let promise;handlers[k]({waitUntil:p=>promise=p});await promise;}
 async function req(url,method='GET'){let p;handlers.fetch({request:new Req(url,{method}),respondWith:x=>p=x});return p?await p:null;}
 await lifecycle('install');await lifecycle('activate');
 check('7 precache files',map.get('bernio3-test-v2').size===7);
 check('Bernio 2 cache preserved',map.has('bernio2-pwa-v6'));
 check('Bernio cache preserved',map.has('calc-static-v81'));
 check('only old Bernio 3 cache deleted',deleted.length===1&&deleted[0]==='bernio3-test-old');
 check('claim',claims===1);
 online=false;
 check('offline index',(await req(base))?.ok);
 check('offline core',(await req(base+'core.js?v=7'))?.ok);
 check('offline LCD',(await req(base+'lcd.js?v=1'))?.ok);
 check('offline exam code',(await req(base+'exam.js?v=1'))?.ok);
 check('offline manifest',(await req(base+'manifest.webmanifest'))?.ok);
 check('parent untouched',await req('https://bernio.cz/bernio2/')===null);
 check('sibling untouched',await req('https://bernio.cz/bernio2/test/fx-82ce-x/')===null);
 check('external untouched',await req('https://examqr.jendabernard.workers.dev/api/join','POST')===null);
 check('POST untouched',await req(base,'POST')===null);
 const input=html.slice(html.indexOf('function inputKey(k)'),html.indexOf("document.querySelectorAll('button[data-key]').forEach",html.indexOf('function inputKey(k)')));
 const state={examLocked:false,examActive:false},Exam={state:{joining:false}},QR={running:false},s={shift:false};let count=0,scans=0,presses=[];
 const run=new Function('state','Exam','QR','s','app','activity','render','scan','let __acTapCount=0;function __trackACTap(){if(++__acTapCount===5){__acTapCount=0;scan();return true;}return false;}\n'+input+'\nreturn inputKey;')(state,Exam,QR,s,{press:k=>presses.push(k)},()=>{},()=>{},()=>scans++);
 for(let i=0;i<4;i++)run('ac');check('four AC no scan',scans===0);run('ac');check('five AC one scan',scans===1);
 for(let i=0;i<4;i++)run('ac');run('1');run('ac');check('non-AC resets gesture',scans===1);
 state.examActive=true;for(let i=0;i<5;i++)run('ac');check('active cannot scan',scans===1);
 const n=presses.length;run('off');check('active cannot power off',presses.length===n);
 state.examActive=false;state.examLocked=true;run('1');check('locked input ignored',presses.length===n);
 state.examLocked=false;QR.running=true;run('2');check('scanner input ignored',presses.length===n);
 QR.running=false;Exam.state.joining=true;run('3');check('joining input ignored',presses.length===n);
 return passed;
}
if(typeof module!=='undefined'&&require.main===module){const fs=require('node:fs'),path=require('node:path');testPWA(fs.readFileSync(path.join(__dirname,'sw.js'),'utf8'),fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),URL).then(n=>console.log(n+' PWA and input checks passed')).catch(e=>{console.error(e);process.exitCode=1;});}
