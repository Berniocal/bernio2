// Run all original key functions through the actual HTML event wiring, with a simulated DOM.
function auditFX(core,lcd,exam,html){
 const keys=[...html.matchAll(/<button data-key="([^"]+)"/g)].map(m=>m[1]),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 let checks=0;const covered=new Set();const assert=(ok,label)=>{if(!ok)throw Error('FAIL '+label);checks++;};
 class Node{constructor(tag='DIV'){this.tagName=tag;this.style={setProperty(){},removeProperty(){}};this.classList={toggle(){},add(){},remove(){}};this.events={};this.attrs={};this.clientWidth=320;this.scrollWidth=320;this.dataset={};}addEventListener(k,f){(this.events[k]??=[]).push(f);}removeEventListener(){}replaceChildren(){}append(){}appendChild(){}insertAdjacentHTML(){}setAttribute(k,v){this.attrs[k]=v;}click(){for(const f of this.events.click||[])f();}}
 const elements=new Map(),buttons=new Map(keys.map(k=>[k,Object.assign(new Node('BUTTON'),{dataset:{key:k}})]));
 const doc=new Node();doc.body=new Node();doc.documentElement=new Node();doc.hidden=false;doc.createElement=t=>new Node(t.toUpperCase());doc.getElementById=k=>{if(!elements.has(k))elements.set(k,new Node());return elements.get(k);};doc.querySelector=k=>buttons.get(k.match(/data-key=(\w+)/)?.[1]);doc.querySelectorAll=()=>[...buttons.values()];
 const win=new Node(),nav={onLine:false},noop=()=>{},storage={getItem:()=>null,setItem(){}};
 const env=new Function('document','window','navigator','getComputedStyle','setInterval','clearInterval','localStorage','alert','HTMLElement',core+'\n'+lcd+'\n'+exam+'\n'+script+'\nreturn {s,app,displayEntry};')(doc,win,nav,()=>({fontSize:'32px'}),()=>1,noop,storage,noop,Node);
 const tap=k=>{covered.add(k);if(!buttons.has(k))throw Error('missing '+k);buttons.get(k).click();},seq=ks=>ks.forEach(tap);
 const run=ks=>{seq(['ac','mode','0','ac','mode','4']);Object.assign(env.s,{format:'NORM',norm:1,digits:0,improper:false});seq(ks);return env.s;};
 const val=()=>Number(env.s.entry),v=()=>elements.get('value').attrs['aria-label'];
 const eq=(label,ks,w)=>{run(ks);assert(!env.s.error&&Math.abs(val()-w)<=1e-10*Math.max(1,Math.abs(w)),label+' got '+val()+' '+env.s.error);};
 assert(keys.length===38&&buttons.size===38,'38 unique keys');assert(v()==='0','initial render');
 for(let i=0;i<10;i++)eq('digit '+i,[String(i)],i);
 const cases=[
 ['decimal','1 . 2',1.2],['add','2 + 3 =',5],['subtract','8 - 3 =',5],['multiply','3 * 4 =',12],['divide','8 / 4 =',2],['parentheses','2 * ( 3 + 4 ) =',14],
 ['sqrt','9 sqrt',3],['square','9 shift sqrt',81],['cbrt','2 7 shift neg',3],['sign','4 neg',-4],['log','1 0 0 log',2],['antilog','2 shift log',100],['ln','1 ln',0],['exp','1 shift ln',Math.E],['power','2 shift * 5 =',32],['root','8 shift / 3 =',2],['factorial','6 shift mr',720],['inverse','4 shift min',.25],['pi','shift exp',Math.PI],['EXP','2 exp 3',2000],
 ['fraction','1 frac 2 + 1 frac 3 =',5/6],['mixed fraction','2 frac 1 frac 3 =',7/3],['DMS','1 4 dms 2 5 dms 3 6 dms',14+25/60+36/3600],['percent','2 0 0 * 1 0 shift =',20],
 ['memory','7 min ac mr',7],['M+','0 min 3 mplus 4 mplus mr',7],['M-','7 min 2 shift mplus mr',5],['X-M','7 min 2 shift )',7],['X-Y','3 - 8 shift ( =',5],['polar','3 shift + 4 =',5],['rectangular','2 shift - 6 0 =',1],['RND','mode 7 2 1 . 2 3 4 shift 0',1.23]];
 for(const [name,ks,w] of cases)eq(name,ks.split(' '),w);
 const input=x=>[...String(Math.abs(x)),...(x<0?['neg']:[])];
 for(const [m,x,r] of [['4',30,Math.PI/6],['5',.5,.5],['6',50,Math.PI/4]]){for(const k of ['sin','cos','tan']){eq(k+' '+m,['mode',m,...input(x),k],Math[k](r));eq('inverse '+k+' '+m,['mode',m,'.','5','shift',k],Math['a'+k](.5)/(m==='4'?Math.PI/180:m==='6'?Math.PI/200:1));}}
 for(const k of ['sin','cos','tan']){eq(k+'h',['1','hyp',k],Math[k+'h'](1));eq('a'+k+'h',[...input(k==='cos'?2:.5),'hyp','shift',k],Math['a'+k+'h'](k==='cos'?2:.5));}
 for(const [ks,w] of [['1 frac 2 + 1 frac 3 =','5┘6'],['2 frac 1 frac 3 = shift frac','7┘3'],['1 4 . 5 shift dms','14°30′0″'],['1 2 3 4 eng','1.234E3'],['1 2 3 4 eng shift eng','0.001234E6'],['mode 7 2 1 / 3 =','0.33'],['mode 8 3 1 / 3 =','3.33E-1'],['mode 9 1 / 1 0 0 0 =','0.001']]){run(ks.split(' '));assert(v()===w,ks+' => '+v());}
 run(['shift','.']);assert(/^0\.\d{3}$/.test(v()),'random range/display');
 run('3 shift + 4 = shift ('.split(' '));assert(Math.abs(val()-Math.atan2(4,3)*180/Math.PI)<1e-9,'polar angle');
 run('2 shift - 6 0 = shift ('.split(' '));assert(Math.abs(val()-Math.sqrt(3))<1e-9,'rectangular y');
 run(['mode','.','2','mplus','4','mplus']);for(const [k,w] of [['7',3],['8',1],['9',Math.sqrt(2)],['4',20],['5',6],['6',2]]){seq(['shift',k]);assert(Math.abs(val()-w)<1e-10,'SD '+k);}
 seq(['4','shift','mplus','shift','6']);assert(val()===1,'SD DEL');seq(['shift','ac','shift','6']);assert(val()===0,'SD SAC');
 const co=(m,cs)=>['mode',m,...cs.flatMap(x=>[...input(x),'mplus'])];
 eq('QUAD',co('1',[2,1,-10]),2);tap('mplus');assert(Math.abs(val()+2.5)<1e-10,'QUAD second root');
 eq('SIMUL2',co('2',[2,3,8,3,5,14]),-2);tap('mplus');assert(Math.abs(val()-4)<1e-10,'SIMUL2 y');
 eq('SIMUL3',co('3',[4,1,-2,-1,1,6,3,1,-5,4,1,-7]),1);tap('mplus');assert(Math.abs(val()+1)<1e-10,'SIMUL3 y');tap('mplus');assert(Math.abs(val()-2)<1e-10,'SIMUL3 z');
 run(['1','/','0','=']);assert(v()==='-E-','error render');tap('c');assert(v()==='0','clear error '+v());
 run(['8','off']);assert(v()==='','off');tap('ac');assert(v()==='0','on '+v());
 assert(covered.size===38,'all physical keys '+covered.size);
 // Independent reference: explicitly evaluate generated fully parenthesized trees.
 let seed=8731;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;};
 function tree(depth){if(!depth||rand(4)===0){const x=1+rand(9);return {keys:[String(x)],x};}const a=tree(depth-1),b=tree(depth-1),op=['+','-','*','/'][rand(4)];if(op==='/'&&b.x===0)return a;const x=op==='+'?a.x+b.x:op==='-'?a.x-b.x:op==='*'?a.x*b.x:a.x/b.x;return {keys:['(',...a.keys,op,...b.keys,')'],x};}
 for(let i=0;i<300;i++){const t=tree(3);eq('generated '+i,t.keys.concat('='),t.x);}
 return {checks,random:300,keys:covered.size};
}
if(typeof module!=='undefined'&&require.main===module){const fs=require('node:fs'),path=require('node:path');const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');console.log(auditFX(read('core.js'),read('lcd.js'),read('exam.js'),read('index.html')));}
