// Grid Lab 1.2 · 所有示例和测验都在本地运行。
const academy=(()=>{
const cols=(n,v='1fr')=>'repeat('+n+', '+v+')';
const grid=(n,columns,rows,c={},places=[],labels=[])=>create(n,{[C]:columns,[T]:rows,...c},places,labels);
const three=()=>grid(6,cols(3),cols(2));
const one=(k,v)=>({[k]:v});
const strip=(n,v)=>grid(n,v,'1fr');
const fixed=()=>grid(4,'100px 100px','78px 78px');
const mod=(data,c={},first={},index=0)=>{
 const st=clone(data);Object.assign(st.c,c);Object.assign(st.items[index].style,first);return st
};
const centered={'justify-content':'center','align-content':'center'};
const span=(x,y='auto')=>({[X]:x,[Y]:y});
const tile=(width,height)=>({width,height});
lessons.push(
 ['行高比例','行轨道也能使用 fr。把第一行改成 2fr，观察高度变化。',grid(6,cols(2),'1fr 2fr 1fr')],
 ['按列放置','先填完一列再进入下一列。将 column 改成 row 比较编号。',mod(three(),{[F]:'column'})],
 ['隐式列宽','元素按列填充。第三列起使用 grid-auto-columns。',grid(8,cols(2),cols(2),{[F]:'column',[AC]:'76px'})],
 ['交替行高','新增行按 58px 和 82px 循环取值。试着添加两项。',grid(8,cols(2),'54px',{[AR]:'58px 82px',height:'auto'})],
 ['整组水平分布','对比 space-between 和 space-evenly 的边缘留白。',mod(fixed(),{'justify-content':'space-between'})],
 ['整组垂直分布','剩余高度由 align-content 分配，行高保持 78px。',mod(fixed(),{'align-content':'space-around'})],
 ['全部子项居中','justify-items 作用于所有单元格，试试 start。',mod(three(),{'justify-items':'center'})],
 ['单项覆盖','第一项以 end 覆盖容器设置，其他子项靠起点。',mod(three(),{'align-items':'start'},{'align-self':'end'})],
 ['改变放置顺序','末项的 order 为 -1，视觉顺序与文档顺序不同。',mod(three(),{},{order:'-1'},5)],
 ['层叠顺序','两项占同一区域。将 01 的 z-index 提高到 3。',clone(examples[11][2])],
 ['留出空格','点号表示未命名的格子。自动放置的新元素仍可占用它。',named('1fr 1fr','1fr 1fr','"a a" "b ."',['a','b'],['页头','正文'])],
 ['基于内容设置宽度','中间列用 max-content，修改文字观察轨道变化。',grid(3,'1fr max-content 1fr','1fr',{},[],['左侧','内容决定宽度','右侧'])],
 ['百分比与间距','两个 50% 已用完容器宽度，额外间距会产生溢出。',strip(2,'50% 50%')],
 ['混合单位','先扣除固定轨道和间距，再分配剩余空间。打开 fr 计算验证。',strip(3,'100px 1fr 2fr')]
);
examples.push(
 ['站点页脚','品牌区域占双倍份额，链接等分余量。',grid(4,'2fr 1fr 1fr 1fr','1fr',{},[],['品牌','产品','支持','联系'])],
 ['左侧筛选','左侧筛选跨三行，右侧产品自动填充。',grid(7,'128px 1fr 1fr',cols(3),{},[span('1','1 / -1')],['筛选','地板','围栏','墙板','格栅','栏杆','配件'])],
 ['安装步骤','使用列优先顺序，先读左列再读右列。',grid(6,cols(3),cols(2),{[F]:'column'},[],['测量','放线','固定','拼接','收边','检查'])],
 ['报价单','产品说明占据剩余宽度，数量和金额固定。',grid(9,'1fr 80px 96px',cols(3),{},[],['产品','数量','小计','墙板','6','180','地板','8','320'])],
 ['文章详情','主文与目录分栏，底部推荐贯穿两列。',named('3fr 1fr','1fr 72px','"body toc" "more more"',['body','toc','more'],['正文','目录','相关推荐'])],
 ['登录面板','固定尺寸面板在容器双向居中。',grid(1,'240px','160px',centered,[],['登录'])],
 ['项目时间线','条形块跨越不同月份，行号指定项目。',grid(3,cols(6),cols(3),{},[span('1 / 4','1'),span('3 / 6','2'),span('5 / 7','3')],['设计','施工','验收'])],
 ['相册主图','主图横跨四列，缩略图沿底部排列。',grid(5,cols(4),'1fr 68px',{},[span('1 / -1')],['项目全景','正面','侧面','局部','细节'])],
 ['搜索与工具栏','输入区弹性扩展，两侧操作保持固定宽度。',grid(3,'76px 1fr 86px','64px',{},[],['类别','搜索产品','搜索'])],
 ['专题入口','中间区域跨两行，左右放置四个分类。',grid(5,'1fr 2fr 1fr',cols(2),{},[span('2','1 / 3')],['专题','新品','案例','灵感','指南'])],
 ['技术参数对照','固定表头行与等分数据列。',grid(12,'110px 1fr 1fr 1fr','58px 1fr 1fr',{},[],['系列','A','B','C','宽度','140','145','150','表面','拉丝','木纹','压纹'])],
 ['移动端详情','单列堆叠，标题与操作区固定高度。',grid(4,'1fr','52px 1fr 60px 48px',{width:'320px',height:'380px'},[],['产品名称','产品主图','规格选择','获取样品'])]
);
const fluid=(n,c)=>grid(n,c,'76px',{[AR]:'76px',height:'auto'});
const responsiveLabs=[
 ['卡片自动换列','拖动右把手，观察 145px 最小列宽触发换列。',fluid(7,'repeat(auto-fit, minmax(145px, 1fr))')],
 ['小屏单列','min(100%, 230px) 允许极窄屏幕上的单列继续缩小。',fluid(4,'repeat(auto-fit, minmax(min(100%, 230px), 1fr))')],
 ['保留空列','仅放置两个产品，逐渐拉宽，观察空列出现。',fluid(2,'repeat(auto-fill, minmax(128px, 1fr))')],
 ['可伸缩侧栏','clamp 限定侧栏在 90px 到 180px 之间变化。',strip(2,'clamp(90px, 25%, 180px) 1fr')],
 ['封顶主图','第一列最多 320px，余量给介绍区域。',strip(2,'minmax(120px, 320px) 1fr')],
 ['百分比侧栏','侧栏随容器改变，第二轨道承担剩余宽度。',strip(2,'30% 1fr')],
 ['跨列推荐','首项覆盖所有显式列，拖窄后仍然占满首行。',mod(fluid(7,'repeat(auto-fit, minmax(120px, 1fr))'),{},span('1 / -1'))],
 ['固定操作区','两端固定，中间允许缩至 0。尝试 375px 宽。',strip(3,'96px minmax(0, 1fr) 80px')]
];
const keys=[C,C,C,C,C,C,C,X,X,X,AR,F,K,'justify-self','align-content',N,T,F,AC,AR,'justify-content','align-content','justify-items','align-self','order','z-index',N,C,C,C];
const dictionary={
 [C]:['列轨道','从左到右定义列宽。fr 按权重分配可用空间。','试填 1fr 2fr 1fr，观察中间列。',1],
 [T]:['行轨道','从上到下定义行高。容器高度会影响 fr 的分配。','切换为两行，留意橙色隐式行。',16],
 [F]:['自动排列','row 逐行，column 逐列。dense 允许搜索前面留下的空位。','切换 row dense，观察后续元素的位置。',11],
 [R]:['行距','相邻两行的间距，不含外边缘。','关闭同步，仅增加行距。',12],
 [K]:['列距','相邻两列的间距，分配 fr 前先扣除间距。','观察两列 50% 加间距时的溢出。',28],
 [X]:['列定位','起始线包含在内，结束线是区域边界。负数从显式网格末端倒数。','输入 1 / -1 占满显式列。',9],
 [Y]:['行定位','span 2 代表占两行，固定起止线则会指定具体位置。','试填 1 / 3，观察第三条行线。',8],
 [AC]:['隐式列宽','显式列之外新建的轨道按这里的值取宽度。','切换到 column，再增加子项。',18],
 [AR]:['隐式行高','未在模板中定义的新行使用这组行高。','试填 60px 90px，查看交替行高。',19],
 [N]:['命名区域','每个字符串表示一行，同名区域必须形成矩形。','用点号保留未命名的空格。',26],
 order:['排布优先级','自动放置优先处理较小的 order，不改变 HTML 顺序。','把最后一个元素设为 -1。',24],
 'z-index':['层叠顺序','同一层叠上下文中较大值通常显示在上层。','切换两项的层级，观察覆盖关系。',25],
 width:['宽度','容器宽度影响自动重复的列数，子项宽度影响格内拉伸。','拖动右边界，观察列宽变化。',6],
 height:['高度','容器高度为行轨道提供可分配空间，固定子项高度限制拉伸。','把高度改成 auto 比较。',16],
 padding:['内边距','容器边缘与内容区之间的留白。','增加内边距并观察 fr 计算。',29],
 display:['布局模式','grid 使用块级网格容器，inline-grid 使用行内级网格容器。','将宽度改为 auto，再切换两种模式。',0]
};
for(const [k,i] of Object.entries({'justify-items':22,'align-items':23,'justify-self':13,'align-self':23,'justify-content':20,'align-content':21})){
 const axis=k.startsWith('justify')?'水平':'垂直',target=k.endsWith('self')?'当前子项':k.endsWith('items')?'每个子项':'整组轨道';
 dictionary[k]=[axis+'对齐',target+'沿'+axis+'方向分布。',target==='整组轨道'?'给轨道固定尺寸，预留空间后尝试 center。':'试试 end 和 stretch 的区别。',i]
}
let focus=C,child=false,active=null,clock=null;
const dialog=$('dialog'),content=$('#content'),task=$('#assignment');
function explain(){
 let [label,desc,tip,id]=dictionary[focus]||dictionary[C];
 const inItem=child&&Object.hasOwn(item,focus),val=(inItem?selected().style:state.c)[focus];
 const {xs,ys,loc}=geometry,where=loc[sel[0]];
 let metrics=inItem&&where?'第 '+num(sel[0]+1)+' 项 · 列线 '+(where[0]+1)+' – '+(where[2]+2)+' · 行线 '+(where[1]+1)+' – '+(where[3]+2):xs.length+' 列 × '+ys.length+' 行';
 if([C,T].includes(focus))metrics=(focus===C?xs:ys).map(t=>px(t.size)).join(' / ');
 const related=([C,T].includes(focus)?[C,T,AC,AR]:[X,Y,'order','z-index'].includes(focus)?[X,Y,'order','z-index']:[R,K].includes(focus)?[R,K,C]:focus.includes('justify')||focus.includes('align')?[focus.split('-')[0]+'-items',focus.split('-')[0]+'-content',focus.split('-')[0]+'-self']:[C,T,F]).filter(k=>k!==focus);
 $('#source').innerHTML='<div class="guide"><div><b>'+label+'</b><code>'+focus+': '+esc(val)+'</code><button data-sample="'+id+'">载入示例 ↗</button></div><p>'+desc+' <strong>'+esc(metrics)+'</strong></p><span>'+tip+'</span><div class="related">相关属性 '+related.map(k=>'<button data-related="'+k+'">'+k+'</button>').join('')+'</div></div>'
}
function focusField(e){
 let el=e.target.closest('[data-key],[data-slide],[data-align],[data-p],.tr,.rail,.corner,.tile');
 if(!el)return;
 let d=el.dataset,k=d.key||d.slide||d.align||d.p||d.axis;
 if(el.matches('.rail'))k=d.axis==='1'?T:C;
 if(el.matches('.tile,.corner'))k=d.edge&&/^[ns]$/.test(d.edge)?Y:X;
 if(!dictionary[k])return;
 focus=k;child=!!el.closest('#right')||[X,Y].includes(k);
 if(tab==='guide')explain()
}
document.addEventListener('focusin',focusField,true);
document.addEventListener('pointerdown',focusField,true);
// 对比使用独立的原生布局容器，两个样本始终使用相同的宽度。
const pairs=[
 ['auto-fill 与 auto-fit','空轨道是否保留','repeat(auto-fill, minmax(90px, 1fr))','repeat(auto-fit, minmax(90px, 1fr))',2,'空列在 auto-fit 下折叠。增加元素后，两边可能一样。'],
 ['1fr 与 100%','先扣固定列还是占满整宽','80px 1fr','80px 100%',2,'100% 按内容区总宽度计算，固定列和间距会另外占用空间。'],
 ['1fr 与 minmax(0, 1fr)','长内容能否压缩','80px 1fr','80px minmax(0, 1fr)',2,'长内容的自动最小宽度可能撑开轨道。最小值改为 0 后轨道可以继续收缩。'],
 ['row 与 column','编号的填充方向','row','column',6,'逐行先向右，逐列先向下。'],
 ['row 与 row dense','先前的空位如何利用','row','row dense',5,'前两项各跨两列。dense 允许后续单格回填第一行。'],
 ['justify-items 与 justify-content','水平对齐的对象','justify-items: center','justify-content: center',4,'左侧移动格内子项，右侧移动整组固定轨道。'],
 ['align-items 与 align-content','垂直对齐的对象','align-items: center','align-content: center',4,'观察色块相对单元格与外框的位置。'],
 ['gap 与 margin','外侧是否产生留白','gap','margin',4,'右侧每项的外边距为设置值的一半，外缘也有留白。'],
 ['显式与隐式轨道','第二行的高度由谁决定','两行 60px','一行 60px + 隐式 34px',6,'右侧超出模板的元素自动创建新行。'],
 ['span 2 与 1 / 3','自动选起点或明确位置','span 2','1 / 3',4,'第二项跨两列，固定线号会使它换到下一行。'],
 ['auto 与 1fr','由内容或比例决定宽度','auto 1fr','1fr 1fr',2,'前一列的 auto 参考内容宽度，等分 fr 则按剩余空间分配。'],
 ['Flexbox 与 Grid','最后一行的元素怎样伸展','flex: 1 1 28%','repeat(3, 1fr)',5,'Flex 按每行分配剩余空间，Grid 中各行共享列轨道。']
,['1fr 与 100px','定宽与剩余空间','100px 1fr','100px 100px',2,'拖动宽度，观察第二列是否跟随容器变化。'],
['repeat 与逐列列举','等价的三列','repeat(3, 1fr)','1fr 1fr 1fr',6,'repeat 把同一轨道定义重复三次。'],
['fr 与百分比','留出间距后再分配','1fr 1fr','50% 50%',4,'百分比已占满内容宽度，额外的列间距会导致溢出。'],
['终点与跨度','相同的两列','1 / 3','1 / span 2',4,'第一项从线 1 开始，跨过两列，到线 3 结束。']
];
function comparePage(i){
 const [name,,a,b,noteCount,note]=pairs[i];
 frame('pairs',i,'<div class="controlrow">'+[['宽度','pw',230,510,378],['元素','pn',2,9,noteCount],['间距','pg',0,24,10]].map(([name,id,min,max,v])=>'<label>'+name+' <output></output><input type="range" min="'+min+'" max="'+max+'" value="'+v+'" id="'+id+'"></label>').join('')+'</div><div class="twins">'+[a,b].map((label,k)=>'<section><h3>'+(k?'B':'A')+'　'+label+'</h3><div class="sampleScroll"><div class="sample"></div></div><small></small></section>').join('')+'</div><p class="why">'+note+'</p>'+finish('pairs',i));
 function updatePair(){
  const [w,count,g]=all('.controlrow input').map(e=>{e.previousElementSibling.textContent=e.value+(e.id==='pn'?'':'px');return +e.value});
  all('.sample').forEach((box,k)=>{
   const v=k?b:a;
   box.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:48px;align-content:start;gap:'+g+'px;width:'+w+'px';
   const style=box.style;
   if([0,1,2,10,12,13,14].includes(i))style.gridTemplateColumns=v;
   if(i===3){style.gridAutoFlow=v;style.gridTemplateColumns=cols(Math.ceil(count/2));style.gridTemplateRows='56px 56px'}
   if(i===4)style.gridAutoFlow=v;
   if(i===5||i===6){style.gridTemplateColumns='74px 74px';style.gridAutoRows='54px';style.placeItems='start';style.setProperty(v.split(':')[0],'center')}
   if(i===7){style.gridTemplateColumns='1fr 1fr';style.gridAutoRows='80px';if(k)style.gap='0'}
   if(i===8){style.gridTemplateRows=k?'60px':'60px 60px';style.gridAutoRows='34px'}
   if(i===11&&!k){style.display='flex';style.flexWrap='wrap'}
   box.innerHTML='';
   for(let j=0;j<count;j++){
    let el=document.createElement('div');el.textContent=num(j+1);el.style.background=colors[j%7];
    if(i===2&&j===1){el.style.whiteSpace='nowrap';el.style.minWidth='auto';el.style.overflow='visible';el.style.display='block';el.style.lineHeight='48px';el.innerHTML='<span style="display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis">LONG_PRODUCT_MODEL_2026_ABCDEFGHIJKLMN_0123456789</span>'}
    if(i===4&&j<2)el.style.gridColumn='span 2';
    if(i===5||i===6)Object.assign(el.style,{width:'44px',height:'30px'});
    if(i===7&&k)el.style.margin=g/2+'px';
    if((i===9&&j===1)||(i===15&&j===0))el.style.gridColumn=v;
    if(i===10&&j===0)el.textContent='产品目录';
    if(i===11&&!k)Object.assign(el.style,{flex:'1 1 28%',height:'48px'});
    box.append(el)
   }
   let sizes=getComputedStyle(box).gridTemplateColumns;
   box.parentNode.nextElementSibling.textContent=box.scrollWidth>w?'内容超出 '+(box.scrollWidth-w)+'px，可横向滚动':sizes==='none'?'逐行计算宽度':'列宽 '+sizes.replace(/\.\d+px/g,'px')
  })
 }
 all('.controlrow input').forEach(el=>el.oninput=updatePair);updatePair()
}
// 教学模型限定为全自动、单轴跨度的 4 × 4 样本。每步与同设置的浏览器排版比对。
const directions=['row','row dense','column','column dense'];
function flowData(id){
 const vertical=id>=2,dense=id%2,occupied=Array(16).fill(false),steps=[];
 const cell=(a,b)=>vertical?b*4+a:a*4+b;
 let cursor=0;
 for(const [idx,span] of [3,2,1,2,1,3].entries()){
  let skip=[],start=dense?0:cursor;
  for(let pos=start;pos<16;pos++){
   const a=Math.floor(pos/4),b=pos%4,ids=Array.from({length:span},(_,j)=>cell(a,b+j));
   if(b+span>4||ids.some(z=>occupied[z])){skip.push({z:cell(a,b),blocked:b+span>4?'剩余格数不足':'与先前元素重叠'});continue}
   steps.push({idx,span,ids,skip,a,b});ids.forEach(z=>occupied[z]=true);cursor=pos+span;break
  }
 }
 return steps
}
function flowPage(id){
 const steps=flowData(id),col=id>=2;
 let pos=1,pace=1;
 frame('flow',id,'<div class="directions">'+directions.map((v,j)=>'<button data-dir="'+j+'" class="'+(j===id?'on':'')+'">'+v+'</button>').join('')+'</div><div class="flowwrap"><div id="flowBoard"></div><section><small id="stepnum"></small><h2 id="stepname"></h2><div id="stepnote"></div><div id="trail"></div><div class="flowkeys">橙色 · 跳过的起点　蓝框 · 当前落点</div><div id="nativeCheck"></div></section></div><div class="player"><button data-play="home">↺ 重播</button><button data-play="prev">上一步</button><button class="primary" data-play="play">▶ 播放</button><button data-play="next">下一步</button><button id="duration" title="切换播放速度">正常 1×</button></div><div id="flowFinish"></div>');
 function stopPlay(){clearInterval(clock);clock=null;if($('[data-play=play]'))$('[data-play=play]').textContent='▶ 播放'}
 function show(){
  const b=$('#flowBoard'),s=steps[pos-1];
  b.style.gridAutoFlow=directions[id];b.innerHTML='';
  for(let i=0;i<16;i++){
   let coord=s.skip.find(t=>t.z===i);
   b.insertAdjacentHTML('beforeend','<div class="ghostCell" style="grid-area:'+ (1+Math.floor(i/4))+' / '+(i%4+1)+' / '+(2+Math.floor(i/4))+' / '+(i%4+2)+'">'+(coord?'×':'')+'</div>')
  }
  for(let j=0;j<pos;j++){
   const el=document.createElement('div');el.className='flowItem'+(j===pos-1?' live':'');el.textContent=num(j+1);el.style.background=colors[j];el.style[col?'gridRow':'gridColumn']='span '+steps[j].span;b.append(el)
  }
  const targets=all('.ghostCell'),placed=all('.flowItem');
  let match=placed.every((el,i)=>{const t=targets[steps[i].ids[0]],u=targets[steps[i].ids.at(-1)];return Math.abs(el.offsetLeft-t.offsetLeft)<=1&&Math.abs(el.offsetTop-t.offsetTop)<=1&&Math.abs(el.offsetLeft+el.offsetWidth-u.offsetLeft-u.offsetWidth)<=1&&Math.abs(el.offsetTop+el.offsetHeight-u.offsetTop-u.offsetHeight)<=1});
  s.skip.forEach(({z})=>{let marker=document.createElement('i');marker.className='skipdot';marker.style.cssText='left:'+(targets[z].offsetLeft+5)+'px;top:'+(targets[z].offsetTop+5)+'px';b.append(marker)});
  $('#stepnum').textContent='第 '+pos+' / 6 步　·　'+directions[id];
  $('#stepname').textContent='放置 '+num(pos)+'　跨 '+s.span+(col?' 行':' 列');
  const at=s.ids[0];
  $('#stepnote').textContent=(id%2?'从网格起点重新查找。':'从上次放置后继续查找。')+'本例为 4 × 4 显式网格，不新增轨道。落在第 '+(1+Math.floor(at/4))+' 行、第 '+(at%4+1)+' 列。';
  $('#trail').textContent=s.skip.length?'跳过 '+s.skip.length+' 个候选起点。'+s.skip.map(t=>'('+ (1+Math.floor(t.z/4))+','+(t.z%4+1)+') '+t.blocked).join(' · '):'当前起点可以容纳整个元素。';
  $('#nativeCheck').textContent=match?'✓ 已与浏览器实际位置核对':'当前缩放下请以色块位置为准';
  $('[data-play=prev]').disabled=pos===1;$('[data-play=next]').disabled=pos===6;
  $('#flowFinish').innerHTML=pos===6?finish('flow',id):'';
  if(pos===6)stopPlay()
 }
 function play(){if(pos===6)pos=1;show();$('[data-play=play]').textContent='Ⅱ 暂停';clock=setInterval(()=>{pos++;show()},[2600,1550,780][pace])}
 all('[data-play]').forEach(b=>b.onclick=()=>{let k=b.dataset.play;if(k==='play')return clock?stopPlay():play();stopPlay();pos=k==='home'?1:Math.min(6,Math.max(1,pos+(k==='prev'?-1:1)));show()});
 $('#duration').onclick=()=>{pace=(pace+1)%3;$('#duration').textContent=['慢速','正常 1×','快速 2×'][pace];if(clock){stopPlay();play()}};
 show()
}
// [题目、目标、初始布局、参考布局、提示]。以两种内宽下的实际元素几何为判据。
const faults=[
 ['多出的横向滚动条','保留 14px 间距，使两列等宽且不溢出。',strip(2,'50% 50%'),strip(2,'1fr 1fr'),'百分比不扣间距，改用等分 fr。'],
 ['整体居中看不出来','让两条 100px 宽的列整体居中。',mod(fixed(),{[C]:equal(2),'justify-content':'center'}),mod(fixed(),{'justify-content':'center'}),'先把列宽改为 100px 100px，给整体对齐留出空间。'],
 ['固定高度阻止拉伸','让第一个色块填满单元格高度。',mod(three(),{},{height:'36px'}),three(),'右侧尺寸设置中将第一项高度恢复 auto。'],
 ['意外叠放','让 02 回到首行第二列。',mod(mod(three(),{},span('1','1')),{},span('1','1'),1),mod(three(),{},span('1','1')),'重置 02 的行列定位，允许自动放置。'],
 ['多了一列','去掉右侧隐式列，让六项排成三列两行。',mod(three(),{},span('4','1')),three(),'01 指定了第 4 列。点击自动排列。'],
 ['隐式行太矮','保持首行 80px，后续行高也要达到 80px。',grid(9,equal(3),'80px',{[AR]:'24px'}),grid(9,equal(3),'80px',{[AR]:'80px'}),'修改隐式行高。'],
 ['单项没有居中','取消第一项的对齐覆盖，让四项统一居中。',mod(lessons[22][2],{},{'justify-self':'end'}),lessons[22][2],'第一项的 justify-self 改为 auto。'],
 ['末尾仍有空列','让仅有的两项扩展到整行，最小列宽 100px。',fluid(2,'repeat(auto-fill, minmax(100px, 1fr))'),fluid(2,'repeat(auto-fit, minmax(100px, 1fr))'),'使用 auto-fit 折叠空列。'],
 ['编号先向下排列','恢复从左向右的逐行顺序。',lessons[17][2],three(),'将 grid-auto-flow 切回 row。'],
 ['前面留下空洞','保留前两项跨度，让第三项回填首行空格。',dense('row'),dense('row dense'),'改为 row dense，观察视觉顺序。'],
 ['首项被排到最后','保留 HTML 顺序并恢复默认显示顺序。',mod(three(),{},{order:'2'}),three(),'第一项的 order 设为 0。'],
 ['不该同步的间距','列距保持 20px，仅把行距调成 8px。',mod(three(),{[R]:'20px',[K]:'20px'}),mod(three(),{[R]:'8px',[K]:'20px'}),'先取消同步行列间距。']
];
const challenge=[
 ['三列起步','把六个元素排成等宽三列、等高两行。',grid(6,equal(2),equal(2)),three(),'列轨道用 repeat(3, 1fr)。'],
 ['突出中心','中列占两份，左右各一份。',three(),lessons[1][2],'列模板改成 1fr 2fr 1fr。'],
 ['独立间距','将行距调到 24px、列距调到 8px。',grid(9,equal(3),equal(3)),lessons[12][2],'先取消同步，分别输入。'],
 ['通栏封面','让 01 占满首行，下面两行各放三项。',grid(7,equal(3),equal(3)),grid(7,equal(3),equal(3),{},[span('1 / -1')]),'将 01 的 grid-column 改为 1 / -1。'],
 ['图集焦点','让 01 在左上角占 2 × 2 格，其他项填满剩余位置。',create(9),create(9,{},[span('span 2','span 2')]),'让 01 的行列都跨两格。'],
 ['固定左栏','侧栏宽 128px，右栏吸收剩余宽度。',strip(2,equal(2)),strip(2,'128px 1fr'),'固定长度放在 1fr 前面。'],
 ['纵向阅读','保持三列两行，编号先由上到下。',three(),lessons[17][2],'自动排列设置为 column。'],
 ['紧凑填充','保持跨度，将第三项放回第一行空位。',dense('row'),dense('row dense'),'试试自动排列中的 dense。'],
 ['整体居中','把整组固定轨道放到容器正中央。',fixed(),mod(fixed(),centered),'将 justify-content 与 align-content 都设置为 center。'],
 ['自适应目录','卡片最小宽度 140px，自动换列并平分余量。',fluid(6,equal(3)),fluid(6,'repeat(auto-fit, minmax(140px, 1fr))'),'列轨道使用 repeat(auto-fit, minmax(140px, 1fr))。']
];
const lists={learn:lessons,examples,flow:directions.map(x=>[x,'按编号观察自动放置过程']),pairs,errors:faults,respond:responsiveLabs,challenge};
const titles={learn:'属性学习',examples:'案例库',flow:'排列演示',pairs:'专项对比',errors:'错误实验',respond:'响应式实验',challenge:'练习挑战'};
const dialogKey='grid12-progress';
let progress={done:[],recent:''};
try{const saved=JSON.parse(localStorage.getItem(dialogKey));if(Array.isArray(saved?.done))progress=saved}catch{}
const codeFor=(m,i)=>m+'-'+i;
const done=(m,i)=>progress.done.includes(codeFor(m,i));
const total=Object.values(lists).reduce((v,l)=>v+l.length,0);
function persist(){
 $('#progress').textContent='进度 '+progress.done.length+'/'+total;
 try{localStorage.setItem(dialogKey,JSON.stringify(progress))}catch{}
}
function complete(m,i){if(!done(m,i))progress.done.push(codeFor(m,i));persist()}
function finish(m,i){
 return '<div class="finish"><button data-finish="'+m+'" data-id="'+i+'" class="primary">'+(done(m,i)?'✓ 已完成':'标记已学')+'</button>'+nextButton(m,i)+'</div>'
}
function nextButton(m,i){
 return i+1<lists[m].length?'<button data-bank="'+m+'" data-id="'+(i+1)+'">下一项 →</button>':'<button data-study="progress">查看进度</button>'
}
function stop(){clearInterval(clock);clock=null}
dialog.addEventListener('close',stop);
function display(title,body){
 stop();modal(title,'<div class="academy">'+body+'</div>');content.scrollTop=0
}
function tabs(mode){
 return '<div class="courseTabs">'+Object.keys(titles).map(m=>'<button data-study="'+m+'" class="'+(m===mode?'on':'')+'">'+titles[m]+' <small>'+lists[m].length+'</small></button>').join('')+'</div>'
}
function frame(m,i,body){
 progress.recent=codeFor(m,i);persist();
 display(titles[m]+'　/　'+lists[m][i][0],'<div class="row"><button data-catalog="'+m+'">‹ 返回目录</button><span class="push"></span><small>'+num(i+1)+' / '+lists[m].length+'</small></div>'+body)
}
function open(m,catalog=false){
 if(m==='flow'&&!catalog)return flowPage(0);
 if(m==='progress'){
  let [last,id]=String(progress.recent).split('-');
  display('学习进度','<div class="summary"><strong>'+progress.done.length+' / '+total+'</strong> 已完成　·　仅保存在当前浏览器<progress value="'+progress.done.length+'" max="'+total+'"></progress></div>'+
  Object.keys(lists).map(k=>{let count=lists[k].filter((_,i)=>done(k,i)).length;return '<button class="progressrow" data-catalog="'+k+'"><b>'+titles[k]+'</b><progress value="'+count+'" max="'+lists[k].length+'"></progress><span>'+count+' / '+lists[k].length+'　›</span></button>'}).join('')+
  '<div class="finish">'+(lists[last]?.[id]?'<button class="primary" data-bank="'+last+'" data-id="'+id+'">继续学习 · '+esc(lists[last][id][0])+'</button>':'<button class="primary" data-study="learn">开始学习</button>')+'<button data-clear="1">清空进度</button></div><p class="mut">课程与对比可手动标记。错误实验和挑战通过检查后自动记录。继续学习将重新加载该题的起始布局。</p>');return
 }
 display(titles[m]+'　·　'+lists[m].length+' 项',tabs(m)+'<div class="row finder"><input id="searchCourse" type="search" placeholder="搜索名称、属性或说明"><button data-study="progress">我的进度 →</button></div><p class="mut">'+(['pairs','flow'].includes(m)?'演示在独立窗口运行，关闭后保留当前画布。':'选择后载入工作区并替换当前布局，可先在「我的方案」保存。')+'</p><div class="cards">'+lists[m].map(([t,h],i)=>'<button data-bank="'+m+'" data-id="'+i+'"><b>'+(done(m,i)?'✓':num(i+1))+'　'+esc(t)+'</b><small>'+esc(h)+'</small></button>').join('')+'</div><p hidden id="noMatches">没有匹配项，请换一个关键词。</p>');
 $('#searchCourse').oninput=e=>{
  const q=e.target.value.trim().toLowerCase();
  all('.academy .cards button').forEach((b,i)=>b.hidden=!(b.textContent+' '+(m==='learn'?keys[i]:'')).toLowerCase().includes(q));
  $('#noMatches').hidden=!!$('.academy .cards button:not([hidden])')
 }
}
function leave(){active=null;task.hidden=true;task.innerHTML='';$('[data-do=free]').classList.add('on');all('nav button:not([data-do=free])').forEach(b=>b.classList.remove('on'))}
function load(m,i){
 stop();if(m==='pairs')return comparePage(i);if(m==='flow')return flowPage(i);
 leave();active={m,i};progress.recent=codeFor(m,i);persist();
 let entry=lists[m][i],quiz=['errors','challenge'].includes(m);
 focus=m==='learn'?keys[i]:C;child=[X,Y,'order','z-index','align-self','justify-self'].includes(focus);
 preset(entry);if(m==='learn'&&i===24){sel=[5];render()}
 if(m==='learn'&&i===17)focus=F;
 task.hidden=false;task.innerHTML='<div class="row"><button data-catalog="'+m+'" class="soft">'+titles[m]+' '+num(i+1)+'</button><b>'+esc(entry[0])+'</b><span class="push"></span>'+(quiz?'<button data-goal="1">看目标</button><button data-help="1">提示</button><button class="primary" data-judge="1">检查答案</button>':'<button data-finish="'+m+'" data-id="'+i+'">'+(done(m,i)?'✓ 已学':'标记已学')+'</button>'+nextButton(m,i))+'<button data-exit="1" title="退出课程，保留当前布局">✕</button></div><div id="feedback" aria-live="polite">'+esc(entry[1])+'</div>';
 all('nav button').forEach(b=>b.classList.toggle('on',b.dataset.do===m||b.dataset.study===m));
 tab=quiz?'CSS':'guide';source();
 if(m==='respond')$('#feedback').textContent+='　拖动画布右侧手柄测试。'
}
function specimen(st,w){
 const host=document.createElement('div');host.className='testHost';host.style.width=w+'px';host.innerHTML=boxHTML(st,true);document.body.append(host);
 const box=host.querySelector('.box'),r=rect(box);
 const result=[...box.children].map(el=>{let a=rect(el);return [a.x-r.x,a.y-r.y,a.width,a.height]});
 const dims=[r.width,r.height];host.remove();return {result,dims}
}
function judge(){
 const {m,i}=active,t=lists[m][i][3],fb=$('#feedback');active.checked=JSON.stringify(state);
 if(state.items.length!==t.items.length){fb.textContent='目标需要 '+t.items.length+' 个元素。';return}
 for(let w of [620,400]){
  const a=specimen(state,w),b=specimen(t,w);
  if(a.dims.some((v,k)=>Math.abs(v-b.dims[k])>1)){fb.textContent='容器尺寸与目标不同，请先恢复初始宽高。';return}
  for(let j=0;j<a.result.length;j++){
   const k=a.result[j].findIndex((v,z)=>Math.abs(v-b.result[j][z])>1);
   if(k<0)continue;
   fb.textContent='在 '+w+'px 宽的测试区，'+num(j+1)+' 的'+['左侧位置','顶部位置','宽度','高度'][k]+'为 '+px(a.result[j][k])+'，目标是 '+px(b.result[j][k])+'。';return
  }
 }
 complete(m,i);fb.innerHTML='<strong>✓ 已通过 620px 和 400px 两组布局检查。</strong> '+nextButton(m,i)
}
function target(){
 const {m,i}=active,entry=lists[m][i];
 display('目标布局 · '+entry[0],'<p>'+entry[1]+'</p><div class="target">'+boxHTML(entry[3],true)+'</div><p class="mut">按元素顺序检查位置和尺寸，允许 1px 误差。允许不同 CSS 实现。</p><button data-do="close" class="primary">返回练习</button>')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.related){focus=d.related;child=Object.hasOwn(item,focus);explain()}
 if(d.study)open(d.study);
 if(d.catalog)open(d.catalog,true);
 if(d.sample)load('learn',+d.sample);
 if(d.dir)flowPage(+d.dir);
 if(d.finish){complete(d.finish,+d.id);b.textContent='✓ 已学'}
 if(d.exit)leave();
 if(d.judge)judge();
 if(d.help&&active)$('#feedback').textContent=lists[active.m][active.i][4];
 if(d.goal)target();
 if(d.clear&&confirm('清空本浏览器的学习记录？保留已有布局方案。')){progress={done:[],recent:''};persist();open('progress')}
});
function refresh(){
 if(active?.checked&&active.checked!==JSON.stringify(state)){
  active.checked=null;$('#feedback').textContent=lists[active.m][active.i][1]
 }
}
persist();
return {open,leave,load,explain,flowData,refresh}
})();
window.gridReady=true;
