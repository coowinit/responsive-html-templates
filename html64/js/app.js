'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const clone=o=>JSON.parse(JSON.stringify(o)), px=n=>Math.round(n)+'px', num=n=>String(n).padStart(2,'0');
const colors=['#386af4','#8351e9','#079f97','#ed852c','#e64c86','#42639f','#419651'];
const C='grid-template-columns',T='grid-template-rows',F='grid-auto-flow',AC='grid-auto-columns',AR='grid-auto-rows',N='grid-template-areas',R='row-gap',K='column-gap',X='grid-column',Y='grid-row';
const base={display:'grid',[C]:'repeat(4, 1fr)',[T]:'repeat(3, 1fr)',[N]:'none',[F]:'row',[AC]:'100px',[AR]:'84px',[R]:'14px',[K]:'14px','justify-items':'stretch','align-items':'stretch','justify-content':'start','align-content':'start',width:'100%',height:'324px',padding:'12px','box-sizing':'border-box'};
const item={display:'grid',[X]:'auto',[Y]:'auto','justify-self':'auto','align-self':'auto',width:'auto',height:'auto',order:'0','z-index':'auto'};
const aligns=['stretch','start','center','end'],distribute=[...aligns,'space-between','space-around','space-evenly'];
const opts={display:['grid','inline-grid'],[F]:['row','column','row dense','column dense'],'justify-content':distribute,'align-content':distribute,'justify-items':aligns,'align-items':aligns,'justify-self':['auto',...aligns],'align-self':['auto',...aligns]};
function create(count,settings={},places=[],labels=[]){
 return {c:{...base,...settings},items:Array.from({length:count},(_,i)=>({label:labels[i]||num(i+1),style:{...item,...places[i]}}))};
}
function fresh(){return create(7,{},[{[X]:'1 / 3',[Y]:'1 / 3'},{[X]:'span 2'},{},{},{},{},{[X]:'span 2'}])}
let state=fresh(),sel=[0],snapshot=null,tab='CSS',linked=true,lesson='',timer,painting=false,calc='',geometry;
const guides={pad23:false,inspect:true,negative:false,zones:true,lines:true,tracks:true,size:true,gap:true};
const guideNames={pad23:'绿色内边距',inspect:'悬停检查器',negative:'负数网格线编号',zones:'空格、隐式轨道和重叠标记',lines:'网格线与编号',tracks:'轨道像素尺寸',size:'元素实际尺寸',gap:'轨道间距'};
const selected=()=>state.items[sel[0]];
function save(){window.refresh23?.();if(window.gridReady)academy.refresh();historySave();try{localStorage.setItem('grid-lab-23',JSON.stringify({state,guides,initial:window.baseline23,dark:document.body.classList.contains('dark')}))}catch{}}
try{let old=JSON.parse(localStorage.getItem('grid-lab-23'));if(old?.state?.items?.length){state=old.state;window.baseline23=old.initial;Object.assign(guides,old.guides);document.body.classList.toggle('dark',old.dark);linked=state.c[R]===state.c[K]}}catch{}
function toast(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2400)}
function modal(title,html){$('#title').textContent=title;$('#content').innerHTML=html;$('dialog').showModal()}
const rules=o=>Object.entries(o).map(([k,v])=>k+': '+v+';').join(' ');
const inner=o=>'<div>'+esc(o.label)+'</div>'+(o.style.display==='flex'?'<small>查看详情 →</small>':'');
const rect=e=>e.getBoundingClientRect(),n=v=>parseFloat(v)||0;
function control(p,o=state.c){
 const attr=' data-key="'+p+'" aria-label="'+p+'"';
 return opts[p]?'<select'+attr+'>'+opts[p].map(v=>'<option '+(o[p]===v?'selected':'')+'>'+v+'</option>').join('')+'</select>':'<input'+attr+' spellcheck="false" value="'+esc(o[p])+'" title="'+esc(o[p])+'">'
}
const field=(p,label,o)=>'<label class="field">'+label+control(p,o)+'</label>';
function track(p,cn,options=[],o=state.c){
 return '<label class="track"><span class="row"><code>'+p+'</code><small>'+cn+'</small></span>'+control(p,o)+'</label><div class="quick">'+options.map(([label,v])=>'<button data-p="'+p+'" data-v="'+v+'" title="'+v+'" class="'+(o[p]===v?'on':'')+'">'+label+'</button>').join('')+'</div>'
}
const multi=(p,k)=>track(p,k,[2,3,4,6].map(i=>[i+(p===C?' 列':' 行'),'repeat('+i+', 1fr)']));
function panel(){
 let left=$('#left'),right=$('#right'),expanded=all('#right details').map(e=>e.open);
 left.innerHTML=panels();
 let s=selected().style;
 right.innerHTML='<h2>网格子项<small>Item</small></h2><div class="row"><small>选择元素</small><span class="push"></span><button data-do="all">全选</button></div><div class="chips">'+state.items.map((o,i)=>'<button data-index="'+i+'" class="'+(sel.includes(i)?'sel':'')+'" style="--c:'+colors[i%7]+'">'+num(i+1)+'</button>').join('')+'</div><small>'+(sel.length===1?'按 Ctrl / ⌘ 点击可多选':'已选 '+sel.length+' 项，修改将批量应用')+'</small><hr>'+
 (sel.length===1?'<label class="field">显示内容<input id="label" maxlength="48" value="'+esc(selected().label)+'"></label>':'')+
 track(X,'列起点 / 终点',[['自动','auto'],['跨 2 列','span 2'],['整行','1 / -1']],s)+
 track(Y,'行起点 / 终点',[['自动','auto'],['跨 2 行','span 2'],['整列','1 / -1']],s)+
 '<div class="note">网格线从 1 开始。<code>1 / 3</code> 从第 1 条线到第 3 条线，共占 2 格。<code>-1</code> 是显式网格的末线。</div>'+
 itemOptions()+alignBar('justify-self',s)+alignBar('align-self',s)+
 '<details><summary>尺寸、顺序和层级</summary>'+field('width','宽度',s)+field('height','高度',s)+field('order','order',s)+field('z-index','z-index',s)+'<small class="desc">order 调整自动放置顺序，重叠时 z-index 较大的元素显示在前。</small></details><button class="wide" data-do="restore">重置所选子项</button>';
 all('#right details').forEach((e,i)=>e.open=!!expanded[i]);
 $('#device').value=[...$('#device').options].some(x=>x.value===state.c.width)?state.c.width:'';
 $('[data-do=compare]').classList.toggle('on',!!snapshot);
 $('[data-do=remove]').disabled=sel.length===state.items.length;
 $('[data-do=paint]').classList.toggle('on',painting);
 $('[data-do=paint]').textContent=painting?'退出拖选':'▧ 拖选定位';
 $('#view').classList.toggle('painting',painting);window.refinePanel23?.()
}
function valid(p,v){
 if(opts[p])return opts[p].includes(v);
 if(!v||v.length>500||!/^[-a-zA-Z0-9_./, %"()]+$/.test(v)||/url|var\(|inherit|initial|revert|unset|subgrid|masonry/i.test(v))return false;
 if([X,Y].includes(p)&&[...v.matchAll(/\d+/g)].some(m=>+m[0]>64))return false;
 if([...v.matchAll(/repeat\(\s*(\d+)\s*,/ig)].some(m=>+m[1]>64))return false;
 return CSS.supports(p,v);
}
function apply(p,v,right=[X,Y].includes(p)){
 if(right)sel.forEach(i=>state.items[i].style[p]=v);
 else {state.c[p]=v;if(linked&&[R,K].includes(p))state.c[R]=state.c[K]=v}
 lesson=''
}
function update(el){
 const p=el.dataset.key,right=!!el.closest('#right');
 let v=el.value.trim();
 if([R,K,'width','height','padding',AC,AR].includes(p)&&/^\d+(\.\d+)?$/.test(v))v+='px';
 if([C,T].includes(p)&&/^[1-9]\d?$/.test(v))v='repeat('+v+', 1fr)';
 if(valid(p,v))apply(p,v,right);else toast(p===N?'各行须有相同格数，且同名区域必须组成矩形':'请检查 '+p+' 的取值，已恢复原值');
 el.value=(right?selected().style:state.c)[p];
 all('.quick button').forEach(b=>b.classList.toggle('on',b.dataset.v===([X,Y].includes(b.dataset.p)?selected().style:state.c)[b.dataset.p]));
 if([R,K].includes(p))for(let k of [R,K]){$('[data-slide="'+k+'"]').value=n(state.c[k]);$('[data-key="'+k+'"]').value=state.c[k]}
 if(!right&&p==='width')$('#device').value=state.c.width;
 if([C,T].includes(p)&&unitEdit)panel();draw()
}
function boxHTML(st,frozen){
return '<div class="pane"><div class="frame"><div class="box" style="'+esc(rules(st.c))+'">'+st.items.map(({label,style},i)=>'<div class="tile '+(!frozen&&sel.includes(i)?'selected':'')+'" '+(frozen?'':'tabindex="0" role="button" data-index="'+i+'"')+' style="background:'+colors[i%7]+';'+esc(rules(style))+'">'+inner({label,style},st.bottom)+'<span></span></div>').join('')+'</div><div class="overlay"></div></div></div>'
}
function syncMenus(){
for(const el of all('#left .field select,#right .field select,#device,#speed,.tr select')){
 if(!el.closest('.selectbox')){
  const wrap=document.createElement('span');
  wrap.className='selectbox';
  el.before(wrap);wrap.append(document.createElement('span'),el)
 }
 el.previousElementSibling.textContent=el.selectedOptions[0]?.textContent||'自定义'
}
}
// 在布局更新前记录位置，更新后仅对预览元素执行 FLIP 过渡。
function draw(){
const oldTiles=all('.pane:last-child .tile');
const before=oldTiles.map(rect);
inspector.hidden=true;
const animate=speed&&!motion&&!drag&&!matchMedia('(prefers-reduced-motion: reduce)').matches;

syncMenus();
let scroll=all('.pane').map(p=>[p.scrollLeft,p.scrollTop]);
$('#view').innerHTML=(snapshot?boxHTML(snapshot,true):'')+boxHTML(state,false);
all('.pane').forEach((p,i)=>p.scrollTo(...(scroll[i]||[0,0])));
if(window.realCards&&look===2)realCards();measure();save();
const after=all('.pane:last-child .tile');
if(animate&&after.length<before.length){
 oldTiles.forEach((t,i)=>{
  if(!t.classList.contains('selected'))return;
  const el=t.cloneNode(true),r=before[i];
  el.removeAttribute('data-index');el.removeAttribute('tabindex');
  Object.assign(el.style,{position:'fixed',top:r.y+'px',left:r.x+'px',width:r.width+'px',height:r.height+'px',pointerEvents:'none',zIndex:9000});
  document.body.append(el);
  el.animate([{opacity:1},{opacity:0,transform:'scale(.75)'}],{duration:180/speed}).onfinish=()=>el.remove()
 });
}
if(animate&&before.length&&after.length>before.length)after.slice(before.length).forEach(e=>e.animate([{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'none'}],{duration:220/speed}));
if(animate&&before.length===after.length){
 const boxes=after.map(rect);
 after.forEach((tile,i)=>{
  const a=before[i],b=boxes[i];
  if(!b.width||!b.height)return;
  const dx=a.x-b.x,dy=a.y-b.y;
  if(Math.abs(dx)+Math.abs(dy)+Math.abs(a.width-b.width)+Math.abs(a.height-b.height)<0.5)return;
  tile.style.transformOrigin='top left';
  const zones=tile.closest('.pane').querySelector('.zones');
if(zones&&!zones.getAnimations().length)zones.animate([{opacity:0},{opacity:0,offset:.6},{opacity:1}],{duration:320/speed});
tile.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+a.width/b.width+','+a.height/b.height+')'},{transform:'none'}],{duration:300/speed,easing:'cubic-bezier(.22,.8,.32,1)'});
 })
}
}
function render(){panel();draw()}
// 绝对定位的测量节点不会参与自动排版。以浏览器实际计算的轨道为准。
function tracks(box,axis,count,r){
 const col=axis===X,probes=[];
 for(let i=1;i<=Math.min(count,64);i++){
  let e=document.createElement('i');
  e.style.cssText='position:absolute;visibility:hidden;inset:0;align-self:stretch;justify-self:stretch;'+axis+':'+i+' / '+(i+1);
  probes.push(e);box.append(e)
 }
 const arr=probes.map(e=>{const a=rect(e);return {start:col?a.left-r.left:a.top-r.top,end:col?a.right-r.left:a.bottom-r.top,size:col?a.width:a.height}});
 probes.forEach(e=>e.remove());return arr;
}
function measure(){
 if(document.body.classList.contains("studioMode"))return;
 const boxes=all('#view .box');
 boxes.forEach((box,index)=>{
  let live=index===boxes.length-1,st=live?state:snapshot,cs=getComputedStyle(box),r=rect(box),w=r.width,h=r.height,over=box.nextElementSibling;
  Object.assign(over.style,{left:box.offsetLeft+'px',top:box.offsetTop+'px',width:w+'px',height:h+'px'});
  const tiles=[...box.children];
  tiles.forEach(t=>t.lastChild.textContent=guides.size&&t.offsetWidth>=67&&t.offsetHeight>=50?t.offsetWidth+' × '+t.offsetHeight:'');
  const count=p=>(cs[p].match(/[\d.]+px/g)||[]).length;
  const nx=count(C),ny=count(T),xs=tracks(box,X,nx,r),ys=tracks(box,Y,ny,r);
  const [ex,ey]=explicit(box,r,st);
  const id='gridgap'+index;
  let svg='<defs><mask id="cut'+index+'" maskUnits="userSpaceOnUse" x="-80" y="-80" width="'+(Math.max(w,box.scrollWidth)+180)+'" height="'+(Math.max(h,box.scrollHeight)+180)+'"><rect x="-80" y="-80" width="'+(Math.max(w,box.scrollWidth)+180)+'" height="'+(Math.max(h,box.scrollHeight)+180)+'" fill="white"/>'+tiles.map(t=>'<rect x="'+t.offsetLeft+'" y="'+t.offsetTop+'" width="'+t.offsetWidth+'" height="'+t.offsetHeight+'" fill="black"/>').join('')+'</mask><pattern id="'+id+'" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="#ed9232" opacity=".15"/><rect width="1.6" height="6" fill="#ed9232" opacity=".43"/></pattern></defs><g class="zones">';
  function axis(arr,col){
   const labels=tokens(st.c[col?C:T]);
   const len=col?Math.max(h,box.scrollHeight):Math.max(w,box.scrollWidth),color=col?'var(--blue)':'var(--cross)',dim=col?'width':'height',gap=cs[col?K:R];
   let magnitude=n(gap);
   if(gap.endsWith('%'))magnitude*=((col?w:h)-2*n(cs.paddingLeft))/100;
   let prior=-100;
   const nodes=arr.map((a,i)=>i?(a.start+arr[i-1].end)/2:a.start);
   if(arr.length)nodes.push(arr.at(-1).end);
   arr.forEach((a,i)=>{
    if(guides.tracks&&a.size>(col?44:23)){
     const mid=(a.start+a.end)/2;
     svg+='<text x="'+(col?mid:-29)+'" y="'+(col?-26:mid+4)+'" text-anchor="middle">'+(col&&a.size>104&&labels.length===arr.length&&labels[i].endsWith('fr')?esc(labels[i])+' · ':'')+px(a.size)+'</text>';
    }
    if(i&&guides.gap&&magnitude>0){
     let d=Math.min(magnitude,a.start-arr[i-1].end);
     if(d>.1)svg+='<rect mask="url(#cut'+index+')" x="'+(col?a.start-d:0)+'" y="'+(col?0:a.start-d)+'" width="'+(col?d:w)+'" height="'+(col?h:d)+'" fill="url(#'+id+')"/>';
    }
   });
   if(!guides.lines)return;
   nodes.forEach((v,i)=>{
    svg+='<path mask="url(#cut'+index+')" d="'+(col?'M'+v+' 0v':'M0 '+v+'h')+len+'" stroke="'+color+'" opacity=".45" stroke-dasharray="3 4"/>';
    if(v-prior<19)return;prior=v;
    const end=col?ex:ey;
    if(guides.negative&&i<=end)svg+='<text class="neg" text-anchor="middle" x="'+(col?v:w+16)+'" y="'+(col?h+18:v+4)+'">'+(i-end-1)+'</text>';
    const a=col?v:-10,b=col?-10:v;
    svg+='<circle cx="'+a+'" cy="'+b+'" r="8" fill="var(--bg)" stroke="'+color+'" stroke-opacity=".35"/><text data-guideaxis="'+(+!col)+'" data-at="'+v+'" class="lineid '+(col?'':'crossid')+'" x="'+a+'" y="'+(b+3.5)+'" text-anchor="middle">'+(i+1)+'</text>'
   })
  }
  axis(xs,true);axis(ys,false);
  if(snapshot)svg+='<text class="lineid" x="-26" y="-22">'+(live?'B':'A')+'</text>';
  over.innerHTML='<svg width="100%" height="100%" style="overflow:visible">'+svg+'</g></svg>'+(live?'<div class="handle x" title="调整宽度"></div><div class="handle y" title="调整高度"></div>':'');
  if(!live)return;
  geometry={box,xs,ys,over,ex,ey,loc:placements(box,xs,ys)};
  $('#measure').textContent=Math.round(w)+' × '+Math.round(h)+' px';
  $('#legend').innerHTML='<b>'+nx+' 列 × '+ny+' 行</b>'+['lines','negative','tracks','gap','pad23'].map((k,i)=>'<button data-toggle="'+k+'" aria-pressed="'+guides[k]+'" style="--sample:'+['#6861de','#2599bc','#2599bc','#ed9232','#11aa82'][i]+'">'+['网格线','负线号','轨道尺寸','间距','内边距'][i]+'</button>').join('');
  const table=(arr,axis)=>'<table><tr><th>'+axis+'</th><th>网格线</th><th>实际尺寸</th></tr>'+arr.map((a,i)=>'<tr><td>'+axis+' '+(i+1)+'</td><td>'+(i+1)+' / '+(i+2)+'</td><td>'+a.size.toFixed(1)+' px</td></tr>').join('')+'</table>';
  calc=table(xs,'列')+table(ys,'行');
  let msg=lesson||'拖动色块移动位置，拖动控制点调整跨度，拖动网格线调宽高。';
  if(st.c[F].includes('dense')&&!lesson)msg='dense 会回填前面的空格，视觉位置可能与 HTML 顺序不同。';
  if(tiles.some((a,i)=>tiles.slice(i+1).some(b=>Math.min(a.offsetLeft+a.offsetWidth,b.offsetLeft+b.offsetWidth)>Math.max(a.offsetLeft,b.offsetLeft)&&Math.min(a.offsetTop+a.offsetHeight,b.offsetTop+b.offsetHeight)>Math.max(a.offsetTop,b.offsetTop))))msg='有元素重叠。可从左侧编号选取被遮挡的元素，调整起止线或层级。';
  if(nx>64||ny>64)msg='轨道过多，辅助线和尺寸表仅显示前 64 条轨道。';
  $('#hint').innerHTML='<b>ⓘ '+(painting?'拖选模式':lesson?'实验提示':'提示')+'</b>'+esc(painting?'按住并拖过目标单元格，松开后定位第 '+num(sel[0]+1)+' 项。按 Esc 取消。':msg);
  decorate(st);source();window.padding23?.()
 })
}
function css(){
const block=(selector,o)=>selector+' {\n'+Object.entries(o).map(([p,v])=>'  '+p+': '+v+';').join('\n')+'\n}';
let shared=Object.fromEntries(Object.keys(item).filter(k=>state.items.every(o=>o.style[k]===state.items[0].style[k])).map(k=>[k,state.items[0].style[k]]));
return [block('.container',state.c),block('.item',shared),...state.items.map((o,i)=>{let diff=Object.fromEntries(Object.entries(o.style).filter(([k])=>!(k in shared)));return Object.keys(diff).length?block('.item:nth-child('+(i+1)+')',diff):''})].filter(Boolean).join('\n\n')
}
function html(){return '<div class="container">\n'+state.items.map(o=>'  <div class="item">'+inner(o,state.bottom)+'</div>').join('\n')+'\n</div>'}
function source(){
if(window.lessonUI)return lessonUI()
all('[data-tab]').forEach(e=>e.classList.toggle('on',e.dataset.tab===tab));
$('[data-do=edit]').hidden=tab!=='CSS';$('[data-do=copy]').hidden=['calc','fr','guide'].includes(tab);
if(tab==='guide'){academy.explain();return}
$('#source').innerHTML=tab==='fr'?frReport():tab==='calc'?calc:'<pre>'+ (tab==='CSS'?css():html()).split('\n').map((l,i)=>'<i>'+num(i+1)+'</i>'+(l.startsWith('.')?'<b>'+esc(l)+'</b>':esc(l).replace(/^  ([\w-]+): (.*);$/,'  <em>$1</em>: <span>$2</span>;'))).join('\n')+'</pre>'
}
function parseCSS(txt){
txt=txt.replace(/\/\*[\s\S]*?\*\//g,'');let next=clone(state),matches=[...txt.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
if(!matches.length||txt.replace(/([^{}]+)\{([^{}]*)\}/g,'').trim())throw Error('请检查 CSS 大括号');
for(let [,selector,body] of matches){
let key=selector.trim(),i=key.match(/^\.item:nth-child\((\d+)\)$/)?.[1];
let targets=key==='.container'?[next.c]:key==='.item'?next.items.map(o=>o.style):[next.items[Number(i)-1]?.style];
if(!targets[0])throw Error('不支持此选择器 '+key);
for(let line of body.split(';').filter(l=>l.trim())){
let [p,v,...rest]=line.split(':').map(x=>x.trim());
if(p==='gap'&&key==='.container'&&!rest.length&&valid('gap',v)&&v.trim().split(/ +/).length<=2){
const [r,c=r]=v.trim().split(/ +/);next.c[R]=r;next.c[K]=c;continue}
if(p==='display'&&key!=='.container'&&['flex','grid'].includes(v)&&!rest.length){targets.forEach(t=>t.display=v);continue}
if(p==='display'&&key!=='.container')throw Error('子项支持 grid 或 flex');
if(rest.length||!v||!Object.hasOwn(targets[0],p)||!valid(p,v))throw Error('请检查声明 '+line.trim());
targets.forEach(t=>t[p]=v)
}}
state=next;linked=state.c[R]===state.c[K];lesson=''
}
function download(){
let data='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Grid 实验结果</title><style>*{box-sizing:border-box}body{margin:0}.item{display:grid;place-content:center;text-align:center;overflow:hidden;overflow-wrap:anywhere;font:600 20px system-ui;color:white;border-radius:8px}'+colors.map((x,i)=>'.item:nth-child(7n+'+(i+1)+'){background:'+x+'}').join('')+css()+'</style>'+html()+'</html>';
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/html;charset=utf-8'}));a.download='grid-layout.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
async function copy(txt=currentText()){
try{await navigator.clipboard.writeText(txt)}catch{
let t=document.createElement('textarea');document.body.append(t);t.value=txt;t.select();let ok=document.execCommand('copy');t.remove();if(!ok){modal('请手动复制','<textarea readonly>'+esc(txt)+'</textarea>');return}}
toast('已复制 '+tab)
}
// 每个案例定义题目、提示和可继续编辑的布局。
const equal=(k)=>'repeat('+k+', 1fr)';
const named=(c,t,areas,keys,labels)=>create(keys.length,{[C]:c,[T]:t,[N]:areas},keys.map(k=>({[X]:k+' / '+k,[Y]:k+' / '+k})),labels);
const responsive=mode=>({[C]:'repeat('+mode+', minmax(135px, 1fr))',[T]:'100px',[AR]:'100px',height:'auto'});
const dense=flow=>create(5,{[C]:equal(3),[F]:flow},[{[X]:'span 2'},{[X]:'span 2'}]);
const lessons=[
 ['显式行列','将 3 列改为 2 列，多出的元素会进入隐式行。',create(6,{[C]:equal(3),[T]:equal(2)})],
 ['fr 比例','中间列分得两份可用空间，比较上方显示的实际尺寸。',create(6,{[C]:'1fr 2fr 1fr',[T]:equal(2)})],
 ['固定与弹性','左列固定 150px，拖动容器右侧观察其余两列。',create(6,{[C]:'150px 1fr 1fr',[T]:equal(2)})],
 ['repeat()','repeat(4, 1fr) 表示四个等分轨道，试试快捷列数。',create(12)],
 ['minmax()','首列最窄 140px、最宽 260px。拖窄画布观察边界。',create(4,{[C]:'minmax(140px, 260px) 1fr',[T]:equal(2)})],
 ['auto-fill','容器足够宽时保留空轨道。和 auto-fit 在相同宽度下比较。',create(2,responsive('auto-fill'))],
 ['auto-fit','空轨道折叠，已有卡片扩展。添加元素观察列数变化。',create(2,responsive('auto-fit'))],
 ['网格线定位','第 1 项从第 2 条列线延伸到第 4 条列线，跨两列。',create(7,{},[{[X]:'2 / 4',[Y]:'1 / 2'}])],
 ['span 跨行跨列','span 指定占用轨道数，起始位置由浏览器自动确定。',create(8,{},[{[X]:'span 2',[Y]:'span 2'}])],
 ['负线号','1 / -1 覆盖所有显式列。切换列数，观察第一项宽度。',create(7,{},[{[X]:'1 / -1'}])],
 ['隐式轨道','只定义一行，其余两行按 grid-auto-rows 自动生成。',create(8,{[C]:equal(3),[T]:'110px',[AR]:'68px'})],
 ['dense 回填','第一行右侧有空位。将 row 改成 row dense，观察 03 的位置。',dense('row')],
 ['两种间距','分别调整行距和列距，观察斜纹色带的变化。',create(9,{[C]:equal(3),[R]:'24px',[K]:'8px'})],
 ['格内对齐','选中 01，切换 justify-self 和 align-self，观察它在单元格中的位置。',create(4,{[C]:equal(2),[T]:equal(2)},[{width:'84px',height:'64px','align-self':'center','justify-self':'center'}])],
 ['整组轨道对齐','在左侧对齐方式中切换 justify-content，观察整组轨道移动。',create(6,{[C]:equal(3).replace('1fr','84px'),[T]:'75px 75px','justify-content':'center','align-content':'center'})],
 ['命名区域','在左侧展开命名区域。相同名称必须拼成长方形，点号保留空格。',named('1fr 2fr','1fr 1fr','"side hero" "side foot"',['side','hero','foot'],['侧栏','主图','说明'])]
];
const examples=[
 ['作品集拼图','用独立起止线和 span 组合出大小不同的卡片。',fresh()],
 ['网站骨架','命名区域拼出页头、侧栏、正文与页脚。',named('145px 1fr','56px 1fr 54px','"head head" "nav main" "foot foot"',['head','nav','main','foot'],['页头','导航','正文','页脚'])],
 ['产品目录','拖动右边界，观察产品自动换列。',create(8,responsive('auto-fit'),[],['户外地板','外墙板','围栏','庭院门','栏杆','格栅','龙骨','配件'])],
 ['材料色卡','等宽色卡配独立的行距与列距。',create(12,{[R]:'18px',[K]:'8px'})],
 ['图文画廊','左边大图跨两行，右边四张小图。',create(5,{[T]:equal(2)},[{[X]:'span 2',[Y]:'span 2'}],['封面','纹理','细节','场景','尺寸'])],
 ['数据看板','上方四个指标，下面左右按 3 比 1 分配。',create(6,{[T]:'80px 1fr'},[,,,,{[X]:'span 3'}],['访问','点击','咨询','订单','趋势','来源'])],
 ['商品详情','左侧主图跨行，右侧依次排列产品信息。',create(4,{[C]:'3fr 2fr',[T]:'64px 1fr 58px'},[{[Y]:'1 / -1'}],['产品主图','名称','规格','获取报价'])],
 ['杂志版面','头条占两列，推荐区占右侧两行。',create(5,{[C]:'1fr 1fr 1fr',[T]:'1fr 1fr 60px'},[{[X]:'span 2'},{[Y]:'span 2'},{},{},{[X]:'1 / -1'}],['头条','推荐','专题','图集','更多内容'])],
 ['紧凑卡片','dense 让后续小卡片补齐空位。',dense('row dense')],
 ['双栏表单','标签固定宽度，输入区自适应，末行跨列。',create(7,{[C]:'112px 1fr',[T]:equal(4)},[,,,,,,{[X]:'1 / -1'}],['姓名','联系人','公司','公司名称','邮箱','工作邮箱','提交'])],
 ['日历视图','周一至周日七列，首日从第三列开始。',create(30,{[C]:equal(7),[T]:equal(5),[K]:'6px',[R]:'6px',height:'390px'},[{[X]:'3 / 4'}])],
 ['叠放角标','两项使用相同区域，角标通过层级和对齐靠右上显示。',create(2,{[C]:'1fr',[T]:'1fr'},[{[X]:'1 / 2',[Y]:'1 / 2'},{[X]:'1 / 2',[Y]:'1 / 2',width:'90px',height:'54px','justify-self':'end','align-self':'start','z-index':'2'}],['主图','新品'])]
];
function preset(entry){
 window.baseline23=clone(entry[2]);
 window.clearClassic?.();
 state=clone(entry[2]);lesson=entry[1];linked=state.c[R]===state.c[K];painting=false;sel=[0];snapshot=null;tab='CSS';
 $('dialog').close();$('#code').classList.remove('fold');render();
 all('aside,#source').forEach(e=>e.scrollTop=0)
}
function choose(i,multi){
if(multi)sel=sel.includes(i)?(sel.length===1?sel:sel.filter(k=>k!==i)):[i,...sel];
else sel=[i];render()
}
function action(a){
if(['free','reset'].includes(a))academy.leave();
let s=state.items;
switch(a){
case 'undo':travel(true);return;
case 'redo':travel(false);return;
case 'diagnose':diagnose();return;
case 'plans':plansUI();return;
case 'close':$('dialog').close();return;
case 'theme':document.body.classList.toggle('dark');break;
case 'reset':window.clearClassic?.();format='lines';guides.negative=false;state=clone(window.baseline23||fresh());sel=[0];snapshot=null;lesson='';painting=false;linked=state.c[R]===state.c[K];tab='CSS';Object.assign(guides,{lines:true,size:true,gap:true,tracks:true});$('#code').classList.remove('fold');break;
case 'free':window.baseline23=fresh();clearClassic();tab='CSS';lesson='';painting=false;snapshot=null;break;
case 'learn':case 'examples':academy.open(a);return;
case 'export':download();return;
case 'add':case 'duplicate':
if(s.length>=40)return toast('最多支持 40 个元素');
s.push(a==='add'?{label:num(s.length+1),style:{...item}}:clone(selected()));sel=[s.length-1];break;
case 'remove':if(sel.length<s.length){state.items=s.filter((_,i)=>!sel.includes(i));sel=[0]}break;
case 'compare':snapshot=snapshot?null:clone(state);if(snapshot)toast('A 已冻结，修改参数可对比 B');break;
case 'guides':modal('画布辅助线',Object.keys(guides).map(p=>'<label class="field">'+guideNames[p]+'<input type="checkbox" data-guide="'+p+'" '+(guides[p]?'checked':'')+'></label>').join('')+'<p class="mut">橙色斜纹标记轨道间距。跨格子项会覆盖间距，辅助线用于显示其下方的网格结构。</p><button data-do="close" class="primary wide">完成</button>');return;
case 'paint':setLook(0);painting=!painting;if(painting)sel=[sel[0]];break;
case 'auto':s.forEach(o=>Object.assign(o.style,{[X]:'auto',[Y]:'auto',order:'0'}));state.c[N]='none';lesson='所有元素已清除定位，由浏览器按网格顺序放置。';painting=false;break;
case 'all':sel=s.map((_,i)=>i);break;
case 'applyAll':s.forEach(o=>o.style={...selected().style});break;
case 'restore':sel.forEach(i=>s[i].style={...item});break;
case 'expand':document.body.classList.toggle('expanded');break;

case 'fold':$('#code').classList.toggle('fold');return;
case 'copy':copyMenu22();return;
case 'edit':modal('编辑 CSS','<p class="mut">按当前选择器和属性修改值，未填写的属性保留原值。使用面板支持的长属性与数值，后面的规则按顺序覆盖。</p><textarea spellcheck="false">'+esc(currentText())+'</textarea><p id="error" style="color:var(--axis)"></p><button class="primary" data-do="commit">应用到画布</button>');return;
case 'commit':try{parseCSS($('dialog textarea').value);$('dialog').close()}catch(e){$('#error').textContent=e.message;return}break;
}
render()
}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-index],button');if(!b)return;
let d=b.dataset;
if(d.reset||d.align||d.unit||d.track||d.plan||d.fix)return;
if(d.toggle){setLook(0);guides[d.toggle]=!guides[d.toggle];draw()}
else if(d.index!==undefined&&!(painting&&b.matches('.tile')))choose(+d.index,e.metaKey||e.ctrlKey||e.shiftKey);
else if(d.p){apply(d.p,d.v);render()}
else if(d.bank)academy.load(d.bank,+d.id);
else if(d.tab){tab=d.tab;$('#code').classList.remove('fold');source();$('#source').scrollTop=0}
else if(d.do)action(d.do)
});
document.addEventListener('keydown',e=>{
 if(document.body.classList.contains('studioMode'))return;
if($('dialog').open)return;
if(e.key==='Escape'&&!$('dialog').open){document.body.classList.remove('expanded');painting=false;brush=null;render()}
if(e.target.matches('.tile')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
if(e.target.matches('input')&&e.key==='Enter')e.target.blur()
});
document.addEventListener('change',e=>{
let el=e.target,d=el.dataset;
if(d.key)update(el);
else if(d.guide){guides[d.guide]=el.checked;draw()}
else if(el.id==='device'){state.c.width=el.value;render()}
else if(el.id==='label'){el.value=selected().label=el.value||num(sel[0]+1);draw()}
else if(el.id==='link'){linked=el.checked;if(linked)state.c[K]=state.c[R];render()}
});
document.addEventListener('input',e=>{
let p=e.target.dataset.slide;if(!p)return;
sliding=true;apply(p,e.target.value+'px');for(let k of [R,K]){$('[data-slide="'+k+'"]').value=parseFloat(state.c[k]);$('[data-key="'+k+'"]').value=state.c[k]}draw()
});
let drag,brush;
function cellAt(e){
 const {box,xs,ys}=geometry,r=rect(box);
 const nearest=(arr,v)=>arr.findIndex((a,i)=>i===arr.length-1||v<(a.end+arr[i+1].start)/2);
 return [nearest(xs,e.clientX-r.left),nearest(ys,e.clientY-r.top)]
}
function mark(e){
 window.desk22Select?.('item');
 const [x,y]=cellAt(e),[a,b]=brush.start;
 const u=Math.min(x,a),v=Math.min(y,b),m=Math.max(x,a),k=Math.max(y,b);
 const {xs,ys,over}=geometry;
 let el=over.querySelector('.selection');
 if(!el){el=document.createElement('div');el.className='selection';over.append(el)}
 Object.assign(el.style,{left:xs[u].start+'px',top:ys[v].start+'px',width:xs[m].end-xs[u].start+'px',height:ys[k].end-ys[v].start+'px'});
 brush.pos=position([u,v,m,k]);showDrag(u,v,m,k);window.dragNote23?.(u,v,m,k);
 $('#hint').textContent='第 '+num(sel[0]+1)+' 项　grid-column: '+brush.pos[X]+'　grid-row: '+brush.pos[Y]
}
$('#view').addEventListener('pointerdown',e=>{
 if(!painting||e.button!==0||!geometry.box.contains(e.target)||!geometry.xs.length||!geometry.ys.length)return;
 e.preventDefault();$('#view').setPointerCapture(e.pointerId);brush={start:cellAt(e)};mark(e)
});
$('#view').addEventListener('pointermove',e=>{if(brush)mark(e)});
$('#view').addEventListener('pointerup',e=>{
 if(!brush)return;
 mark(e);Object.assign(selected().style,brush.pos);lesson='已定位第 '+num(sel[0]+1)+' 项。列线 '+brush.pos[X]+'，行线 '+brush.pos[Y]+'。';
 brush=null;painting=false;tab='CSS';render()
});
$('#view').addEventListener('pointercancel',()=>{brush=null;draw()});

document.addEventListener('pointerdown',e=>{
if(!e.target.matches('.handle'))return;
let b=e.target.parentNode.previousElementSibling,x=e.target.matches('.x');
drag={x,start:x?e.clientX:e.clientY,factor:b.offsetHeight+60<b.closest('.pane').clientHeight?2:1,init:n(getComputedStyle(b)[x?'width':'height'])};document.body.style.userSelect='none';e.preventDefault()
});
document.addEventListener('pointermove',e=>{
if(!drag)return;
let {x,start,init}=drag,p=x?'width':'height';
state.c[p]=px(Math.min(3000,Math.max(100,init+((x?e.clientX:e.clientY)-start)*(x?1:drag.factor))));
$('#left [data-key="'+p+'"]').value=state.c[p];if(x)$('#device').value='';draw()
});
function stop(){if(drag){drag=null;save()}document.body.style.userSelect=''}
for(let ev of ['pointerup','pointercancel','blur'])window.addEventListener(ev,stop);
// 轨道列表只展开可确定次数的 repeat，保留函数内部的空白。
function tokens(value){
 let parts=[],depth=0,start=0;
 for(let i=0;i<=value.length;i++){
  if(value[i]==='(')depth++;
  if(value[i]===')')depth--;
  if(!depth&&(i===value.length||/\s/.test(value[i]))){
   let word=value.slice(start,i);start=i+1;
   const m=word.match(/^repeat\(\s*(\d+)\s*,(.*)\)$/i);
   if(m)parts.push(...Array(+m[1]).fill(tokens(m[2])).flat());
   else if(word&&word!=='none')parts.push(word)
  }
 }
 return parts
}
let speed=1,motion=null,mode='px',collision='block',format='lines',unitEdit=false,historyList=[],future=[],last='',sliding=false;
const groups=(()=>{try{return JSON.parse(localStorage.getItem('groups23'))||{}}catch{return {}}})(),units=['fr','px','%','rem','vw','auto','min-content','max-content','minmax','fit-content'];
function editor(p){
 const values=tokens(state.c[p]),axis=p===C?'列':'行';
 if(values.some(v=>/^repeat/i.test(v)))return '<small>自动重复由容器尺寸决定。请修改上方 CSS，或选择固定轨道数。</small>';
 if(!unitEdit)return '';
 return '<div class="tracks">'+values.map((v,i)=>{
  let m=v.match(/^([\d.]+)(fr|px|%|rem|vw)$/),u=m?m[2]:v.split('(')[0];
  return '<div class="tr" data-axis="'+p+'" data-i="'+i+'"><small>'+axis+(i+1)+'</small><input aria-label="'+axis+(i+1)+' 数值" value="'+esc(m?m[1]:v)+'" '+(units.slice(5,8).includes(u)?'disabled':'')+'><select aria-label="'+axis+(i+1)+' 单位">'+[...new Set([...units,u])].map(k=>'<option '+(k===u?'selected':'')+'>'+esc(k)+'</option>').join('')+'</select><button data-track="copy" title="复制轨道">⧉</button><button data-track="del" title="删除轨道">−</button></div>'
 }).join('')+'<button class="wide" data-track="new" data-axis="'+p+'">＋ 添加'+axis+'</button></div>'
}
function setTracks(p,arr){
 if(arr.length>64||!arr.length||!valid(p,arr.join(' ')))toast('请检查轨道值，保留 1–64 条轨道');
 else apply(p,arr.join(' '));
 render()
}
function alignBar(p,o=state.c){
 const vertical=p.startsWith('align'),content=p.endsWith('content');
 return '<div class="track"><div class="row"><code>'+p+'</code><small>'+(vertical?'垂直':'水平')+(content?'整体':o===state.c?'格内':'单项')+'</small></div><div class="alignbar">'+opts[p].map(v=>{
 let a=({start:[2,8,14],center:[6,12,18],end:[10,16,22],stretch:[2,10,18],'space-between':[1,12,23],'space-around':[3,12,21],'space-evenly':[4,12,20]})[v];
 let icon=a?'<svg viewBox="0 0 28 28"><g transform="rotate('+(vertical?90:0)+' 14 14)">'+a.map((x,i)=>'<rect x="'+(content?x:({start:2,end:26-[14,9,19][i],stretch:2,center:14-[7,4.5,9.5][i]})[v])+'" y="'+(content?6:4+i*8)+'" width="'+(content?v==='stretch'?7:4:v==='stretch'?24:[14,9,19][i])+'" height="'+(content?16:4)+'" rx="1"/>').join('')+'</g></svg>':'<b>A</b>';
 return '<button data-align="'+p+'" data-v="'+v+'" title="'+p+': '+v+'" class="'+(v===o[p]?'on':'')+'">'+icon+'<span>'+v+'</span></button>'
 }).join('')+'</div></div>'
}
const hints=['设置容器边界与内边距','每个值定义一条轨道，支持 repeat 和 minmax','同步或分别调整两轴间距','自动放置及新增轨道的尺寸','区分格内元素和整组轨道','用矩形区域为布局命名'];
function section(i,name,html,props){
 const icon=['M3 4h16v14H3z','M3 4h16v14H3zM8 4v14m6-14v14M3 11h16','M4 4v14M18 4v14M8 11h6','M3 6h13l-3-3m3 3-3 3M18 16H5l3-3m-3 3 3 3','M11 2v18M4 6h14M6 11h10M3 16h16','M3 4h16v14H3zM3 10h16M9 10v8'][i];
 return '<details data-group="'+i+'" '+((groups[i]??([1,2].includes(i)))?'open':'')+'><summary title="'+hints[i]+'"><svg width="20" height="20" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7"><path d="'+icon+'"/></svg>'+name+'<button aria-label="重置'+name+'" title="重置此组" data-reset="'+props.join(',')+'"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4v6h6M4 10a8 8 0 1 1 1 6"/></svg></button><span class="arrow23"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></summary>'+html+'</details>'
}
function panels(){
 all('#left details[data-group]').forEach(e=>groups[e.dataset.group]=e.open);
 const c=state.c;
 return '<h2>网格容器<small>Container</small></h2>'+
 section(0,'基础布局 · Box',field('display','布局模式')+field('width','宽度')+field('height','高度')+field('padding','内边距'),['display','width','height','padding'])+
 section(1,'网格轨道 · Tracks','<div class="quick">'+['CSS 输入','逐轨编辑'].map((v,i)=>'<button data-unit="'+i+'" class="'+(i===+unitEdit?'on':'')+'">'+v+'</button>').join('')+'</div>'+multi(C,'列轨道')+editor(C)+multi(T,'行轨道')+editor(T)+fieldMode(),[C,T])+
 section(2,'网格间距 · Gap','<label class="mut"><input type="checkbox" id="link" '+(linked?'checked':'')+'>同步行列间距</label>'+[R,K].map((p,i)=>'<label class="field">'+(i?'列距':'行距')+'<input type="range" min="0" max="80" data-slide="'+p+'" value="'+n(c[p])+'">'+control(p)+'</label>').join(''),[R,K])+
 section(3,'自动排列 · Flow',field(F,F)+field(AR,'隐式行高')+field(AC,'隐式列宽')+'<small>dense 允许后续元素回填空格。</small>',[F,AR,AC])+
 section(4,'对齐方式 · Align',['justify-items','align-items','justify-content','align-content'].map(p=>alignBar(p)).join(''),['justify-items','align-items','justify-content','align-content'])+
 section(5,'命名区域 · Areas',track(N,'区域模板')+'<small>每行用双引号包围，同名区域需构成矩形。</small>',[N])
}
function optionRow(id,title,arr,current){
 return '<label class="field">'+title+'<select id="'+id+'">'+arr.map(([k,v])=>'<option value="'+k+'" '+(k===current?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
}
function fieldMode(){return optionRow('mode','拖线单位',[['px','固定 px'],['fr','比例 fr'],['%','百分比 %']],mode)+'<small>拖动编号之间的分隔线，将同轴显式轨道换算成所选单位。</small>'}
function itemOptions(){return optionRow('collision','拖动冲突',[['block','禁止覆盖'],['swap','交换位置'],['allow','允许重叠']],collision)+optionRow('format','定位写法',[['lines','起止线'],['span','起点 + span']],format)}
function historySave(){
 if(drag||motion||sliding)return;
 const next=JSON.stringify({state,initial:window.baseline23||fresh()});
 if(last&&next!==last){historyList.push(last);if(historyList.length>50)historyList.shift();future=[]}
 last=next;window.record22?.();
 $('[data-do=undo]').disabled=!historyList.length;$('[data-do=redo]').disabled=!future.length
}
function restore(st){
clearClassic();academy.leave();
 state=st;sel=[0];painting=false;lesson='';linked=state.c[R]===state.c[K];render()
}
function travel(back){
 const src=back?historyList:future,dst=back?future:historyList;
 if(!src.length)return;
 dst.push(last);last=src.pop();{const data=JSON.parse(last);window.baseline23=data.initial;restore(data.state)}
}
function verify(st){
 if(Array.isArray(st?.items))st.items.forEach(o=>{if(o?.style&&typeof o.style==='object'&&!Object.hasOwn(o.style,'display'))o.style.display='grid'});
 const check=(o,schema)=>o&&Object.keys(o).length===Object.keys(schema).length&&Object.keys(schema).every(k=>typeof o[k]==='string'&&(schema===item&&k==='display'?['flex','grid'].includes(o[k]):valid(k,o[k])));
 if(st?.c?.['box-sizing']!=='border-box'||!check(st?.c,base)||!Array.isArray(st.items)||!st.items.length||st.items.length>40||!st.items.every(o=>typeof o.label==='string'&&o.label.length<=48&&check(o.style,item)))throw Error('不支持的方案，请选择本版本导出的 JSON');
 return st
}
let plans=[];
try{plans=JSON.parse(localStorage.getItem('grid11-plans')||'[]');if(!Array.isArray(plans))plans=[]}catch{}
function plansUI(){
 modal('我的布局方案','<div class="row"><input id="planName" placeholder="输入方案名称" maxlength="50"><button class="primary" data-plan="save">保存当前</button></div><p class="mut">方案保存在此浏览器。更换设备前可导出 JSON。</p>'+plans.map((o,i)=>'<div class="row saved"><b>'+esc(o.name)+'</b><span class="push"></span>'+['加载','重命名','删除'].map((v,k)=>'<button data-plan="'+k+'" data-i="'+i+'">'+v+'</button>').join('')+'</div>').join('')+'<hr><button data-plan="export" class="soft">导出当前 JSON</button><button data-plan="import">导入 JSON</button><input id="upload" type="file" accept=".json" hidden><p id="planErr"></p>')
}
function planAction(d){
 const i=+d.i,p=plans[i],name=$('#planName').value.trim(),error=$('#planErr');
 if(d.plan==='export'){
  let a=document.createElement('a');a.download='grid-plan.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return
 }
 if(d.plan==='import'){
  let input=$('#upload');input.value='';input.onchange=async()=>{try{if(input.files[0].size>200000)throw Error('文件过大');let st=verify(JSON.parse(await input.files[0].text()));$('dialog').close();window.baseline23=clone(st);restore(st)}catch(e){error.textContent=e.message}};input.click();return
 }
 if(d.plan==='0'){try{window.baseline23=clone(verify(p.state));restore(clone(p.state));$('dialog').close()}catch(e){error.textContent=e.message}return}
 if(d.plan==='1'&&!name){$('#planName').value=p.name;$('#planName').select();error.textContent='修改上方名称，再点击该行的重命名。';return}
 if(d.plan==='save'&&!name){error.textContent='请先输入名称';return}
 if(d.plan!=='2'&&plans.some((o,j)=>o.name===name&&(d.plan==='save'||i!==j))){error.textContent='名称已存在';return}
 if(d.plan==='save')plans.push({name,state:clone(state)});
 if(d.plan==='1')p.name=name;
 if(d.plan==='2'){if(!confirm('删除方案「'+p.name+'」？'))return;plans.splice(i,1)}
 plansUI();try{localStorage.setItem('grid11-plans',JSON.stringify(plans))}catch{$('#planErr').textContent='无法持久保存，请导出 JSON'}
}
// 只测量显式模板，避免将自动增加的轨道计入负线号。
function explicit(box,r,st){
 let copy=box.cloneNode(false);
 Object.assign(copy.style,{position:'absolute',visibility:'hidden',width:r.width+'px',height:r.height+'px',left:'0',top:'0'});
 box.parentElement.append(copy);
 let css=getComputedStyle(copy);
 let sizes=[C,T].map(k=>(css[k].match(/[\d.]+px/g)||[]).length);
 copy.remove();return sizes
}
const fits=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
const bounds=(q,xs,ys)=>({left:xs[q[0]].start,top:ys[q[1]].start,width:xs[q[2]].end-xs[q[0]].start,height:ys[q[3]].end-ys[q[1]].start});
const shape=q=>Object.entries(bounds(q,geometry.xs,geometry.ys)).map(([k,v])=>k+':'+v+'px').join(';');
function placements(box,xs,ys){
 // 固定已计算的轨道，使用拉伸的副本测量子项实际占用的网格区域。
 let ghost=box.cloneNode(true);
 Object.assign(ghost.style,{position:'absolute',left:'0',top:'0',visibility:'hidden',width:box.offsetWidth+'px',height:box.offsetHeight+'px'});
 for(const el of ghost.children)Object.assign(el.style,{width:'auto',height:'auto',placeSelf:'stretch',minWidth:0,minHeight:0});
 box.parentElement.append(ghost);
 const r=rect(ghost);
 function closest(arr,val,key){return arr.reduce((b,t,i)=>Math.abs(t[key]-val)<Math.abs(arr[b][key]-val)?i:b,0)}
 let loc=[...ghost.children].map(el=>{const a=rect(el);return [closest(xs,a.left-r.left,'start'),closest(ys,a.top-r.top,'start'),closest(xs,a.right-r.left,'end'),closest(ys,a.bottom-r.top,'end')]});
 ghost.remove();return loc
}
const round=v=>Math.round(v*1000)/1000;
function frReport(){
 const {box,xs,ys}=geometry;
 const cs=getComputedStyle(box);
 return [xs,ys].map((arr,j)=>{
 const values=tokens(state.c[j?T:C]),title=j?'行':'列',total=(j?box.clientHeight:box.clientWidth)-n(j?cs.paddingTop:cs.paddingLeft)-n(j?cs.paddingBottom:cs.paddingRight);
 const gap=cs[j?R:K],g=n(gap)*Math.max(0,arr.length-1),fixed=values.reduce((s,v)=>s+(v.endsWith('px')?n(v):0),0),sum=values.reduce((s,v)=>s+(v.endsWith('fr')?n(v):0),0);
 const per=Math.max(0,total-g-fixed)/Math.max(1,sum);
 const simple=sum>0&&values.length===arr.length&&gap.endsWith('px')&&values.every((v,i)=>/^[\d.]+(px|fr)$/.test(v)&&Math.abs(arr[i].size-(v.endsWith('fr')?n(v)*per:n(v)))<1);
 const note=simple?'('+round(total)+'px − 间距 '+round(g)+'px − 固定 '+round(fixed)+'px) ÷ '+Math.max(1,round(sum))+' = '+round(per)+'px / fr':sum?'混合尺寸、隐式轨道或内容约束，请以实测值为准。':'当前无独立 fr 轨道，以下为实测值。';
 return '<b>'+title+'轨道</b>　'+note+'<div class="ratios">'+arr.map((a,i)=>'<span style="flex:'+a.size+';background:'+colors[i%7]+'">'+(a.size>60?px(a.size):'')+'</span>').join('')+'</div><p>'+arr.map((a,i)=>title+(i+1)+' · '+esc(values.length===arr.length?values[i]:'实测')+' → '+round(a.size)+'px').join('　')+'</p>'
 }).join('')
}
let problems=[];
function decorate(st,info){
 const {box,xs,ys,over,ex,ey,loc}=geometry;
 const cs=getComputedStyle(box),nx=xs.length,ny=ys.length;
 if(!nx||!ny)return;
 let html='',empty=0,hits=0;
 const cells=[];
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
  const q=[x,y,x,y],ids=loc.map((v,i)=>fits(q,v)?i:-1).filter(i=>i>=0);
  cells.push(ids);if(!ids.length)empty++;if(ids.length>1)hits++;
  let type=ids.length>1?'conflict':x>=ex||y>=ey?'implicit':!ids.length?'vacant':'';
  if(type&&guides.zones)html+='<i class="mark '+type+'" style="'+shape(q)+'"></i>'
 }
 geometry.cells=cells;
 if(!painting){
  const t=sel[0],q=loc[t];
  if(q&&sel.length===1){
   html+='<div class="outline" style="'+shape(q)+'">'+['nw','n','ne','e','se','s','sw','w'].map(v=>'<i class="corner '+v+'" data-edge="'+v+'" title="拖动调整跨度"></i>').join('')+'</div>'
  }
  if(guides.lines)for(const [j,arr] of [xs,ys].entries()){
   const count=Math.min(j?ey:ex,arr.length);
   for(let i=1;i<count;i++){
    if(!arr[i].size||!arr[i-1].size)continue;
    const at=(arr[i-1].end+arr[i].start)/2;
    const spans=loc.filter(q=>q[j]<i&&q[j+2]>=i).map(q=>bounds(q,xs,ys)).map(v=>j?[v.left,v.left+v.width]:[v.top,v.top+v.height]).sort((a,b)=>a[0]-b[0]);
    let from=-18;
    for(const [lo,hi] of [...spans,[j?box.clientWidth:box.clientHeight,1e6]]){
    if(lo-from>=6){
    html+='<i class="rail '+(j?'horizontal':'vertical')+'" data-axis="'+j+'" data-line="'+i+'" style="'+(j?'top:':'left:')+at+'px;'+(j?'left:':'top:')+from+'px;'+(j?'width:':'height:')+(lo-from)+'px" title="拖动调整'+(j?'行高':'列宽')+' · '+mode+'"></i>'
    }
    from=Math.max(from,hi)
    }
   }
  }
 }
 over.insertAdjacentHTML('beforeend',html);
 const more=nx-ex+ny-ey,overflow=xs.some(x=>x.end>box.clientWidth+1)||ys.some(y=>y.end>box.clientHeight+1)||[...box.children].some(t=>t.offsetLeft+t.offsetWidth>box.clientWidth+1||t.offsetTop+t.offsetHeight>box.clientHeight+1);
 $('#status').innerHTML=['显式 '+ex+' 列 × '+ey+' 行','隐式 '+Math.max(0,nx-ex)+' 列 / '+Math.max(0,ny-ey)+' 行',loc.length+' 项','空格 '+empty,'重叠 '+hits,'间距 '+cs.rowGap+(cs.rowGap===cs.columnGap?'':' / '+cs.columnGap),overflow?'已溢出':''].filter(Boolean).map(v=>'<span>'+v+'</span>').join('');
 problems=[];
 const issue=(label,msg,fix)=>problems.push({label,msg,fix});
 if(hits)issue('重叠','多个子项占用相同单元格。若要分开，可恢复自动定位。',()=>state.items.forEach(o=>Object.assign(o.style,{[X]:'auto',[Y]:'auto'})));
 if(overflow)issue('溢出','检查轨道尺寸、容器高度和间距。可试用等分列与自动高度。',()=>{state.c[C]='repeat('+Math.max(1,ex)+', minmax(0, 1fr))';state.c.height='auto';state.c[T]='none'});
 if(more>0)issue('隐式轨道','模板不足以容纳当前定位或元素数量。可将现有轨道固定为显式像素尺寸。',()=>{state.c[C]=xs.map(a=>px(a.size)).join(' ');state.c[T]=ys.map(a=>px(a.size)).join(' ')});
 for(const [j,arr] of [xs,ys].entries()){
  const key=j?'align-content':'justify-content',gap=cs[j?R:K],dim=j?'height':'width';
  if(!['start','stretch'].includes(cs[key])&&gap.endsWith('px')&&arr.reduce((s,a)=>s+a.size,0)+n(gap)*(arr.length-1)>=(j?box.clientHeight-n(cs.paddingTop)-n(cs.paddingBottom):box.clientWidth-n(cs.paddingLeft)-n(cs.paddingRight))-1)
   issue(key,'轨道已占满可用空间，整体对齐没有余量。可将本轴轨道缩至当前的 70%。',()=>state.c[j?T:C]=arr.map(a=>px(a.size*.7)).join(' '));
  const self=j?'align-self':'justify-self',s=selected().style;
  if(s[dim]!=='auto'&&(s[self]==='stretch'||s[self]==='auto'&&state.c[j?'align-items':'justify-items']==='stretch'))issue('拉伸受限','当前子项的 '+dim+' 已指定。恢复 auto 可观察拉伸。',()=>s[dim]='auto')
 }
 if(/auto-(fit|fill)/.test(st.c[C])&&xs.every(a=>a.size>0)&&!empty)issue('响应式','没有空列时 auto-fit 与 auto-fill 可能表现相同。可加载双卡片案例。',()=>restore(clone(lessons[6][2])));
 if(!painting){
  const b=document.createElement('button');b.dataset.do='diagnose';b.textContent=problems.length?'诊断 '+problems.length:'布局检查';$('#hint').prepend(b)
 }
}
function diagnose(){
 modal('布局检查',problems.length?problems.map((q,i)=>'<h3>'+q.label+'</h3><p>'+q.msg+'</p><button class="soft" data-fix="'+i+'">尝试调整</button><hr>').join(''):'当前未发现常见的溢出、重叠或对齐问题。')
}
function position(q){
 const pair=(a,b)=>(a+1)+' / '+(format==='span'?'span '+(b-a+1):b+2);
 return {[X]:pair(q[0],q[2]),[Y]:pair(q[1],q[3])}
}
function place(i,q){Object.assign(state.items[i].style,position(q))}
const view=$('#view'),inspector=$('#inspect');
function endGesture(cancel){
 if(!motion)return;
 const m=motion;motion=null;document.body.style.userSelect='';
 if(cancel)state=m.previous;
 else if(m.axis==null&&m.active){
  if(m.blocked)toast('目标已占用。可在左侧切换冲突处理方式。');
  else{
   if(m.swap!=null)place(m.swap,m.origin);
   place(m.i,m.target);sel=[m.i];lesson='定位结果　列 '+selected().style[X]+'　行 '+selected().style[Y]
  }
 }
 if(m.active||cancel){render();if(m.active){view.addEventListener('click',e=>e.stopPropagation(),{once:true,capture:true,signal:AbortSignal.timeout(60)})}}
}
view.addEventListener('pointerdown',e=>{
 if(painting||e.button!==0||motion)return;
 const rail=e.target.closest('.rail'),edge=e.target.dataset.edge,tile=e.target.closest('.tile[data-index]');
 if(!rail&&!edge&&!tile)return;
 let i=tile?+tile.dataset.index:sel[0],start=cellAt(e);
 motion={i,start,x:e.clientX,y:e.clientY,edge,origin:geometry.loc[i],previous:clone(state),pointer:e.pointerId};
 if(rail){
  const j=+rail.dataset.axis;
  Object.assign(motion,{axis:j,line:+rail.dataset.line,arr:(j?geometry.ys:geometry.xs).slice(0,j?geometry.ey:geometry.ex).map(a=>a.size)});
 }
 inspector.hidden=true;
});
view.addEventListener('pointermove',e=>{
 const m=motion,{xs,ys,over,box,loc,cells}=geometry;
 if(!m){
  if(!guides.inspect||painting||drag||!box.contains(e.target)||!cells){inspector.hidden=true;return}
  const [x,y]=cellAt(e),ids=cells[y*xs.length+x];
  if(!ids)return;
  inspector.hidden=false;inspector.style.left=Math.max(0,Math.min(innerWidth-212,e.clientX+18))+'px';inspector.style.top=Math.max(0,Math.min(innerHeight-120,e.clientY+16))+'px';
  inspector.textContent='列 '+(x+1)+' → '+(x+2)+'　行 '+(y+1)+' → '+(y+2)+'\n'+px(xs[x].size)+' × '+px(ys[y].size)+' · '+(x>=geometry.ex||y>=geometry.ey?'隐式':'显式')+'\n'+(ids.length?'元素 '+ids.map(i=>num(i+1)).join('、'):'空格 · 点击添加');return
 }
 if(m.pointer!==e.pointerId||!e.buttons)return;
 if(!m.active&&Math.hypot(e.clientX-m.x,e.clientY-m.y)<4)return;
 m.active=true;view.setPointerCapture(e.pointerId);document.body.style.userSelect='none';
 if(m.axis!=null){
  const a=[...m.arr],j=m.line,sum=a[j-1]+a[j],delta=m.axis?e.clientY-m.y:e.clientX-m.x;
  if(sum<24)return;
  a[j-1]=Math.max(12,Math.min(sum-12,a[j-1]+delta));a[j]=sum-a[j-1];
  const cs=getComputedStyle(box),denom=m.axis?box.clientHeight-n(cs.paddingTop)-n(cs.paddingBottom):box.clientWidth-n(cs.paddingLeft)-n(cs.paddingRight);
  const key=m.axis?T:C,parts=a.map(v=>round(mode==='px'?v:mode==='fr'?v/Math.max(1,a.reduce((t,k)=>t+k,0))*a.length:v*100/Math.max(1,denom))+mode);
  state.c[key]=parts.join(' ');$('#left [data-key="'+key+'"]').value=state.c[key];draw();$('#hint').textContent=key+'　'+state.c[key];return
 }
 const [x,y]=cellAt(e),[a,b,c,d]=m.origin,k=m.edge;
 if(k)m.target=[k.includes('w')?Math.min(x,c):a,k.includes('n')?Math.min(y,d):b,k.includes('e')?Math.max(a,x):c,k.includes('s')?Math.max(b,y):d];
 else{
  const dx=Math.min(xs.length-1-c,Math.max(-a,x-m.start[0])),dy=Math.min(ys.length-1-d,Math.max(-b,y-m.start[1]));
  m.target=[a+dx,b+dy,c+dx,d+dy]
 }
 const other=loc.map((q,i)=>i!==m.i&&fits(q,m.target)?i:-1).filter(i=>i>=0);
 m.swap=collision==='swap'&&!k&&other.length===1&&loc[other[0]].every((v,i)=>v===m.target[i])?other[0]:null;
 m.blocked=other.length&&m.swap==null&&collision!=='allow';
 box.children[m.i].style.opacity='.45';
 let outline=over.querySelector('.selection');if(!outline){outline=document.createElement('div');outline.className='selection';over.append(outline)}
 outline.style.cssText=shape(m.target)+(m.blocked?';background:#ef444444;border-color:#ef4444':'');
 $('#hint').textContent=(m.blocked?'目标已占用　':m.swap!=null?'交换位置　':'')+rules(position(m.target))
});
view.addEventListener('pointerleave',()=>inspector.hidden=true);
window.addEventListener('pointerup',()=>endGesture(false));
window.addEventListener('pointercancel',()=>endGesture(true));
window.addEventListener('blur',()=>endGesture(true));
view.addEventListener('click',e=>{
 if(e.target!==geometry.box||painting||state.items.length>=40||!geometry.cells)return;
 const [x,y]=cellAt(e);
 if(geometry.cells[y*geometry.xs.length+x]?.length!==0)return;
 state.items.push({label:num(state.items.length+1),style:{...item,...position([x,y,x,y])}});sel=[state.items.length-1];render()
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.reset){e.preventDefault();d.reset.split(',').forEach(k=>state.c[k]=(window.baseline23?.c||base)[k]);linked=state.c[R]===state.c[K];render()}
 if(d.unit){unitEdit=d.unit==='1';panel();syncMenus()}
 if(d.align){apply(d.align,d.v,d.align.endsWith('self'));render()}
 if(d.track){
  const row=b.closest('.tr'),p=d.axis||row.dataset.axis,v=tokens(state.c[p]);
  if(d.track==='new')v.push('1fr');
  else if(d.track==='copy')v.splice(+row.dataset.i,0,v[row.dataset.i]);
  else v.splice(+row.dataset.i,1);
  setTracks(p,v)
 }
 if(d.plan)planAction(d);
 if(d.fix){$('dialog').close();problems[d.fix].fix();lesson='已应用建议，可撤销。';render()}
});
document.addEventListener('change',e=>{
 const el=e.target,row=el.closest('.tr');
 if(el.id==='speed'){speed=+el.value;syncMenus()}
 if(el.id==='collision')collision=el.value;
 if(el.id==='format')format=el.value;
 if(el.id==='mode'){mode=el.value;measure()}
 if(['mode','collision','format'].includes(el.id))syncMenus()
 if(row){
  const p=row.dataset.axis,a=tokens(state.c[p]),i=+row.dataset.i,u=row.querySelector('select').value,t=row.querySelector('input').value.trim();
  a[i]=units.slice(0,5).includes(u)?(el.matches('select')?(parseFloat(t)||({px:100,fr:1,rem:5,vw:10,'%':25})[u]):t)+u:el.matches('input')?t:u==='minmax'?'minmax(90px, 1fr)':u==='fit-content'?'fit-content(180px)':u;
  setTracks(p,a)
 }
 if(el.matches('[data-slide]')){sliding=false;save()}
});
document.addEventListener('keydown',e=>{
 if(document.body.classList.contains('studioMode'))return;
 if(e.key==='Escape'&&motion)endGesture(true);
 if($('dialog').open||e.target.matches('input,textarea,select,[contenteditable]'))return;
 let k=e.key.toLowerCase(),a=e.ctrlKey||e.metaKey?({z:e.shiftKey?'redo':'undo',y:'redo',d:'duplicate',a:'all'})[k]:k==='delete'?'remove':null;
 if(a){e.preventDefault();action(a)}
});

render();
new ResizeObserver(()=>{if(!brush)measure()}).observe($('#view'));

// 代码面板支持鼠标、触控及键盘调节。
const divider=$('#split'), code=$('#code');
let resizing=null, preferred=0;
try{preferred=Number(localStorage.getItem('grid-12-height'))||0}catch{}
function sizeCode(){
 const max=Math.max(72,$('#center').clientHeight-390);
 const height=Math.max(72,Math.min(max,preferred));
 if(preferred)code.style.setProperty('--codeHeight',height+'px');
 else code.style.removeProperty('--codeHeight');
 divider.setAttribute('aria-valuemin',72);
 divider.setAttribute('aria-valuemax',max);
 divider.setAttribute('aria-valuenow',$('#source').offsetHeight);
}
function setCodeHeight(h){
 preferred=h?Math.max(72,Math.min(h,Math.max(72,$('#center').clientHeight-390))):0;
 sizeCode();
 try{localStorage.setItem('grid-12-height',preferred)}catch{}
}
divider.onpointerdown=e=>{
 if(e.button!==0)return;
 divider.setPointerCapture(e.pointerId);
 resizing=e.clientY+$('#source').offsetHeight;
 divider.classList.add('active');document.body.style.userSelect='none'
};
divider.onpointermove=e=>{if(resizing!==null)setCodeHeight(resizing-e.clientY)};
divider.onlostpointercapture=()=>{resizing=null;divider.classList.remove('active');document.body.style.userSelect=''};
divider.ondblclick=()=>setCodeHeight(0);
divider.onkeydown=e=>{
 if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
 e.preventDefault();
 setCodeHeight(e.key==='Home'?72:e.key==='End'?9999:$('#source').offsetHeight+(e.key==='ArrowUp'?20:-20))
};
new ResizeObserver(sizeCode).observe($('#center'));
sizeCode();
