// Run from this directory: node tests.cjs
// No browser dependencies: tests use only the actual parser and calculation functions.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(script);
const code=html.slice(html.indexOf('function cePrimeFactors'),html.indexOf('  function toEngineering('));
const state={drg:'DEG',ans:0,memVars:{}};
const run=new Function('state',code+`
return raw=>{const rpn=toRPN(substituteVars(tokenize(normalizeInput(raw))));const numeric=evalRPN(rpn),exact=ceExactRPN(rpn);state.ans=numeric;state.ceAnsTerms=exact?.terms;return {numeric,exact};};`)(state);
let passed=0;
function check(name,fn){fn();passed++;console.log('PASS '+name);}
function calc(raw,expected,n,d){check(raw,()=>{const {numeric,exact}=run(raw);assert.ok(Math.abs(numeric-expected)<1e-9);if(n!==undefined){assert.equal(exact?.numerator,n);assert.equal(exact?.denominator,d);}});}
calc('«1¦3»+«1¦6»',.5,'1','2');
calc('«3⟨3⟩¦2»+«⟨2⟩¦3»',3*Math.sqrt(3)/2+Math.sqrt(2)/3,'9√3+2√2','6');
calc('⟦2¦1¦3⟧',7/3,'7','3');
calc('⟨«9¦16»⟩',.75,'3','4');
calc('⟪−27⟫',-3);
calc('⟬2¦8⟭',3);
calc('⟮4¦81⟯',3);
calc('2⟰−3⟱',.125,'1','8');
calc('⟲−7⟳',7,'7','1');
calc('-2^2',-4,'−4','1');
calc('2^-2',.25,'1','4');
calc('2(3+4)',14,'14','1');
calc('5C2',10);
calc('π/2',Math.PI/2,'π','2');
calc('Ans×2',Math.PI,'π','1');
calc('2π',2*Math.PI,'2π','1');
calc('sin(30)',.5,'1','2');
calc('cos(45)',Math.SQRT1_2,'√2','2');
calc('tan(60)',Math.sqrt(3),'√3','1');
calc('1/(1+sqrt(2))',Math.sqrt(2)-1,'√2−1','1');
state.drg='RAD';calc('sin(π/3)',Math.sqrt(3)/2,'√3','2');state.drg='DEG';
check('empty fraction rejected',()=>assert.throws(()=>run('«¦2»')));
check('RanInt evaluation',()=>{for(let i=0;i<20;i++){const {numeric}=run('RanInt(1,6)');assert.ok(Number.isInteger(numeric)&&numeric>=1&&numeric<=6);}});
const f=new Function(code+'\nreturn {cePrimeFactors,ceRanInt,ceEngineeringExponent};')();
check('FACT 1014',()=>assert.equal(f.cePrimeFactors(1014),'2×3×13<sup>2</sup>'));
check('FACT 36',()=>assert.equal(f.cePrimeFactors(36),'2<sup>2</sup>×3<sup>2</sup>'));
check('RanInt min',()=>assert.equal(f.ceRanInt(-3,6,()=>0),-3));
check('RanInt max',()=>assert.equal(f.ceRanInt(-3,6,()=>.999999),6));
check('RanInt invalid',()=>assert.throws(()=>f.ceRanInt(3,2)));
check('ENG 1234 sequence',()=>{let e=null;const out=[];for(const rev of [false,false,true,true]){e=f.ceEngineeringExponent(1234,e,rev);out.push(e);}assert.deepEqual(out,[3,0,3,6]);});
const history=html.slice(html.indexOf('const ceHistory=[]'),html.indexOf('function clearForNewEntry'));
check('Undo and replay',()=>{const st={raw:'',cursor:0,ans:0,calcMode:'COMP',resultShown:false};const r=new Function('state','render',history+`
ceRemember();state.raw='123';state.cursor=3;ceRemember();state.raw='124';ceUndoEdit();
const r=[state.raw==='123'&&state.cursor===3];
state.raw='2+2';state.resultShown=true;state.resultStr='4';state.lastRes={type:'num',v:4};ceSaveHistory();
state.raw='3+4';state.resultStr='7';state.lastRes={type:'num',v:7};ceSaveHistory();
r.push(ceBrowseHistory(-1)&&state.raw==='3+4');r.push(ceBrowseHistory(-1)&&state.raw==='2+2');r.push(ceReplayCursor(-1)&&state.cursor===3&&!state.resultShown);return r;`)(st,()=>{});assert.ok(r.every(Boolean));});

const refs=new Function('state',code+'\nreturn {CE_CONSTANTS,CE_CONVERSIONS,ceConstToken,ceConvToken,ceConvert,ceStats,ceStatRows,ceRegression,ceTableRange,ceTableValues,ceTableEval};')(state);
check('47 constants',()=>assert.equal(refs.CE_CONSTANTS.length,47));
check('38 conversions',()=>assert.equal(refs.CE_CONVERSIONS.length,38));
for(let i=0;i<47;i++)check('constant '+refs.CE_CONSTANTS[i][0],()=>assert.equal(run(refs.ceConstToken(i)).numeric,refs.CE_CONSTANTS[i][1]));
for(let i=0;i<38;i+=2)check('conversion round trip '+refs.CE_CONVERSIONS[i][0],()=>assert.ok(Math.abs(refs.ceConvert(refs.ceConvert(17,i),i+1)-17)<1e-10));
calc('5'+refs.ceConvToken(1),5/2.54);
calc('32'+refs.ceConvToken(36),0);
calc('100'+refs.ceConvToken(37),212);
calc('2'+refs.ceConstToken(2),599584916);
check('weighted statistics from manual',()=>{const v=refs.ceStats(refs.ceStatRows([[1,1],[2,2],[3,3],[4,2],[5,1]],false,true));assert.equal(v.n,9);assert.equal(v['x̄'],3);assert.equal(v.Med,3);assert.equal(v['Q₁'],2);assert.equal(v['Q₃'],4);});
const xx=[1,2,3,4,5];
for(const [type,fn,a,b,c] of [['lin',x=>2+3*x,2,3],['quad',x=>2+3*x+4*x*x,2,3,4],['log',x=>2+3*Math.log(x),2,3],['exp',x=>2*Math.exp(.3*x),2,.3],['abexp',x=>2*1.5**x,2,1.5],['pow',x=>2*x**3,2,3],['inv',x=>2+3/x,2,3]])check('regression '+type,()=>{const o=refs.ceRegression(xx.map(x=>[x,fn(x),1]),type);const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7*Math.max(1,Math.abs(y)));near(o.a,a);near(o.b,b);near(o.predict(2.5),fn(2.5));if(c)near(o.c,c);else near(o.inverse(fn(2.5)),2.5);});
check('log regression from manual',()=>{const q=refs.ceRegression([[170,66,1],[173,68,1],[179,75,1]],'log');assert.ok(Math.abs(q.a+852.1627746)<1e-6);assert.ok(Math.abs(q.b-178.6897969)<1e-6);assert.ok(Math.abs(q.r-.9919863213)<1e-9);});
check('two function table from manual',()=>assert.deepEqual(refs.ceTableValues('X^2+«1¦2»','X^2-«1¦2»',-1,1,.5,true),[[-1,1.5,.5],[-.5,.75,-.25],[0,.5,-.5],[.5,.75,-.25],[1,1.5,.5]]));
check('maximum rows one function',()=>assert.equal(refs.ceTableRange(1,45,1,45).length,45));
check('maximum rows two functions',()=>assert.equal(refs.ceTableRange(1,30,1,30).length,30));
for(const a of [[1,46,1,45],[1,31,1,30],[1,5,0,45],[5,1,1,45]])check('invalid table range '+a,()=>assert.throws(()=>refs.ceTableRange(...a)));
check('undefined table value',()=>assert.ok(Number.isNaN(refs.ceTableEval('1/X',0))));
check('implicit multiplication and preservation of X',()=>{state.memVars.X=17;assert.equal(refs.ceTableEval('2X+1',2),5);assert.equal(state.memVars.X,17);});


calc('6÷2(1+2)',1,'1','1');
calc('6÷2×(1+2)',9,'9','1');
calc('2÷2π',1/Math.PI);
calc('4×sin(30)×(30+10×3',120,'120','1');
calc('3ʟ1ʟ2+5ʟ3ʟ2',10,'10','1');
calc('RanInt(3,3',3);
const editor=new Function('state',code+'\nreturn {ceAtomSpan,ceExactHTML,ceExactRPN,normalizeInput,tokenize,toRPN,substituteVars};')(state);
check('INS following template span',()=>assert.deepEqual(editor.ceAtomSpan('1+«7¦6»',2,1),[2,7]));
check('fraction numerator before cursor',()=>assert.deepEqual(editor.ceAtomSpan('1+27',4,-1),[2,4]));
check('line fraction output',()=>{state.ceLine=true;assert.equal(editor.ceExactHTML(run('4ʟ5+2ʟ3').exact,false),'22┘15');state.ceLine=false;});
check('line mixed fraction output',()=>{state.ceLine=true;assert.equal(editor.ceExactHTML(run('3ʟ2').exact,true),'1┘1┘2');state.ceLine=false;});
const multiCode=html.slice(html.indexOf('function ceMultiNext'),html.indexOf('function evaluate(){'));
const multi=new Function(multiCode+'\nreturn ceMultiNext;')();
check('multiple expressions, Disp and final result',()=>{let m=multi('3+3:3×3',null,false,false);assert.equal(run(m.raw).numeric,6);assert.equal(m.current.index,0);m=multi(m.raw,m.current,true,false);assert.equal(run(m.raw).numeric,9);assert.equal(m.current.index,1);assert.ok(multi(m.raw,m.current,true,false).done);});
check('new line separates expressions',()=>{let m=multi('1+2\n3+4',null,false,false);assert.equal(m.raw,'1+2');m=multi(m.raw,m.current,true,false);assert.equal(m.raw,'3+4');});
check('UNDO repeats last undone operation',()=>{const st={raw:'1',cursor:1};const ok=new Function('state','render',history+'\nceRemember();state.raw="12";state.cursor=2;ceUndoEdit();const a=state.raw==="1";ceUndoEdit();return a&&state.raw==="12";')(st,()=>{});assert.ok(ok);});


calc('⦅5¦3⦆',125,'125','1');
calc('5⟰2⟱',25,'25','1');
calc('2+⦅5¦2⦆',27,'27','1');
calc('⦉3⦊',1000,'1000','1');
calc('⦗2⦘',Math.exp(2));
calc('5⦃3⦄',5000);
calc('5⦃−3⦄',.005);
calc('1÷2⦃3⦄',.0005);
calc('2ℯ',2*Math.E);
calc('5',5);
calc('Ans⦃2⦄',500);
check('missing power base rejected',()=>assert.throws(()=>run('⦅¦3⦆')));
const powerPretty=html.slice(html.indexOf('function prettySegments'),html.indexOf('function scrollToCaret'));
check('power editor blank base and exponent, cursor and rendering',()=>{
 const st={raw:'',cursor:0,drg:'DEG',ans:0,memVars:{},decSep:',',ceLine:false};
 const editor=new Function('state','render','clearForNewEntry','SUPMARK','let ceWrapNext=false;\n'+powerPretty+'\n'+code+'\nreturn {draw:ceStructuredHTML,power:ceInsertPower,move:ceMoveFraction,insert:ceInsertTemplate};')(st,()=>{},()=>{},'\u2060');
 editor.power();assert.equal(st.raw,'⦅¦⦆');assert.equal(st.cursor,1);assert.equal((editor.draw(st.raw,st.cursor).match(/ce-slot/g)||[]).length,2);
 st.raw='⦅5¦⦆';st.cursor=2;editor.move('up');assert.equal(st.cursor,3);
 st.raw='5';st.cursor=1;editor.power();assert.equal(st.raw,'5⟰⟱');assert.equal((editor.draw(st.raw,st.cursor).match(/ce-slot/g)||[]).length,1);
 st.raw='5';st.cursor=1;editor.insert('⦃',true);assert.ok(editor.draw(st.raw,st.cursor).includes('×10<sup'));
});


const deletionTokens=html.slice(html.indexOf('const COMPOSITE_TOKENS'),html.indexOf('// najdi token končící'));
const deletionRanges=html.slice(html.indexOf('const CE_TEMPLATES'),html.indexOf('function ceHasTemplate'));
const deletionCode=html.slice(html.indexOf('function ceDeleteStep'),html.indexOf('function ceNormalizeTemplates'));
const del=new Function('SUPMARK',deletionTokens+code+'\nreturn ceDeleteStep;')('\u2060');
for(const [raw,p,w,c] of [
 ['8⟰2⟱',4,'8⟰⟱',2],['8⟰⟱',2,'⦅¦⦆',1],['8⟰⟱',3,'⦅¦⦆',1],['18⟰⟱',3,'⦅1¦⦆',2],
 ['8\u2060^(2)',6,'8⟰⟱',2],['8⟰12⟱',5,'8⟰1⟱',3],['⦅8¦2⦆',5,'⦅8¦⦆',3],['⦅8¦⦆',3,'⦅¦⦆',1],['⦅¦⦆',1,'',0],['⦅¦⦆',2,'',0],['2+⦅6¦⦆',5,'2+⦅¦⦆',3],['2+⦅¦⦆',3,'2+',2],
 ['log(',4,'',0],['asin ',5,'',0],['RanInt(',7,'',0],['2log(',5,'2',1],
 ['«7¦3»',5,'«7¦»',3],['«7¦»',3,'«¦»',1],['«¦»',1,'',0],['⟨8⟩',3,'⟨⟩',1],['⟨⟩',1,'',0],
 ['⟨«7¦3»⟩',7,'⟨«7¦»⟩',4],['2+⦉⦊',4,'2+',2],['5⦃3⦄',4,'5⦃⦄',2],['5⦃⦄',2,'5',1],
 ['Ans',3,'',0],['2+sin ',6,'2+',2],['log(',2,'',0],['12 ',3,'1',1],['8⟰−1⟱',5,'8⟰−⟱',3]
])check('DEL '+JSON.stringify(raw)+' @ '+p,()=>assert.deepEqual(del(raw,p),{raw:w,cursor:c}));


check('three-stage DEL of explicit and postfix power',()=>{for(const initial of ['⦅6¦3⦆','6⟰3⟱']){let x={raw:initial,cursor:initial.length};x=del(x.raw,x.cursor);assert.ok(x.raw.includes('6'));x=del(x.raw,x.cursor);assert.deepEqual(x,{raw:'⦅¦⦆',cursor:1});x=del(x.raw,x.cursor);assert.deepEqual(x,{raw:'',cursor:0});}});

const navPretty=html.slice(html.indexOf('function prettySegments'),html.indexOf('function fitLCDRow'));
const nav=new Function('state','SUPMARK',navPretty+'\n'+code+'\nreturn {stops:ceCursorStops,step:ceCursorStep,draw:ceStructuredHTML,pretty:prettySegments};')({decSep:','},'\u2060');
for(const [raw,w] of [
 ['12+log(34)',[0,1,2,3,7,8,9,10]],['sin 30+Ans',[0,4,5,6,7,10]],['asin 2',[0,5,6]],['RanInt(1,6)',[0,7,8,9,10,11]],
 ['8⟰2⟱',[0,1,2,3,4]],['«7¦3»',[0,1,2,3,4,5]],['⦅8¦2⦆',[1,2,3,4,5]],['2+⦅8¦2⦆',[0,1,3,4,5,6,7]],
 ['⟨log(2)⟩',[0,1,5,6,7,8]],['8\u2060^(2)',[0,1,6]],['12 ° ',[0,1,3,5]]
])check('cursor stops '+raw,()=>assert.deepEqual(nav.stops(raw),w));
for(const [raw,p,d,w] of [
 ['8⟰2⟱',4,-1,2],['8⟰2⟱',1,1,3],['8⟰2⟱',3,1,4],['8⟰2⟱',2,1,3],['8⟰2⟱',2,-1,1],
 ['8⟰12⟱',5,-1,3],['8⟰12⟱',3,-1,2],['8⟰⟱',3,-1,2],['8⟰⟱',1,1,2],['«7¦3»',5,-1,3],
 ['⟨log(2)⟩',8,-1,6],['⦅8¦2⦆',0,1,2],['⦅8¦2⦆',1,-1,1],['log(34)',0,1,4],['log(34)',4,-1,0],
 ['sin 30+Ans',0,1,4],['sin 30+Ans',10,-1,7]
])check('cursor step '+raw+' '+p+' '+d,()=>assert.equal(nav.step(raw,p,d),w));
check('rendered function labels share cursor units',()=>{assert.equal(nav.pretty('log(').length,1);assert.equal(nav.pretty('asin ').length,1);assert.equal(nav.pretty('Ans').length,1);assert.equal(nav.pretty('RanInt(').length,1);});
check('empty power fields contain caret, with stable slot count',()=>{const raw='⦅¦⦆',inside='<span class="ce-slot"><span class="caret">|</span></span>',blank='<span class="ce-slot"></span>';assert.equal(nav.step(raw,1,1),2);assert.equal(nav.step(raw,2,-1),1);assert.ok(nav.draw(raw,1).includes(inside+'<sup class="ce-exp">'+blank));assert.ok(nav.draw(raw,2).includes(blank+'<sup class="ce-exp">'+inside));assert.ok(nav.draw('6⟰⟱',2).includes('<sup class="ce-exp">'+inside));});
check('one caret per structured expression position',()=>{for(const raw of ['8⟰2⟱','«7¦3»','⟨log(2)⟩','2+⦅8¦2⦆'])for(const p of nav.stops(raw))assert.equal((nav.draw(raw,p).match(/class="caret"/g)||[]).length,1);});


check('exact square root has radical bar',()=>{const v=run('sqrt(8)').exact;assert.equal(v.numerator,'2√2');const h=editor.ceExactHTML(v,false);assert.ok(h.startsWith('2<span class="ce-root ce-result-root">'));assert.ok(h.includes('class="ce-root-hook"'));assert.ok(h.endsWith('</svg>2</span></span>'));});
check('exact fraction radical bars cover full radicands only',()=>{const v=run('(sqrt(8)+3)/(3+sqrt(5))').exact;const h=editor.ceExactHTML(v,false);assert.equal(v.numerator,'−2√10−3√5+6√2+9');assert.equal((h.match(/ce-result-root/g)||[]).length,3);assert.ok(h.includes('</svg>10</span></span>−3'));assert.ok(h.includes('</svg>2</span></span>+9'));assert.ok(h.includes('class="ce-d">4</span>'));});
check('structured roots share scalable hook and preserve editable index',()=>{for(const raw of ['⟨2⟩','⟪8⟫','⟮4¦81⟯','⟨«9¦16»⟩','⟨⟨2⟩⟩']){const h=nav.draw(raw,-1);assert.ok(h.includes('class="ce-root-hook"'));assert.ok(h.includes('class="ce-root-body"'));for(const p of nav.stops(raw))assert.equal((nav.draw(raw,p).match(/class="caret"/g)||[]).length,1);}assert.ok(nav.draw('⟮4¦81⟯',-1).includes('<sup class="ce-root-index">4</sup>'));assert.ok(nav.draw('⟪8⟫',-1).includes('<sup class="ce-root-index">3</sup>'));});
check('plain rational output unchanged',()=>assert.equal(editor.ceExactHTML(run('7/3').exact,false),'<span class="ce-frac"><span class="ce-n">7</span><span class="ce-d">3</span></span>'));

check('log base key has both slots',()=>assert.ok(html.includes('log<sub class="log-base-slot">□</sub><span class="log-arg-slot">□</span>')));
// Use the production DMS handler and result renderer without a browser.
const dmsCode=html.slice(html.indexOf('function degToDMS('),html.indexOf('// ===== MĚŘENÍ, ZDA SE TEXT'));
const dmsView=html.slice(html.indexOf('function updateResultView(){'),html.indexOf('function ceMultiNext('));
const dmsHandler=html.slice(html.indexOf("onPD(qs('#btnDMSsym'),()=>{"),html.indexOf("onPD(qs('#btnRCLSTO'), ()=>{"));
const dmsState={lastRes:{type:'num',v:-5/6},resultShown:true,editAfterResult:false,frac:true,eng:false,ceFactor:false,dmsDisplay:false,ceExact:{approx:-5/6}};
const dms=new Function('state',
 "let press;const qs=()=>null,onPD=(_,fn)=>press=fn,wantsAlphaCapture=()=>false,render=()=>{},stripZeros=s=>s,applyDecSepToStr=s=>s.replace('.',','),formatNumWithOptions=v=>String(v),limitDigits10=s=>s,ceExactHTML=()=>{throw Error('fraction unexpectedly displayed')};\n"
 +dmsCode+dmsView+dmsHandler+'\nreturn {press,degToDMS,dmsToDeg};')(dmsState);
check('negative exact fraction toggles to DMS',()=>{dms.press();assert.equal(dmsState.resultStr,'-0°50′0″');assert.equal(dmsState.frac,false);});
check('DMS toggles back to decimal',()=>{dms.press();assert.equal(dmsState.resultStr,String(-5/6));});
check('DMS can be toggled repeatedly',()=>{dms.press();assert.equal(dmsState.resultStr,'-0°50′0″');});
check('DMS preserves fractional seconds',()=>assert.equal(dms.degToDMS(1/7),'0°8′34,285714″'));
check('DMS preserves negative zero degrees',()=>assert.ok(Math.abs(dms.dmsToDeg(-0,50,0)+5/6)<1e-12));
// Mathematical domain and precision regression tests.
state.drg='DEG';
for(const raw of ["tan(90)","tan(270)","tan(-90)","log(0)","log(-1)","ln(0)","ln(-1)","logb(0,2)","logb(1,2)","logb(-2,4)","logb(2,0)","1/0","0/0","(1/0)^0","exp(1000)^0","sqrt(-1)","asin(1.0000000000001)","acos(-2)","atanh(1)","acosh(0)","0^0","0^-1","root(0,4)","root(2,-4)","2.5!","(-1)!","5.5C2","5C2.5","gcd(2.5,4)"])check('domain '+raw,()=>assert.throws(()=>run(raw)));
for(const [raw,v] of [["sin(180)",0],["cos(90)",0],["tan(180)",0],["tan(45)",1],["tan(89.999999999999)",57597600728799.03],["sin(0.00000000001)",1.7453292519943293e-13],["sinh(0.0000000000001)",1e-13],["log(100)",2],["ln(1)",0],["logb(0.5,4)",-2],["root(3,-27)",-3],["root(-3,-8)",-0.5],["0!",1],["5C2",10],["1/0.000000000001",1000000000000]])check('precision '+raw,()=>assert.ok(Math.abs(run(raw).numeric-v)<=1e-12*Math.max(Math.abs(v),1e-300)));
for(const [mode,bad,good] of [['RAD','tan(π/2)','sin(π)'],['GRAD','tan(100)','cos(100)']]){
 state.drg=mode;check(mode+' singularity',()=>assert.throws(()=>run(bad)));check(mode+' exact zero',()=>assert.equal(run(good).numeric,0));
}
state.drg='DEG';
console.log(passed+' regression checks passed; no browser test performed.');
