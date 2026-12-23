'use strict';
const paths={
 moveUp:'M12 20V4m-7 7 7-7 7 7',moveDown:'M12 4v16m-7-7 7 7 7-7',
 transfer:'M3 6h7l2 2h9v12H3zM8 14h8m-3-3 3 3-3 3',
 bin:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',
 plus:'M5 12h14M12 5v14',close:'M6 6l12 12M18 6L6 18',undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8',history:'M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l4 2',
 desktop:'M2 4h20v13H2zM12 17v3M7 20h10',tablet:'M5 2h14v20H5zM11 19h2',phone:'M6 2h12v20H6zM11 19h2',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',eye:'M1 12Q12 -4 23 12Q12 28 1 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 0-1 2M12 17v.2',
 sidebar:'M2 4h20v16H2zM9 4v16',fold:'M7 9l5-5 5 5M7 15l5 5 5-5',flex:'M2 4h20v16H2zM8 7v10m7-10v10',grid:'M2 4h20v16H2zM12 4v16M2 12h20',heading:'M5 4v16M19 4v16M5 12h14',text:'M3 5h18M3 10h15M3 15h18M3 20h9',image:'M2 4h20v16H2zM2 17l6-6 4 4 4-6 6 7M7 8h1',button:'M2 6h20v12H2zM8 12h8',icon:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z',line:'M2 12h20',space:'M3 4h18M3 20h18M12 7v10m-3-7 3-3 3 3m-6 4 3 3 3-3',card:'M2 3h20v18H2zM2 13h20M6 17h9',style:'M21 12A9 9 0 1 1 3 12a9 9 0 1 1 18 0M12 3v18M15 5v14M18 7v10',advanced:'M3 5h4m4 0h10M3 12h10m4 0h4M3 19h4m4 0h10M7 3h4v4H7zM13 10h4v4h-4zM7 17h4v4H7z',
 copy:'M8 8h12v13H8zM15 8V3H3v13h5',link:'M10 13a4 4 0 0 0 6 0l4-4a4.2 4.2 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-4 4a4.2 4.2 0 0 0 6 6l2-2',unlink:'M9 3v3m-6 3h3m9 12v-3m6-3h-3M14 5l1-1a4 4 0 0 1 6 6l-2 2M10 19l-1 1a4 4 0 0 1-6-6l2-2',
 drag:'M9 5h.1M15 5h.1M9 12h.1M15 12h.1M9 19h.1M15 19h.1',folder:'M2 5h8l2 3h10v12H2z',book:'M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4Q17 3 12 6v15',reset:'M4 4v6h6M4 10a8 8 0 1 1 1 6',down:'M6 9l6 6 6-6'
};
function svg(body){return '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>'}
function symbol(k){return svg('<path stroke-width="'+(k==='drag'?3.5:1.7)+'" d="'+paths[k==='box'?'flex':k]+'"/>')}
const tool=(action,k,name)=>'<button data-a="'+action+'" aria-label="'+name+'" title="'+name+'">'+symbol(k)+'</button>';
all('[data-svg]').forEach(b=>{b.innerHTML=symbol(b.dataset.svg);b.setAttribute('aria-label',b.title)});
all('#nodeActions [data-icon]').forEach(el=>el.innerHTML=symbol(el.dataset.icon));
function updateActions(){
 const p=parent(selected),i=p?p.children.indexOf(selected):-1;
 const blocked={up:i<=0,down:!p||i===p.children.length-1,duplicate:!p,delete:!p,move:!p||!nodes().some(n=>isBox(n)&&!ancestors(n).includes(selected)&&(n!==p||i!==p.children.length-1))};
 for(const b of all('#nodeActions button')){
  b.disabled=blocked[b.dataset.a];
  b.setAttribute('aria-label',b.textContent+' · '+selected.name)
 }
}
const deviceIcon=['desktop','tablet','phone'];
let pane='layout',learning=false,navOpen=true,folded=false,anchor=null,treeFloating=false,hideTypes=false;
const linked={},uniform=(v,x)=>Array.isArray(v)?v.every(a=>a===x):v===x;
const sectionFor=k=>['border','shadow','textAlign','size','bg','radius','color'].includes(k)?'style':['margin','padding','grow','shrink','basis','self','order','name'].includes(k)?'advanced':'layout';
function diagram(k,v){
 const s=eff(selected,dev),dir=s.direction||'row',col=dir.includes('column'),rev=dir.includes('reverse'),cross=s.wrap==='wrap-reverse';
 if(k==='direction')return svg('<path transform="rotate('+({row:0,column:90,'row-reverse':180,'column-reverse':270}[v])+' 12 12)" d="M3 12h18m-6-6 6 6-6 6"/>');
 let shape='';
 if(k==='wrap')shape='<path d="'+(v==='nowrap'?'M2 12h20m-5-5 5 5-5 5':v==='wrap'?'M3 6h13a6 6 0 0 1 0 12H4m4-4-4 4 4 4':'M3 18h13a6 6 0 0 0 0-12H4m4-4-4 4 4 4')+'"/>';
 else if(k==='justify'){
 const xs=[[1,5,9],[6.5,10.5,14.5],[12,16,20],[1,10.5,20],[2.5,10.5,18.5],[3.75,10.5,17.25]][choices.justify.indexOf(v)];
 shape=xs.map(x=>'<rect x="'+x+'" y="5" width="3" height="14" fill="currentColor" stroke="none"/>').join('')
 }else{
 shape=[10,6,14].map((h,i)=>{if(v==='stretch')h=18;const y=v==='center'?12-h/2:v==='flex-end'?21-h:v==='baseline'?17-h:3;return '<rect x="'+(3+i*7)+'" y="'+y+'" width="4" height="'+h+'" fill="currentColor" stroke="none"/>'}).join('')+(v==='baseline'?'<path d="M1 17h22"/>':'')
 }
 const grid=s.display==='grid';return svg('<g transform="translate(12 12) '+(!grid&&col?'matrix(0 1 1 0 0 0) ':'')+'scale('+(!grid&&rev?-1:1)+' '+(!grid&&cross&&k!=='wrap'?-1:1)+') translate(-12 -12)">'+shape+'</g>')
}
function field(k){
 const n=selected,v=value(n,k),set=Object.hasOwn(n.s[dev],k),global=globalKey(k),grid=eff(n,dev).display==='grid';
 const label=k==='align'&&grid?'格内对齐':k==='text'&&n.type==='image'?'替代文字':labels[k];
 const id='v-'+k,attr='id="'+id+'" data-key="'+k+'" aria-label="'+label+'"',units=['width','limit','min'].includes(k);
 const chain=['padding','margin','gap'].includes(k),icons=['direction','align','wrap','justify'].includes(k);
 let control='';
 if(icons)control='<div class="segments" id="'+id+'">'+choices[k].map(x=>{const t=translations[x]+' · '+x;return '<button title="'+t+'" aria-label="'+t+'" data-opt="'+k+'" data-value="'+x+'" aria-pressed="'+(x===v)+'" class="'+(x===v?'on':'')+'">'+diagram(k,x)+'</button>'}).join('')+'</div>';
 else if(chain){
 const titles=k==='gap'?['列','行']:['上','右','下','左'],vals=Array.isArray(v)?v:titles.map(()=>v),on=linked[n.id+':'+dev+':'+k]??uniform(vals,vals[0]);
 control='<div class="chain" id="'+id+'">'+titles.map((t,i)=>{const j=k==='gap'?1-i:i;return '<label><input type="number" min="0" max="300" aria-label="'+label+t+'" data-edge="'+k+'" data-j="'+j+'" value="'+vals[j]+'">'+t+'</label>'}).join('')+'<button class="'+(on?'on':'')+'" data-chain="'+k+'" title="'+(on?'解除关联':'关联并以首个值同步')+'" aria-pressed="'+on+'">'+symbol(on?'link':'unlink')+'</button></div>'
 }else if(units){
 const unit=String(v).match(/[a-z%]+$/)?.[0]||'px',size=parseFloat(v),limit=unit==='%'||unit==='vw'||unit==='vh'?100:unit==='rem'?80:1400;
 control='<div class="unitrow"><input type="range" data-measure="'+k+'" aria-label="'+label+'滑块" max="'+limit+'" value="'+(isNaN(size)?0:size)+'"><input '+attr+' value="'+esc(v==='auto'?'auto':size)+'"><select data-unit="'+k+'" aria-label="'+label+'单位">'+['px','%','vw','vh','rem'].map(u=>'<option '+(unit===u?'selected':'')+'>'+u+'</option>').join('')+'</select></div>'
 }else if(choices[k])control='<select '+attr+'>'+choices[k].map(x=>'<option value="'+x+'" '+(v===x?'selected':'')+'>'+(translations[x]||x)+'</option>').join('')+'</select>';
 else if(k==='text')control='<textarea maxlength="500" '+attr+'>'+esc(v)+'</textarea>';
 else control=(ranges[k]?'<input type="range" min="'+(['cols','size'].includes(k)?1:0)+'" max="'+ranges[k]+'" data-slide="'+k+'" value="'+v+'">':'')+'<input '+attr+' type="'+(['bg','color'].includes(k)?'color':ranges[k]||['order','grow','shrink'].includes(k)?'number':'text')+'" value="'+esc(v)+'" '+(k==='name'?'maxlength="36"':'')+'>';
 const hint=devices.map((d,i)=>d+' '+cssVal(k,eff(n,i)[k]??defaults[k])).join(' · ');
 return '<div class="field '+(chain||units||icons||k==='text'?'stack ':'')+(set&&dev?'changed':dev&&!global?'inherited':'')+'" data-field="'+k+'"><div class="label"><label for="'+id+'" title="'+esc(descriptions[k]||label)+'">'+label+'</label>'+(!global?'<button data-switch="'+k+'" title="切换设备 · '+esc(hint)+'">'+symbol(deviceIcon[dev])+'</button><small>'+props[k]+(chain?' · px':'')+'</small><button data-clear="'+k+'" title="'+(dev?'恢复继承':'重置')+'" '+(!set||(!dev&&k==='display')?'disabled':'')+'>'+symbol('reset')+'</button>':'')+'</div><div class="inputs">'+control+'</div></div>'
}
function group(name,keys){
 const state=opened[name]??true;
 return '<details data-group="'+name+'" '+(state?'open':'')+'><summary>'+symbol('down')+name+'<button data-groupreset="'+keys.join(',')+'" title="重置本组">'+symbol('reset')+'</button></summary>'+keys.map(field).join('')+'</details>'
}
function panel(){
 const n=selected,b=isBox(n),s=eff(n,dev),p=parent(n),adding=side==='add',pos=$('#panel').scrollTop;
 $('#caption').innerHTML='<b>'+esc(adding?'添加组件':'编辑 · '+n.name)+'</b>'+(adding?'<button data-side="edit" title="返回属性">'+symbol('close')+'</button>':'<button data-a="library" title="添加组件">'+symbol('plus')+'</button>');
 $('#panetabs').innerHTML=adding?'':[['layout','sidebar',b?'布局':'内容',b?'Layout':'Content'],['style','style','样式','Style'],['advanced','advanced','高级','Advanced']].map(([v,k,l,en])=>'<button data-pane="'+v+'" class="'+(pane===v?'on':'')+'">'+symbol(k)+l+' <small>'+en+'</small></button>').join('');
 let out='';
 if(adding)out='<div class="note">点击添加到「'+esc(target().name)+'」，或拖到画布及结构树。</div><div class="library">'+Object.entries(types).map(([t,[icon,label]])=>'<button draggable="true" data-add="'+t+'">'+symbol(t)+label+'</button>').join('')+'</div>'+btn('new','＋ 选择容器结构','soft');
 else{
 if(dev)out='<div class="note">'+devices[dev]+' · 紫点代表覆盖，灰色代表继承。结构和内容共用。</div>';
 if(pane==='layout'){
 if(b)out+=group('容器 · Container',['display','boxed',...(n.boxed?['limit']:[]),'width','min'])+group(s.display==='grid'?'网格 · Grid':'子项 · Items',s.display==='grid'?['cols','rows','align','gap']:['direction','justify','align','gap','wrap']);
 else out+=(['line','space'].includes(n.type)?'':group('内容',n.type==='heading'?['text','tag']:['text']))+(n.type==='image'?btn('upload','更换图片','soft')+btn('art','默认插画'):'')+group('尺寸',['width',...(['space','line'].includes(n.type)?['height']:['min'])])
 }else if(pane==='style')out=group('外观 · Style',['bg','radius','border','shadow',...(['image','space','line'].includes(n.type)?[]:['color','size','textAlign'])]);
 else out=group('间距 · Spacing',['margin','padding'])+(p?group('作为子项 · Item',eff(p,dev).display==='flex'?['grow','shrink','basis','self','order']:['self','order']):'')+field('name')+'<small>自动类名　.'+cls(n)+'</small>';

 }
 $('#panel').innerHTML=out;$('#panel').scrollTop=pos;
 all('#panel select').forEach(el=>{const wrap=document.createElement('div'),v=document.createElement('span');wrap.className='selectwrap';el.before(wrap);wrap.append(v,el);v.textContent=el.selectedOptions[0]?.textContent||'默认';wrap.title=v.textContent});
 all('details').forEach(el=>el.ontoggle=()=>{if(el.isConnected)opened[el.dataset.group]=el.open})
}
function mediaCSS(notes){const s=styles(root,null,notes),i=s.indexOf('@media (max-width');return i<0?'/* 尚未设置设备覆盖值。切换平板或手机，调整一项属性试试。 */':s.slice(i)}
function showLine(k){
 if(!learning)return;
 const src=$('#source'),found=all('#source span').filter(el=>+el.dataset.code===selected.id&&(!k?el.classList.contains('focus'):el.dataset.prop===k)&&+el.dataset.level<=dev).at(-1);
 all('#source .current').forEach(el=>el.classList.remove('current'));
 if(found){found.classList.add('current');src.scrollTop=found.offsetTop-75}
}
function model(t){
 const cs=frame.contentWindow.getComputedStyle(t),r=t.getBoundingClientRect(),dirs=['Top','Right','Bottom','Left'],vals=k=>dirs.map(x=>parseFloat(cs[k+x])||0),pad=vals('padding'),mar=vals('margin');
 const el=doc.createElement('div');el.id='model';
 for(const [i,a] of [pad,mar].entries()){
 const b=doc.createElement('div');b.style.cssText='position:absolute;z-index:99;pointer-events:none;box-sizing:border-box;top:'+(r.top-(i?a[0]:0))+'px;left:'+(r.left-(i?a[3]:0))+'px;width:'+(r.width+(i?a[1]+a[3]:0))+'px;height:'+(r.height+(i?a[0]+a[2]:0))+'px;border-style:solid;border-color:'+(i?'#ff962968':'#18c28855')+';border-width:'+a.join('px ')+'px;';el.append(b)
 }
 doc.body.append(el);$('#boxlegend').textContent='内 '+pad.join('/')+'　外 '+mar.join('/')+' px'
}
const layouts=[
 ['单容器','1fr',1],['两列等分','1fr 1fr',2],['三列等分','repeat(3,1fr)',3],['四列等分','repeat(4,1fr)',4],['左窄右宽','1fr 2fr',2],['左宽右窄','2fr 1fr',2],['左一右二','1fr 1fr',3],['左二右一','1fr 1fr',3],['上一下二','1fr 1fr',3],['上下排列','1fr',2],['2 × 2','repeat(2,1fr)',4],['3 × 2','repeat(3,1fr)',6],['3 × 3','repeat(3,1fr)',9],['4 × 2','repeat(4,1fr)',8]];
function sample(i){
 const [t,col,count]=layouts[i];
 return '<button data-pre="'+i+'"><span style="grid-template-columns:'+col+'">'+Array.from({length:count},(_,j)=>'<i style="'+(i===6&&!j?'grid-row:span 2':i===7&&j===1?'grid-row:span 2':i===8&&!j?'grid-column:span 2':'')+'"></i>').join('')+'</span>'+t+'</button>'
}
function presets(kind){
 const grid=kind==='grid';
 modal((grid?'Grid':'Flexbox')+' · 选择结构','<p>放入「'+esc(target().name)+'」</p><div class="shapes">'+layouts.map((t,i)=>grid===(i>=10)?sample(i):'').join('')+'</div>'+(grid?'<div class="row">自定义列<input id="cols" type="number" min="1" max="8" value="3">行<input id="rows" type="number" min="1" max="8" value="2"><button data-pre="14" class="primary">创建网格</button></div>':'')+btn('new','‹ 返回'))
}
const engines='<div class="engines"><button data-engine="flex"><span><i></i><i></i><i></i></span><b>Flexbox</b><small>按方向排列</small></button><button data-engine="grid"><span>'+('<i></i>'.repeat(9))+'</span><b>Grid</b><small>按行列排布</small></button></div>';
function showPresets(){modal('想使用哪种布局？',engines)}
function applyPreset(i){
 const col=i===14?Number($('#cols').value):[2,3,3,4][i-10],rows=i===14?Number($('#rows').value):i===12?3:2;
 if(i>=10&&![col,rows].every(v=>Number.isInteger(v)&&v>=1&&v<=8))return toastInModal('行列数应为 1 到 8 之间的整数');
 let j=0;
 const empty=(w=1)=>responsive(box('容器 '+String(++j).padStart(2,'0'),{grow:w,basis:'0px',min:120,padding:12},[]),{basis:'auto'});
 const pair=()=>box('组合容器',{...equal,direction:i===8?'row':'column',padding:0},[empty(),empty()]);
 const kids=i>=10?Array.from({length:col*rows},()=>empty()):i===0?[]:i===6||i===8?[empty(),pair()]:i===7?[pair(),empty()]:Array.from({length:layouts[i][2]},(_,k)=>empty(i===4&&k===1||i===5&&k===0?2:1));
 const b=i>=10?responsive(node('grid','网格容器',{cols:col,padding:22},kids),{cols:1}):responsive(box('弹性容器',{direction:[0,8,9].includes(i)?'column':'row',min:190,padding:22},kids),{direction:'column'});
 if(root.start&&!root.children.length&&target()===root){commit('创建 '+(layouts[i]?.[0]||'自定义网格'));root=b;selected=b;side='edit';pane='layout';close();done()}else insert(b,target())
}
function toastInModal(text){let el=$('#warning');if(!el){el=document.createElement('p');el.id='warning';$('#modal').append(el)}el.textContent=text}
$('#welcome').innerHTML='<small>从一个容器开始</small><h2>想使用哪种布局？</h2>'+engines+'<div class="quickstart">'+tool('new','plus','添加容器')+tool('cases','folder','从案例开始')+tool('lessons','book','开始练习')+'</div><small>添加容器　 /　 布局案例　 /　 动手练习</small>';
function modes(){
 const body=document.body,empty=!!root.start&&!root.children.length&&!preview&&side!=='add'&&!learning;
 for(const [k,v] of Object.entries({learning,folded,viewing:preview,showNav:navOpen&&!preview,empty}))body.classList.toggle(k,v);
 $('#navbtn').classList.toggle('active',navOpen&&!preview);$('#learn').classList.toggle('active',learning&&!preview);$('#preview').classList.toggle('active',preview);
 $('#preview').title=preview?'返回编辑 Esc':'纯预览';$('#caption').title=selected.name;
 if(!treeFloating&&navOpen)body.classList.add('docked');else body.classList.remove('docked');
 $('#welcome').setAttribute('aria-hidden',String(!empty));
 requestAnimationFrame(locate)
}
function locate(){
 const h=$('#handle'),t=q(selected);h.hidden=true;
 if(!t||preview||document.body.classList.contains('empty'))return;
 const w=$('#workspace').getBoundingClientRect(),r=t.getBoundingClientRect(),f=frame.getBoundingClientRect(),k=f.width/viewport(),y=f.top+r.top*k;
 const left=f.left+r.left*k,right=left+r.width*k;
 if(y<w.top||y>w.bottom||right<w.left||left>w.right)return;
 if(h.dataset.for!==String(selected.id)){
 h.dataset.for=selected.id;h.innerHTML=tool('addHere','plus','添加组件或容器')+'<button id="six" title="拖动整个节点 · 点击选中父级" draggable="'+(selected!==root)+'" data-node="'+selected.id+'">'+symbol('drag')+'</button>'+(selected===root?'':tool('duplicate','copy','复制')+tool('delete','bin','删除'))
 }
 h.hidden=false;h.style.left=Math.max(w.left+2,Math.min(w.right-h.offsetWidth-3,(left+right-h.offsetWidth)/2))+'px';h.style.top=Math.max(w.top,y-h.offsetHeight+1)+'px';
 const badgeEl=$('#overlay .nametag');
 if(badgeEl){badgeEl.style.visibility='';const a=badgeEl.getBoundingClientRect(),b=h.getBoundingClientRect();if(a.left<b.right&&a.right>b.left&&a.bottom>b.top&&a.top<b.bottom)badgeEl.style.visibility='hidden'}
}
$('#workspace').addEventListener('scroll',locate);window.addEventListener('scroll',locate,true);
function escapeMode(){if(preview){preview=false;sync(false);return}if(navOpen&&innerWidth<=1000){navOpen=false;modes();return}if(side==='add'){side='edit';sync(false);return}pick(parent(selected)||root)}
doc.addEventListener('keydown',e=>{if(e.key==='Escape')escapeMode()});
function extra(a){
 switch(a){
 case 'check':grade();break;case 'lessons':catalog();break;case 'menu':modal('Container Lab · V1.2 Final','<div class="cards">'+btn('blank','新建空白页面')+btn('home','载入图文示例')+btn('files','我的方案 · JSON')+btn('guide','一分钟入门')+btn('dark','切换深浅配色')+btn('reset','重置本次实验')+'</div><small>新建或载入会替换当前草稿，操作后可以撤销。</small>');break;
 case 'history':modal('最近操作','<p>使用顶部箭头撤销或重做。</p>'+historyBack.slice(-12).reverse().map(o=>'<p>'+esc(o.label||'布局修改')+'</p>').join(''));break;
 case 'fold':folded=!folded;modes();break;
 case 'library':case 'addHere':preview=false;folded=false;side='add';sync(false);$('#panel').scrollTop=0;break;
 case 'learn':preview=false;learning=!learning;navOpen=!learning&&innerWidth>1000;sync(false);break;
 case 'nav':preview=false;navOpen=!navOpen;sync(false);break;
 case 'collapse':if(collapsed.size)collapsed.clear();else nodes().filter(isBox).forEach(n=>collapsed.add(n.id));tree();break;
 case 'dock':treeFloating=false;$('#structure').removeAttribute('style');modes();break;
 case 'files':case 'reset':case 'dark':close();return false;
 default:return false
 }return true
}
$('#types').onchange=e=>$('#tree').classList.toggle('noTypes',!e.target.checked);
const nav=$('#structure'),grip=$('#grip');
grip.onpointerdown=e=>{
 if(e.target.closest('button')||e.button!==0)return;
 const r=nav.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
 grip.setPointerCapture(e.pointerId);
 grip.onpointermove=m=>{treeFloating=true;nav.style.left=Math.min(innerWidth-r.width,Math.max(0,m.clientX-dx))+'px';nav.style.top=Math.max(52,Math.min(innerHeight-r.height,m.clientY-dy))+'px';nav.style.right='auto';modes()};
 grip.onlostpointercapture=()=>grip.onpointermove=null
};
let compactView=innerWidth<=1000;
window.addEventListener('resize',()=>{
 clickNode=0;if(treeFloating)extra('dock');
 const small=innerWidth<=1000;
 if(small!==compactView){compactView=small;navOpen=!small&&!learning;modes()}
 locate()
});
function probe(k){return selected.id+':'+dev+':'+k}
function showLineFor(k){help(k);showLine(k)}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(b.id==='six'){e.stopImmediatePropagation();pick(parent(selected)||root);return}
 if(d.pane){pane=d.pane;panel();$('#panel').scrollTop=0}
 if(d.engine)presets(d.engine);
 if(d.opt)setValue(d.opt,d.value);
 if(d.chain){
 const k=d.chain,on=b.getAttribute('aria-pressed')==='true';linked[probe(k)]=!on;
 if(!on){const v=+$('#v-'+k+' input').value;setValue(k,v>ranges[k]?Array(k==='gap'?2:4).fill(v):v)}else panel()
 }
 if(d.switch){
 const k=d.switch;
 modal('选择编辑设备 · '+labels[k],'<p>切换整个画布，只有修改属性才会写入覆盖值。</p>'+devices.map((s,i)=>'<button class="row '+(dev===i?'on':'')+'" data-goto="'+i+'" data-focuskey="'+k+'">'+symbol(deviceIcon[i])+s+'　'+esc(cssVal(k,eff(selected,i)[k]??defaults[k]))+(i&&!Object.hasOwn(selected.s[i],k)?' · 继承':'')+'</button>').join(''))
 }
 if(d.goto){free=0;dev=+d.goto;close();sync(false);showLineFor(d.focuskey)}
 
},true);
$('#panel').addEventListener('change',e=>{
 const t=e.target,d=t.dataset,k=d.edge||d.unit||d.measure||d.key;
 if(!k)return;
 try{
 if(d.edge){
 const arr=Array.isArray(value(selected,k))?[...value(selected,k)]:Array(k==='gap'?2:4).fill(value(selected,k));
 if(t.value==='')throw Error('请输入间距数值');arr[+d.j]=Number(t.value);if($('#v-'+k+' button').getAttribute('aria-pressed')==='true')arr.fill(+t.value);
 e.stopImmediatePropagation();validate(k,arr);setValue(k,uniform(arr,arr[0])&&arr[0]<=ranges[k]?arr[0]:arr)
 }else if(['width','min','limit'].includes(k)){
 e.stopImmediatePropagation();
 if(d.measure&&starting){commit(labels[k]+' → '+value(selected,k),starting);starting=null;done();showLine(k);return}
 let raw=$('#v-'+k).value.trim(),u=$('[data-unit="'+k+'"]').value;
 if(raw==='auto'&&d.unit)raw=u==='px'?'320':'100';if(!raw)throw Error('请输入尺寸或 auto');
 setValue(k,/^[0-9.]+$/.test(raw)?raw+u:raw)
 }
 }catch(err){e.stopImmediatePropagation();toast(err.message);panel()}
},true);
$('#panel').addEventListener('input',e=>{const k=e.target.dataset.measure;if(!k)return;if(!starting)starting=snapshot();$('#v-'+k).value=e.target.value;setValue(k,e.target.value+$('[data-unit="'+k+'"]').value,true)});
$('#panel').onpointerover=e=>{const wrap=e.target.closest('[data-field]');if(wrap)showLineFor(wrap.dataset.field)};
$('#tree').addEventListener('dblclick',e=>{const t=e.target.closest('[data-node]');if(t)renameNode(+t.dataset.node)});
let clickNode=0,clickAt=0;
$('#tree').addEventListener('click',e=>{const n=e.target.closest('.node');if(!n||e.target.closest('button'))return;const now=Date.now();if(selected.id===clickNode&&clickNode===+n.dataset.node&&now-clickAt<450){e.stopPropagation();renameNode(clickNode);clickNode=0}else{clickNode=+n.dataset.node;clickAt=now}});
function renameNode(id){
 const n=find(id);if(!n||$('dialog').open)return;pick(n);modal('重命名节点','<input id="rename" maxlength="36" value="'+esc(n.name)+'"><button class="primary" id="applyname">保存</button>');$('#rename').select();$('#applyname').onclick=()=>{if($('#rename').value.trim()){setValue('name',$('#rename').value.trim());close()}};$('#rename').onkeydown=e=>{if(e.key==='Enter')$('#applyname').click()}
}
if(innerWidth<=1000)navOpen=false;
// Only consecutive clicks on the same tree row count as a double click.
document.addEventListener('click',e=>{if(!e.target.closest('#tree .node')||e.target.closest('button'))clickNode=0},true);
doc.addEventListener('pointerdown',()=>clickNode=0);
