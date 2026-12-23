/* Grid Lab 2.0 | Responsive page designer. The preview and download share the same generator. */
(()=>{
'use strict';
const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s)),h=esc,cp=clone;
const modes=['真实内容','线框','色块'];
const models=['户外材料首页','产品目录 · Subgrid','建筑杂志 · 嵌套网格','产品详情 · Grid + Flex'];
const notes=['品牌导览、双栏主视觉与三个材料入口。','卡片跨三行，标题、图片与介绍共用父级行线。','封面与文章摘要，内部用两列网格编排。','左侧大图，右侧信息纵向排列，底部三项参数。'];
const layoutNames={stack:'纵向 Flex',row:'横向 Flex',grid:'嵌套 Grid',subrow:'Subgrid · 行',subcol:'Subgrid · 列'};
const types={nav:'导航栏',intro:'主标题',photo:'图片',heading:'分区标题',card:'图文卡片',text:'正文',spec:'参数列表'};
const palette=['#554bdc','#13796e','#2073be','#9655bd','#a35b24','#b84065','#426085','#697625','#3666d4','#9b4a42'];
const photos=window.gridPhotos;
const baseKey='GridLab2';
let doc,selName='intro',width=window.innerWidth<640?390:1200,liveMode=0,tool='pick',back=[],forward=[],prev,saveTimer,toastTimer,dragging=null,boxDrag=null,db,stored=[],warned=false;
const studio=q('#studio'),frame=q('#site'),dialog=q('#stDialog'),body=q('#stBody');
const find=k=>doc.blocks.find(b=>b.id===k),current=()=>find(selName)||doc.blocks[0];
const bp=()=>doc.breakpoints.filter(b=>b.min<=width).at(-1);
const rows=(...rs)=>rs.map(s=>s.split(' '));
const track=(count)=>'repeat('+count+', minmax(0, 1fr))';
const colMatrix=ids=>ids.map(k=>[k]);
function block(id,type,title,body='',tag='',photo=0){
 const accent=type==='intro';
 return {id,type,title,body,tag,photo,alt:title,cta:'',href:'',bg:accent?'#173f36':'#ffffff',color:accent?'#fffdf5':'#1c302b',radius:0,custom:''}
}
function makePage(kind=0){
 const cards=[block('deck','card','户外地板','从露台到泳池边，铺出自然的木纹质感。','01',3),block('wall','card','建筑外墙板','以纵向线条和细腻的木色，勾勒立面光影。','02',1),block('fence','card','庭院围栏','沿花园边界，围合一处安静的私人空间。','03',2)];
 const nav=block('brand','nav','NORDEN','户外地板|外墙板|围栏','');
 const intro=block('intro','intro','把生活带到户外','用木纹、光影与绿意，连接室内与庭院。','OUTDOOR LIVING');
 intro.cta='探索材料  ↓';intro.href='#collection';
 const cover=block('cover','photo','庭院露台','','',0);
 const heading=block('collection','heading','材料系列','MATERIAL COLLECTION');
 let blocks=[nav,intro,cover,heading,...cards];
 const line=(key,n=6)=>Array(n).fill(key).join(' ');
 let desk=rows(line('brand'),'intro intro cover cover cover cover',line('collection'),'deck deck wall wall fence fence');
 let tablet=rows(line('brand',4),'intro intro cover cover',line('collection',4),'deck deck wall wall',line('fence',4));
 let phone=colMatrix(['brand','cover','intro','collection','deck','wall','fence']);
 let title='NORDEN · 户外材料';
 if(kind===1){
  title='NORDEN · 产品目录';heading.title='选择你的户外材料';heading.body='COLLECTION  /  03';
  cards[1].title='立面系统 · 竖向木纹外墙板';cards[0].body='适合住宅露台、庭院步道与室外休闲空间。搭配不同铺装方向，划分用餐区和日光区。';
  blocks=[nav,heading,...cards];
  const trip=s=>Array(3).fill(s);
  desk=rows(line('brand',3),line('collection',3),...trip('deck wall fence'));
  tablet=rows('brand brand','collection collection',...trip('deck wall'),...trip('fence fence'));
  phone=colMatrix(['brand','collection',...trip('deck'),...trip('wall'),...trip('fence')])
 }
 if(kind===2){
  title='NORDEN · 建筑手记';nav.title='FORM / 03';intro.tag='DESIGN JOURNAL';intro.title='立面上的光影';intro.body='在细密的竖向纹理间，阅读一天的光线变化。';intro.bg='#594231';intro.cta='查看专题  ↓';cover.photo=1;cover.alt='阳光下的木纹建筑立面';heading.title='庭院手记';heading.body='FIELD NOTES';
  blocks=[nav,cover,intro,heading,cards[0],cards[2]];nav.body='露台|花园';cards[0].title='露台的边界';cards[2].title='花园与私密性';
  desk=rows(line('brand',4),'cover cover cover intro',line('collection',4),'deck deck fence fence');
  tablet=rows('brand brand','cover intro','collection collection','deck deck','fence fence');
  phone=colMatrix(['brand','cover','intro','collection','deck','fence'])
 }
 if(kind===3){
  title='NORDEN · 庭院围栏';cover.photo=2;cover.alt='深色横向庭院围栏';intro.title='胡桃木色围栏';intro.tag='FENCING  /  03';intro.body='横向木纹与深色立柱组合，让绿植成为庭院的主角。';intro.cta='查看设计细节  ↓';intro.href='#details';intro.bg='#ede8df';intro.color='#312f24';
  blocks=[nav,cover,intro,block('details','spec','设计细节','色调 · 深胡桃|纹理 · 横向木纹|搭配 · 深灰立柱')];nav.body='场景|介绍|细节';
  desk=rows(line('brand',5),'cover cover cover intro intro',line('details',5));
  tablet=rows('brand brand','cover intro','details details');phone=colMatrix(['brand','cover','intro','details'])
 }
 const breakpoints=[phone,tablet,desk].map((map,i)=>{
  let styles={};
  for(const b of blocks){
   const type=b.type;
   const layout=type==='nav'||type==='heading'?'row':type==='spec'?'grid':type==='card'&&kind===1?'subrow':type==='card'&&kind===2&&i?'grid':'stack';
   styles[b.id]={layout,cols:layout==='grid'&&type==='spec'?(i?3:1):2,gap:type==='intro'?18:type==='card'?10:14,pad:type==='intro'?[24,24,32][i]:type==='spec'?20:0,
    min:type==='photo'?[228,330,366][i]:type==='nav'?58:type==='heading'?58:0,
    font:type==='intro'?[30,32,39][i]:type==='heading'?25:type==='nav'?22:20,align:layout==='row'?'center':'stretch',justify:layout==='row'?'space-between':type==='intro'?'center':'flex-start'}
  }
  return {min:[0,600,960][i],map,columns:track(map[0].length),rowSize:'auto',gap:[12,16,20][i],pad:[16,24,36][i],styles}
 });
 return {version:2,title,blocks,breakpoints}
}
const fonts='system-ui,"PingFang SC","Microsoft YaHei",sans-serif';
function cssText(d){
 let css=`* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; font: 16px/1.65 ${fonts}; color: #20352e; background: white; }
.page { display: grid; margin: auto; max-width: 1680px; }
.panel { min-width: 0; overflow-wrap: anywhere; }
.panel > * { min-width: 0; margin: 0; }
h1,h2,h3 { font-size: var(--size); line-height: 1.28; letter-spacing: -.025em; }
a { text-decoration: none; color: inherit; }
a:hover { text-decoration: underline; }
p { font-size: 15px; line-height: 1.8; opacity:.82; white-space: pre-line; }
.nav { flex-wrap: wrap; }
.brand { font-size: var(--size); letter-spacing:.16em; font-weight: 800; }
.links { display:flex; flex-wrap: wrap; gap:10px 24px; font-size:14px; }
.eyebrow { font: 600 12px/1.4 ${fonts}; letter-spacing:.16em; opacity:.77; }
.heading small { font-size:11px; letter-spacing:.15em; }
.cta { display:inline-block; font-size:14px; width:fit-content; border-bottom:1px solid; padding:8px 0 4px; }
.photo { position:relative; overflow:hidden; }
.photo img { position:absolute; inset:0; height:100%; }
img { display:block; width:100%; object-fit:cover; }
.card img { aspect-ratio: 1.65; }
.spec > p { border-top:1px solid currentColor; padding-top:14px; }
.spec > h2 { grid-column: 1 / -1; }
`;
 for(const b of d.blocks)css+='#'+b.id+' { grid-area: '+b.id+'; background: '+b.bg+'; color: '+b.color+'; border-radius: '+b.radius+'px; }\n';
 for(const t of d.breakpoints){
  let text='.page {\n  grid-template-columns: '+t.columns+';\n  grid-template-rows: '+t.rowSize+';\n  grid-auto-rows: auto;\n  grid-template-areas:\n'+t.map.map(r=>'    "'+r.join(' ')+'"').join('\n')+';\n  gap: '+t.gap+'px;\n  padding: 0 '+t.pad+'px '+t.pad+'px;\n}\n';
  for(const b of d.blocks){
   const s=t.styles[b.id],vis=t.map.some(r=>r.includes(b.id)),grid=['grid','subcol','subrow'].includes(s.layout);
   const format=s.layout==='subrow'?'grid-template-rows: subgrid; grid-template-columns: minmax(0,1fr);':s.layout==='subcol'?'grid-template-columns: subgrid; grid-template-rows: auto;':'grid-template-columns: '+track(s.cols)+'; grid-template-rows: auto;';
   text+='#'+b.id+' {\n  display: '+(vis?(grid?'grid':'flex'):'none')+'; '+(grid?format:'flex-direction: '+(s.layout==='row'?'row':'column')+'; flex-wrap: wrap;')+'\n  align-items: '+s.align+'; justify-content: '+s.justify+'; gap: '+s.gap+'px;\n  padding: '+s.pad+'px; min-height: '+s.min+'px; --size: '+s.font+'px;\n}\n';
   text+='#'+b.id+' > * { grid-column: auto; flex: '+(s.layout==='row'&&b.type==='card'?'1 1 110px':'0 1 auto')+'; }\n';
   if(b.type==='spec')text+='#'+b.id+' > h2 { grid-column: 1 / -1; }\n';
   text+='#'+b.id+' > :first-child { grid-column: '+(s.layout==='subcol'||b.type==='spec'?'1 / -1':'auto')+'; }\n'
  }
  css+=t.min?'\n@media (min-width: '+t.min+'px) {\n'+text.trim().split('\n').map(l=>'  '+l).join('\n')+'\n}\n':text
 }
 return css
}
function htmlText(d,light=false){
 const target=d.blocks.filter(b=>b.type==='card').map(b=>b.id);
 const fall=d.blocks.filter(b=>b.type!=='nav').map(b=>b.id);
 return '<main class="page">\n'+d.blocks.map(b=>{
  const title=h(b.title),p=b.body?'<p>'+h(b.body)+'</p>':'',img='<img src="'+(light?'image-'+b.id+'.jpg':b.custom||photos[b.photo])+'" alt="'+h(b.alt)+'">',tag=b.tag?'<span class="eyebrow">'+h(b.tag)+'</span>':'';
  const cta=b.cta?'<a class="cta" href="'+h(b.href||'#')+'">'+h(b.cta)+'</a>':'';
  let inside='';
  if(b.type==='nav')inside='<a class="brand" href="#">'+title+'</a><div class="links">'+b.body.split('|').filter(Boolean).map((label,i)=>'<a href="#'+(target[i]||fall[i]||'')+'">'+h(label)+'</a>').join('')+'</div>';
  if(b.type==='intro')inside=tag+'<h1>'+title+'</h1>'+p+cta;
  if(b.type==='photo')inside=img;
  if(b.type==='card')inside=img+'<h3>'+title+'</h3>'+p+cta;
  if(b.type==='heading')inside='<h2>'+title+'</h2><small>'+h(b.body)+'</small>';
  if(b.type==='text')inside=tag+'<h2>'+title+'</h2>'+p+cta;
  if(b.type==='spec')inside='<h2>'+title+'</h2>'+b.body.split('|').map(v=>'<p>'+h(v)+'</p>').join('');
  const el=b.type==='nav'?'nav':b.type==='card'?'article':'section';
  return '  <'+el+' class="panel '+b.type+'" id="'+b.id+'">'+inside+'</'+el+'>'
 }).join('\n')+'\n</main>'
}
function page(edit=false){
 const extra=edit?`
 .panel{cursor:pointer;position:relative}
 .panel:hover{outline:2px dashed #6661f6;outline-offset:1px}
 .panel.chosen{outline:2px solid #5d50e9;outline-offset:2px}
 .panel.chosen:after{content:attr(id);position:absolute;left:-2px;top:-2px;z-index:4;color:#fff;background:#5d50e9;font:500 13px monospace;padding:4px 9px;border-radius:0 0 5px 0}
 ${liveMode===1?'.panel{background:#edf1f6!important;color:#5e6a80!important;outline:1px dashed #a2afc6}.panel img{content:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'660\' height=\'400\'%3E%3Cpath fill=\'%23cdd6e3\' d=\'M0 0H660V400H0Z\'/%3E%3Cpath stroke=\'%23afbbcd\' stroke-width=\'2\' d=\'M0 0L660 400M660 0L0 400\'/%3E%3C/svg%3E")}':''}
 ${liveMode===2?doc.blocks.map((b,i)=>'#'+b.id+'{background:'+palette[i%palette.length]+'!important;min-height:90px!important}').join('')+'.panel>*{visibility:hidden}.panel:before{position:absolute;inset:0;display:grid;place-items:center;font:600 20px monospace;color:white;content:attr(id)}':''}
 `:''; 
 return '<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+h(doc.title)+'</title>\n<style>\n'+cssText(doc)+extra+'\n</style></head>\n<body>\n'+htmlText(doc)+'\n</body></html>'
}
const textInput=(key,label,val,kind='text',min=0,max=150)=>'<label class="stLabel">'+label+'</label><input aria-label="'+label+'" data-prop="'+key+'" type="'+kind+'" min="'+min+'" max="'+max+'" value="'+h(val)+'">';
const number=(key,label,val,min,max)=>'<div>'+textInput(key,label,val,'number',min,max)+'</div>';
const select=(key,label,val,choices)=>'<label class="stLabel">'+label+'</label><select data-prop="'+key+'" aria-label="'+label+'">'+Object.entries(choices).map(([k,v])=>'<option value="'+k+'" '+(String(val)===k?'selected':'')+'>'+h(v)+'</option>').join('')+'</select>';
const icon=w=>'<svg width="18" height="17" viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.6">'+(w===390?'<rect x="6" y="1" width="10" height="18" rx="2"/>':w===768?'<rect x="4" y="2" width="14" height="16" rx="2"/>':'<rect x="1" y="2" width="20" height="13" rx="2"/><path d="M11 15v3m-5 0h10"/>')+'</svg>';
function notice(msg){const e=q('#stToast');e.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.textContent='',3000)}
function pop(title,html){q('#stTitle').textContent=title;body.innerHTML=html;if(!dialog.open)dialog.showModal();body.scrollTop=0}
function tone(i){const c=palette[i%palette.length];return '--tone:'+c+'21;--toneText:'+c}
function tools(){
 q('#devices').innerHTML=[390,768,1200,1440].map((w,i)=>'<button title="'+w+'px" data-width="'+w+'" class="'+(width===w?'on':'')+'">'+icon(w)+['手机','平板','桌面','宽屏'][i]+'</button>').join('');
 q('#vpWidth').value=width;
 q('[data-st=undo]').disabled=!back.length;q('[data-st=redo]').disabled=!forward.length
}
function left(){
 const t=bp(),c=t.map[0].length,r=t.map.length;
 q('#stLeft').innerHTML='<h2>页面布局<small>Page</small></h2><div class="stRow">'+modes.map((x,i)=>'<button data-mode="'+i+'" class="'+(i===liveMode?'on':'')+'">'+x+'</button>').join('')+'</div><hr>'+
 '<div class="row"><b>响应式断点</b><span class="push"></span><button class="soft" data-st="breaks">管理</button></div>'+
 '<div class="stRow">'+doc.breakpoints.map(b=>'<button data-bp="'+b.min+'" title="从 '+b.min+'px 起" class="'+(t===b?'on':'')+'">'+(b.min?b.min+'+':'基础')+'</button>').join('')+'</div><small>当前设置应用于 '+t.min+'px'+(doc.breakpoints[doc.breakpoints.indexOf(t)+1]?' – '+(doc.breakpoints[doc.breakpoints.indexOf(t)+1].min-1)+'px':' 及以上')+'</small>'+
 '<hr><div class="row"><b>命名区域</b><span class="push"></span><span class="badge">'+c+' 列 × '+r+' 行</span></div><div class="stRow">'+['选择','绘制','擦除'].map((v,i)=>'<button data-tool="'+['pick','draw','erase'][i]+'" class="'+(tool===['pick','draw','erase'][i]?'on':'')+'">'+v+'</button>').join('')+'</div>'+
 '<div id="matrix" style="grid-template-columns:repeat('+c+',1fr)">'+t.map.flat().map((k,j)=>{
 const i=doc.blocks.findIndex(b=>b.id===k);
 return '<button data-cell="'+j+'" title="'+k+'" class="'+(k===selName?'marked':'')+'" style="'+(i<0?'':tone(i))+'">'+(i<0?'·':num(i+1))+'</button>'
 }).join('')+'</div><small>'+(tool==='pick'?'点击格子选中区域，拖到另一编号交换区域。':tool==='draw'?'拖选矩形重画当前区域，会替换覆盖的格子。':'拖选格子清空。留下的同名区域必须是矩形。')+'</small>'+
 '<div class="stRow">'+number('count','列数',c,1,12)+number('rows','行数',r,1,24)+'</div><div class="stRow">'+number('bp.gap','间距 px',t.gap,0,100)+number('bp.pad','边距 px',t.pad,0,200)+'</div>'+
 '<details><summary>自定义轨道 CSS</summary>'+textInput('bp.columns','列轨道',t.columns)+textInput('bp.rowSize','行轨道',t.rowSize)+'<small>使用 1fr、px、minmax 或固定次数的 repeat。列数请与示意图保持一致。</small></details>'+
 '<hr><div class="row"><b>页面区块</b><span class="push"></span><button data-st="add" class="soft">＋ 新增</button></div><div class="layers">'+doc.blocks.map((b,i)=>'<button data-block="'+b.id+'" class="'+(b.id===selName?'on':'')+'"><em style="background:'+palette[i%palette.length]+'20;color:'+palette[i%palette.length]+'">'+num(i+1)+'</em><span>'+h(b.title)+'</span><small>'+(t.map.flat().includes(b.id)?b.id:'隐藏')+'</small></button>').join('')+'</div>';
}
function right(){
 const b=current(),t=bp(),s=t.styles[b.id],photo=['photo','card'].includes(b.type),hidden=!t.map.flat().includes(b.id);
 q('#stRight').innerHTML='<h2>区块设置<small>'+types[b.type]+'</small></h2>'+
 '<div class="row"><b class="badge">#'+b.id+'</b><span class="push"></span><button data-st="rename">重命名</button><button data-st="hide">'+(hidden?'恢复显示':'隐藏')+'</button></div>'+
 (hidden?'<div class="mini">此断点下已隐藏，可恢复或拖选区域重新绘制。</div>':'')+
 '<hr><h3>区块内容 <small style="display:inline">· 全部断点</small></h3>'+
 (photo?'<img class="thumb" src="'+(b.custom||photos[b.photo])+'" alt=""><div class="stRow"><button data-st="image">替换图片</button><button data-st="nextimage">切换示例图</button></div>'+textInput('b.alt','图片说明 alt',b.alt):'')+
 textInput('b.title',b.type==='photo'?'图层名称':'标题',b.title)+
 (b.type==='photo'?'':'<label class="stLabel">'+(['nav','spec'].includes(b.type)?'条目 · 用 | 分隔':'正文')+'</label><textarea aria-label="正文" data-prop="b.body">'+h(b.body)+'</textarea>')+
 (['intro','text'].includes(b.type)?textInput('b.tag','副标题',b.tag):'')+
 (['intro','text','card'].includes(b.type)?'<details><summary>按钮与链接</summary>'+textInput('b.cta','按钮文字',b.cta)+textInput('b.href','网址或 #区域名',b.href)+'</details>':'')+
 (b.type==='photo'?'<hr><h3>图片布局 · 当前断点</h3>'+number('s.min','最小高度 px',s.min,0,1400)+'<div class="photoNote">图片按原比例填满区域，超出边界的部分自动裁切。点击画布中的标题或图文卡片，可设置内部 Grid 和 Flex。</div>':
 '<hr><h3>内部布局 <small style="display:inline">· 当前断点</small></h3>'+select('s.layout','布局方式',s.layout,layoutNames)+
 (s.layout==='grid'?number('s.cols','内部列数',s.cols,1,8):'')+
 (s.layout.startsWith('sub')?'<div class="mini">'+(s.layout==='subrow'?'继承父网格行轨道。图文卡片建议纵跨 3 行。':'继承父网格列轨道，第一项占满所跨列。')+' 查看模板库中的 Subgrid 示例。</div>':'')+
 '<div class="stRow">'+number('s.gap','内部间距',s.gap,0,100)+number('s.pad','内边距',s.pad,0,120)+'</div><div class="stRow">'+number('s.min','最小高度',s.min,0,1400)+number('s.font','标题字号',s.font,10,110)+'</div>'+
 select('s.justify','justify-content',s.justify,{'flex-start':'起点',center:'居中','flex-end':'终点','space-between':'两端对齐','space-around':'周围分布'})+select('s.align','align-items',s.align,{stretch:'拉伸','flex-start':'起点',center:'居中','flex-end':'终点'}))+
 '<hr><h3>外观 · 全部断点</h3><div class="stRow"><div>'+textInput('b.bg','背景',b.bg,'color')+'</div><div>'+textInput('b.color','文字',b.color,'color')+'</div>'+number('b.radius','圆角',b.radius,0,120)+'</div>'+
 '<hr><div class="stRow"><button data-st="duplicate">复制区块</button><button data-st="delete">删除区块</button></div>';
}
function dropdowns(){
 for(const el of qa('#studio select')){
  if(!el.closest('.dropdown')){
   const box=document.createElement('div');box.className='dropdown';el.before(box);box.append(document.createElement('span'),el)
  }
  el.previousElementSibling.textContent=el.selectedOptions[0]?.textContent||''
 }
}
function highlight(){
 const root=frame.contentDocument;if(!root)return;
 root.querySelectorAll('.panel').forEach(el=>el.classList.toggle('chosen',el.id===selName))
}
function fit(){
 if(!document.body.classList.contains('studioMode'))return;
 const outer=q('#workarea'),sheet=q('#sheet'),ratio=Math.min(1,Math.max(200,outer.clientWidth-48)/width);
 frame.style.width=width+'px';frame.style.transform='scale('+ratio+')';
 const ht=Math.ceil(frame.contentDocument?.querySelector('.page')?.getBoundingClientRect().height||550)+4;
 if(frame.style.height!==ht+'px')frame.style.height=ht+'px';
 sheet.style.width=(width*ratio)+'px';sheet.style.height=(ht*ratio)+'px';
 q('#stInfo').textContent=width+' × '+(ht-4)+' px　·　'+Math.round(ratio*100)+'%　·　'+bp().map[0].length+' 列 / '+bp().map.length+' 行'
}
let watcher;
frame.onload=()=>{
 const root=frame.contentDocument;
 if(!root?.querySelector('.page'))return;
 root.addEventListener('click',e=>{e.preventDefault();let el=e.target.closest('.panel');if(el)pick(el.id)});
 watcher?.disconnect();watcher=new ResizeObserver(fit);watcher.observe(root.querySelector('.page'));
 highlight();fit()
};
new ResizeObserver(fit).observe(q('#workarea'));
function pick(id){if(!find(id))return;selName=id;left();right();dropdowns();highlight();q('#stRight').scrollTop=0}
function show(){
 const opened=qa('.stPanel details').map(el=>el.open);
 if(!find(selName))selName=doc.blocks[0].id;
 tools();left();right();dropdowns();qa('.stPanel details').forEach((e,i)=>e.open=!!opened[i]);frame.srcdoc=page(true);fit()
}
function dimensions(w){
 const old=bp();width=Math.min(2560,Math.max(280,Math.round(w)));tools();
 if(old!==bp()){left();right();dropdowns()}
 fit()
}
function remember(){
 clearTimeout(saveTimer);saveTimer=setTimeout(async()=>{try{await put('draft',doc)}catch{if(!warned){warned=true;notice('无法自动保存，请导出 JSON 备份。')}}},350)
}
function commit(old){
 back.push(old);if(back.length>40)back.shift();forward=[];show();remember()
}
function transact(fn){
 let old=cp(doc),id=selName;
 try{fn();verify(doc);commit(old)}catch(err){doc=old;selName=id;notice(err.message);show()}
}
function historyGo(revert){
 let a=revert?back:forward,b=revert?forward:back;if(!a.length)return;
 b.push(doc);doc=a.pop();show();remember()
}
function rectMap(map){
 const positions=new Map();
 map.forEach((r,y)=>r.forEach((k,x)=>{
  if(k==='.')return;
  let bounds=positions.get(k)||[x,x,y,y,0];bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.max(bounds[1],x);bounds[3]=y;bounds[4]++;
  positions.set(k,bounds)
 }));
 return [...positions.values()].every(([a,b,c,d,count])=>(b-a+1)*(d-c+1)===count)
}
function safeName(id){return typeof id==='string'&&/^[a-zA-Z][\w-]{0,31}$/.test(id)&&!['auto','span','inherit','initial','default','none','unset','revert','revert-layer','constructor','prototype','tostring'].includes(id.toLowerCase())}
function verify(d){
 function ok(v,message='方案格式或参数无效'){if(!v)throw Error(message)}
 const str=v=>typeof v==='string'&&v.length<30000,number=v=>Number.isInteger(v)&&v>=0&&v<=2560;
 ok(d?.version===2&&str(d.title)&&Array.isArray(d.blocks)&&d.blocks.length&&d.blocks.length<=24&&Array.isArray(d.breakpoints)&&d.breakpoints.length&&d.breakpoints.length<=8);
 let ids=new Set();
 for(const b of d.blocks){
  ok(safeName(b.id)&&!ids.has(b.id)&&Object.hasOwn(types,b.type),'区域名需唯一，以字母开头，最长 32 位。');ids.add(b.id);
  ok([b.title,b.body,b.cta,b.href,b.alt,b.tag].every(str)&&(!b.href||/^(https?:\/\/|#|mailto:|tel:)/i.test(b.href)),'链接请使用 https://、mailto:、tel: 或 #区域名。');
  ok([b.bg,b.color].every(v=>/^#[\da-f]{6}$/i.test(v))&&number(b.radius)&&number(b.photo)&&b.photo<photos.length);
  ok(typeof b.custom==='string'&&(!b.custom||/^data:image\/(jpeg|png|webp|avif|gif);base64,[a-zA-Z0-9+/=]+$/.test(b.custom)))
 }
 d.breakpoints.forEach((t,i)=>{
  ok(number(t.min)&&(i?t.min>d.breakpoints[i-1].min:t.min===0)&&number(t.gap)&&number(t.pad),'断点必须从 0 开始且不能重复。');
  ok(Array.isArray(t.map)&&t.map.length&&t.map.length<=24&&t.map[0].length>0&&t.map[0].length<=12&&t.map.every(r=>Array.isArray(r)&&r.length===t.map[0].length&&r.every(k=>k==='.'||ids.has(k))));
  ok(rectMap(t.map),'该操作会留下非矩形区域，请先擦除或完整覆盖原区域。');
  for(const v of [t.columns,t.rowSize])ok(str(v)&&v.length<=320&&/^[-.\w,% ()]+$/.test(v)&&!/(url|var|subgrid|masonry|auto-fit|auto-fill|repeat\(\s*\d{3})/i.test(v)&&CSS.supports('grid-template-columns',v),'轨道值无效，请使用固定数量的有效 CSS 轨道。');
  ok(tokens(t.columns).length===t.map[0].length&&tokens(t.rowSize).length<=t.map.length,'轨道数量需匹配命名区域图。');
  for(const id of ids){let s=t.styles[id];ok(s&&Object.hasOwn(layoutNames,s.layout)&&[s.gap,s.pad,s.cols,s.min,s.font].every(number)&&s.cols>0&&s.cols<=12&&['flex-start','center','flex-end','space-between','space-around'].includes(s.justify)&&['flex-start','center','flex-end','stretch'].includes(s.align))}
 });
 return d
}
function assign(el){
 const k=el.dataset.prop,t=bp(),b=current();let v=el.type==='number'?Number(el.value):el.value.trim();
 if(el.type==='number'&&(!Number.isInteger(v)||v<+el.min||v>+el.max)){notice('请输入 '+el.min+' 至 '+el.max+' 的整数');left();right();dropdowns();return}
 transact(()=>{
  if(k==='count'){
   t.map=t.map.map(r=>Array.from({length:v},(_,i)=>r[i]??'.'));t.columns=track(v)
  }else if(k==='rows'){
   t.map=Array.from({length:v},(_,i)=>t.map[i]||Array(t.map[0].length).fill('.'));t.rowSize='auto'
  }else{
   const [section,prop]=k.split('.');(section==='b'?b:section==='bp'?t:t.styles[b.id])[prop]=v
  }
 })
}
function saveFile(name,data,mime='text/html'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:mime+';charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function openStore(){return new Promise((resolve,reject)=>{
 const request=indexedDB.open(baseKey,1);
 request.onupgradeneeded=()=>request.result.createObjectStore('pages');
 request.onsuccess=()=>{db=request.result;resolve()};request.onerror=reject
})}
function storage(method,...args){return new Promise((resolve,reject)=>{
 if(!db)return reject(Error('无法使用本地存储，请导出 JSON'));
 const tx=db.transaction('pages',method==='get'||method==='getAllKeys'?'readonly':'readwrite'),req=tx.objectStore('pages')[method](...args);
 tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(Error('保存失败，请导出 JSON'));tx.onerror=()=>reject(Error('浏览器存储空间不足'))
})}
const put=(key,value)=>storage('put',value,key);
async function projects(){
 stored=db?(await storage('getAllKeys')).filter(k=>k.startsWith('page:')):[];
 pop('网页方案','<div class="stRow"><input id="stName" placeholder="方案名称" maxlength="60" value="'+h(doc.title)+'"><button data-st="save" class="primary">另存方案</button></div><p class="mut">当前草稿自动保存在本浏览器。跨设备请导出 JSON，包含上传的图片。</p>'+
 stored.map((key,i)=>'<div class="bar"><b>'+h(key.slice(5))+'</b><span class="push"></span><button data-openproject="'+i+'">打开</button><button data-renproject="'+i+'">重命名</button><button data-remproject="'+i+'">删除</button></div>').join('')+
 '<hr><div class="row"><button class="soft" data-st="json">导出当前 JSON</button><button data-st="import">导入网页 JSON</button></div><p class="error"></p>')
}
function fileInput(accept,handler){
 const input=document.createElement('input');input.type='file';input.accept=accept;
 input.onchange=async()=>{try{if(input.files[0])await handler(input.files[0])}catch(e){error(e.message)}};input.click()
}
function error(msg){if(dialog.open){let e=body.querySelector('.error');if(!e){e=document.createElement('p');e.className='error';body.append(e)}e.textContent=msg}else notice(msg)}
function load(d){
 verify(d);let old=doc;doc=d;selName=d.blocks[1]?.id||d.blocks[0].id;liveMode=0;tool='pick';dialog.close();commit(old);q('#workarea').scrollTop=0
}
function newBlock(type,duplicate=false){
 let k=1;while(find(type+k))k++;
 const id=type+k,old=current();
 transact(()=>{
  const b=duplicate?{...cp(old),id}:block(id,type,types[type],type==='photo'?'':'编辑这里的内容');
  doc.blocks.push(b);
  for(const t of doc.breakpoints){
   t.styles[id]=duplicate?cp(t.styles[old.id]):{layout:type==='heading'?'row':'stack',cols:2,gap:12,pad:type==='text'?20:0,min:type==='photo'?240:60,font:22,align:'stretch',justify:'center'};
   t.map.push(Array(t.map[0].length).fill(id))
  }
  selName=id
 });dialog.close()
}
function rename(){
 const old=selName,id=prompt('输入英文区域名，将更新所有断点',old)?.trim();
 if(!id||id===old)return;
 if(!safeName(id)||find(id))return notice('请使用唯一的英文名称，首字符为字母。');
 transact(()=>{
  current().id=id;
  for(const t of doc.breakpoints){
   t.styles[id]=t.styles[old];delete t.styles[old];t.map=t.map.map(r=>r.map(k=>k===old?id:k))
  }
  for(const b of doc.blocks)if(b.href==='#'+old)b.href='#'+id;
  selName=id
 })
}
function mapFromLab(){
 const {xs,ys,loc}=geometry;
 if(!xs.length||!ys.length||xs.length>12||ys.length>24||loc.length>24)return error('请先在实验区制作 12 列、24 行和 24 项以内的布局。');
 const mat=ys.map(()=>xs.map(()=>'.'));
 const blocks=state.items.map((o,i)=>block('area'+(i+1),'text',o.label,''));
 for(const [i,[l,t,r,b]] of loc.entries())for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
  if(mat[y][x]!=='.')return error('网页命名区域不能重叠，请先在实验区分开重叠子项。');mat[y][x]=blocks[i].id
 }
 const maps=[colMatrix(blocks.map(b=>b.id)),mat];
 const breakpoints=maps.map((map,i)=>({min:i?768:0,map,columns:i?xs.map(x=>Math.max(1,Math.round(x.size))+'fr').join(' '):'1fr',rowSize:'auto',gap:14,pad:20,styles:Object.fromEntries(blocks.map(b=>[b.id,{layout:'stack',cols:2,pad:14,gap:12,min:100,font:20,align:'center',justify:'center'}]))}));
 blocks.forEach((b,i)=>{b.bg=palette[i%palette.length];b.color='#ffffff'});
 load({version:2,title:'布局实验 · 网页草稿',blocks,breakpoints});dimensions(1200)
}
function templateUI(){
 pop('选择网页模板','<p class="mut">载入模板会替换当前草稿，可撤销。图片是示意素材，文字和品牌均可编辑。</p><div class="templates">'+models.map((m,i)=>'<button data-template="'+i+'"><img src="'+photos[[0,2,1,2][i]]+'" alt=""><b>'+m+'</b><small>'+notes[i]+'</small></button>').join('')+'</div><button class="wide" data-st="fromLab">将实验区当前布局转成网页</button><small>保留矩形位置与近似列宽比例，手机端自动改为单列。色块转换为可编辑文本区块。</small>')
}
function breaks(){
 pop('响应式断点','<p>使用 min-width 媒体查询。每个断点单独保存排布与内部布局，内容共用。</p>'+doc.breakpoints.map((t,i)=>'<div class="bar"><b>'+t.min+'px 起</b><span class="push"></span><small>'+t.map[0].length+' 列 × '+t.map.length+' 行</small><button data-switch="'+t.min+'">查看</button>'+(i?'<button data-drop="'+i+'">移除</button>':'')+'</div>').join('')+'<div class="stRow"><input id="stMin" type="number" min="280" max="2560" placeholder="新断点宽度，例如 1280"><button class="primary" data-st="newbp">复制当前布局并新增</button></div><p class="error"></p>')
}
async function run(a,d){
 if(d.mode!=null){liveMode=+d.mode;show();return}
 if(d.tool){tool=d.tool;left();return}
 if(d.block){pick(d.block);return}
 if(d.width){dimensions(+d.width);return}
 if(d.bp){dimensions(+d.bp||280);return}
 if(d.template){load(makePage(+d.template));return}
 if(d.type){newBlock(d.type);return}
 if(d.switch){dialog.close();dimensions(+d.switch||280);return}
 if(d.drop){transact(()=>doc.breakpoints.splice(+d.drop,1));breaks();return}
 if(d.openproject){load(await storage('get',stored[d.openproject]));return}
 if(d.remproject){if(confirm('删除这份已保存的网页方案？')){await storage('delete',stored[d.remproject]);await projects()}return}
 if(d.renproject){
  const k=stored[d.renproject],name=prompt('新的方案名称',k.slice(5))?.trim();if(!name||name===k.slice(5))return;
  if(stored.includes('page:'+name))return error('方案名称已存在');
  const data=await storage('get',k);data.title=name;await put('page:'+name,data);await storage('delete',k);await projects();return
 }
 switch(a){
  case 'lab':document.body.classList.remove('studioMode');requestAnimationFrame(()=>measure());break;
  case 'theme':document.body.classList.toggle('dark');break;
  case 'templates':templateUI();break;
  case 'fromLab':mapFromLab();break;
  case 'library':await projects();break;
  case 'save':{
   const name=q('#stName').value.trim();if(!name)return error('请输入方案名称');
   if(stored.includes('page:'+name)&&!confirm('同名方案已存在，覆盖该版本？'))return;
   const next={...doc,title:name};await put('page:'+name,next);doc.title=name;remember();await projects();break
  }
  case 'json':saveFile('Grid-Lab-page.json',JSON.stringify(doc,null,2),'application/json');break;
  case 'import':fileInput('.json',async f=>{if(f.size>45*1024*1024)throw Error('文件超过 45 MB');load(JSON.parse(await f.text()))});break;
  case 'dismiss':dialog.close();break;
  case 'export':saveFile('responsive-page.html',page());notice('已生成独立网页，包含图片与全部断点');break;
  case 'preview':pop('网页预览 · 按窗口实际宽度展示','<iframe class="fullpage" title="纯网页预览" sandbox="allow-same-origin"></iframe>');q('.fullpage').srcdoc=page();break;
  case 'undo':historyGo(true);break;
  case 'redo':historyGo(false);break;
  case 'rename':rename();break;
  case 'breaks':breaks();break;
  case 'newbp':{
   const v=+q('#stMin').value;if(!Number.isInteger(v)||v<280||v>2560||doc.breakpoints.some(t=>t.min===v)||doc.breakpoints.length>=8)return error('请输入不重复的 280–2560 整数，最多 8 个断点。');
   const t=cp(bp());t.min=v;dialog.close();transact(()=>{doc.breakpoints.push(t);doc.breakpoints.sort((a,b)=>a.min-b.min)});dimensions(v);break
  }
  case 'hide':transact(()=>{
   const t=bp(),map=t.map;
   if(map.flat().includes(selName)){t.map=map.map(r=>r.map(k=>k===selName?'.':k))}
   else map.push(Array(map[0].length).fill(selName))
  });break;
  case 'duplicate':newBlock(current().type,true);break;
  case 'delete':if(doc.blocks.length===1)return notice('至少保留一个区块');
   transact(()=>{doc.blocks=doc.blocks.filter(b=>b.id!==selName);for(const t of doc.breakpoints){delete t.styles[selName];t.map=t.map.map(r=>r.map(k=>k===selName?'.':k))}selName=doc.blocks[0].id});break;
  case 'add':pop('新增区块','<div class="cards">'+Object.entries(types).filter(([k])=>k!=='nav').map(([k,v])=>'<button data-type="'+k+'">'+v+'</button>').join('')+'</div><p>新区块会追加到每个断点的底部，可在区域图中重排。</p>');break;
  case 'nextimage':transact(()=>{let b=current();b.custom='';b.photo=(b.photo+1)%photos.length});break;
  case 'image':fileInput('image/jpeg,image/png,image/webp,image/avif,image/gif',async f=>{
   if(f.size>6*1024*1024)throw Error('请使用不超过 6 MB 的图片');
   const url=await new Promise((res,rej)=>{let reader=new FileReader();reader.onload=()=>res(reader.result);reader.onerror=rej;reader.readAsDataURL(f)});
   const image=new Image();image.src=url;await image.decode();transact(()=>current().custom=url)
  });break;
  case 'css':case 'markup':{
   pop(a==='css'?'响应式 CSS':'HTML 结构 · 图片路径为简写','<textarea readonly spellcheck="false"></textarea><div class="bar"><small>复制 HTML 时会包含内嵌图片。导出网页可获得完整文件。</small><span class="push"></span><button data-st="copy" class="primary">复制'+(a==='css'?' CSS':' HTML')+'</button></div>');
   body.querySelector('textarea').value=a==='css'?cssText(doc):htmlText(doc,true);body.dataset.format=a;break
  }
  case 'copy':{
   const data=body.dataset.format==='css'?cssText(doc):htmlText(doc);
   try{await navigator.clipboard.writeText(data)}catch{let t=body.querySelector('textarea');t.value=data;t.select();if(!document.execCommand('copy'))return error('已选中，请按 Ctrl+C 复制。')}
   body.querySelector('button').textContent='已复制';break
  }
 }
}
function redrawRegion(e){
 const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]');if(!target||!dragging)return;
 dragging.end=+target.dataset.cell;const c=bp().map[0].length,x=dragging.start,y=dragging.end;
 const range=(v,a,b)=>v>=Math.min(a,b)&&v<=Math.max(a,b);
 dragging.cells=[];
 qa('#matrix button').forEach((b,i)=>{let on=tool==='pick'?i===y:range(i%c,x%c,y%c)&&range(Math.floor(i/c),Math.floor(x/c),Math.floor(y/c));if(on)dragging.cells.push(i);b.classList.toggle('over',on)})
}
studio.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 if(e.target.id==='dragVP'){
  boxDrag={x:e.clientX,w:width};e.target.setPointerCapture(e.pointerId);frame.style.pointerEvents='none';return
 }
 const b=e.target.closest('[data-cell]');if(!b)return;
 b.setPointerCapture(e.pointerId);dragging={start:+b.dataset.cell};redrawRegion(e)
});
studio.addEventListener('pointermove',e=>{
 if(dragging)redrawRegion(e);
 if(boxDrag)dimensions(boxDrag.w+(e.clientX-boxDrag.x)*2)
});
function abort(){dragging=null;boxDrag=null;frame.style.pointerEvents='';qa('#matrix .over').forEach(b=>b.classList.remove('over'))}
studio.addEventListener('pointerup',e=>{
 const g=dragging;abort();if(!g?.cells?.length)return;
 const t=bp(),map=t.map.flat(),a=map[g.start],b=map[g.end],c=t.map[0].length;
 if(tool==='pick'&&a===b){pick(a);return}
 transact(()=>{
  if(tool==='pick'){
   if(a==='.'||b==='.')throw Error('交换需要两个已有区域，空格请使用绘制。');
   t.map=t.map.map(r=>r.map(k=>k===a?b:k===b?a:k));selName=a
  }else{
   t.map=t.map.map((r,y)=>r.map((k,x)=>g.cells.includes(y*c+x)?(tool==='draw'?selName:'.'):tool==='draw'&&k===selName?'.':k))
  }
 })
});
studio.addEventListener('pointercancel',abort);
window.addEventListener('blur',abort);
for(const root of [studio,dialog]){
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;run(b.dataset.st,b.dataset).catch(ex=>error(ex.message))});
 root.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.matches('input'))e.target.blur();
  if(e.key==='Escape')abort();
  if((e.ctrlKey||e.metaKey)&&!e.target.matches('input,textarea,select')&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();historyGo(!e.shiftKey&&e.key.toLowerCase()==='z')}
 })
}
studio.addEventListener('change',e=>{if(e.target.dataset.prop)assign(e.target);if(e.target.id==='vpWidth')dimensions(+e.target.value)});
function enter(){document.body.classList.add('studioMode');show()}
q('#designMode').onclick=enter;
doc=makePage();
openStore().then(async()=>{
 let saved=await storage('get','draft');
 if(saved&&!back.length){doc=verify(saved);if(document.body.classList.contains('studioMode'))show()}
}).catch(()=>notice('浏览器本地存储不可用，可使用 JSON 保存方案'))
})();
