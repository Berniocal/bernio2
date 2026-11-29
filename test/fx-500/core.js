/* Bernio 3 – first implementation pass. Pure calculator state, no browser or network dependencies. */
function createFX500(){
 const s={on:true,mode:'COMP',angle:'DEG',shift:false,select:false,format:'NORM',norm:1,digits:0,entry:'0',fresh:true,value:0,values:[],ops:[],memory:0,error:'',notice:'',repeat:null,lastBinary:null,pending:false,constant:null,hyp:false,parts:null,partType:null,view:null,improper:false,engExp:null,other:0,chainFrac:false,stat:new Map(),percentBase:null,coordPending:null,coordPair:false,eq:null};
 const rank={'+':1,'-':1,'*':2,'/':2,'^':3,'root':3};
 for(const op of Object.keys(rank))for(let p=1;p<=3;p++)rank[op+'@'+p]=p;
 const baseOp=op=>op.split('@')[0];
 function levels(ops){let n=0,run=0;for(const op of ops){if(op==='('){run++;}else{n+=Math.ceil(run/3)+1;run=0;}}return n+Math.ceil(run/3);}
 function read(){if(!s.parts)return Number(s.entry.replace(/e[+-]?$/,'e0'));const p=s.parts.map(Number);if(s.parts.some((x,i)=>x===''&&(s.partType==='frac'||i===0)))throw Error('-E-');if(s.partType==='frac'){const d=p.at(-1);if(d<=0||p.length<2||p.slice(1).some(v=>v<0)||p.some(v=>!Number.isInteger(v)))throw Error('-E-');return p.length===2?p[0]/d:(s.parts[0].startsWith('-')?-1:1)*(Math.abs(p[0])+p[1]/d);}return (s.parts[0].startsWith('-')?-1:1)*(Math.abs(p[0])+(p[1]||0)/60+(p[2]||0)/3600);}
 function clearViews(){s.parts=null;s.partType=null;s.view=null;s.engExp=null;}
 function angleFactor(){return s.angle==='DEG'?Math.PI/180:s.angle==='GRA'?Math.PI/200:1;}
 function roundShown(x){return Number(displayNumber(x,s).replace('E','e'));}
 const clean=x=>{if(!Number.isFinite(x)||Math.abs(x)>=1e100)throw Error('-E-');return Math.abs(x)<1e-99?0:x;};
 function show(x){clearViews();s.value=clean(x);s.entry=String(s.value);s.fresh=true;}
 function reset(){s.entry='0';s.value=0;s.fresh=true;s.values=[];s.ops=[];s.error='';s.repeat=null;s.lastBinary=null;s.constant=null;s.hyp=false;s.chainFrac=false;s.percentBase=null;s.coordPending=null;s.coordPair=false;clearViews();}
 function apply(op,a,b){op=baseOp(op);if(op==='+')return a+b;if(op==='-')return a-b;if(op==='*')return a*b;if(op==='/')return a/b;if(op==='^')return a===0&&b<=0?NaN:a**b;if(op==='root'){if(b===0||a===0&&b<0)return NaN;if(a<0){const reciprocal=1/b,odd=x=>Number.isSafeInteger(x)&&Math.abs(x%2)===1;if(odd(b)||odd(reciprocal))return -Math.pow(-a,reciprocal);}return Math.pow(a,1/b);}throw Error('-E-');}
 function reduce(){const op=s.ops.pop(),b=s.values.pop(),a=s.values.pop();if(a===undefined||b===undefined||!rank[op])throw Error('-E-');const z=clean(apply(op,a,b));s.values.push(z);s.lastBinary={op:baseOp(op),b};return z;}
 function binary(op){if(s.pending&&s.ops.length&&rank[s.ops.at(-1)]){if(baseOp(s.ops.at(-1))===op&&s.ops.length===1){s.constant={op,a:s.values.at(-1)};s.ops=[];s.values=[];s.pending=false;s.fresh=true;return;}const prior=rank[s.ops.at(-1)];s.ops[s.ops.length-1]=prior===rank[op]?op:op+'@'+prior;return;}
 s.constant=null;if(s.partType==='frac'||s.view==='frac')s.chainFrac=true;
 const x=read();if(!Number.isFinite(x))throw Error('-E-');
 s.values.push(x);
 while(rank[s.ops.at(-1)]&&(rank[s.ops.at(-1)]>rank[op]||rank[s.ops.at(-1)]===rank[op]))reduce();
 if(levels([...s.ops,op])>6)throw Error('-L-');s.ops.push(op);show(s.values.at(-1));s.pending=true;s.repeat=null;
 }
 function enterDigit(k){s.percentBase=null;if(s.fresh&&!s.pending&&!s.ops.length&&!s.parts)s.repeat=null;if(s.fresh&&!s.parts)s.coordPair=false;if(s.parts){const i=s.parts.length-1,p=s.parts;if(s.fresh){p[i]=k==='.'?'0.':k;s.fresh=false;}else if(k!=='.'||!p[i].includes('.')){if(p[i].length<10)p[i]+=k;}s.pending=false;return;}if(s.fresh)clearViews();if(s.fresh){s.entry=k==='.'?'0.':k;s.fresh=false;}else if(k==='.'&&!s.entry.includes('.')&&!s.entry.includes('e'))s.entry+='.';else if(k!=='.'){if(s.entry.includes('e')){if(!/e[+-]?\d{2}$/.test(s.entry))s.entry+=k;}else if(s.entry.replace(/[^0-9]/g,'').length<(equationIndicator(s)?6:10))s.entry=s.entry==='0'?k:s.entry+k;}s.pending=false;}
 function unary(k,shift){
 const x=read(),toRad=angleFactor();
 if(['sin','cos','tan'].includes(k)&&s.hyp){s.hyp=false;show(Math[(shift?'a':'')+k+'h'](x));s.pending=false;return true;}
 s.hyp=false;
 if(['sin','cos','tan'].includes(k)&&!shift){const limit=s.angle==='DEG'?9e9:s.angle==='RAD'?5e7:1e10;if(Math.abs(x)>=limit)throw Error('-E-');if(k==='tan'&&Math.abs(Math.cos(x*toRad))<1e-14)throw Error('-E-');}
 const f={sqrt:shift?z=>z*z:Math.sqrt,log:shift?z=>10**z:Math.log10,ln:shift?Math.exp:Math.log,sin:shift?z=>Math.asin(z)/toRad:z=>Math.sin(z*toRad),cos:shift?z=>Math.acos(z)/toRad:z=>Math.cos(z*toRad),tan:shift?z=>Math.atan(z)/toRad:z=>Math.tan(z*toRad),neg:shift?Math.cbrt:z=>-z,min:shift?z=>1/z:z=>z,mr:shift?z=>{if(z<0||!Number.isInteger(z)||z>69)throw Error('-E-');let r=1;for(let i=2;i<=z;i++)r*=i;return r;}:()=>s.memory};
 if(k==='min'&&!shift){let v=x;if(s.ops.length){s.values.push(x);while(s.ops.length){if(s.ops.at(-1)==='(')throw Error('-E-');reduce();}v=s.values.pop();}s.memory=clean(v);show(v);s.pending=false;return;}
 if(!f[k])return false;if(!s.ops.length)s.repeat=null;let z=f[k](x);if(['sin','cos','tan'].includes(k)&&!shift&&Math.abs(z)<1e-15)z=0;show(z);s.pending=false;return true;
 }
 function mode(k){s.select=false;if(k==='0'){reset();s.mode='COMP';s.pending=false;}
 else if(['4','5','6'].includes(k))s.angle={4:'DEG',5:'RAD',6:'GRA'}[k];
 else if(k==='9'){s.format='NORM';s.norm=s.norm===1?2:1;}
 else if(k==='7'||k==='8'){s.setting=k==='7'?'FIX':'SCI';s.notice='Zadej počet číslic';}
 else if(k==='.'){reset();s.mode='SD';s.pending=false;s.stat.clear();}
 else if(['1','2','3'].includes(k)){reset();s.mode={1:'QUAD',2:'SIMUL(2)',3:'SIMUL(3)'}[k];s.eq={n:Number(k),coeff:Array(k==='1'?3:k==='2'?6:12).fill(0),index:0,solutions:[],at:-1,dirty:false};eqLoad(0);}
 }
 function eqLoad(i){const e=s.eq;e.failedSolve=false;e.index=i;e.at=-1;e.dirty=false;s.error='';s.ops=[];s.values=[];s.pending=false;show(e.coeff[i]);}
 function eqResult(i){const e=s.eq;e.at=i;e.dirty=false;s.error='';show(e.solutions[i]);s.view='frac';}
 function eqAdvance(reverse=false){const e=s.eq;
   if(e.at>=0){if(reverse){eqResult(Math.max(0,e.at-1));return;}if(e.at+1<e.solutions.length){eqResult(e.at+1);return;}eqLoad(0);return;}
   if(reverse){eqLoad(Math.max(0,e.index-1));return;}
   const v=read();if(!Number.isFinite(v))throw Error('-E-');e.coeff[e.index]=clean(s.partType==='frac'?v:Number(v.toPrecision(6)));
   if(e.index+1<e.coeff.length){eqLoad(e.index+1);return;}
   e.solutions=[];e.failedSolve=true;e.solutions=solveFXEquation(e.n,e.coeff);e.failedSolve=false;eqResult(0);
 }
 function press(k){
 s.notice='';
 if(k==='ac'){const sh=s.shift,eqMode=s.mode==='QUAD'||s.mode.startsWith('SIMUL');if(s.on&&s.mode==='SD'&&sh)s.stat.clear();s.on=true;reset();s.shift=s.select=false;s.setting=null;s.pending=false;if(eqMode&&s.eq){if(sh){s.eq.coeff.fill(0);s.eq.solutions=[];}eqLoad(0);}return;}
 if(!s.on)return;
 if(k==='off'){s.on=false;s.shift=s.select=false;s.setting=null;return;}
 if(k==='shift'){s.shift=!s.shift;s.select=false;return;}
 if(k==='mode'){if(s.error)return;s.select=!s.select;s.shift=false;s.setting=null;return;}
 if(s.error){if(k==='c'){s.shift=s.select=false;reset();s.pending=false;if(s.eq&&(s.mode==='QUAD'||s.mode.startsWith('SIMUL')))eqLoad(s.eq.failedSolve?0:s.eq.index);}return;}
 if(s.setting){if(/^\d$/.test(k)){s.format=s.setting;s.digits=Number(k);s.setting=null;}else s.notice='Zadej počet číslic';return;}
 if(s.select){mode(k);return;}
 const sh=s.shift;s.shift=false;
 try{
 if(s.eq&&(s.mode==='QUAD'||s.mode.startsWith('SIMUL'))){
   const e=s.eq;
   if(k==='mplus'||k==='='){eqAdvance(sh&&k==='mplus');return;}
   if(e.at>=0){
     if(k==='frac'){const x=read(),view=s.view,imp=s.improper;show(x);s.view=sh?'frac':view==='frac'?null:'frac';s.improper=sh?!imp:imp;return;}
     if(k==='c'){eqLoad(0);return;}
     return;
   }
   if(k==='c'){clearViews();s.entry='0';s.fresh=true;e.dirty=true;return;}
   if(!sh&&(/^\d$/.test(k)||['.','neg','exp','frac','mr'].includes(k))){e.dirty=true;}
   else if(!(sh&&k==='exp'))return;
 }
 if(k==='c'){clearViews();s.entry='0';s.fresh=true;s.pending=false;s.hyp=false;s.repeat=null;s.coordPending=null;return;}
 if(s.mode==='SD'&&k==='mplus'){
   let x=read(),n=1;
   if(s.ops.length===1&&baseOp(s.ops[0])==='*'){n=x;x=s.values[0];}
   else if(s.ops.length)throw Error('-E-');
   if(!Number.isFinite(x)||Math.abs(x)>=1e50||!Number.isSafeInteger(n)||n<=0)throw Error('-E-');
   const old=s.stat.get(x)||0,next=old+(sh?-n:n);
   if(next<0||!Number.isSafeInteger(next))throw Error('-E-');
   if(next===0)s.stat.delete(x);else s.stat.set(x,next);
   s.ops=[];s.values=[];s.pending=false;show(x);s.notice='n = '+[...s.stat.values()].reduce((a,b)=>a+b,0);return;
 }
 if(s.mode==='SD'&&sh&&/^[4-9]$/.test(k)){
   const rows=[...s.stat],n=rows.reduce((a,[x,w])=>a+w,0),sum=rows.reduce((a,[x,w])=>a+x*w,0),sq=rows.reduce((a,[x,w])=>a+x*x*w,0);
   if(k==='4'||k==='5'||k==='6'){show(k==='4'?sq:k==='5'?sum:n);s.pending=false;return;}
   if(!n||k==='9'&&n<2)throw Error('-E-');
   const mean=sum/n,ss=rows.reduce((a,[x,w])=>a+w*(x-mean)**2,0);
   show(k==='7'?mean:Math.sqrt(ss/(k==='8'?n:n-1)));s.pending=false;return;
 }
 if(sh&&k==='0'){show(roundShown(read()));s.pending=false;return;}
 if(sh&&k==='.') {show(Math.floor(Math.random()*1000)/1000);s.view='random';s.pending=false;return;}
 if(/^\d$/.test(k)||k==='.'){enterDigit(k);return;}
 if(k==='exp'){if(sh){show(Math.PI);s.pending=false;return;}if(s.fresh){clearViews();s.entry='1';s.fresh=false;s.repeat=null;}if(!s.entry.includes('e'))s.entry=(s.entry==='0'?'1':s.entry)+'e';s.pending=false;return;}
 if(k==='neg'&&!sh&&!s.parts&&s.entry.includes('e')&&!s.fresh){s.entry=s.entry.replace(/e(-?)(\d*)$/,(_,m,d)=>'e'+(m?'':'-')+d);return;}
 if(k==='neg'&&!sh){if(s.parts)s.parts[0]=s.parts[0].startsWith('-')?s.parts[0].slice(1):'-'+s.parts[0];else s.entry=s.entry.startsWith('-')?s.entry.slice(1):'-'+s.entry;s.pending=false;return;}
 if(k==='hyp'){s.hyp=true;if(sh)s.shift=true;return;}
 if(k==='frac'){
   if(sh){const v=read(),improper=!s.improper;show(v);s.view='frac';s.improper=improper;return;}
   if(s.fresh&&!s.parts&&s.view==='frac'){show(read());return;}
   if(s.fresh&&!s.parts&&Number.isInteger(read())&&!s.pending){return;}
   if(s.fresh&&!s.parts&&!Number.isInteger(read())){show(read());s.view='frac';return;}
   if(!s.parts){s.parts=[s.entry,''];s.partType='frac';s.fresh=true;}
   else if(s.partType==='frac'&&s.parts.length<3&&s.parts.at(-1)!==''){s.parts.push('');s.fresh=true;}
   s.pending=false;return;
 }
 if(k==='dms'){
   if(sh){const v=read();show(v);s.view='dms';s.pending=false;return;}
   if(s.view==='dms'){const v=read();show(v);return;}
   if(!s.parts){s.parts=[s.entry,''];s.partType='dms';s.entry=String(read());}
   else if(s.partType==='dms'&&s.parts.length<3&&s.parts.at(-1)!==''){s.parts.push('');s.entry=String(read());}
   else {const v=read();show(v);s.pending=false;return;}
   s.fresh=true;s.pending=false;return;
 }
 if(k==='eng'){const v=read(),base=v===0?0:Math.floor(Math.log10(Math.abs(v))/3)*3,prev=s.engExp;show(v);s.engExp=Math.max(-99,Math.min(99,prev===null?base+(sh?3:0):prev+(sh?3:-3)));return;}
 if(sh&&k===')'){const x=read();show(s.memory);s.memory=x;s.pending=false;return;}
 if(sh&&k==='('){const x=read();if(s.coordPair){const y=s.other;show(y);s.other=x;}else if(s.values.length){const y=s.values.at(-1);s.values[s.values.length-1]=x;show(y);}else{const y=s.other;show(y);s.other=x;}s.pending=false;return;}
 if(['+','-','*','/'].includes(k)){if(!sh&&s.percentBase!==null&&(k==='+'||k==='-')){const a=s.percentBase,b=read();s.percentBase=null;show(k==='+'?a+b:a-b);s.pending=false;return;}s.percentBase=null;if(sh&&(k==='+'||k==='-')){if(s.ops.length)throw Error('-E-');s.coordPending={kind:k,a:read()};s.coordPair=false;s.fresh=true;s.pending=false;s.notice=k==='+'?'Zadej y, poté =':'Zadej úhel, poté =';return;}binary(sh&&k==='*'?'^':sh&&k==='/'?'root':k);return;}
 if(k==='('&&!sh){if(levels([...s.ops,'('])>6)throw Error('-L-');s.ops.push('(');s.fresh=true;s.pending=true;return;}
 if(k===')'&&!sh){s.values.push(read());while(s.ops.length&&s.ops.at(-1)!=='(')reduce();if(s.ops.pop()!=='(')throw Error('-E-');show(s.values.pop());s.pending=false;return;}
 if(k==='='&&sh){const b=read();if(!s.ops.length){show(b/100);return;}const op=baseOp(s.ops.at(-1)),a=s.values.at(-1);if(!['+','-','*','/'].includes(op)||s.ops.length!==1)throw Error('-E-');const z=op==='/'?a/b*100:op==='*'?a*b/100:op==='+'?(a+b)/b*100:(a-b)/b*100;s.ops.pop();s.values.pop();show(z);s.percentBase=op==='*'?a:null;s.pending=false;return;}
 if(k==='='&&!sh){if(s.coordPending){const {kind,a}=s.coordPending,b=read(),f=angleFactor();if(kind==='+'&&a===0&&b===0)throw Error('-E-');if(kind==='-'&&a<0)throw Error('-E-');const x=kind==='+'?Math.hypot(a,b):a*Math.cos(b*f),y=kind==='+'?Math.atan2(b,a)/f:a*Math.sin(b*f);show(Math.abs(x)<1e-14?0:x);s.other=Math.abs(y)<1e-14?0:y;s.coordPair=true;s.coordPending=null;s.notice='SHIFT ( : druhá souřadnice';return;}if(s.constant){const {a,op}=s.constant;show(op==='^'||op==='root'?apply(op,a,read()):apply(op,read(),a));s.pending=false;return;}if(!s.ops.length&&s.repeat){show(apply(s.repeat.op,read(),s.repeat.b));return;}
 if(!s.ops.length){if(s.parts){const type=s.partType,x=read();show(x);s.view=type==='frac'?'frac':null;}else show(read());return;}
 const frac=s.chainFrac||s.partType==='frac'||s.view==='frac';s.values.push(read());while(s.ops.length){if(s.ops.at(-1)==='(')throw Error('-E-');reduce();}
 show(s.values.pop());s.view=frac?'frac':null;s.chainFrac=false;s.repeat=s.lastBinary;s.pending=false;return;}
 if(k==='mplus'){if(s.ops.length){s.values.push(read());while(s.ops.length){if(s.ops.at(-1)==='(')throw Error('-E-');reduce();}show(s.values.pop());}const v=read();s.memory=clean(s.memory+(sh?-1:1)*v);show(v);s.pending=false;return;}
 if(unary(k,sh))return;
 s.notice='Tato funkce bude doplněna v další etapě.';
 }catch(_){s.error=_.message==='-L-'?'-L-':'-E-';s.coordPending=null;s.ops=[];s.values=[];s.pending=false;}
 }
 return {s,press};
}
function solveFXEquation(n,coeff){
 if(n===1){const [a,b,c]=coeff,scale=Math.max(Math.abs(a),Math.abs(b),Math.abs(c));if(!a||!scale)throw Error('-E-');const A=a/scale,B=b/scale,C=c/scale;let d=B*B-4*A*C;if(Math.abs(d)<=Number.EPSILON*8*(B*B+Math.abs(4*A*C)))d=0;if(d<0)throw Error('-E-');if(d===0)return [-B/(2*A)];const q=-.5*(B+(B>=0?1:-1)*Math.sqrt(d)),r1=q/A,r2=C/q;return B>=0?[r2,r1]:[r1,r2];}
 const rows=Array.from({length:n},(_,i)=>coeff.slice(i*(n+1),(i+1)*(n+1)));
 for(const row of rows){const scale=Math.max(...row.slice(0,n).map(Math.abs));if(!scale)throw Error('-E-');for(let j=0;j<=n;j++)row[j]/=scale;}
 for(let k=0;k<n;k++){let p=k;for(let i=k+1;i<n;i++)if(Math.abs(rows[i][k])>Math.abs(rows[p][k]))p=i;if(Math.abs(rows[p][k])<1e-14)throw Error('-E-');[rows[k],rows[p]]=[rows[p],rows[k]];const q=rows[k][k];for(let j=k;j<=n;j++)rows[k][j]/=q;for(let i=0;i<n;i++){if(i===k)continue;const f=rows[i][k];for(let j=k;j<=n;j++)rows[i][j]-=f*rows[k][j];}}
 return rows.map(row=>{const x=row[n];if(!Number.isFinite(x))throw Error('-E-');return x;});
}
function equationIndicator(s){const e=s.eq;if(!e||!(s.mode==='QUAD'||s.mode.startsWith('SIMUL')))return '';if(e.at>=0)return e.n===1?(e.solutions.length===1?'x':'x'+(e.at+1)):['x','y','z'][e.at];return e.n===1?['a','b','c'][e.index]+' ?':['a','b','c','d'][e.index%(e.n+1)]+(Math.floor(e.index/(e.n+1))+1)+' ?';}
function fractionDisplay(x,improper=false){
 if(!Number.isFinite(x))return null;const sign=x<0?'−':'',v=Math.abs(x);if(v!==0&&v<1/999999)return null;
 let h0=0,h1=1,k0=1,k1=0,r=v;
 for(let i=0;i<32;i++){const a=Math.floor(r),h=a*h1+h0,k=a*k1+k0;if(k>999999||!Number.isSafeInteger(h))break;h0=h1;h1=h;k0=k1;k1=k;if(Math.abs(v-h/k)<=Math.max(Number.MIN_VALUE,Math.abs(v)*1e-13)||r===a)break;r=1/(r-a);}
 if(!k1||Math.abs(v-h1/k1)>Math.max(Number.MIN_VALUE,Math.abs(v)*1e-12))return null;
 const w=Math.floor(h1/k1),n=h1%k1,str=k1===1?String(h1):!improper&&w?w+'┘'+n+'┘'+k1:h1+'┘'+k1;
 return str.length+(sign?1:0)<=10?sign+str:null;
}
function displayEntry(s){
 if(s.error)return s.error;
 if(s.parts){if(s.partType==='frac')return s.parts.join('┘');if(s.fresh)return displayNumber(Number(s.entry),s);return s.parts.filter(x=>x!=='').map((x,i)=>x+['°','′','″'][i]).join('');}
 const x=Number(s.entry);
 if(s.view==='random')return x.toFixed(3);
 if(s.view==='dms'&&Number.isFinite(x)){let total=Math.round(Math.abs(x)*3600*1e6)/1e6,d=Math.floor(total/3600),m=Math.floor((total-d*3600)/60),sec=Number((total-d*3600-m*60).toFixed(6));return (x<0?'−':'')+d+'°'+m+'′'+sec+'″';}
 if(s.view==='frac'){const f=fractionDisplay(x,s.improper);if(f!==null&&(!equationIndicator(s)||f.replace(/[^0-9]/g,'').length<=6))return f;}
 if(s.engExp!==null)return Number((x/10**s.engExp).toPrecision(10))+'E'+String(s.engExp);
 if(s.fresh&&equationIndicator(s)&&Number.isFinite(x))return displayNumber(x,{...s,format:'NORM'});return s.fresh?displayNumber(x,s):s.entry.replace('e','E');
}
function displayNumber(x,s){
 const precision=equationIndicator(s)?6:10;
 if(!Number.isFinite(x)||Math.abs(x)>=1e100)return '-E-';
 const digits=s.format==='SCI'?(s.digits||10):precision;
 const scientific=(v,p,pad=false)=>{
   const [mant,exp]=v.toExponential(p-1).split('e');
   return (pad?mant:mant.replace(/(\.\d*?[1-9])0+$/,'$1').replace(/\.0+$/,''))+'E'+String(Number(exp));
 };
 if(s.format==='SCI')return scientific(x,digits,true);
 if(s.format==='FIX'&&Math.abs(x)<1e10){
   const [mant,exp='0']=Math.abs(x).toString().split('e');const shifted=Number(mant+'e'+(Number(exp)+s.digits));const rounded=Math.round(shifted)/10**s.digits;const f=(x<0?-rounded:rounded).toFixed(s.digits);
   if(f.replace(/[^0-9]/g,'').length<=precision)return f;
 }
 const y=Number(x.toPrecision(precision));
 if(Math.abs(y)>=10**precision||y!==0&&Math.abs(y)<(s.norm===1?.01:1e-9))return scientific(y,precision);
 const sign=y<0?'-':'',v=Math.abs(y);
 if(v!==0&&v<1&&String(v).includes('e'))return sign+v.toFixed(Math.min(30,precision-1-Math.floor(Math.log10(v)))).replace(/0+$/,'').replace(/\.$/,'');
 return String(y);
}
if(typeof module!=='undefined')module.exports={createFX500,displayNumber,displayEntry,fractionDisplay,solveFXEquation,equationIndicator};
