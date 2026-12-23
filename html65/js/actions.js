'use strict';
const nodes=()=>{const a=[];walk(root,n=>a.push(n));return a};
let timeout,starting=null;
function toast(s){clearTimeout(timeout);$('#toast').textContent=s;timeout=setTimeout(()=>$('#toast').textContent='',2500)}
function modal(title,body){$('#title').textContent=title;$('#modal').innerHTML=body;$('dialog').showModal();$('#modal').scrollTop=0}
const close=()=>$('dialog').close();
function snapshot(){return {root:clone(root),id:selected.id,baseline,caseNo,task,dev,free,activeLesson,info,hints}}
function commit(message,old=snapshot()){old.label=message;
 historyBack.push(old);if(historyBack.length>40)historyBack.shift();historyNext.length=0;change=message
}
function save(){try{localStorage.setItem('container-lab-12',JSON.stringify(root))}catch{toast('浏览器保存空间不足，请导出 JSON')}}
function done(){ancestors(selected).forEach(n=>collapsed.delete(n.id));sync();save()}
function travel(back){
 const a=back?historyBack:historyNext,b=back?historyNext:historyBack;if(!a.length)return;
 b.push(snapshot());const snap=a.pop();({root,baseline,caseNo,task,dev,free,activeLesson,info,hints}=snap);selected=find(snap.id)||root;side='edit';recent=null;change=back?'已撤销上一步。':'已恢复上一步。';done()
}
function load(n,i=-1){pane='layout';$('#panel').scrollTop=0;commit('载入 '+(cases[i]?.[0]||n.name));free=0;activeLesson=false;root=n;recent=null;caseNo=i;selected=n;dev=0;baseline=clone(n);preview=false;side='edit';info='why';collapsed.clear();close();done();$('#workspace').scrollTop=$('#panel').scrollTop=0}
function validate(k,v){
 if(Array.isArray(v)&&['gap','padding','margin'].includes(k)){if(v.length!==(k==='gap'?2:4)||!v.every(x=>Number.isInteger(x)&&x>=0&&x<=300))throw Error('各方向请输入 0 至 300 之间的整数');return v}
 if(k==='min'&&v==='auto')return v;
 if(k==='min'&&typeof v==='string'&&/^\d+(?:\.\d+)?(?:vh|px|rem|%)$/.test(v)&&parseFloat(v)<=3000)return v;
 if(choices[k]){if(!choices[k].includes(v))throw Error('不支持的属性值');return v}
 if(['text','name'].includes(k)){if(typeof v!=='string'||v.length>(k==='name'?36:500)||k==='name'&&!v.trim())throw Error('请检查名称或文字长度');return v}
 if(!Object.hasOwn(props,k))throw Error('无法识别的属性');
 if(['color','bg'].includes(k)){if(!/^#[a-f0-9]{6}$/i.test(v))throw Error('请使用六位颜色值');return v}
 if(['basis','width','rows','limit','height'].includes(k)){
 v=String(v).trim();if(/^\d+(\.\d+)?$/.test(v))v+='px';
 if(!/^(auto|\d+(\.\d+)?(px|%|vw|rem|vh))$/.test(v)||!CSS.supports(props[k],v)||parseFloat(v)>3000)throw Error('请输入有效尺寸，例如 300px 或 50%');return v
 }
 const num=Number(v);
 if(v===''||!Number.isFinite(num)||num<(k==='order'?-99:k==='cols'||k==='size'?1:0)||num>(ranges[k]||100)||!['grow','shrink'].includes(k)&&!Number.isInteger(num))throw Error('请检查数值范围，最大值 '+(ranges[k]||100));return num
}
function validateTree(n){
 let count=0;const ids=new Set();
 function test(o,d){
 if(!o||typeof o.type!=='string'||++count>180||d>14||!Number.isSafeInteger(o.id)||o.id<1||o.id>10000000||ids.has(o.id)||!Object.hasOwn(tags,o.type)||!Array.isArray(o.children)||(!isBox(o)&&o.children.length)||!Array.isArray(o.s)||o.s.length!==3)throw Error('结构无效');
 ids.add(o.id);validate('name',o.name);validate('text',o.text);
 if(o.tag!==undefined&&(o.type!=='heading'||validate('tag',o.tag)!==o.tag))throw Error('标题无效');
 if(o.src!==undefined&&(typeof o.src!=='string'||!/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(o.src)))throw Error('图片无效');
 if(o.boxed!==undefined&&(!isBox(o)||typeof o.boxed!=='boolean'))throw Error('内容模式无效');
 o.s.forEach(s=>{if(!s||Array.isArray(s)||typeof s!=='object')throw Error('缺少样式');for(const [k,v] of Object.entries(s))if(!Object.hasOwn(props,k)||(!Array.isArray(v)&&!['number','string'].includes(typeof v))||validate(k,v)!==v)throw Error('属性无效')});
 if(isBox(o)&&!o.s[0].display)throw Error('缺少布局');o.children.forEach(c=>test(c,d+1))
 }
 if(!isBox(n))throw Error('必须有外层容器');test(n,0);uid=Math.max(uid,...ids);return n
}
function setValue(k,v,live=false){
 const n=selected,old=value(n,k);v=validate(k,v);
 if(!live)commit(labels[k]+'　'+old+' → '+v);
 if(n===root)delete n.start;
 if(k==='boxed')n.boxed=v==='boxed';else if(globalKey(k))n[k]=v;else n.s[dev][k]=v;
 if(k==='display'&&v==='grid'&&!eff(n,dev).cols)n.s[dev].cols=2;
 recent={n,k,dev};if(!live)change=n.name+' · '+(globalKey(k)?'全设备':devices[dev])+' · '+(props[k]||labels[k])+'　'+(globalKey(k)?old:cssVal(k,old))+' → '+(globalKey(k)?v:cssVal(k,v));if(live){paint(false);code();explain()}else done();showLine(k)
}
function resetKeys(keys){
 const n=selected;recent=null;commit('重置 '+keys.map(k=>labels[k]).join('、'));
 const local=node(n.type);
 for(const k of keys){
 if(!dev&&k==='display')continue;
 if(globalKey(k)){if(k==='boxed')n.boxed=false;else if(k==='tag')delete n.tag;else if(k==='text')n.text=texts[n.type]||'';continue}
 delete n.s[dev][k];if(!dev&&Object.hasOwn(local.s[0],k))n.s[0][k]=local.s[0][k];if(!dev&&k==='cols'&&n.s[0].display==='grid')n.s[0].cols=2
 }
 done()
}
function insert(n,where,mode='into',move=false){
 const dest=mode==='into'?where:parent(where);
 if(!dest||!isBox(dest)||n===root||ancestors(dest).includes(n)||n===where)return toast('不能把容器移入自身或后代');
 let count=0,max=0;function depth(t,d){count++;max=Math.max(max,d);t.children.forEach(c=>depth(c,d+1))}depth(n,1);
 if(ancestors(dest).length+max>15||nodes().length+(move?0:count)>180)return toast('最多 15 层、180 个节点');
 commit((move?'移动':'加入')+'「'+n.name+'」到「'+dest.name+'」');
 if(move){const a=parent(n).children;a.splice(a.indexOf(n),1)}
 const index=mode==='into'?dest.children.length:dest.children.indexOf(where)+(mode==='after'?1:0);
 delete root.start;dest.children.splice(index,0,n);selected=n;pane='layout';side='edit';preview=false;close();done();pick(n)
}
function create(type){return type==='card'?card():node(type)}
function dragEvents(surface,inFrame){
 const attr=inFrame?'data-id':'data-node',selector='['+attr+']';
 const receiver=e=>{const el=e.target.closest(selector);if(!el)return null;const n=find(el.getAttribute(attr));if(!n)return null;
 const r=el.getBoundingClientRect(),s=parent(n)?eff(parent(n),dev):{},hor=inFrame&&(s.display==='grid'||(s.direction||'row').startsWith('row'));let y=hor?(e.clientX-r.left)/Math.max(1,r.width):(e.clientY-r.top)/Math.max(1,r.height);if(inFrame&&s.display==='flex'&&s.direction?.endsWith('reverse'))y=1-y;
 return {el,n,mode:n===root?'into':isBox(n)&&y>.2&&y<.8?'into':y<.5?'before':'after'}};
 surface.addEventListener('dragstart',e=>{
 const el=e.target.closest(selector+', [data-add]');if(!el||preview&&inFrame)return e.preventDefault();
 drag=el.dataset.add?{type:el.dataset.add}:{id:+el.getAttribute(attr)};
 if(drag.id===root.id){drag=null;e.preventDefault();return}
 e.dataTransfer.setData('text/plain',JSON.stringify(drag));e.dataTransfer.effectAllowed=drag.type?'copy':'move'
 });
 surface.addEventListener('dragover',e=>{if(!drag||preview&&inFrame)return;const r=receiver(e);if(!r)return clearDrop();e.preventDefault();e.dataTransfer.dropEffect=drag.type?'copy':'move';clearDrop();dropHint(r,inFrame,e)});
 surface.addEventListener('drop',e=>{e.preventDefault();const r=receiver(e);clearDrop();if(!r||!drag||preview&&inFrame)return;const n=drag.type?create(drag.type):find(drag.id);drag=null;if(n)insert(n,r.n,r.mode,!!find(n.id))});
 surface.addEventListener('dragend',()=>{drag=null;clearDrop()})
}
function clearDrop(){$('#dropnote').textContent='';for(const d of [document,doc])d.querySelectorAll('[data-drop]').forEach(el=>{el.classList.remove(el.dataset.drop);delete el.dataset.hor;delete el.dataset.drop})}
dragEvents($('#handle'),false);dragEvents($('#structure'),false);dragEvents($('#left'),false);dragEvents(canvas,true);
canvas.onclick=e=>{e.preventDefault();const t=e.target.closest('[data-id]');if(!preview&&t){const n=find(t.dataset.id);pick(n);if(isBox(n)&&!n.children.length){side='add';panel()}}};
function download(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function zip(entries){
 const encoder=new TextEncoder(),parts=[],directory=[];let offset=0;
 const bytes=(...nums)=>new Uint8Array(nums.flatMap(([v,len])=>Array.from({length:len},(_,i)=>v>>>(8*i)&255)));
 const w=v=>[v,2],l=v=>[v,4];
 for(const [file,text] of Object.entries(entries)){
 const name=encoder.encode(file),body=encoder.encode(text);let crc=-1;
 for(const x of body){crc^=x;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
 const common=[w(20),w(0x800),w(0),w(0),w(33),l(~crc),l(body.length),l(body.length),w(name.length),w(0)];
 const head=bytes(l(0x04034b50),...common);parts.push(head,name,body);
 directory.push(bytes(l(0x02014b50),w(20),...common,w(0),w(0),w(0),l(0),l(offset)),name);
 offset+=head.length+name.length+body.length
 }
 const count=parts.length/3;return new Blob([...parts,...directory,bytes(l(0x06054b50),w(0),w(0),w(count),w(count),l(directory.reduce((n,b)=>n+b.length,0)),l(offset),w(0))],{type:'application/zip'})
}
const guide='<p>拖动画布两侧手柄或上方滑块，在 320–1440px 之间模拟屏宽。拖动不会写入样式。边界标识父子关系，辅助线标出 Flex 双轴或 Grid 轨道。点击「布局解析」查看直接子项。</p><p>首次使用可在空白画布选 Flexbox 或 Grid。也可点顶部「案例」载入左图右文。点击顶部 ＋ 打开组件库，点图层图标查看结构，点 &lt;/&gt; 切换学习模式。</p><p>① 点画布上的图片、文字或空白处，观察左侧结构树和上方路径。</p><p>② 选中图文区，把横向改为纵向。再选按钮组，修改方向，比较两次影响的范围。</p><p>③ 打开组件库，把标题拖入结构树的容器中央，或点击添加。拖到节点上、下边缘可排序。触屏可用移动到、上移和下移。</p><p>④ 切换平板和手机。宽屏设置逐级生效，紫点表示覆盖。点击 ↺ 可恢复继承。</p><p>⑤ 切换到 HTML 观察嵌套，点 CSS 声明定位设置。纯预览会隐藏辅助信息。导出网页后用浏览器打开。</p><p>示例按钮用于练习排版，没有绑定业务操作。导出的 HTML 和 CSS 可独立运行。</p>';
async function act(a){
 const n=selected,p=parent(n),i=p?.children.indexOf(n);
 if(extra(a))return;
 switch(a){
 case 'compare':compare();break;case 'lab':info='why';side='edit';sync(false);break;
 case 'close':close();break;
 case 'guide':modal('一分钟入门',guide+btn('close','开始实验','primary'));break;
 case 'new':showPresets();break;
 case 'blank':learning=false;navOpen=innerWidth>1000;load(Object.assign(box('页面',{padding:24,min:280},[]),{start:true}));break;
 case 'cases':modal('布局案例 · 12 个',btn('compare','对比实验 · 同一组卡片，切换 Flex / Grid','primary')+'<small>载入会替换当前画布，可撤销。</small><div class="cards">'+(a==='cases'?cases:tasks).map(([t,d],j)=>'<button data-load="'+j+'" data-kind="'+a+'"><b>'+String(j+1).padStart(2,'0')+'　'+t+'</b><small>'+d+'</small></button>').join('')+'</div>');break;
 case 'reset':commit('恢复本次载入时的布局');free=0;side='edit';pane='layout';root=clone(baseline);selected=root;dev=0;done();break;
 case 'undo':case 'redo':travel(a==='undo');break;
 case 'dark':document.body.classList.toggle('dark');break;
 case 'wide':document.body.classList.toggle('wide');break;
 case 'zoom':zoom=!zoom;fit();break;
 case 'preview':preview=!preview;sync(false);break;
 case 'guides':guides=!guides;sync(false);break;
 case 'up':case 'down':{const to=i+(a==='up'?-1:1);if(!p||!p.children[to])return toast('已到同级边界');insert(n,p.children[to],a==='up'?'before':'after',true);break}
 case 'duplicate':{if(!p)return toast('请选择页面内部的节点');const c=clone(n);walk(c,x=>x.id=++uid);c.name=c.name.slice(0,31)+' 副本';insert(c,n,'after');break}
 case 'delete':if(!p)return toast('根容器不可删除');commit('删除 '+n.name);p.children.splice(i,1);selected=p;done();break;
 case 'move':if(!p)return toast('根容器不可移动');modal('移到容器末尾','<div class="cards">'+nodes().filter(x=>isBox(x)&&!ancestors(x).includes(n)&&(x!==p||i!==p.children.length-1)).map(x=>'<button data-move="'+x.id+'">'+esc(x.name)+' · '+cls(x)+'</button>').join('')+'</div>');break;
 
 case 'art':commit('恢复默认插画');delete n.src;done();break;
 case 'upload':$('#upload').click();break;
 case 'copy':try{await navigator.clipboard.writeText(sourceText);toast('已复制')}catch{const el=document.createElement('textarea');el.value=sourceText;document.body.append(el);el.select();const ok=document.execCommand('copy');el.remove();if(ok)toast('已复制');else modal('请手动复制','<textarea readonly>'+esc(sourceText)+'</textarea>')}break;
 case 'files':modal('我的方案','<p>当前草稿自动保存在本浏览器，载入其他案例会替换草稿。导出 JSON 可保留多个版本。</p><div class="row">'+btn('json','保存 JSON','primary')+btn('import','导入 JSON')+btn('home','恢复初始示例')+'</div>');break;
 case 'home':load(example(0),0);break;
 case 'import':$('#import').click();break;
 case 'export':modal('导出网页','<p>生成独立网页，保留布局、图片和三个屏幕的样式，移除编辑器与辅助轮廓。</p><div class="row">'+btn('page','单文件 HTML','primary')+btn('zip','源码 ZIP')+btn('json','实验方案 JSON')+'</div><p><small>源码包含 index.html 和 css/style.css。图片内嵌，演示按钮无跳转。若要继续编辑，请另存 JSON。</small></p>');break;
 case 'json':download('container-plan.json',new Blob([JSON.stringify(root,null,2)],{type:'application/json'}));close();break;
 case 'page':download('index.html',new Blob([page()],{type:'text/html;charset=utf-8'}));close();break;
 case 'zip':download('layout.zip',zip({'index.html':page(true),'css/style.css':styles(root)}));close();break
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,[data-node],[data-code]');if(!b)return;
 const d=b.dataset;
 if(d.a)return act(d.a);
 if(d.side){side=d.side;modes();panel();$('#panel').scrollTop=0}
 if(d.add)insert(create(d.add),target());
 if(d.pre)applyPreset(+d.pre);
 if(d.move)insert(selected,find(d.move),'into',true);
 if(d.fold){const id=+d.fold;if(collapsed.has(id))collapsed.delete(id);else collapsed.add(id);tree()}
 if(d.node||d.pick){pick(find(d.node||d.pick))}
 if(d.dev!==undefined){free=0;dev=+d.dev;sync(false);$('#workspace').scrollTop=0;showLine()}
 if(d.info){collapseInfo(false);if(d.info==='task'&&!activeLesson)return act('lessons');info=d.info;explain()}
 if(d.tab){tab=d.tab;$('#source').scrollTop=0;code()}
 if(d.code&&find(d.code)){
 const key=d.prop;if(key){pane=sectionFor(key);free=0;dev=+d.level}pick(find(d.code),true);
 const f=$('#v-'+key);if(f){if(f.closest('details'))f.closest('details').open=true;f.closest('.field')?.classList.add('lit');$('#panel').scrollTop+=f.getBoundingClientRect().top-$('#panel').getBoundingClientRect().top-100}help(key)
 }
 if(d.clear)resetKeys([d.clear]);
 if(d.groupreset){e.preventDefault();const ks=d.groupreset.split(',').filter(k=>!dev||!globalKey(k));if(ks.length)resetKeys(ks);else toast('内容由所有设备共用，请直接编辑')}
 if(d.load!==undefined){
 const lesson=d.kind==='lessons',j=+d.load,k=lesson?tasks[j][2]:j;
 if(lesson)return startLesson(j);load(example(k),k);{info='change';change=cases[j][1]+' '+cases[j][2];explain()}
 }
});
$('#source').onpointerover=e=>{const el=e.target.closest('[data-code]');if(!el)return;const n=find(el.dataset.code);if(n&&!preview)q(n)?.classList.add('hovercode');if(el.dataset.prop)help(el.dataset.prop)};
$('#source').onpointerout=()=>canvas.querySelectorAll('.hovercode').forEach(el=>el.classList.remove('hovercode'));
$('#comments').onchange=code;
$('#panel').oninput=e=>{
 const k=e.target.dataset.slide;if(!k)return;
 if(!starting)starting=snapshot();$('#v-'+k).value=e.target.value;setValue(k,e.target.value,true)
};
$('#panel').onchange=e=>{
 const el=e.target,k=el.dataset.key;
 if(el.dataset.slide&&starting){const key=el.dataset.slide;commit(labels[key]+' → '+el.value,starting);starting=null;done();showLine(key);return}
 if(k)try{setValue(k,el.value)}catch(err){toast(err.message);panel()}
};
$('#panel').onfocusin=e=>{const k=e.target.dataset.key||e.target.dataset.slide;if(k){help(k);showLine(k)}};
$('#upload').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 const n=selected;if(n.type!=='image'||!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>1500000)return toast('请选择 1.5 MB 以内的 PNG、JPEG 或 WebP');
 const reader=new FileReader();reader.onload=async()=>{const img=new Image();img.src=reader.result;try{await img.decode();if(find(n.id)!==n)return;commit('更换图片');n.src=img.src;done()}catch{toast('无法读取图片')}};reader.readAsDataURL(f)
};
$('#import').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{load(validateTree(JSON.parse(await f.text())));toast('已载入方案')}catch{close();toast('无效的 Container Lab 方案，画布已保留')}};
doc.addEventListener('keydown',e=>{
 if(e.key==='Escape'){escapeMode();return}
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();travel(!e.shiftKey&&e.key.toLowerCase()==='z')}
});
document.addEventListener('keydown',e=>{
 if($('dialog').open||e.target.matches('input,select,textarea'))return;
 if(e.key==='Escape'){escapeMode();return}
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();travel(!e.shiftKey&&e.key.toLowerCase()==='z')}
 if(e.target.matches('.node')&&e.key==='Enter')pick(find(e.target.dataset.node))
});
try{const saved=localStorage.getItem('container-lab-12');if(saved){root=validateTree(JSON.parse(saved));selected=root;baseline=clone(root);caseNo=-1}}catch{}
sync();

new ResizeObserver(fit).observe(canvas);new ResizeObserver(fit).observe($("#workspace"));
new ResizeObserver(()=>document.documentElement.style.setProperty('--actualTop',($('header').offsetHeight+5)+'px')).observe($('header'));
