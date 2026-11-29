/* Bernio 3 – first implementation pass. Pure calculator state, no browser or network dependencies. */
function createFX500(){
 const s={on:true,mode:'COMP',angle:'DEG',shift:false,select:false,format:'NORM',norm:1,digits:0,entry:'0',fresh:true,value:0,values:[],ops:[],memory:0,error:'',notice:'',repeat:null,lastBinary:null};
 const rank={'+':1,'-':1,'*':2,'/':2,'^':3,'root':3};
 const read=()=>Number(s.entry);
 const clean=x=>{if(!Number.isFinite(x)||Math.abs(x)>=1e100)throw Error('-E-');return Math.abs(x)<1e-99?0:x;};
 function show(x){s.value=clean(x);s.entry=String(s.value);s.fresh=true;}
 function reset(){s.entry='0';s.value=0;s.fresh=true;s.values=[];s.ops=[];s.error='';s.repeat=null;s.lastBinary=null;}
 function apply(op,a,b){if(op==='+')return a+b;if(op==='-')return a-b;if(op==='*')return a*b;if(op==='/')return a/b;if(op==='^')return a**b;if(op==='root')return a<0&&Number.isInteger(b)&&Math.abs(b%2)===1?-Math.pow(-a,1/b):Math.pow(a,1/b);throw Error('-E-');}
 function reduce(){const op=s.ops.pop(),b=s.values.pop(),a=s.values.pop();if(a===undefined||b===undefined||!rank[op])throw Error('-E-');const z=clean(apply(op,a,b));s.values.push(z);s.lastBinary={op,b};return z;}
 function binary(op){if(s.fresh&&s.ops.length&&rank[s.ops.at(-1)]&&s.values.length>s.ops.filter(x=>x==='(').length&&s.pending){s.ops[s.ops.length-1]=op;return;}
 const x=read();if(!Number.isFinite(x))throw Error('-E-');
 s.values.push(x);
 while(rank[s.ops.at(-1)]&&(rank[s.ops.at(-1)]>rank[op]||rank[s.ops.at(-1)]===rank[op]&&op!=='^'&&op!=='root'))reduce();
 s.ops.push(op);show(s.values.at(-1));s.pending=true;s.repeat=null;
 }
 function enterDigit(k){if(s.fresh){s.entry=k==='.'?'0.':k;s.fresh=false;}else if(k==='.'&&!s.entry.includes('.')&&!s.entry.includes('e'))s.entry+='.';else if(k!=='.'){if(s.entry.includes('e')){if(!/e[+-]?\d{2}$/.test(s.entry))s.entry+=k;}else if(s.entry.replace(/[^0-9]/g,'').length<10)s.entry=s.entry==='0'?k:s.entry+k;}s.pending=false;}
 function unary(k,shift){
 const x=read(),toRad=s.angle==='DEG'?Math.PI/180:s.angle==='GRA'?Math.PI/200:1;
 const f={sqrt:shift?z=>z*z:Math.sqrt,log:shift?z=>10**z:Math.log10,ln:shift?Math.exp:Math.log,sin:shift?z=>Math.asin(z)/toRad:z=>Math.sin(z*toRad),cos:shift?z=>Math.acos(z)/toRad:z=>Math.cos(z*toRad),tan:shift?z=>Math.atan(z)/toRad:z=>Math.tan(z*toRad),neg:shift?Math.cbrt:z=>-z,min:shift?z=>1/z:z=>z,mr:shift?z=>{if(z<0||!Number.isInteger(z)||z>69)throw Error('-E-');let r=1;for(let i=2;i<=z;i++)r*=i;return r;}:()=>s.memory};
 if(k==='min'&&!shift){s.memory=x;show(x);s.pending=false;return;}
 if(!f[k])return false;show(f[k](x));s.pending=false;return true;
 }
 function mode(k){s.select=false;if(k==='0'){reset();s.mode='COMP';s.pending=false;}
 else if(['4','5','6'].includes(k))s.angle={4:'DEG',5:'RAD',6:'GRA'}[k];
 else if(k==='9'){s.format='NORM';s.norm=s.norm===1?2:1;}
 else if(k==='7'||k==='8'){s.setting=k==='7'?'FIX':'SCI';s.notice='Zadej počet číslic';}
 else if(['1','2','3','.'].includes(k))s.notice='Režim '+({1:'QUAD',2:'SIMUL(2)',3:'SIMUL(3)','.':'SD'}[k])+' – plánovaná etapa';
 }
 function press(k){
 s.notice='';
 if(k==='ac'){s.on=true;reset();s.shift=s.select=false;s.setting=null;s.pending=false;return;}
 if(!s.on)return;
 if(k==='off'){s.on=false;return;}
 if(k==='shift'){s.shift=!s.shift;s.select=false;return;}
 if(k==='mode'){s.select=!s.select;s.shift=false;return;}
 if(s.error){if(k==='c'){reset();s.pending=false;}return;}
 if(s.setting){if(/^\d$/.test(k)){s.format=s.setting;s.digits=Number(k);s.setting=null;}return;}
 if(s.select){mode(k);return;}
 const sh=s.shift;s.shift=false;
 try{
 if(k==='c'){s.entry='0';s.fresh=true;s.pending=false;return;}
 if(sh&&k==='0'){show(Number(displayNumber(read(),s).replace('E','e')));return;}
 if(sh&&k==='.') {show(Math.floor(Math.random()*1000)/1000);s.pending=false;return;}
 if(/^\d$/.test(k)||k==='.'){enterDigit(k);return;}
 if(k==='exp'){if(s.fresh||s.entry==='0'){show(Math.PI);s.pending=false;}else if(!s.entry.includes('e'))s.entry+='e';return;}
 if(k==='neg'&&!sh&&s.entry.includes('e')&&!s.fresh){s.entry=s.entry.replace(/e(-?)(\d*)$/,(_,m,d)=>'e'+(m?'':'-')+d);return;}
 if(k==='neg'&&!sh){s.entry=s.entry.startsWith('-')?s.entry.slice(1):'-'+s.entry;s.pending=false;return;}
 if(['+','-','*','/'].includes(k)){if(sh&&(k==='+'||k==='-')){s.notice='Převod souřadnic – plánovaná etapa';return;}binary(sh&&k==='*'?'^':sh&&k==='/'?'root':k);return;}
 if(k==='('&&!sh){s.ops.push('(');s.fresh=true;s.pending=true;return;}
 if(k===')'&&!sh){s.values.push(read());while(s.ops.length&&s.ops.at(-1)!=='(')reduce();if(s.ops.pop()!=='(')throw Error('-E-');show(s.values.pop());s.pending=false;return;}
 if(k==='='&&!sh){if(!s.ops.length&&s.repeat){show(apply(s.repeat.op,read(),s.repeat.b));return;}
 if(!s.ops.length)return;
 s.values.push(read());while(s.ops.length){if(s.ops.at(-1)==='(')throw Error('-E-');reduce();}
 show(s.values.pop());s.repeat=s.lastBinary;s.pending=false;return;}
 if(k==='mplus'){s.memory=clean(s.memory+(sh?-1:1)*read());s.fresh=true;return;}
 if(unary(k,sh))return;
 s.notice='Tato funkce bude doplněna v další etapě.';
 }catch(_){s.error='-E-';s.ops=[];s.values=[];s.pending=false;}
 }
 return {s,press};
}
function displayNumber(x,s){
 if(!Number.isFinite(x))return '-E-';
 if(x===0)return s.format==='FIX'?x.toFixed(s.digits):'0';
 if(s.format==='FIX'&&Math.abs(x)<1e10)return x.toFixed(s.digits);
 if(s.format==='SCI'||Math.abs(x)>=1e10||Math.abs(x)<(s.norm===1?.01:1e-9))return x.toExponential(s.format==='SCI'?Math.max(1,s.digits||10)-1:9).replace(/(\.\d*?[1-9])0+e/,'$1e').replace(/\.0+e/,'e').replace('e+','E').replace('e','E');
 return String(Number(x.toPrecision(10)));
}
if(typeof module!=='undefined')module.exports={createFX500,displayNumber};
