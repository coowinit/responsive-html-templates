// 学习工作区共享原实验室的状态与浏览器测量结果
let classic=-1, look=0, previous={}, lastCode='', activeProp=C;
const tips={
 display:'grid 让容器的直接子元素按行和列排列。',
 [C]:'每个值对应一列。先扣除固定宽度和间距，再按 fr 的份数分配可用空间。',
 [T]:'决定显式行的高度。容器高度确定时，1fr 可等分剩余高度。',
 [X]:'第一个数字是起始列线，第二个是结束列线。span 后跟跨越的列数。',
 [Y]:'行线从上往下数。1 / 3 包含第 1、2 行，结束线不再占一行。',
 [N]:'每对引号表示一行，同名格子必须连成矩形，点号表示空位。',
 [F]:'row 逐行排列，column 逐列排列。dense 允许回填前面的空格。',
 [AC]:'元素放到模板以外时，新生成的列使用这个宽度。',
 [AR]:'已有行放不下时，新生成的行使用这个高度。',
 gap:'相邻行和列之间的空隙。写两个值时先行后列，容器四周不增加间距。',
 [R]:'上下两行之间的空隙。',[K]:'左右两列之间的空隙。',
 width:'当前对象的宽度。百分比参照包含块的宽度。',height:'固定高度会影响 fr 行高和垂直对齐。',
 padding:'容器边缘到网格内容之间的留白。','box-sizing':'border-box 让指定宽高包含内边距和边框。',
 order:'数值越小越先参与自动布局，HTML 源码顺序保持不变。','z-index':'重叠时，层级较高的元素显示在上面。'
};
for(const a of ['align','justify'])for(const b of ['items','content','self'])tips[a+'-'+b]=(a==='align'?'垂直':'水平')+'方向，'+({items:'控制所有子项在各自区域内的对齐。',content:'控制整组轨道在容器剩余空间中的分布。',self:'单独调整当前子项在自身区域内的对齐。'})[b];
function core(){
 const c=state.c,block=(k,o)=>k+' {\n'+Object.entries(o).map(([p,v])=>'  '+p+': '+v+';').join('\n')+'\n}';
 const obj={display:c.display,[C]:c[C],[T]:c[T]};
 if(c[R]===c[K])obj.gap=c[R];else Object.assign(obj,{[R]:c[R],[K]:c[K]});
 for(const p of Object.keys(c))if(![R,K].includes(p)&&c[p]!==base[p])obj[p]=c[p];
 if(geometry.ey<geometry.ys.length)obj[AR]=c[AR];
 if(geometry.ex<geometry.xs.length)obj[AC]=c[AC];
 const list=[block('.container',obj)];
 const flex=state.items.every(o=>o.style.display==='flex');
 if(flex)list.push(block('.item',{display:'flex'}));
 state.items.forEach(({style},i)=>{
 const d=Object.fromEntries(Object.entries(style).filter(([k,v])=>v!==item[k]&&!(flex&&k==="display")));
 if(Object.keys(d).length)list.push(block('.item:nth-child('+(i+1)+')',d))
 });return list.join('\n\n')
}
function currentText(){return tab==='HTML'?html():tab==='full'?css():core()}
function showDrag(u,v,m,k){
 $('#insight').innerHTML='<p><b>正在定位 · '+num(sel[0]+1)+'</b>　列线 '+(u+1)+' → '+(m+2)+'　行线 '+(v+1)+' → '+(k+2)+'　跨 '+(m-u+1)+' 列 × '+(k-v+1)+' 行</p><p>起始线 + 跨度 = 结束线，松开后更新右侧 CSS。</p>';
}
function explainLine(p,v){
 activeProp=p;
 const repeat=v?.match(/^repeat\((\d+),\s*(.+)\)$/);
 let note=tips[p]||'点击代码中的属性，查看对应说明。';
 if(repeat)note='重复 '+repeat[1]+' 次 '+repeat[2]+'，得到 '+repeat[1]+(p===T?' 行。':' 列。')+note;
 if(p==='display'&&v==='flex')note='容器用 Grid 分行列，卡片内部用 Flex 把标题与链接横向排列。';
 if(v?.includes('auto-fit'))note='尽量放入更多轨道，折叠没有内容的空轨道。';
 if(v?.includes('auto-fill'))note='尽量放入更多轨道，保留没有内容的空轨道。';
 $('#explain21').innerHTML='<b>'+esc(p)+'</b><p>'+esc(note)+'</p><small>核心 CSS 省略默认画布尺寸和装饰。完整 CSS 包含实验参数。</small>';
 view.dataset.focus=[X,Y].includes(p)?'item':p===C?'cols':p===T?'rows':[K,R,'gap'].includes(p)?'gap':'';
}
function positionNote(q){
 const [a,b,c,d]=q;
 return '列线 '+(a+1)+' → '+(c+2)+'，行线 '+(b+1)+' → '+(d+2)+'，跨 '+(c-a+1)+' 列 × '+(d-b+1)+' 行。'
}
function lessonUI(){
 if(!geometry)return;
 const {xs,ys,loc,box}=geometry,c=state.c,q=loc[sel[0]],mini=$('#insight'),w=box.clientWidth-n(getComputedStyle(box).paddingLeft)-n(getComputedStyle(box).paddingRight);
 let match=c[C].match(/repeat\((auto-fit|auto-fill),\s*minmax\(([\d.]+)px,\s*1fr\)\)/);
 let count=xs.filter(x=>x.size>.1).length;
 let info='<b>第 '+num(sel[0]+1)+' 项</b>　'+(q?positionNote(q):'选择网格中的元素。')+' <button class="soft" data-equivalent>切换 '+(format==='span'?'线号':'span')+' 写法</button>';
 if(match&&c[K].endsWith('px')&&+match[2]>0){
 const gap=n(c[K]),min=+match[2],cap=Math.max(1,Math.floor((w+gap)/(min+gap)));
 info+='<p>内容宽 '+w+'px · '+count+' 个可见列 · 每列约 '+px(xs[0]?.size||0)+'。最小列宽 '+min+'px，含间距可放 '+cap+' 列。内容宽达 '+((cap+1)*min+cap*gap)+'px 可再放一列。'+(match[1]==='auto-fit'?'空列会折叠。':'')+'</p>'
 }else info+='<p>'+frReport().split('<div')[0]+' <button data-tab="fr">查看计算 ↗</button></p>';
 mini.innerHTML=info;window.update22?.();
 $('#caseName').textContent=classic<0?'自由实验':cases21[classic][0];
 all('#code [data-tab]').forEach(e=>e.classList.toggle('on',e.dataset.tab===tab));
 const codeTab=['CSS','full'].includes(tab),src=$('#source');
 $('[data-do=edit]').hidden=!codeTab;$('[data-do=copy]').hidden=!codeTab&&tab!=='HTML';
 $('#explain21').hidden=!codeTab;
 if(!codeTab){
 view.dataset.focus="";
 lastCode='';
 if(tab==='guide')academy.explain();
 else src.innerHTML=tab==='fr'?frReport():tab==='calc'?calc:'<pre>'+esc(html())+'</pre>';
 return
 }
 const txt=currentText();
 if(lastCode===txt)return;
 let selector='',now={},change;
 src.innerHTML='<pre>'+txt.split('\n').map((l,i)=>{
 if(l.startsWith('.'))selector=l;
 const m=l.match(/^  ([\w-]+): (.*);$/),id=num(i+1);
 if(!m)return '<i>'+id+'</i><b>'+esc(l)+'</b>';
 const [,p,v]=m,key=selector+p;now[key]=v;
 const changed=lastCode&&previous[key]!==v;
 if(changed&&(!change||p===C))change=[p,v];
 const owner=selector.startsWith('.container')?-1:Number(selector.match(/\d+/)?.[0]||0)-1;
 const scope=selector.startsWith('.container')?-1:owner<0?-2:owner;
 const comment=window.annotate22&&$('#cn22 input').checked?'<span class="remark22">/* '+esc(annotate22(p,v,scope))+' */</span>':'';
 return comment+'<span data-owner="'+scope+'" tabindex="0" role="button" class="decl '+(changed?'flash':'')+'" data-key21="'+p+'" data-val21="'+esc(v)+'"><i>'+id+'</i>  <em>'+p+'</em>: <span>'+(window.value23?value23(p,v):esc(v))+'</span>;</span>'
 }).join('\n')+'</pre>';
 previous=now;lastCode=txt;
 explainLine(...(change||[C,c[C]]));
 const line=src.querySelector('.flash');if(line)src.scrollTop=Math.max(0,line.offsetTop-src.clientHeight/3);
}
function clearClassic(){classic=-1;setLook(0)}
function setLook(i){
 look=i;view.dataset.look=i;all('[data-look]:is(button)').forEach(b=>b.classList.toggle('on',+b.dataset.look===i));
}
const simple=(col,r=2,k=6)=>create(k,{[C]:col,[T]:equal(r)});
const cases21=[
 ['两列等分','试着把第二列改成 2fr。',simple('1fr 1fr',2,4)],
 ['三列等分','重复三次 1fr。',simple(equal(3))],
 ['固定侧栏','改变宽度，观察右栏伸缩。',simple('240px 1fr',1,2)],
 ['双侧固定','宽度不足 400px 加间距时会溢出。',simple('200px 1fr 200px',1,3)],
 ['九宫格','三列与三行相交，得到九个格子。',simple(equal(3),3,9)],
 examples[1],
 ['产品卡片','拖动右侧手柄，观察自动换列。',create(6,{[C]:'repeat(auto-fill, minmax(165px, 1fr))',[T]:'none',[AR]:'124px',height:'auto'})],
 ['自适应画廊','auto-fit 折叠空列，已有列可扩展。',create(3,{[C]:'repeat(auto-fit, minmax(150px, 1fr))',[T]:'none',[AR]:'148px',height:'auto'})],
 examples[0],examples[5],
 ['响应式网页','依靠最小列宽自适应，无需媒体查询。切换手机和桌面查看变化。',create(5,{[C]:'repeat(auto-fit, minmax(220px, 1fr))',[T]:'none',[AR]:'110px',height:'auto'})],
 ['Grid + Flex','外层 Grid 分列，内层 Flex 排列图文。切换实际网页查看。',create(4,{[C]:equal(2),[T]:equal(2)},Array.from({length:4},()=>({display:"flex"})),["地板","墙板","围栏","花园"])]
];
const route=[
 ['认识网格','数一数三列网格有几条列线。','learn',0],['创建行列','改成四列，再调节间距。','learn',3],['尺寸单位','将中间列改为 2fr，比较实测宽度。','learn',1],['定位与跨度','拖选两列两行，切换 span 写法。','learn',7],['理解对齐','比较格内居中与整组居中。','pairs',5],['自动换列','拖窄画布，观察 auto-fit。','learn',6],['网页结构','找出页头和正文各占哪些网格。','examples',1],['独立练习','看目标、修改布局，再检查答案。','challenge',0]
];
function menu21(path){
 modal(path?'学习路径 · 八个阶段':'经典布局 · 12 个实验','<div class="cards">'+(path?route:cases21).map(([name,note],i)=>'<button '+(path?'data-step21':'data-case21')+'="'+i+'"><b>'+num(i+1)+'　'+name+'</b><p>'+note+'</p></button>').join('')+'</div><button data-do="examples" class="soft">全部应用案例</button> <button data-study="flow">自动排列演示</button>')
}
function realCards(){
 all('#view .tile').forEach((t,i)=>{
 const face=document.createElement('div');face.className='photo21';
 face.style.backgroundImage='linear-gradient(transparent,#071920aa),url('+gridPhotos[i%4]+')';
 face.textContent=classic===11?state.items[i]?.label+'　查看详情 →':classic===5?state.items[i]?.label:('0'+(i+1)).slice(-2)+'　'+['庭院露台','立面设计','户外围栏','花园地板'][i%4];
 t.insertBefore(face,t.lastChild)
 })
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,.decl');if(!b)return;
 const d=b.dataset;
 if('level'in d){document.body.classList.toggle('basic',!+d.level);all('[data-level]').forEach(x=>x.classList.toggle('on',x===b))}
 if('look'in d){setLook(+d.look);painting=false;render()}
 if('pathway'in d)menu21(true);
 if('classics'in d)menu21(false);
 if('step21'in d){const [,,m,i]=route[d.step21];$('dialog').close();academy.load(m,i)}
 if('case21'in d){academy.leave();preset(cases21[d.case21]);classic=+d.case21;draw()}
 if('equivalent'in d){
 format=format==='span'?'lines':'span';
 if(geometry.loc[sel[0]]){place(sel[0],geometry.loc[sel[0]]);lesson='按当前实测位置固定所选项，起始线加跨度等于结束线。';tab='CSS';render()}
 }
 if(d.key21)explainLine(d.key21,d.val21)
});
$('#source').onmouseover=e=>{const b=e.target.closest('.decl');if(b)explainLine(b.dataset.key21,b.dataset.val21)};
$('#source').onkeydown=e=>{if(e.key==='Enter')e.target.click()};
view.addEventListener('pointerover',e=>{
 const el=e.target.closest('[data-guideaxis],.rail');if(!el||!geometry)return;
 const j=+(el.dataset.guideaxis??el.dataset.axis),arr=j?geometry.ys:geometry.xs,i=+el.dataset.line;
 const pos=el.dataset.at??(arr[i].start+arr[i-1].end)/2;
 const bar=document.createElement('i');bar.className='trace21';bar.style.cssText=j?'top:'+pos+'px;width:100%;height:2px':'left:'+pos+'px;height:100%;width:2px';
 geometry.over.append(bar);el.onpointerleave=()=>bar.remove()
});
draw()
