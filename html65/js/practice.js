'use strict';
const review=[
 ['01　只改按钮组','选中按钮组，使用 Flex 纵向排列两个按钮。',0,()=>nodes().some(n=>isBox(n)&&n.children.filter(c=>c.type==='button').length>=2&&eff(n,dev).display==='flex'&&eff(n,dev).direction==='column'),'在结构树中展开文案区，选中最内层的容器。'],
 ['02　图文两列','把外层图文区改成 Grid 两列，间距 32px。',0,()=>eff(root,dev).display==='grid'&&eff(root,dev).cols===2&&uniform(eff(root,dev).gap,32),'选择最外层，将列数设为 2。'],
 ['03　手机单列','保持桌面三列、平板两列，在手机改成一列。',5,()=>[0,1,2].every(d=>eff(root,d).display==='grid')&&eff(root,1).cols===2&&eff(root,0).cols===3&&eff(root,2).cols===1,'先点击手机，再修改最外层的列数。'],
 ['04　控制内容宽度','选中最外层，开启 Boxed 并将内容限宽设为 760px。',3,()=>root.boxed&&eff(root,dev).limit==='760px','限宽设置在布局面板中。'],
 ['05　嵌套新内容','在按钮组内部加入一个图标，保持按钮组在文案区内。',0,()=>nodes().some(n=>ancestors(n).length>=3&&n.children.some(c=>c.type==='icon')&&n.children.filter(c=>c.type==='button').length===2),'选中按钮组，打开组件库，点击图标。'],
 ['06　区分间距和留白','外层的内边距设为 40px，直接子项的间距设为 20px。',4,()=>uniform(eff(root,dev).padding,40)&&uniform(eff(root,dev).gap,20),'高级面板调整内边距，布局分组调整间距。']
];
const tasks=[
 ['第一个容器','在空容器里添加一个标题和一段正文。',-1,'先选外层，打开左上方的加号。','从组件库依次添加标题和文本。'],
 ['左右双栏','用 Flex 让两个子容器在桌面横向并排，间距 20px。',-1,'选中同时包含两个栏的父容器。','在布局中选横向箭头，关联行列间距。'],
 ['嵌套按钮组','在文案区的按钮组里放两个按钮，用 Flex 纵排。',0,'展开文案区，找到按钮组。','向组内添加第二个按钮，再选按钮组并点向下箭头。'],
 ['水平导航','用 Flex 横排标志和链接区，主轴设为两端对齐。',7,'改变最外层，保留链接内部排列。','设为横排，主轴分布选 space-between。'],
 ['双向居中','用 Flex 让标题沿两条轴都居中。',2,'开启辅助线，区分紫色主轴和蓝色交叉轴。','将主轴分布和交叉轴对齐都设为 center。'],
 ['自动换行','在桌面用 Flex 横排六张卡片并允许换行，间距 20px。',-1,'容器要允许子项在空间不足时换行。','用 wrap，行列间距都设为 20px。'],
 ['三列列表','用 Grid 让六个项目在桌面分成三列。',6,'调整外层，不需要逐个修改图片宽度。','将外层布局切到 Grid，列数设为 3。'],
 ['图文双栏','将图文区改成 Grid 两列，间距 32px。',0,'图片和文案区是同级元素。','选外层 Grid，将列数设为 2，间距联动。'],
 ['卡片里的布局','外层 Grid 三列，第一张卡片用 Flex 纵排并设内边距 24px。',5,'先排三张卡片，再排第一张卡片里的内容。','用结构树选中第一张卡片。内边距在高级面板。'],
 ['手机上下排列','保持桌面、平板 Flex 横排，仅在手机上改为纵排。',0,'切换手机，留意属性前的设备标识。','选中图文区，在手机点击向下箭头，检查平板仍横排。'],
 ['响应式网格','用 Grid 实现桌面三列、平板两列、手机一列。',5,'从大屏到小屏依次设置列数。','拖动宽度跨过 1024px 和 767px，验证两个断点。'],
 ['产品展示区','Grid 桌面三列、平板两列、手机一列。三端卡片内部均用 Flex 纵排。外层内边距桌面和平板 42px，手机 16px。',5,'分别设置外层列数和每个卡片的内部方向。','检查第一张卡片。手机上选外层，在高级中联动设置四边。'],
 ...review.map(([name,d,i,check,h])=>[name.slice(3),d,i,'先找到需要调整的容器。',h])
];
let hints=0,passed=[];
try{const v=JSON.parse(localStorage.getItem('cl12-completed'));if(Array.isArray(v))passed=[...new Set(v.filter(i=>Number.isInteger(i)&&i>=0&&i<18))]}catch{}
function cards(){
 return box('卡片列表',{direction:'row',gap:16,min:240,padding:30,bg:'#f2f3fb'},Array.from({length:6},(_,i)=>box('卡片 '+(i+1),{grow:1,basis:'28%',min:130,bg:['#dbe5ff','#d4efdf','#ffe2c4'][i%3],radius:12,...center},[title('0'+(i+1),32)])))
}
function compare(){
 const n=cards();Object.assign(n.s[0],{cols:3,wrap:'wrap'});load(n);
 info='change';change='删掉最后一张卡片，选回外层，在 Flex 和 Grid 之间切换。Flex 每一行单独分配剩余空间，这里的卡片允许增长。Grid 固定三列，末行会留下一个空位。';explain()
}
function startLesson(j){
 const k=tasks[j][2],n=k>=0?example(k):j===5?cards():box('外层容器',{min:300,padding:32},j===1?['左','右'].map((a,i)=>box(a+'栏',{...equal,min:120,bg:i?'#ffe4c8':'#d4efe9',...center},[title(a+'栏',26)])):[]);
 const s=n.s[0],one=n.children[0];
 if(j===2)n.children[1].children[3].children.pop();
 if(j===3)Object.assign(s,{direction:'column',justify:'flex-start'});
 if(j===4)Object.assign(s,{justify:'flex-start',align:'flex-start'});
 if(j===6)Object.assign(s,{display:'flex',direction:'row',cols:2});
 if(j===8||j===11){s.cols=2;one.s[0].direction='row';one.s[0].wrap='wrap'}
 if(j===9)delete n.s[2].direction;
 if(j===10||j===11){delete n.s[1].cols;delete n.s[2].cols;if(j===10)s.cols=4}
 if(j===14)n.s[2].cols=2;
 load(n,k);task=j;activeLesson=true;info='task';hints=0;folded=false;modes();collapseInfo(false);explain()
}
function checks(){
 const c=root.children,s=eff(root,0),flex=s.display==='flex',row=flex&&(s.direction||'row')==='row',grid=s.display==='grid',copy=c.find(n=>isBox(n)&&n.children.some(k=>k.type==='heading')&&n.children.some(k=>k.type==='text')),
 group=copy?.children.find(n=>isBox(n)&&n.children.filter(k=>k.type==='button').length===2),a=c[0],out=[];
 const test=(name,ok)=>out.push([name,!!ok]),spacing=v=>test('间距 '+v+'px',uniform(s.gap,v));
 const columns=(i,n)=>{const u=eff(root,i);test(devices[i]+' '+n+' 列（当前 '+(u.display==='grid'?(u.cols||1)+' 列':'Flex')+'）',u.display==='grid'&&u.cols===n)};
 const col=n=>n&&isBox(n)&&eff(n,0).display==='flex'&&eff(n,0).direction==='column';
 const has=(n,t)=>n?.children.some(k=>k.type===t&&(!['heading','text','button'].includes(t)||k.text.trim()));
 const pair=c.length===2&&copy&&has(root,'image');
 const products=c.length===3&&c.every(n=>isBox(n)&&['image','heading','text','button'].every(t=>has(n,t)));
 const vertical=(n,i)=>{const u=eff(n,i);return u.display==='flex'&&u.direction==='column'};
 switch(task){
 case 0:test('直接子项有标题',has(root,'heading'));test('直接子项有文本',has(root,'text'));break;
 case 1:test('两个同级子容器',c.length===2&&c.every(isBox));test('Flex 横排',row);spacing(20);break;
 case 2:test('文案区内两个同组按钮',group&&group.children.filter(n=>n.type==='button').length===2);test('按钮组纵排',col(group));break;
 case 3:test('标志与链接水平排列',row&&c.length===2&&has(root,'heading')&&c.some(n=>isBox(n)&&n.children.filter(t=>t.type==='text').length>=3&&eff(n,0).display==='flex'&&(eff(n,0).direction||'row')==='row'));test('两端对齐',s.justify==='space-between');break;
 case 4:test('标题保留在 Flex 内',flex&&c.length===1&&has(root,'heading'));test('主轴居中',s.justify==='center');test('交叉轴居中',s.align==='center'&&['auto','center'].includes(a?.s[0].self||'auto'));break;
 case 5:test('六张卡片横排',row&&c.length===6&&c.every(n=>isBox(n)&&has(n,'heading')));test('允许换行',s.wrap==='wrap');spacing(20);break;
 case 6:test('保留六张图片',c.length===6&&c.every(n=>n.type==='image'));columns(0,3);break;
 case 7:test('图片和文案区同级',pair);columns(0,2);spacing(32);break;
 case 8:columns(0,3);test('三张卡片，首张 Flex 纵排',products&&col(a));test('首张内边距 24px',a&&uniform(a.s[0].padding,24));break;
 case 9:test('图文同级',pair);devices.forEach((d,i)=>{const u=eff(root,i);test(d+(i===2?'纵排':'横排'),u.display==='flex'&&(u.direction||'row')===(i===2?'column':'row'))});break;
 case 10:case 11:test('保留三张图文卡片的图片、标题、正文和按钮',products);[3,2,1].forEach((v,i)=>columns(i,v));if(task===11){devices.forEach((d,i)=>test(d+'卡片内部 Flex 纵排',c.length===3&&c.every(n=>vertical(n,i))));test('仅手机内边距 16px',uniform(eff(root,2).padding,16)&&[0,1].every(i=>uniform(eff(root,i).padding,42)))}break;
 case 12:test('文案区内的按钮组纵排',group&&vertical(group,dev));test('仅改按钮组，外层与文案区排列不变',pair&&[root,copy].every(n=>[0,1,2].every(i=>{const orig=eff(n===root?baseline:baseline.children[1],i),now=eff(n,i);return orig.display===now.display&&orig.direction===now.direction})));break;
 case 13:test('图文同级，Grid 两列且间距 32px',pair&&review[1][3]());break;
 case 14:test('保留三张图文卡片',products);[3,2,1].forEach((v,i)=>columns(i,v));break;
 case 16:test('图标与两个按钮同属文案区内的按钮组',group&&has(group,'icon'));break;
 case 17:test('保留外层两个子项',c.length===2);test('内边距 40px、间距 20px',review[5][3]());break;
 default:test('启用限宽且上限为 760px',review[task-12][3]())
 }
 return out
}
function thumbnail(i){
 const k=[1,2,1,2,1,3,3,2,3,1,3,3][i]||2,n=[2,2,2,2,1,6,6,2,3,2,6,3][i]||2;
 return '<span class="thumb t'+i+'" style="grid-template-columns:repeat('+k+',1fr)">'+'<i></i>'.repeat(n)+'</span>'
}
function catalog(){
 modal('动手练习 · 已完成 '+passed.filter(i=>i<12).length+' / 12','<small>载入练习会替换画布，可撤销。前九题在桌面完成。</small>'+['01　认识容器','02　Flex 排列','03　Grid 网格','04　响应式设计','复习区 · V1.1'].map((name,i)=>'<h4>'+name+'</h4><div class="cards lessons">'+tasks.slice(i*3,i===4?18:i*3+3).map(([t,d],k)=>{const j=i*3+k;return '<button data-kind="lessons" data-load="'+j+'">'+thumbnail(j)+'<b>'+(passed.includes(j)?'✓ ':'')+t+'</b><small>'+d+'</small></button>'}).join('')+'</div>').join(''))
}
function grade(){
 const list=checks(),ok=list.every(a=>a[1]);
 if(ok&&!passed.includes(task)){passed.push(task);try{localStorage.setItem('cl12-completed',JSON.stringify(passed))}catch{}}
 modal(ok?'✓ 完成练习':'再试一步 · '+tasks[task][0],list.map(([k,v])=>'<p class="'+(v?'pass':'wait')+'">'+(v?'✓　':'○　')+k+'</p>').join('')+'<div class="row">'+btn('close','返回画布')+(ok&&task!==11&&task<17?'<button class="primary" data-kind="lessons" data-load="'+(task+1)+'">下一题 →</button>':btn('lessons','练习目录'))+'</div>')
}
function teach(why,size){
 const area=$('#info'),n=selected,s=eff(n,dev),p=parent(n);
 if(info==='task'){
 const a=tasks[task];area.innerHTML=thumbnail(task)+'<b>'+String(task+1).padStart(2,'0')+' · '+a[0]+'</b>　'+(task<9&&dev?'本题检查桌面样式，请切回桌面。 ':'')+a[1]+' <button id="hint">提示 '+hints+'/2</button><button data-kind="lessons" data-load="'+task+'">重练</button>'+(hints?'<br>'+a[hints+2]:'');
 $('#hint').onclick=()=>{hints=hints%2+1;explain()};return
 }
 if(info==='change'){
 if(recent?.n===n&&change.includes(' → '))area.innerHTML+='<br>'+esc(descriptions[recent.k]||'');
 return
 }
 const box=q(n),f=n.boxed?box.querySelector('.inner'):box,cs=styleOf(f),items=[...f.children],tips=[];
 if(isBox(n)){
 if(n.children.length<2&&s.gap&&s.display==='flex')tips.push('不足两个子项，gap 暂时看不到。');
 if(s.display==='flex'&&items.length){
 const h=cs.flexDirection.startsWith('row'),axis=h?'Width':'Height',edges=h?['Left','Right']:['Top','Bottom'],length=f['client'+axis]-edges.reduce((v,k)=>v+parseFloat(cs['padding'+k]),0);
 const used=items.reduce((v,t)=>v+t.getBoundingClientRect()[axis.toLowerCase()]+edges.reduce((a,k)=>a+parseFloat(styleOf(t)['margin'+k]),0),0)+(items.length-1)*(parseFloat(h?cs.columnGap:cs.rowGap)||0);
 if(s.wrap&&s.wrap!=='nowrap'&&items.length>1&&used<=length+.5&&items.every(t=>{const r=t.getBoundingClientRect(),first=items[0].getBoundingClientRect();return h?r.top<first.bottom&&first.top<r.bottom:r.left<first.right&&first.left<r.right}))tips.push(h?'当前一行放得下，试着缩窄画布。':'当前一列放得下。纵向换列需要限制可用高度。');
 if(cs.flexWrap==='nowrap'&&length-used<1&&cs.justifyContent!=='flex-start'&&cs.justifyContent!=='normal')tips.push('主轴没有剩余空间，检查子项增长和容器尺寸。');
 if(cs.alignItems==='center'&&h&&items.every(t=>t.offsetHeight>=f.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-1))tips.push('交叉轴缺少留白，试着增大最小高度。')
 }
 
 }
 if(canvas.scrollWidth>viewport()+1)tips.unshift('有横向溢出，检查宽度、间距和子项收缩。');
 const family=(p?'<button data-pick="'+p.id+'">↑ '+esc(p.name)+'</button> › ':'')+'<b>'+esc(n.name)+'</b>　'+size+(isBox(n)?'　'+badge(n)+'　'+n.children.length+' 个直接子项':'');
 area.innerHTML=family+'<br>'+(tips.length?'<strong>'+tips[0]+'</strong> ':'')+esc(why)+(isBox(n)&&n.children.length?'<br>直接子项　'+n.children.map(c=>'<button data-pick="'+c.id+'">'+esc(c.name)+'</button>').join(''):'')
}
