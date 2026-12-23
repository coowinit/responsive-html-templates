'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const clone=o=>JSON.parse(JSON.stringify(o)), px=n=>Math.round(n)+'px', num=n=>String(n).padStart(2,'0');
const colors=['#386af4','#8351e9','#079f97','#ed852c','#e64c86','#42639f','#419651'];
const D='flex-direction',W='flex-wrap',J='justify-content',A='align-items',L='align-content',G='flex-grow',S='flex-shrink',B='flex-basis',Y='align-self',R='row-gap',K='column-gap';
const align=['flex-start','center','flex-end'],spread=[...align,'space-between','space-around','space-evenly'];
const choices={display:['flex','inline-flex','block'],[D]:['row','row-reverse','column','column-reverse'],[W]:['nowrap','wrap','wrap-reverse'],[J]:spread,[A]:[...align,'stretch','baseline'],[L]:[...spread,'stretch'],[Y]:['auto',...align,'stretch','baseline'],'box-sizing':['border-box','content-box']};
const names={[D]:'主轴方向',[W]:'换行方式',[J]:'主轴对齐',[A]:'交叉轴对齐',[L]:'多行对齐',width:'宽度',height:'高度',padding:'内边距',margin:'外边距','min-width':'最小宽度','max-width':'最大宽度','min-height':'最小高度','box-sizing':'盒模型',border:'边框',display:'布局模式',order:'顺序'};
const base={display:'flex',[D]:'row',[W]:'nowrap',[J]:'center',[A]:'center',[L]:'stretch',[R]:'16px',[K]:'16px',width:'100%',height:'280px','min-width':'0px','max-width':'none',padding:'16px',border:'0px solid #bac5dc','box-sizing':'border-box'};
const item={width:'100px',height:'100px',[G]:'0',[S]:'1',[B]:'auto',order:'0',[Y]:'auto',margin:'0px',padding:'0px','min-width':'auto','max-width':'none','min-height':'auto'};
function fresh(){return {c:{...base},items:[84,144,108,76,124].map((h,i)=>({label:num(i+1),style:{...item,width:px([94,104,90,112,96][i]),height:px(h)}}))}}
let state=fresh(),sel=[0],snapshot=null,tab='CSS',linked=true,lesson='',demo=null,timer;
const guides={axes:true,size:true,gap:true,space:true,pad:false};
const guideNames={axes:'主轴与交叉轴',size:'子元素实际尺寸',gap:'行列间距',space:'主轴剩余空间',pad:'容器内边距'};
const selected=()=>state.items[sel[0]];
let baseline=fresh(),savedCaption='自由实验';
function save(){trackState();try{localStorage.setItem('flex-lab-v21',JSON.stringify({state,baseline,caption,guides,dark:document.body.classList.contains('dark')}))}catch{}}
try{const last=JSON.parse(localStorage.getItem('flex-lab-v21'));if(last?.state?.items?.length){state=last.state;baseline=last.baseline||fresh();savedCaption=last.caption||'自由实验';Object.assign(guides,last.guides);document.body.classList.toggle('dark',last.dark);linked=state.c[R]===state.c[K]}}catch{}
function toast(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2400)}
function modal(title,html){$('#title').textContent=title;$('#content').innerHTML=html;$('dialog').showModal()}
function glyph(p,v,i){
let body='';
if(p===D)body='<path d="M3 12H25m-6-6 6 6-6 6" transform="rotate('+[0,180,90,-90][i]+' 14 12)"/>';
else if(p===W)body=['M2 12h24m-4-4 4 4-4 4','M3 6h17a5 5 0 0 1 0 10H6m4-4-4 4 4 4','M3 18h17a5 5 0 0 0 0-10H6m4-4-4 4 4 4'][i];
if(p===W)body='<path d="'+body+'"/>';
if(p===A||p===J||p===L){
const xs=[[2,7,12],[7,12,17],[12,17,22],[1,12,23],[3,12,21],[5,12,19],[1,10,19]][i];
for(let k=0;k<3;k++){
let h=p===A?(i===3?20:[12,8,16][k]):14;
let y=p===A?[2,12-h/2,22-h,2,17-h][i]:5;
body+='<rect stroke="none" fill="currentColor" rx="1" x="'+(p===A?4+7*k:xs[k])+'" y="'+y+'" width="'+(i===6?8:4)+'" height="'+h+'"/>'}
if(p===A&&i===4)body+='<path d="M1 17h26"/>';
if(p===L)body='<g transform="rotate(90 14 12) scale(.84 1) translate(2 0)">'+body+'</g>';
}
if([J,A,L].includes(p)){
 const col=state.c[D].startsWith('column'),rev=state.c[D].endsWith('reverse'),wr=state.c[W]==='wrap-reverse';
 body='<g transform="translate(14 12) scale('+(col?.8:1)+') '+(col?'matrix(0 1 1 0 0 0) ':'')+'scale('+(rev?-1:1)+' '+(wr?-1:1)+') translate(-14 -12)">'+body+'</g>'
}
return '<svg width="27" height="22" viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">'+body+'</svg>'
}
function group(p){let v=state.c[p];return '<div class="group">'+p+'<small>'+names[p]+'</small></div><div class="choice">'+choices[p].map((x,i)=>'<button data-p="'+p+'" data-v="'+x+'" title="'+(tr[x]||x)+'" aria-label="'+p+' '+x+'" aria-pressed="'+(x===v)+'" class="'+(x===v?'on':'')+'">'+glyph(p,x,i)+'<span>'+x.replace('-','-<wbr>')+'</span></button>').join('')+'</div>'}
function field(p,o=state.c,label=names[p]||p){
let a=' data-key="'+p+'" aria-label="'+label+'"',v=o[p];
return '<label class="field">'+label+(choices[p]?'<select'+a+'>'+choices[p].map(x=>'<option '+(x===v?'selected':'')+'>'+x+'</option>').join('')+'</select>':'<input'+a+' value="'+esc(v)+'" title="'+p+'">')+'</label>'}
const helpText={
 width:'元素的指定宽度，实际宽度还受伸缩影响。',
 height:'元素的指定高度。设为 auto 可观察拉伸。',
 [G]:'放大比例。数值越大，分到的剩余空间越多。',
 [S]:'缩小系数。空间不足时设为 0 可禁止收缩。',
 [B]:'主轴基准尺寸。auto 会参考主轴上的宽或高。',
 order:'视觉顺序。数值小的排在前面，不改变 HTML。',
 [Y]:'单项交叉轴对齐。auto 跟随容器的设置。',
 margin:'外边距。auto 可以吸收该方向的空余空间。',
 padding:'内边距。调整内容和元素边界之间的距离。',
 'min-width':'限制最小宽度。试试 0，允许内容进一步收缩。',
 'min-height':'限制最小高度，影响纵向布局的收缩。',
 'max-width':'限制最大宽度。none 表示不设上限。'
};
function panel(){
buildPanel();
$('#device').value=[...$('#device').options].some(x=>x.value===state.c.width)?state.c.width:'';
$('[data-do=compare]').classList.toggle('on',!!snapshot);
$('[data-do=remove]').disabled=sel.length===state.items.length;
}
function apply(p,v,isItem=false){
if(isItem)sel.forEach(i=>state.items[i].style[p]=v);
else{state.c[p]=v;if(linked&&[R,K].includes(p))state.c[R]=state.c[K]=v}
lesson='';lastScope=isItem?'item':'container';lastKey=p;pending21={p,i:isItem?sel[0]:-1};
}
let lastKey='',lastScope='';
function valid(p,v){
if(choices[p])return choices[p].includes(v);
if(!/^[a-zA-Z0-9.% #+-]+$/.test(v)||/inherit|initial|revert|unset/i.test(v))return false;
if([G,S].includes(p))return /^\d*\.?\d+$/.test(v)&&Number.isFinite(+v)&&CSS.supports(p,v);
if(p==='order')return /^-?\d+$/.test(v);
return CSS.supports(p,v)
}
function update(el){
let p=el.dataset.key,v=el.value.trim();
if(![G,S,'order'].includes(p)&&/^-?\d*\.?\d+$/.test(v))v+='px';
const right=!!el.closest('#right');
if(valid(p,v))apply(p,v,right);else toast('无效的 '+p+' 值，已恢复');
el.value=(right?selected().style:state.c)[p];
if([R,K].includes(p))for(let k of [R,K]){$('[data-slide="'+k+'"]').value=n(state.c[k]);$('[data-key="'+k+'"]').value=state.c[k]}
if(!right&&p==='width')$('#device').value=state.c.width;
const s=selected().style;$('#shortInput').value=s[G]+' '+s[S]+' '+s[B];draw()
}
const rules=o=>Object.entries(o).map(([k,v])=>k+': '+v+';').join(' ');
function boxHTML(st,frozen){
return '<div class="pane"><div class="frame"><div class="box" style="'+esc(rules(st.c))+'">'+st.items.map(({label,style},i)=>'<div class="tile '+(!frozen&&sel.includes(i)?'selected':'')+'" '+(frozen?'':'tabindex="0" role="button" data-index="'+i+'"')+' style="background:'+colors[i%7]+';'+esc(rules(style))+'">'+inner({label,style},st.bottom)+'<span></span></div>').join('')+'</div><div class="overlay"></div></div></div>'
}
function syncMenus(){
for(const el of all('main select')){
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
const before=all('.pane:last-child .tile').map(rect);
const animate=motion&&!sliding&&!drag&&!matchMedia('(prefers-reduced-motion: reduce)').matches;

syncMenus();
let scroll=all('.pane').map(p=>[p.scrollLeft,p.scrollTop]);
$('#view').innerHTML=(snapshot?boxHTML(snapshot,true):'')+boxHTML(state,false);
all('.pane').forEach((p,i)=>p.scrollTo(...(scroll[i]||[0,0])));
measure();save();pulse21();
const after=all('.pane:last-child .tile');
if(animate&&before.length===after.length){
 const boxes=after.map(rect);
 after.forEach((tile,i)=>{
  const a=before[i],b=boxes[i];
  if(!b.width||!b.height)return;
  const dx=a.x-b.x,dy=a.y-b.y;
  if(Math.abs(dx)+Math.abs(dy)+Math.abs(a.width-b.width)+Math.abs(a.height-b.height)<0.5)return;
  tile.style.transformOrigin='top left';
  const zones=tile.closest('.pane').querySelector('.zones');
if(zones&&!zones.getAnimations().length)zones.animate([{opacity:0},{opacity:0,offset:.6},{opacity:1}],{duration:260});
tile.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+a.width/b.width+','+a.height/b.height+')'},{transform:'none'}],{duration:250,easing:'cubic-bezier(.22,.8,.32,1)'});
 })
}
}
function render(){panel();draw()}
const rect=e=>e.getBoundingClientRect(), n=v=>parseFloat(v)||0;
function measure(){
const boxes=all('#view .box');
boxes.forEach((box,idx)=>{
let frozen=!!holding||idx!==boxes.length-1,st=holding||(frozen?snapshot:state),c=st.c,cs=getComputedStyle(box),r=rect(box),w=r.width,h=r.height,over=box.nextElementSibling;
Object.assign(over.style,{left:px(box.offsetLeft),top:px(box.offsetTop),width:w+'px',height:h+'px'});
let col=c[D].startsWith('column'),rev=c[D].endsWith('reverse'),wr=c[W]==='wrap-reverse',flex=c.display!=='block';
let tiles=[...box.children];
const running=tiles.flatMap(el=>el.getAnimations());
running.forEach(a=>a.cancel());
const rs=tiles.map(rect);
tiles.forEach((e,i)=>e.lastChild.textContent=!st.items[i].style.display&&guides.size&&rs[i].width>=65&&rs[i].height>48?Math.round(rs[i].width)+'×'+Math.round(rs[i].height):'');
let svg='',tag=snapshot?(frozen?'A · ':'B · '):'';
function axis(vertical,main,reverse){
let d=vertical?h:w,co=main?'var(--axis)':'var(--cross)',a=reverse?d:0,b=d-a,t=reverse?6:-6;
if(d<55)return;
svg+='<g transform="'+(vertical?'translate(-14 0) rotate(90)':'translate(0 -12)')+'" fill="'+co+'"><path stroke="'+co+'" fill="none" d="M'+a+' 0H'+b+'l'+t+' -4m'+(-t)+' 4l'+t+' 4"/><text text-anchor="middle" font-size="11" x="'+d/2+'" y="'+(vertical?14:-5)+'">'+(vertical?'':tag)+(main?'主轴':'交叉轴')+'</text>'+(d>180?'<text x="7" y="-5" font-size="10">'+(reverse?'终点':'起点')+'</text><text text-anchor="end" x="'+(d-7)+'" y="-5" font-size="10">'+(reverse?'起点':'终点')+'</text>':'')+'</g>'
}
if(guides.axes&&flex){axis(col,true,rev);axis(!col,false,wr)}
else if(tag)svg+='<text fill="var(--ink)" y="-8">'+tag+'</text>';
let x=n(cs.paddingLeft)+n(cs.borderLeftWidth),y=n(cs.paddingTop)+n(cs.borderTopWidth),iw=w-x-n(cs.paddingRight)-n(cs.borderRightWidth),ih=h-y-n(cs.paddingBottom)-n(cs.borderBottomWidth);
const shade=(a,b,d,e,color)=>'<rect x="'+a+'" y="'+b+'" width="'+Math.max(0,d)+'" height="'+Math.max(0,e)+'" fill="'+color+'"/>';
if(guides.pad)svg+='<path fill="#ffad353d" fill-rule="evenodd" d="M0 0H'+w+'V'+h+'H0Z M'+x+' '+y+'h'+iw+'v'+ih+'h-'+iw+'Z"/>';
let order=rs.map((q,i)=>i).sort((a,b)=>n(st.items[a].style.order)-n(st.items[b].style.order)),lines=[[]];
order.forEach((i,k)=>{let prev=rs[order[k-1]],prop=col?'top':'left';if(k&&c[W]!=='nowrap'&&(rs[i][prop]-prev[prop])*(rev?-1:1)<0.001&&((col?rs[i].right:rs[i].bottom)<=(col?prev.left:prev.top)+.01||(col?rs[i].left:rs[i].top)>=(col?prev.right:prev.bottom)-.01))lines.push([]);lines.at(-1).push(i)});
// 在每一条弹性行内扣除实际外边距和 gap，只显示可供对齐的区域。
const axesSvg=svg;
svg='';
const gapPx=vertical=>{
 const v=vertical?cs.rowGap:cs.columnGap;
 return v.endsWith('%')?n(v)*(vertical?ih:iw)/100:n(v)
};
const spaceLabels=[];
const stripe='stripe'+idx;
svg+='<defs><pattern id="'+stripe+'" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="#ae86ff" opacity=".23"/><rect width="2" height="6" fill="#9966f3" opacity=".54"/></pattern></defs>';
if(guides.space&&flex){
 for(const line of lines){
  const first=col?'top':'left',last=col?'bottom':'right';
  const sorted=line.slice().sort((i,j)=>rs[i][first]-rs[j][first]);
  const ranges=sorted.map(i=>{
   const style=getComputedStyle(tiles[i]);
   return [rs[i][first]-r[first]-n(col?style.marginTop:style.marginLeft),rs[i][last]-r[first]+n(col?style.marginBottom:style.marginRight)]
  });
  const lo=col?y:x,hi=lo+(col?ih:iw);
  const crossStart=Math.max(col?x:y,Math.min(...line.map(i=>col?rs[i].left-r.left:rs[i].top-r.top)));
  const crossEnd=Math.min(col?x+iw:y+ih,Math.max(...line.map(i=>col?rs[i].right-r.left:rs[i].bottom-r.top)));
  const depth=crossEnd-crossStart;
  function green(a,b){
   a=Math.max(a,lo);b=Math.min(b,hi);
   const width=b-a;
   if(width<.5||depth<1)return;
   const color='var(--vacant)';
   svg+=col?shade(crossStart,a,depth,width,color):shade(a,crossStart,width,depth,color);
   if(width<48||depth<26)return;
   const cx=col?(crossStart+crossEnd)/2:(a+b)/2,cy=col?(a+b)/2:(crossStart+crossEnd)/2;
   spaceLabels.push('<text transform="translate('+cx+' '+cy+') rotate('+(col?-90:0)+')" text-anchor="middle" dominant-baseline="central" fill="var(--vacantText)" font-size="11" font-weight="600">'+px(width)+'</text>');
  }
  green(lo,ranges[0][0]);green(ranges.at(-1)[1],hi);
  for(let j=1;j<ranges.length;j++){
   const a=ranges[j-1][1],b=ranges[j][0],size=gapPx(col);
   if(b-a>size)green(a,b-size);
  }
 }
}
if(guides.gap&&flex){
function band(a,b,vertical){
let gap=gapPx(vertical),start=vertical?'top':'left',end=vertical?'bottom':'right';
if(a[start]>b[start])[a,b]=[b,a];
const margin=(q,side)=>rs.includes(q)?n(getComputedStyle(tiles[rs.indexOf(q)]).getPropertyValue('margin-'+side)):0;
let boundary=b[start]-margin(b,start);
let size=Math.min(gap,boundary-a[end]-margin(a,end)),mid=boundary-size/2-r[start];
if(size<=0)return;
let l=Math.max(x,Math.min(a.left,b.left)-r.left),t=Math.max(y,Math.min(a.top,b.top)-r.top);
svg+=vertical?shade(l,mid-size/2,Math.max(a.right,b.right)-r.left-l,size,'url(#'+stripe+')'):shade(mid-size/2,t,size,Math.max(a.bottom,b.bottom)-r.top-t,'url(#'+stripe+')')
}
let bounds=lines.map(line=>{let qs=line.map(i=>rs[i]);qs.slice(1).forEach((q,i)=>band(qs[i],q,col));return Object.fromEntries(['top','left','bottom','right'].map(k=>[k,Math[['top','left'].includes(k)?'min':'max'](...qs.map(q=>q[k]))]))});
bounds.slice(1).forEach((q,i)=>band(bounds[i],q,!col))
}
svg=axesSvg+'<g class="zones">'+svg+spaceLabels.join('')+'</g>';
over.innerHTML='<svg width="100%" height="100%" style="overflow:visible">'+svg+'</svg>'+(frozen?'':'<div class="handle x" title="拖动调整宽度"></div><div class="handle y" title="拖动调整高度"></div>');
if(frozen)return;
$('#measure').textContent=Math.round(w)+' × '+Math.round(h)+' px';
$('#legend').innerHTML=(guides.axes&&flex?'<span style="color:var(--axis)">⟶ 主轴</span><span style="color:var(--cross)">⟶ 交叉轴</span>':'')+(flex?'<button data-toggle="gap" style="--sample:#a77aef" aria-pressed="'+guides.gap+'">间距 '+(cs.rowGap===cs.columnGap?cs.rowGap:cs.rowGap+' / '+cs.columnGap)+'</button><button data-toggle="space" style="--sample:#5cc9a5" aria-pressed="'+guides.space+'">剩余空间</button>':'')+(guides.pad?'橙色 · 内边距 ':'')+'<span>'+tiles.length+' 个元素</span>';
const gap=gapPx(col),available=col?ih:iw;
layout={box,tiles,rs,r,lines,col,rev,wr,over,available,gap,iw,ih,x,y};
explain(lines,rs,col,available,gap,tiles);report();source()
})
}
let calc='';
function explain(lines,rs,col,available,gap,tiles){
let c=state.c,dim=col?'height':'width',cross=col?'width':'height',styles=state.items.map(o=>o.style);
let sizes=styles.map(s=>s[B]==='auto'?s[dim]:s[B]),simple=sizes.every(x=>/^[\d.]+px$/.test(x))&&styles.every(s=>['margin','padding'].every(k=>n(s[k])===0&&!s[k].includes(' ')&&s[k]!=='auto'));
simple=simple&&/^[\d.]+px$/.test(c[col?R:K]);
let free=available-gap*(rs.length-1)-sizes.reduce((a,v)=>a+n(v),0);
calc=c.display==='block'?'当前为普通块布局。':lines.map((line,j)=>{
let rem=available-gap*(line.length-1)-line.reduce((a,i)=>a+n(sizes[i]),0);
return '<div>第 '+(j+1)+' 行 · 主轴内部 '+px(available)+(simple?' − 间距 '+px(gap*(line.length-1))+' − 基准总长 '+px(available-rem-gap*(line.length-1))+' = '+px(rem):' · 含自动尺寸或盒模型约束，仅展示实测结果')+'</div><table><tr><th>元素</th><th>基准</th><th>grow / shrink</th><th>实际'+(col?'高度':'宽度')+'</th><th>变化</th></tr>'+line.map(i=>'<tr><td>'+num(i+1)+'</td><td>'+sizes[i]+'</td><td>'+styles[i][G]+' / '+styles[i][S]+'</td><td>'+px(rs[i][dim])+'</td><td>'+(simple?px(rs[i][dim]-n(sizes[i])):'—')+'</td></tr>').join('')+'</table>'
}).join('<br>')+'<br>正空间按 grow 分配，负空间按 shrink × 基准尺寸加权。最小、最大尺寸可能限制分配。';
demo=null;
let msg=(lesson&&JSON.stringify(state)===JSON.stringify(baseline)?lesson:'')||'点击色块编辑子元素，拖动画布右边或底边调整容器。';
function warn(s,fn){msg=s;demo=fn}
if(c.display==='block')warn('普通块布局下，Flex 属性不会生效。',()=>c.display='flex');
else if(lastKey===L&&c[W]==='nowrap')warn('nowrap 禁止换行，align-content 不生效。',()=>{c[W]='wrap';styles.forEach(s=>{s[B]='38%';s[cross]='48px'})});
else if(lastKey===A&&c[A]==='stretch'&&styles.every(s=>s[cross]!=='auto'))warn('拉伸需要交叉轴尺寸为 auto。',()=>styles.forEach(s=>s[cross]='auto'));
else if(lastKey===J&&lines.length===1&&simple&&(available-rs.reduce((sum,r)=>sum+r[dim],0)-gap*(rs.length-1)<.5))warn('主轴没有多余空间可供对齐，尝试缩小基准尺寸并关闭放大。',()=>styles.forEach(s=>{s[B]='32px';s[G]='0'}));
else if(lastKey===G&&simple&&free<=0&&lines.length===1)warn('没有正的剩余空间可供放大。',()=>styles.forEach(s=>s[B]='30px'));
else if(lastKey===dim&&lastScope==='item'&&selected().style[B]!=='auto')warn('flex-basis 优先决定主轴基准尺寸。',()=>styles.forEach(s=>s[B]='auto'));
else if(lastKey===S&&tiles.some(e=>e.scrollWidth>e.clientWidth||e.scrollHeight>e.clientHeight))msg='内容已被压缩，检查最小尺寸、换行和 shrink 系数。';
$('#hint').innerHTML='<b>ⓘ '+(demo?'提示':lesson?'实验':'操作')+'</b>'+esc(msg)+(demo?' <button data-do="demo">一键演示 →</button>':'')
}
// CSS、标记和导出均从相同的状态生成。
function css(){
const block=(selector,o)=>selector+' {\n'+Object.entries(o).map(([p,v])=>'  '+p+': '+v+';').join('\n')+'\n}';
let shared=Object.fromEntries(Object.keys(item).filter(k=>state.items.every(o=>o.style[k]===state.items[0].style[k])).map(k=>[k,state.items[0].style[k]]));
return [block('.container',state.c),block('.item',shared),...state.items.map((o,i)=>{let diff=Object.fromEntries(Object.entries(o.style).filter(([k])=>!(k in shared)));return Object.keys(diff).length?block('.item:nth-child('+(i+1)+')',diff):''})].filter(Boolean).join('\n\n')
}
function html(){return '<div class="container">\n'+state.items.map(o=>'  <div class="item">'+inner(o,state.bottom)+'</div>').join('\n')+'\n</div>'}
function source(){showCode()}
function parseCSS(txt){
txt=txt.replace(/\/\*[\s\S]*?\*\//g,'');let next=clone(state),matches=[...txt.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
if(!matches.length||txt.replace(/([^{}]+)\{([^{}]*)\}/g,'').trim())throw Error('请检查 CSS 大括号');
for(let [,selector,body] of matches){
let key=selector.trim(),i=key.match(/^\.item:nth-child\((\d+)\)$/)?.[1];
let targets=key==='.container'?[next.c]:key==='.item'?next.items.map(o=>o.style):[next.items[Number(i)-1]?.style];
if(!targets[0])throw Error('不支持此选择器 '+key);
for(let line of body.split(';').filter(l=>l.trim())){
let [p,v,...rest]=line.split(':').map(x=>x.trim());
if(!rest.length&&p==='flex'&&key!=='.container'){
 const values=parseFlex(v);targets.forEach(t=>Object.assign(t,values));continue}
if(!rest.length&&p==='gap'&&key==='.container'&&valid('gap',v)){
 const [a,b=a]=v.split(/\s+/);next.c[R]=a;next.c[K]=b;continue}
if(rest.length||!v||targets.some(t=>!Object.hasOwn(t,p))||!valid(p,v))throw Error('请检查声明 '+line.trim());
targets.forEach(t=>t[p]=v)
}}
state=next;linked=state.c[R]===state.c[K];lesson='';lastKey=''
}
function download(){
let data='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Flexbox 实验结果</title><style>*{box-sizing:border-box}body{margin:0}.item{display:grid;place-content:center;text-align:center;overflow:hidden;overflow-wrap:anywhere;font:600 20px system-ui;color:white;border-radius:8px}'+colors.map((x,i)=>'.item:nth-child(7n+'+(i+1)+'){background:'+x+'}').join('')+css()+'</style>'+html()+'</html>';
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/html;charset=utf-8'}));a.download='flex-layout.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
async function copy(txt=codeText()){
try{await navigator.clipboard.writeText(txt)}catch{
let t=document.createElement('textarea');document.body.append(t);t.value=txt;t.select();let ok=document.execCommand('copy');t.remove();if(!ok){modal('请手动复制','<textarea readonly>'+esc(txt)+'</textarea>');return}}
toast('已复制 '+tab)
}
// 示例配置只改动原生布局参数，加载之后可继续自由编辑。
const lessons=[
['display','切换 block 和 flex，观察子项是否参与弹性布局。',{display:'block'},3,{height:'56px'}],
['主轴与交叉轴','红色主轴决定排列，蓝色交叉轴与它垂直。切换方向观察箭头。',{},4],
[D,'试试 column-reverse，观察顺序和主轴起点。',{[D]:'column'},3,{height:'54px'}],
[W,'改变宽度，观察子项何时移到下一行。',{[W]:'wrap'},6,{width:'28%',height:'52px'}],
[J,'切换三种 space 选项，对比边缘与中间的距离。',{[J]:'space-between'},3,{width:'18%'}],
[A,'高低不同的子项如何在行内对齐？切换 flex-start、center 和 flex-end。',{[A]:'flex-start'},4],
[L,'每行占据独立的空间。切换多行对齐，对比行与行之间的距离。',{[L]:'space-between',[W]:'wrap'},6,{width:'26%',height:'48px'}],
['gap','分别调整行距与列距，再开启同步比较。',{[W]:'wrap',[R]:'30px'},6,{width:'25%',height:'60px'}],
['order','第二项的 order 为 -1，显示在最前，HTML 顺序保持原样。',{},3,{}, {1:{order:'-1'}}],
[Y,'第二项独立靠近交叉轴末端，其他子项继续居中。',{},3,{}, {1:{[Y]:'flex-end'}}],
[G,'三项基准尺寸相同，第二项分到两份剩余空间。查看右侧空间计算。',{},3,{[G]:'1',width:'60px'},{1:{[G]:'2'}}],
[S,'缩小画布，观察第二项以更高的权重收缩。',{},3,{width:'380px'},{1:{[S]:'2'}}],
[B,'第二项从 50% 基准开始，试试改成 auto。',{},3,{width:'60px'},{1:{[B]:'50%'}}],
['flex 简写','flex: 1 1 0px 将基准设为零，再平分可用空间。',{},3,{[G]:'1',[B]:'0px'}],
['margin: auto','末项的左外边距自动吸收剩余空间。',{},3,{width:'20%'},{2:{margin:'0 0 0 auto'}}],
['嵌套布局','外层控制三个面板，每个面板内部独立纵向排列。',{},3,{width:'27%',height:'160px',display:'flex',[D]:'column',[J]:'center',[A]:'center',[R]:'8px'}, {},['标题|摘要|操作','标题|摘要|操作','标题|摘要|操作']]
];
const examples=[
['水平垂直居中','两个方向都设为 center。',{},1,{width:'140px'}, {},['居中内容']],
['两端对齐','主轴剩余空间置于两项之间。',{[J]:'space-between'},2,{}, {},['返回','下一步']],
['顶部导航','登录项使用自动左外边距。',{[J]:'flex-start'},4,{height:'50px',width:'72px'},{3:{margin:'0 0 0 auto'}},['首页','产品','关于','登录']],
['等宽三栏','基准为零，三项平均扩展。',{},3,{[G]:'1',[B]:'0px'}],
['固定侧栏','左侧 130px，右侧自动填满。',{},2,{height:'180px'},{0:{width:'130px',[S]:'0'},1:{[G]:'1'}},['侧栏','内容']],
['两侧固定','左右固定，中间承担伸缩。',{},3,{height:'160px',width:'82px',[S]:'0'},{1:{[G]:'1',[S]:'1'}},['左','主体','右']],
['换行卡片','调整宽度，查看自动折行。',{[W]:'wrap',[J]:'flex-start'},6,{width:'135px',height:'60px'}],
['等高卡片','交叉轴尺寸为 auto，由 stretch 拉伸。',{[A]:'stretch'},3,{height:'auto',[G]:'1'}],
['底部按钮对齐','各卡片最后一项用自动上外边距推到底部。',{},3,{[G]:'1',[B]:'0px',height:'208px',padding:'12px',display:'flex',[D]:'column',[A]:'center'}, {},['产品一|详情','产品二|新品|详情','产品三|详情']],
['图文排列','图片占位保持尺寸，文字区吸收余量。',{},2,{height:'160px'},{0:{[S]:'0',width:'132px'},1:{[G]:'1'}},['图片','文字介绍']],
['页脚贴底','内容区纵向扩展，将页脚推到底部。',{[D]:'column',height:'360px'},3,{width:'100%',height:'54px'},{1:{[G]:'1'}},['页头','内容','页脚']],
['响应式产品列表','卡片以 160px 为基准换行，并扩展填满每一行。',{[W]:'wrap',height:'auto'},6,{[G]:'1',[B]:'160px',height:'90px'}]
];
function preset(entry){
let [title,msg,c,count,common={},specific={},labels]=entry;
state=fresh();short=false;Object.assign(state.c,c);
state.items=Array.from({length:count},(_,i)=>({label:labels?.[i]||num(i+1),style:{...(state.items[i]?.style||item),...common,...specific[i]}}));
if(title==='底部按钮对齐')state.bottom=true;
baseline=clone(state);caption=title;layer='';lock=null;infoTab='why';if([G,S,B,L,Y,'order','flex 简写','margin: auto'].includes(title))setMode(true);
sel=[Number(Object.keys(specific)[0]||0)];linked=state.c[R]===state.c[K];lesson=msg;lastKey='';snapshot=null;guides.axes=true;tab=[G,S,B].includes(title)?'calc':'CSS';$('dialog').close();render()
}
function inner(o,bottom){
return o.style.display==='flex'?o.label.split('|').map((v,i,a)=>'<div'+(bottom&&i===a.length-1?' style="margin-top:auto"':'')+'>'+esc(v)+'</div>').join(''):'<div>'+esc(o.label)+'</div>'
}
function choose(i,multi){
if(multi)sel=sel.includes(i)?(sel.length===1?sel:sel.filter(k=>k!==i)):[i,...sel];
else sel=[i];render()
}
function action(a){
if(a!=='copy')unlock();
let s=state.items;
switch(a){
case 'close':$('dialog').close();return;
case 'theme':document.body.classList.toggle('dark');break;
case 'reset':layer='';state=clone(baseline);sel=[0];snapshot=null;lesson=lastKey='';linked=state.c[R]===state.c[K];tab='CSS';Object.assign(guides,{axes:true,size:true,gap:true,space:true,pad:false});$('#code').classList.remove('fold');break;
case 'free':leaveTask();baseline=fresh();state=clone(baseline);sel=[0];layer='';tab='CSS';short=false;linked=true;caption='自由实验';lesson=lastKey='';snapshot=null;break;
case 'learn':case 'examples':
modal(a==='learn'?'属性学习 · 选择实验':'案例库 · 载入布局','<p class="mut">选择后将替换当前画布。可继续修改所有参数。</p><div class="cards">'+(a==='learn'?lessons:examples).map(([t,m],i)=>'<button data-bank="'+a+'" data-id="'+i+'"><b>'+num(i+1)+'　'+t+'</b><small>'+m+'</small></button>').join('')+'</div>');return;
case 'export':download();return;
case 'add':case 'duplicate':
if(s.length>=40)return toast('最多支持 40 个元素');
s.push(a==='add'?{label:num(s.length+1),style:{...item}}:clone(selected()));sel=[s.length-1];break;
case 'remove':if(sel.length<s.length){state.items=s.filter((_,i)=>!sel.includes(i));sel=[0]}break;
case 'compare':snapshot=snapshot?null:clone(state);if(snapshot)toast('A 已冻结，修改参数可对比 B');break;
case 'guides':modal('画布辅助线','<label class="field">布局过渡动画<input type="checkbox" id="motion" '+(motion?'checked':'')+'></label>'+Object.keys(guides).map(p=>'<label class="field">'+guideNames[p]+'<input type="checkbox" data-guide="'+p+'" '+(guides[p]?'checked':'')+'></label>').join('')+'<p class="mut">紫色表示设定间距的示意范围，绿色表示各行扣除子项、外边距和设定间距后沿主轴分配的空间。多行间距按可见边界估算。</p><button data-do="close" class="primary wide">完成</button>');return;
case 'equal':case 'random':s.forEach(o=>{for(let k of ['width','height'])o.style[k]=a==='equal'?'96px':px(62+Math.random()*96);Object.assign(o.style,{[B]:'auto',[G]:'0',[S]:'1'})});break;
case 'all':sel=s.map((_,i)=>i);break;
case 'applyAll':s.forEach(o=>o.style={...selected().style});break;
case 'restore':sel.forEach(i=>s[i].style=clone(baseline.items[i]?.style||item));break;
case 'expand':document.body.classList.toggle('expanded');break;
case 'demo':demo?.();lesson=lastKey='';break;
case 'fold':$('#code').classList.toggle('fold');return;
case 'copy':copyMenu();return;
case 'edit':modal('编辑 CSS','<p class="mut">按当前选择器和属性修改值，未填写的属性保留原值。也支持 flex 和 gap 简写。按书写顺序覆盖。</p><textarea spellcheck="false">'+esc(codeText())+'</textarea><p id="error" style="color:var(--axis)"></p><button class="primary" data-do="commit">应用到画布</button>');return;
case 'commit':try{parseCSS($('dialog textarea').value);$('dialog').close()}catch(e){$('#error').textContent=e.message;return}break;
}
render()
}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-index],button');if(!b)return;
let d=b.dataset;
if(d.toggle){guides[d.toggle]=!guides[d.toggle];draw()}
else if(d.index!==undefined)choose(+d.index,e.metaKey||e.ctrlKey);
else if(d.p){apply(d.p,d.v);render()}
else if(d.bank)loadCourse(d.bank,+d.id);
else if(d.tab){unlock();tab=d.tab;$('#code').classList.remove('fold');source();$('#source').scrollTop=0}
else if(d.do)action(d.do)
});
document.addEventListener('keydown',e=>{
if(e.key==='Escape'&&!$('dialog').open)document.body.classList.remove('expanded');
if(e.target.matches('.tile')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
if(e.target.matches('input')&&e.key==='Enter')e.target.blur()
});
document.addEventListener('change',e=>{
let el=e.target,d=el.dataset;
if(d.slide){sliding=false;save();pending21=null}else if(d.key)update(el);
else if(d.guide){guides[d.guide]=el.checked;draw()}
else if(el.id==='device'){apply('width',el.value);render()}
else if(el.id==='label'){el.value=selected().label=el.value||num(sel[0]+1);draw()}
else if(el.id==='link'){linked=el.checked;if(linked)state.c[K]=state.c[R];render()}
});
document.addEventListener('input',e=>{
let p=e.target.dataset.slide;if(!p)return;sliding=true;
apply(p,e.target.value+'px');for(let k of [R,K]){$('[data-slide="'+k+'"]').value=parseFloat(state.c[k]);$('[data-key="'+k+'"]').value=state.c[k]}draw()
});
let drag;
document.addEventListener('pointerdown',e=>{
if(!e.target.matches('.handle')||holding)return;
let b=e.target.parentNode.previousElementSibling,x=e.target.matches('.x');
drag={x,start:x?e.clientX:e.clientY,factor:b.offsetHeight+60<b.closest('.pane').clientHeight?2:1,init:n(getComputedStyle(b)[x?'width':'height'])};document.body.style.userSelect='none';e.preventDefault()
});
document.addEventListener('pointermove',e=>{
if(!drag)return;
let {x,start,init}=drag,p=x?'width':'height';
lastScope='container';lastKey=p;state.c[p]=px(Math.min(3000,Math.max(100,init+((x?e.clientX:e.clientY)-start)*(x?1:drag.factor))));
$('#left [data-key="'+p+'"]').value=state.c[p];if(x)$('#device').value='';draw()
});
function stop(){if(drag){drag=null;save();syncMenus();measure()}document.body.style.userSelect=''}
for(let ev of ['pointerup','pointercancel','blur'])window.addEventListener(ev,stop);
