// Exam protocol tests with mocked browser, camera and Worker; no live student records.
async function testExam(html){
 const code=html.slice(html.indexOf('async function notifyEvent'),html.indexOf('</script>',html.indexOf('async function notifyEvent')));
 const tap=html.slice(html.indexOf('let __acTapCount'),html.indexOf('function ac('));
 const parser=html.slice(html.indexOf('function parseExamPayload'),html.indexOf('async function ensureFallback',html.indexOf('function parseExamPayload')));
 const passed=[];function check(name,ok){if(!ok)throw Error('FAIL '+name);passed.push(name);}
 let now=1800000000000,scans=0;const Clock={now:()=>now};
 const map=new Map(),calls=[],alerts=[],intervals=new Map();let iid=0;
 const node=()=>({style:{},classList:{add(){},remove(){}},children:[],appendChild(v){this.children.push(v);},addEventListener(){}});
 const target=()=>{const events=new Map();return {addEventListener(k,f){if(!events.has(k))events.set(k,new Set());events.get(k).add(f);},removeEventListener(k,f){events.get(k)?.delete(f);},fire(k){for(const f of [...(events.get(k)||[])])f();},events};};
 const doc={...target(),hidden:false,fullscreenElement:null,body:node(),createElement:node,getElementById:()=>node()};
 const win={...target(),visualViewport:{...target(),width:393,height:873},innerWidth:393,innerHeight:873,prompt:()=> ' Žák 1 '};
 const nav={onLine:true};const state={examActive:false,examCode:''};let pinned=true,failJoin=false;
 const storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
 const fetch=async (url,opt)=>{calls.push({url,body:JSON.parse(opt.body),keepalive:opt.keepalive});return {ok:!failJoin,text:async()=>JSON.stringify(failJoin?{error:'test error'}:{pid:'mock-pid'})};};
 const sut=new Function('state','window','document','navigator','localStorage','fetch','API','alert','confirmPinnedMode','setInterval','clearInterval','Date','updateExamUI','startExamColorCycleDeterministic','stopExamColorCycle','ac','render','startExamScan',code+'\n'+tap+'\n'+parser+'\nreturn {Exam,__trackACTap,parseExamPayload,sendBeat};')(state,win,doc,nav,storage,fetch,p=>p,m=>alerts.push(m),async()=>pinned,(f,ms)=>{intervals.set(++iid,{f,ms});return iid;},id=>intervals.delete(id),Clock,()=>{},()=>{},()=>{},()=>{},()=>{},()=>scans++);
 for(let i=0;i<4;i++){check('AC '+(i+1)+' does not scan',!sut.__trackACTap());now+=100;}
 check('fifth AC scans once',sut.__trackACTap()&&scans===1);
 for(let i=0;i<3;i++){sut.__trackACTap();now+=100;}now+=1600;check('gesture resets after pause',!sut.__trackACTap()&&scans===1);
 const payload={type:'START',code:'T82',day:'2027-01-15',token:'mock-token',fromTs:now/1000-60,toTs:now/1000+60};
 check('Teacher nested QR payload',JSON.stringify(sut.parseExamPayload(JSON.stringify({payload:JSON.stringify(payload)})))===JSON.stringify(payload));
 check('invalid QR',sut.parseExamPayload('random nonsense')===null);
 await sut.Exam.start({...payload,type:'END'});check('END cannot join',calls.length===0&&!sut.Exam.state.active);
 await sut.Exam.start({...payload,fromTs:now/1000+30});check('too early rejected',calls.length===0&&!sut.Exam.state.active);
 await sut.Exam.start({...payload,toTs:now/1000-30});check('expired rejected',calls.length===0&&!sut.Exam.state.active);
 nav.onLine=false;await sut.Exam.start(payload);check('offline start rejected',calls.length===0);nav.onLine=true;
 pinned=false;await sut.Exam.start(payload);check('pin confirmation required',calls.length===0);pinned=true;
 failJoin=true;await sut.Exam.start(payload);check('join failure does not consume token',!sut.Exam.state.active&&!map.has('bernio.exam.usedTokens.v1'));failJoin=false;calls.length=0;
 await sut.Exam.start(payload);
 check('join request matches Teacher',calls[0].url==='api/join'&&calls[0].body.code==='T82'&&calls[0].body.name==='Žák 1');
 check('active only after successful join',sut.Exam.state.active&&state.examActive&&state.examCode==='T82');
 check('initial heartbeat includes pid and room',calls[1].url==='api/beat'&&calls[1].body.pid==='mock-pid'&&calls[1].body.code==='T82');
 check('heartbeat every second',[...intervals.values()].some(t=>t.ms===1000));
 check('original shared token store',JSON.parse(map.get('bernio.exam.usedTokens.v1'))['mock-token'].used);
 check('no scanner during active test',!sut.__trackACTap()&&scans===1);
 doc.hidden=true;doc.fire('visibilitychange');
 check('hidden locks exam',!sut.Exam.state.active&&!state.examActive);
 check('lock recorded',JSON.parse(map.get('bernio.exam.usedTokens.v1'))['mock-token'].locked);
 check('lock event with reason',calls.at(-1).url==='api/event'&&calls.at(-1).body.reason==='hidden'&&calls.at(-1).body.locked===true);
 check('heartbeat stopped on lock',intervals.size===0);
 const count=calls.length;doc.hidden=false;await sut.Exam.start(payload);check('used token rejected after reload equivalent',calls.length===count);
 await sut.Exam.start({...payload,token:'mock-2'});nav.onLine=false;win.fire('offline');check('offline violation',calls.at(-1).body.type==='offline'&&calls.at(-1).body.reason==='offline'&&!sut.Exam.state.active);
 nav.onLine=true;await sut.Exam.start({...payload,token:'mock-3'});win.innerWidth=300;win.fire('resize');check('viewport violation',calls.at(-1).body.reason==='viewport'&&!sut.Exam.state.active);
 await sut.Exam.start({...payload,token:'mock-4'});win.fire('pagehide');check('pagehide violation',calls.at(-1).body.reason==='pagehide'&&!sut.Exam.state.active);
 return passed;
}

if(typeof module!=='undefined'&&require.main===module){const fs=require('node:fs');const path=require('node:path');testExam(fs.readFileSync(path.join(__dirname,'index.html'),'utf8')).then(p=>{p.forEach(x=>console.log('PASS '+x));console.log(p.length+' mocked exam checks passed; no live Worker requests.');}).catch(e=>{console.error(e);process.exitCode=1;});}
