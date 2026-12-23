// 代码、属性与画布均从同一份布局状态读取数据。
const subject22={ [C]:'列',[T]:'行',[X]:'列',[Y]:'行',[K]:'列间距',[R]:'行间距',gap:'行列间距',padding:'内边距',width:'宽度',height:'高度',[AR]:'隐式行高',[AC]:'隐式列宽',order:'排列顺序','z-index':'层级'};
function annotate22(p,v,i){
 const a=subject22[p],r=v.match(/^repeat\((\d+),\s*(.+)\)$/),pair=v.match(/^(\d+)\s*\/\s*(span )?(\d+)$/);
 if(p===C||p===T){
  if(v==='none')return '不预设'+a+'轨道，按需生成';
  if(/auto-fit|auto-fill/.test(v))return '自动计算'+a+'数，'+(v.includes('auto-fit')?'折叠':'保留')+'空轨道';
  if(r)return '重复 '+r[1]+' 次 '+r[2]+(r[2]==='1fr'?'，按等份分'+a:'');
  if(/^([\d.]+fr\s*)+$/.test(v))return a+'轨道按 '+v.replaceAll('fr','').trim().split(/\s+/).join(' ∶ ')+' 分配剩余空间';
  return '按顺序设置'+a+'轨道尺寸';
 }
 if(p===X||p===Y){
  if(v==='auto')return '由浏览器选择'+a+'位置';
  if(pair&&(+pair[3]>+pair[1]||pair[2]))return '从'+a+'线 '+pair[1]+' 开始，跨 '+(pair[2]?pair[3]:pair[3]-pair[1])+' '+a;
  if(/^span \d+$/.test(v))return '自动找起点，跨 '+v.slice(5)+' '+a;
  if(v==='1 / -1')return '占满全部显式'+a;
  return '按'+a+'线或命名区域定位';
 }
 if(p==='display')return i===-1?'建立'+(v==='inline-grid'?'行内':'')+'网格容器':v==='flex'?'用 Flex 排列子项内部内容':'子项内部也使用网格';
 if(p===F)return (v.includes('column')?'逐列':'逐行')+'放置'+(v.includes('dense')?'，允许回填空格':'');
 if(p===N)return v==='none'?'未定义命名区域':'每对引号对应一行命名区域';
 if(a)return a+'设为 '+v;
 if(/^(justify|align)-/.test(p))return (p.startsWith('align')?'垂直':'水平')+'方向'+(p.endsWith('content')?'分布轨道':p.endsWith('self')?'对齐此项':'对齐各项')+' · '+({center:'居中',start:'起点',end:'终点',stretch:'拉伸',auto:'自动','space-between':'两端对齐','space-evenly':'等距','space-around':'环绕留白'}[v]||v);
 return tips[p]||'设置 '+p
}
function annotatedText22(){
 let scope=-1;
 return currentText().split('\n').map(line=>{
  if(line.startsWith('.'))scope=line.startsWith('.container')?-1:0;
  const m=line.match(/^  ([\w-]+): (.*);$/);
  return m?'  /* '+annotate22(m[1],m[2],scope)+' */\n'+line:line
 }).join('\n')
}
function copyMenu22(){
 if(tab==='HTML')return copy();
 modal('复制 CSS','<p>两种版本的布局声明相同，带注释的版本方便复习。</p><button class="primary" id="clean22">复制纯净代码</button> <button class="soft" id="notes22">复制带中文注释的代码</button>');
 for(const id of ['clean22','notes22'])$('#'+id).onclick=()=>{$('dialog').close();copy(id==='clean22'?currentText():annotatedText22())}
}
$('#cn22 input').onchange=()=>{lastCode='';source()};

let panel22='why',snap22=null,log22=[],locked22=null,layer22=-1;
const layerTitles=['容器','子项','网格线','轨道','单元格','网格区域'];
const lessons22=['容器决定行列和间距，外框内是整个 Grid。','一个子项对应一个元素，可以占据多个单元格。','相邻的列或行共用边界，负线号从显式网格末端开始。','两条相邻列线之间是一列，两条相邻行线之间是一行。','一行与一列相交形成一个单元格。','多格可以组成矩形区域，拖选定位可以改变它的范围。'];
function desk22Select(id){
 panel22=id;
 for(const b of all('[data-desk]'))b.classList.toggle('on',b.dataset.desk===id);
 for(const [k,s] of Object.entries({why:'#why22',changes:'#changes22',item:'#insight'}))$(s).hidden=k!==id;
 $('#more22').textContent=id==='changes'?'历史记录 ›':id==='why'?'查看全部 ›':'轨道尺寸 ›'
}
function metrics22(){
 const {box,xs,ys}=geometry,cs=getComputedStyle(box);
 return {w:round(rect(box).width-n(cs.paddingLeft)-n(cs.paddingRight)),x:xs.map(o=>round(o.size)),y:ys.map(o=>round(o.size)),count:state.items.length}
}
function why22(){
 const {xs,ys,ex,ey,loc,cells}=geometry,{w,x,y,count}=metrics22(),c=state.c,q=loc[sel[0]],out=[];
 const add=(a,b)=>out.push([a,b]);
 const gap=n(c[K]),sum=x.reduce((a,b)=>a+b,0),total=sum+gap*Math.max(0,x.length-1);
 if(c[K].endsWith('px')&&!/auto-fit/.test(c[C])&&total>w+1)add('为什么超出了容器？','列宽共 '+Math.round(sum)+'px，加上 '+round(total-sum)+'px 间距，比内容区 '+Math.round(w)+'px 多 '+Math.round(total-w)+'px。'+(c[C].includes('%')?'百分比按内容区计算，改用 fr 可以先留出间距。':'检查固定列宽或跨列范围。'));
 if(cells?.some(t=>t.length>1))add('为什么有重叠？','多个元素被放进同一格。检查 grid-column 和 grid-row，或点击「自动排列」清除定位。');
 if(ys.length>ey)add('为什么出现隐式行？','模板有 '+ey+' 行，实际有 '+ys.length+' 行。为了容纳 '+count+' 个子项及其跨度和指定位置，浏览器补了 '+(ys.length-ey)+' 行，行高由 grid-auto-rows 控制。');
 if(xs.length>ex)add('为什么出现隐式列？','显式列有 '+ex+' 条，当前又生成了 '+(xs.length-ex)+' 列。检查指定列线和自动排列方向。');
 if(c['justify-content']!=='start'&&Math.abs(total-w)<1&&c[K].endsWith('px'))add('为什么整组轨道没有移动？','列宽和间距已占满内容区，justify-content 没有额外空间可分配。尝试固定列宽。');
 const m=c[C].match(/repeat\((auto-fit|auto-fill),\s*minmax\(([\d.]+)px,\s*1fr\)\)/);
 if(m&&c[K].endsWith('px')&&+m[2]){
 const min=+m[2],cap=Math.max(1,Math.floor((w+gap)/(min+gap)));
 add('为什么是 '+x.filter(Boolean).length+' 个可见列？','内容区宽 '+w+'px，每列至少 '+min+'px，间距 '+gap+'px。下一档需要 '+round((cap+1)*min+cap*gap)+'px。'+(m[1]==='auto-fit'?'auto-fit 会折叠空列。':'auto-fill 保留空列。'))
 }
 if(c[F].includes('dense'))add('为什么顺序变了？','dense 让后面的元素回填前面的空位，HTML 顺序保持不变。');
 if(c[N]!=='none')add('命名区域如何定位？','每对引号代表一行。同名格连成矩形，点号表示未命名的单元格。');
 if(c[C].includes('fr')&&new Set(x.map(v=>Math.round(v))).size>1&&/^[0-9.fr ]+$/.test(c[C]))add('为什么列宽不同？',frReport().split('<div')[0].replace(/<[^>]+>/g,'')+'。各列实测 '+x.join(' / ')+' px。');
 if(q&&(q[2]>q[0]||q[3]>q[1]))add('第 '+num(sel[0]+1)+' 项为什么跨格？',positionNote(q)+' 结束线减起始线就是跨度。');
 add('为什么 '+xs.length+' 列有 '+(xs.length+1)+' 条线？','相邻列共用一条边界。'+xs.length+' 列需要 '+(xs.length+1)+' 条列线，'+ys.length+' 行同理有 '+(ys.length+1)+' 条行线。');
 if(c[C].includes('fr'))add('列宽如何计算？',frReport().split('<div')[0].replace(/<[^>]+>/g,'')+'。实际列宽为 '+x.join(' / ')+' px。');
 if(c[K]===c[R])add('间距为什么没有出现在四周？','gap 只在轨道之间留出 '+c[K]+'。当前容器的内边距由 padding 控制，值是 '+c.padding+'。');
 if(c[T].includes('fr'))add('为什么改变高度会影响行高？','高度确定时，fr 行轨道会分配可用高度。当前行高为 '+y.join(' / ')+' px。');
 if(q)add('怎样从末端数线？','显式网格末线是 -1。当前有 '+ex+' 个显式列轨道，1 / -1 可以横跨它们，额外的隐式列不在其中。');
 return out
}
function update22(){
 $('#cn22').hidden=!['CSS','full'].includes(tab);
 const [title,detail]=why22()[0];
 $('#why22').innerHTML='<b>'+esc(title)+'</b><div>'+esc(detail)+'</div>';
 if(layer22>=0)paintLayer22();
 else if(locked22)connect22(...locked22)
}
function record22(){
 if(!geometry)return;
 const now={state:clone(state),metrics:metrics22()},old=snap22;snap22=now;
 if(!old||JSON.stringify(old.state)===JSON.stringify(now.state))return;
 const diff=[];
 function compare(a,b,name){
 for(const k of Object.keys(a))if(a[k]!==b[k])diff.push([name,k,a[k],b[k]])
 }
 compare(old.state.c,state.c,'.container');
 state.items.forEach(({style},i)=>{if(old.state.items[i])compare(old.state.items[i].style,style,'.item:nth-child('+(i+1)+')')});
 const a=old.metrics,b=now.metrics;
 if(a.count!==b.count)diff.push(['HTML','子项数',a.count,b.count]);
 const delta=(name,l,r)=>l!==r?name+' '+(l??'无')+' → '+(r??'无'):'';
 const stats=[delta('元素',a.count,b.count),delta('列数',a.x.length,b.x.length),delta('行数',a.y.length,b.y.length),delta('内容宽度',a.w,b.w),delta('首列宽度 (px)',a.x[0],b.x[0])].filter(Boolean).join('　');
 let rows=diff.map(([who,k,l,r])=>'<div class="delta22"><small>'+esc(who)+'</small><code>− '+esc(k==='子项数'?l+' 个子项':k+': '+l+';')+'</code><code>+ '+esc(k==='子项数'?r+' 个子项':k+': '+r+';')+'</code></div>').join('');
 if(!rows)rows='<div>'+(a.count!==b.count?'元素数量变化，自动排布重新计算。':'内容已更新。')+'</div>';
 const info='<b>'+esc(stats||'布局声明已更新')+'</b>'+rows;
 log22.unshift(info);log22.length=Math.min(8,log22.length);
 $('#changes22').innerHTML=info;
 $('[data-desk=changes]').textContent='本次变化 · '+(diff.length||1);
}
$('#changes22').textContent='试试切换列数或拖动间距滑块，修改前后的值会显示在这里。';
all('[data-desk]').forEach(b=>b.onclick=()=>desk22Select(b.dataset.desk));
$('#more22').onclick=()=>{
 if(panel22==='item'){tab='calc';source();return}
 if(panel22==='changes')return modal('最近的布局变化 · 最新在前',log22.map((v,i)=>'<h3>操作 '+(i+1)+'</h3>'+v+'<hr>').join('')||'还没有修改。');
 modal('为什么会这样 · 当前布局',why22().map(([a,b])=>'<h3>'+esc(a)+'</h3><p>'+esc(b)+'</p>').join(''))
};

// 高亮只覆盖画布，不参与 Grid 计算。
function clean22(){
 all('.glow22').forEach(el=>el.remove());
 all('.linked22').forEach(el=>el.classList.remove('linked22'));
}
function overlay22(x,y,w,h,label='',kind=''){
 if(w<=0||h<=0)return;
 const el=document.createElement('div');el.className='glow22 '+kind;
 el.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';
 if(label&&w>32&&h>18){const tag=document.createElement('b');tag.textContent=label;el.append(tag)}
 geometry.over.append(el)
}
function highlight22(p,i){
 const {box,xs,ys,loc}=geometry,w=box.clientWidth,h=box.clientHeight;
 const cell=q=>{if(q){const a=bounds(q,xs,ys);overlay22(a.left,a.top,a.width,a.height,'','area22')}};
 if(i===-2){loc.forEach(cell);return}
 if(i>=0||[X,Y].includes(p)||p.endsWith('-self')){
 const q=loc[i>=0?i:sel[0]];if(!q)return;
 cell(q);
 if(p===X||p===Y){
 const j=p===Y?1:0,arr=j?ys:xs;
 for(const k of [q[j],q[j+2]+1]){
 const v=k===0?arr[0].start:k===arr.length?arr.at(-1).end:(arr[k-1].end+arr[k].start)/2;
 if(j)overlay22(0,v-1,w,3,'','edge22');else overlay22(v-1,0,3,h,'','edge22')
 }}
 return
 }
 if([C,AC,T,AR].includes(p)){
 const vertical=p===C||p===AC;
 (vertical?xs:ys).forEach((a,k)=>{
 if((p===AC&&k<geometry.ex)||(p===AR&&k<geometry.ey))return;
 if(vertical)overlay22(a.start,0,a.size,h,'列 '+(k+1));else overlay22(0,a.start,w,a.size,'行 '+(k+1),'row22')
 });return
 }
 if(p==='padding'&&window.padding23){padding23(true);return}
 if([R,K,'gap'].includes(p)){
 const cs=getComputedStyle(box);
 for(const [j,arr] of [xs,ys].entries()){
 if((p===K&&j)||(p===R&&!j))continue;
 arr.slice(1).forEach((a,k)=>{
 const d=Math.min(n(cs[j?R:K]),a.start-arr[k].end);
 if(j)overlay22(0,a.start-d,w,d,'','gap22');else overlay22(a.start-d,0,d,h,'','gap22')
 })}return
 }
 overlay22(0,0,w,h,p.startsWith('align')?'↕ 垂直':p.startsWith('justify')?'↔ 水平':'容器','area22')
}
function connect22(p,i=-1,origin='code'){
 if(layer22>=0||!geometry||brush||motion||drag||painting)return;
 clean22();
 const keys=p==='gap'?[R,K]:[p];
 const inputRoot=i===-1?'#left':'#right';
 const targets=all(inputRoot+' [data-key],'+inputRoot+' [data-align]').filter(el=>keys.includes(el.dataset.key||el.dataset.align));
 const fields=new Set((i>=0&&i!==sel[0]?[]:targets).map(el=>el.closest('.track,.field')||el));
 for(const f of fields){
 const group=f.closest('details');(group&&!group.open?group.querySelector('summary'):f).classList.add('linked22')
 }
 if(i>=0)$('#right [data-index="'+i+'"]')?.classList.add('linked22');
 let lines=all('#source .decl').filter(el=>(keys.includes(el.dataset.key21)||([R,K].includes(p)&&el.dataset.key21==='gap'))&&(+el.dataset.owner===i||(i>=0&&+el.dataset.owner===-2)));
 const auto=origin==='canvas'&&!lines.length&&i>=0&&state.items[i]?.style[X]==='auto'&&state.items[i]?.style[Y]==='auto';
 if(auto)lines=all('#source .decl').filter(el=>el.dataset.key21===(state.c[F]==='row'&&tab==='CSS'?C:F)&&el.dataset.owner==='-1');
 lines.forEach(el=>el.classList.add('linked22'));
 if(origin!=='code'&&lines[0]){
 const src=$('#source'),y=lines[0].offsetTop;
 if(y<src.scrollTop||y>src.scrollTop+src.clientHeight-35)src.scrollTop=y-65
 }
 if(origin==='code'&&locked22){
 const f=[...fields][0]||$('#right [data-index="'+i+'"]');
 if(f){const group=f.closest('details');if(group)group.open=true;
 if(f.offsetParent)$('#controls').scrollTop+=rect(f).top-rect($('#controls')).top-90}
 }
 if(look===0)highlight22(p,i);
 if(['full','CSS'].includes(tab)){
 explainLine(p,lines[0]?.dataset.val21||(i>=0?state.items[i]?.style[p]:state.c[p]));
 if(auto)$('#explain21').innerHTML='<b>第 '+num(i+1)+' 项 · 自动排列</b><p>没有单独指定起止线，浏览器按 '+esc(state.c[F])+' 方向在容器中寻找可用位置。</p><small></small>';
 const tail=$('#explain21 small');
 tail.textContent=(locked22?'已锁定 · 再点一次或按 Esc 解除':lines.length?'点击代码锁定高亮':'核心 CSS 省略默认值，可切换到完整 CSS')+(i>=0?' · 第 '+num(i+1)+' 项':'')
 }
}
function paintLayer22(x=0,y=0,i=sel[0]){
 clean22();
 const {xs,ys,box,loc}=geometry,w=box.clientWidth,h=box.clientHeight,q=loc[i];
 if(!xs[x]||!ys[y])return;
 let text=lessons22[layer22];
 if(layer22===0)overlay22(0,0,w,h,'Grid · '+w+' × '+h,'area22');
 if(layer22===1){
 const el=box.children[i];if(el)overlay22(el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight,'子项 '+num(i+1),'area22')
 }
 if(layer22===2){
 for(const [j,arr] of [xs,ys].entries()){
 const points=arr.map((a,k)=>k?(arr[k-1].end+a.start)/2:a.start);points.push(arr.at(-1).end);
 for(const v of points)j?overlay22(0,v-1,w,2,'','edge22'):overlay22(v-1,0,2,h,'','edge22')
 }
 text=xs.length+' 列有 '+(xs.length+1)+' 条列线，'+ys.length+' 行有 '+(ys.length+1)+' 条行线。'
 }
 if(layer22===3){
 const a=xs[x],b=ys[y];overlay22(a.start,0,a.size,h,'第 '+(x+1)+' 列');overlay22(0,b.start,w,b.size,'第 '+(y+1)+' 行','row22');
 text='第 '+(x+1)+' 列宽 '+px(a.size)+'，第 '+(y+1)+' 行高 '+px(b.size)+'。交叉处是一个单元格。'
 }
 if(layer22===4){
 const a=xs[x],b=ys[y];overlay22(a.start,b.start,a.size,b.size,'单元格','area22');
 text='第 '+(y+1)+' 行 × 第 '+(x+1)+' 列，尺寸 '+px(a.size)+' × '+px(b.size)+'。'
 }
 if(layer22===5&&q){
 const a=bounds(q,xs,ys);overlay22(a.left,a.top,a.width,a.height,'区域 '+num(i+1),'area22');
 text=positionNote(q)+' 共 '+((q[2]-q[0]+1)*(q[3]-q[1]+1))+' 个单元格。'
 }
 $('#layerTip22').textContent=text
}
function layers22Set(k){
 layer22=k;locked22=null;clean22();
 $('#anatomy').setAttribute('aria-expanded',k>=0);
 $('#layers22').hidden=k<0;
 view.classList.toggle('learning22',k>=0);
 if(k>=0){
 all('[data-layer]').forEach(b=>b.classList.toggle('on',+b.dataset.layer===k));
 if(look||painting){setLook(0);painting=false;render()}else paintLayer22()
 }
}
$('#layers22').innerHTML=layerTitles.map((s,j)=>'<button data-layer="'+j+'">'+s+'</button>').join('')+'<button data-layer="-1" aria-label="关闭结构演示">✕</button><div id="layerTip22"></div>';
$('#anatomy').onclick=()=>layers22Set(layer22<0?0:-1);
$('#layers22').onclick=e=>{if(e.target.dataset.layer)layers22Set(+e.target.dataset.layer)};
function release22(){
 locked22=null;clean22();
 if(['CSS','full'].includes(tab))explainLine(C,state.c[C])
}
$('#source').onmouseover=null;
document.addEventListener('pointerover',e=>{
 if(locked22||layer22>=0||$('dialog').open||document.body.classList.contains('studioMode'))return;
 const target=e.target.closest('.decl,#controls .field,#controls .track,#controls [data-p],#controls [data-index],#view .tile[data-index],#view .rail,#view [data-guideaxis],#legend button');
 if(!target)return;
 const d=target.dataset;
 if(d.key21)return connect22(d.key21,+d.owner);
 if(d.index!==undefined){const i=+d.index;return connect22(state.items[i]?.style[X]!=='auto'?X:Y,i,'canvas')}
 const p=d.p||target.querySelector('[data-key]')?.dataset.key||target.querySelector('[data-align]')?.dataset.align||(d.toggle==='pad23'?'padding':d.toggle==='gap'?'gap':d.line||d.guideaxis?(+(d.axis??d.guideaxis)?T:C):null);
 if(p)connect22(p,target.closest('#right')?sel[0]:-1,'control')
});
document.addEventListener('pointerout',e=>{
 if(!locked22&&layer22<0&&e.target.closest('.decl,#controls .field,#controls .track,#controls [data-p],#controls [data-index],#view .tile,#view .rail,#view [data-guideaxis],#legend button'))clean22()
});
view.addEventListener('pointermove',e=>{
 if(layer22<0||brush||motion||drag)return;
 inspector.hidden=true;
 const [x,y]=cellAt(e),tile=e.target.closest('.tile[data-index]');
 paintLayer22(x,y,tile?+tile.dataset.index:sel[0])
});
document.addEventListener('click',e=>{
 const line=e.target.closest('.decl');
 if(line){
 const args=[line.dataset.key21,+line.dataset.owner,'code'];
 if(locked22&&locked22[0]===args[0]&&locked22[1]===args[1]&&!e.target.closest('.part23'))return release22();
 layers22Set(-1);
 if(args[1]>=0&&args[1]!==sel[0]){sel=[args[1]];render()}
 locked22=args;connect22(...args)
 }else if(e.target.closest('[data-look],[data-do=paint],[data-do=reset],[data-case21],[data-bank],[data-step21]'))layers22Set(-1);
},true);
document.addEventListener('pointerdown',e=>{if(locked22&&!e.target.closest('.decl'))release22()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){layers22Set(-1);release22()}});
desk22Select('why');lastCode='';render();
