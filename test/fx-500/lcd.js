/* One-line segmented LCD. Text stays accessible and available for tests. */
const LCD_SEGMENTS={0:'abcdef',1:'bc',2:'abdeg',3:'abcdg',4:'bcfg',5:'acdfg',6:'acdefg',7:'abc',8:'abcdefg',9:'abcdfg',E:'adefg',L:'def', '-':'g','−':'g'};
const LCD_PATHS={a:'3,1 14,1 16,3 14,5 3,5 1,3',b:'15,5 17,3 17,15 15,17 13,15 13,7',c:'15,19 17,17 17,29 15,31 13,29 13,21',d:'3,29 14,29 16,31 14,33 3,33 1,31',e:'2,19 4,21 4,29 2,31 0,29 0,17',f:'2,5 4,7 4,15 2,17 0,15 0,3',g:'3,15 14,15 16,17 14,19 3,19 1,17'};
function lcdGlyph(ch,x,y,scale=1){
 const trans='translate('+x+' '+y+') scale('+scale+')';
 if(ch==='.')return {width:5*scale,html:'<g transform="'+trans+'"><circle cx="2.5" cy="31" r="2" fill="currentColor"/></g>'};
 if(ch==='┘')return {width:10*scale,html:'<g transform="'+trans+'"><path d="M7 16v14H0" fill="none" stroke="currentColor" stroke-width="2.7"/></g>'};
 if(ch==='°'||ch==='′'||ch==='″')return {width:8*scale,html:'<g transform="'+trans+'">'+(ch==='°'?'<circle cx="3.5" cy="5" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/>':ch==='′'?'<path d="M4 1L2 8" stroke="currentColor" stroke-width="2.2"/>':'<path d="M3 1L1 8M7 1L5 8" stroke="currentColor" stroke-width="1.8"/>')+'</g>'};
 if(!(ch in LCD_SEGMENTS))return null;
 const seg=LCD_SEGMENTS[ch],polys=Object.entries(LCD_PATHS).map(([k,p])=>'<polygon points="'+p+'" fill="currentColor" opacity="'+(seg.includes(k)?'1':'.055')+'"/>').join('');
 return {width:20*scale,html:'<g transform="'+trans+'">'+polys+'</g>'};
}
function lcdMarkup(value){
 if(!value)return null;let mant=value,exp=null;const m=value.match(/^(-?\d+(?:\.\d*)?)E([+-]?\d*)$/);
 if(m){mant=m[1];exp=m[2];}
 let x=0,body='';const append=(str,y,scale)=>{for(const ch of str){const g=lcdGlyph(ch,x,y,scale);if(!g)return false;body+=g.html;x+=g.width;}return true;};
 if(!append(mant,0,1))return null;
 if(exp!==null){x+=5;const sign=exp.startsWith('-')?'-':'',d=exp.replace(/^[+-]/,'');if(!append(sign+d.padStart(2,'0'),8,.67))return null;}
 return {width:x,svg:'<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 '+Math.max(1,x)+' 34" preserveAspectRatio="xMaxYMid meet">'+body+'</svg>'};
}
if(typeof module!=='undefined')module.exports={lcdMarkup,lcdGlyph};
