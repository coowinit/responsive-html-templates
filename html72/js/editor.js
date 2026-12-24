'use strict';
let writing=false;
function cssText(p,comments=false,selector='.box'){
 const list=active(p),f=funcs(p);
 const items=list.map(k=>{
 const q={...base,unit:p.unit};
 for(let a of groups[keys.indexOf(k)][2])q[a]=p[a];
 return comments?'\n    /* '+explain(q)+' */\n    '+f[k]:f[k]
 });
 return selector+' {\n  '+(comments?'/* 原点以元素左上角为参考 */\n  ':'')+'transform-origin: '+origin(p)+';\n  transform: '+(items.join(' ')||'none')+';\n}'
}
function htmlPage(p){
 const css=cssText(p);
 if(example<0)return '<!doctype html>\n<html lang="zh-CN"><meta charset="utf-8"><title>变换实验</title>\n<style>body{margin:0;display:grid;place-items:center;height:100vh}.box{width:180px;height:130px;background:#5846e9;border-radius:15px;color:white;font:bold 86px/130px Arial;text-indent:18px} .box span{font:34px Arial;vertical-align:top;line-height:60px}\n'+css+'\n</style>\n<div class="box">F <span>↗</span></div></html>';
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+demos[example][0]+'</title>\n<style>'+sampleCSS(example)+'\n'+css+'\n</style>\n'+sampleHTML(example,p)+'</html>'
}
function bad(msg){throw Error(msg)}
function parseCSS(raw){
 let text=raw.replace(/\/\*[\s\S]*?\*\//g,'').trim();
 if(text.includes('{')){const m=text.match(/^[^{}]*\{([^{}]*)\}$/);if(!m)bad('请检查大括号，只输入一个规则。');text=m[1]}
 const decl={};
 for(let v of text.split(';').filter(x=>x.trim())){
 const m=v.trim().match(/^(transform(?:-origin)?)\s*:\s*([\s\S]+)$/i);
 if(!m)bad('请输入 transform 或 transform-origin 声明。');
 const k=m[1].toLowerCase();if(decl[k])bad('重复的 '+k+' 会覆盖前一条声明，请把函数写在一起。');decl[k]=m[2].trim()
 }
 if(!Object.keys(decl).length)bad('请先填写 CSS 声明。');
 const p={...base};let used='',unit='',previous='';
 function val(v,kind){
 const m=(v||'').match(/^([+-]?(?:\d*\.\d+|\d+))(px|%|deg)?$/i);if(!m)bad('请检查参数数量、数值或单位。');
 let n=Number(m[1]),u=(m[2]||'').toLowerCase();
 if(!Number.isFinite(n))bad('数值超出可用范围。');
 if(kind==='t'){
 if(!u&&n!==0||u==='deg')bad('平移请使用 px 或 %，例如 translateX(100px)。');
 if(u&&unit&&u!==unit&&n)bad('面板共用一个平移单位，请统一为 px 或 %。');
 if(u&&n)unit=u
 }else if(kind==='s'){if(u)bad('缩放使用无单位倍数，如 scale(1.2)。')}
 else if(n!==0&&u!=='deg'||u&&u!=='deg')bad('角度请写 deg，例如 rotate(45deg)。');
 return n
 }
 if(decl['transform-origin']){
 let a=decl['transform-origin'].toLowerCase().split(/\s+/);
 if(a.length>2)bad('仅支持二维原点。');
 if(a.length===1)a.push('center');
 if(['top','bottom'].includes(a[0])||['left','right'].includes(a[1]))a.reverse();
 [p.u,p.w]=a.map((v,i)=>{
 if(v==='center')return 50;if(v===(i?'top':'left')||v==='0')return 0;if(v===(i?'bottom':'right'))return 100;
 if(/^\d*\.?\d+%$/.test(v))return parseFloat(v);
 if(/^\d*\.?\d+px$/.test(v))return parseFloat(v)*100/(i?BH:BW);
 bad('原点可用 0% 至 100%、对应像素或 left top 等关键字。')
 })
 }
 let rest=(decl.transform||'none').toLowerCase();
 if(rest==='none')rest='';
 while(rest){
 const m=rest.match(/^(translate|scale|skew|rotate)([xy]?)\(([^()]*)\)/);
 if(!m||m[1]==='rotate'&&m[2])bad('仅支持 translate、rotate、scale、skew 及二维单轴写法。');
 const k=m[1][0]==='s'&&m[1]==='skew'?'k':m[1][0];
 const merging=used.includes(k);
 if(merging&&!(used.endsWith(k)&&'ts'.includes(k)&&m[2]&&previous&&previous!==m[2]))bad('重复函数无法直接合并，保留原顺序。');
 previous=merging?'':m[2];
 if(!merging)used+=k;const args=m[3].split(',').map(x=>val(x.trim(),k)),pair=groups[keys.indexOf(k)][2];
 if(args.length>(m[2]?1:pair.length))bad('参数数量不正确，请检查逗号。');
 p[pair[m[2]==='y'?1:0]]=args[0];
 if(!m[2]&&pair.length===2)p[pair[1]]=args[1]??(k==='s'?args[0]:0);
 rest=rest.slice(m[0].length).trim()
 }
 for(const [k,v] of Object.entries(decl))if(!CSS.supports(k,v))bad('浏览器无法解析 '+k+'，请检查语法。');
 p.unit=unit||'px';p.order=used+[...keys].filter(k=>!used.includes(k)).join('');
 for(let k in limits){
 const lim=unit==='%'?Math.max(300,Math.ceil(36000/(k==='x'?BW:BH))):Math.max(360,Math.ceil(3*(k==='x'?BW:BH)));const [lo,hi]='xy'.includes(k)?[-lim,lim]:limits[k];
 if(p[k]<lo||p[k]>hi)bad(k+' 参数超出面板范围 '+lo+' 至 '+hi+'。')
 }
 return p
}
