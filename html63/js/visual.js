'use strict';
let layout,sliding=false,caption=savedCaption,layer='',infoTab='why',advanced=false,lock=null,short=false,previous='',focusKey=J,modeChanged=false;
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('fx2-'+k))??d}catch{return d}};
function write(k,v){try{localStorage.setItem('fx2-'+k,JSON.stringify(v));return true}catch{toast('本地保存失败，请导出 JSON');return false}}
const openGroups=read('panels',{}),axes=['主轴','交叉轴'],levels=all('[data-level]');
const svg=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="16" height="16" aria-hidden="true"><path d="'+path+'"/></svg>';
const resetIcon=svg('M4 4v6h6M4 10a8 8 0 1 1 1 6'),chev=svg('M6 9l6 6 6-6');
function setMode(on){
 advanced=on;document.body.classList.toggle('basic',!on);levels.forEach(b=>b.classList.toggle('on',+b.dataset.level===+on));write('level',on)
}
function details(id,name,keys,body,open=false,extra=false){
 return '<details data-group="'+id+'" class="'+(extra?'pro':'')+'" '+((openGroups[id]??open)?'open':'')+'><summary>'+svg(['M3 4h18v16H3z','M3 12h18l-5-5m5 5-5 5','M3 6h14a5 5 0 0 1 0 10H5l4-4m-4 4 4 4','M3 5v14m18-14v14M8 9h2v6H8zm6 0h2v6h-2z','M5 3h14M5 21h14M8 7h8v3H8zm0 7h8v3H8z','M3 5h18M3 12h18M3 19h18','M4 4v16M20 4v16M8 12h8','M4 5h16v14H4zM8 9h8v6H8z','M3 12h18m-5-5 5 5-5 5M8 7l-5 5 5 5','M5 5h14M5 12h10M5 19h6','M3 4h18v16H3zM7 8h10v8H7z'][id])+name+'<button data-reset="'+keys.join(',')+'" title="重置此组" aria-label="重置'+name+'">'+resetIcon+'</button><span class="arrow23">'+chev+'</span></summary>'+body+'</details>'
}
$('#controls').addEventListener('toggle',e=>{if(e.target.isConnected&&e.target.matches('details')){openGroups[e.target.dataset.group]=e.target.open;write('panels',openGroups)}},true);
function buildPanel(){
 const col=state.c[D].startsWith('column'),s=selected().style;
 names[J]='主轴 · '+(col?'垂直':'水平');names[A]='交叉轴 · '+(col?'水平':'垂直');
 const fields=(keys,obj)=>keys.map(k=>field(k,obj)).join('');
 const basic=['display','width','height','padding','min-width','max-width','border','box-sizing'];
 $('#left').innerHTML='<h2>容器属性<small>Container</small></h2>'+details(0,'基础布局 · Box',basic,fields(basic.slice(0,4),state.c)+'<div class="pro">'+fields(basic.slice(4),state.c)+'</div>')+
 [D,W,J,A,L].map((p,i)=>details(i+1,['排列方向','换行方式','主轴对齐','交叉轴对齐','多行对齐'][i],[p],group(p),i<4,i===4)).join('')+
 details(6,'元素间距 · Gap',[R,K],'<label class="mut"><input type="checkbox" id="link" '+(linked?'checked':'')+'>同步行列间距</label>'+[R,K].map((p,i)=>'<label class="field">'+(i?'列距':'行距')+'<input type="range" min="0" max="100" data-slide="'+p+'" value="'+n(state.c[p])+'"><input aria-label="'+p+'" data-key="'+p+'" value="'+esc(state.c[p])+'"></label>').join(''),true);
 const limits=['margin','padding','min-width','min-height','max-width'];
 $('#right').innerHTML='<h2>子元素属性<small>已选 '+sel.map(i=>num(i+1)).join("、")+'</small></h2><div class="row"><small>Ctrl / ⌘ 点击多选</small><span class="push"></span><button data-do="all">全选</button></div><div class="chips">'+state.items.map((o,i)=>'<button data-index="'+i+'" class="'+(sel.includes(i)?'sel':'')+'" style="--c:'+colors[i%7]+'">'+num(i+1)+'</button>').join('')+'</div>'+
 details(7,'基础尺寸 · Size',['width','height'],(sel.length===1?'<label class="field">内容<input id="label" maxlength="60" value="'+esc(selected().label)+'"></label>':'<small>批量编辑 '+sel.length+' 项</small>')+fields(['width','height'],s),true)+
 details(8,'弹性伸缩 · Flex',[G,S,B],[G,S,B].map(k=>field(k,s,k)).join('')+'<label class="field">flex 简写<input id="shortInput" value="'+esc([s[G],s[S],s[B]].join(' '))+'"></label><div class="quick">'+['1','auto','none','initial','1 1 0','0 0 200px','1 1 auto'].map(v=>'<button data-flex="'+v+'">'+v+'</button>').join('')+'</div>',true,true)+
 details(9,'对齐与排序',[Y,'order'],field(Y,s,Y)+field('order',s,'order'),false,true)+details(10,'间距与限制',limits,fields(limits,s),false,true)+
 '<button class="wide" data-do="applyAll">应用到全部子项</button><button class="wide" data-do="restore">重置所选子项</button>';
 for(const el of all('#right [data-key],#label')){
 const hint=document.createElement('small');hint.className='desc';hint.textContent=helpText[el.dataset.key]||'修改色块文字，回车确认。';el.closest('label').after(hint)
 }
 for(const el of all('#controls [data-key]')){
 const b=document.createElement('button');b.innerHTML=resetIcon;b.className='one';b.title='恢复 '+el.dataset.key;
 b.onclick=e=>{e.stopPropagation();e.preventDefault();resetFields([el.dataset.key],!!el.closest('#right'))};el.closest('label').append(b)
 }
}
function resetFields(keys,right){
 for(const k of keys)if(right)sel.forEach(i=>state.items[i].style[k]=baseline.items[i]?.style[k]??item[k]);else state.c[k]=baseline.c[k];
 linked=state.c[R]===state.c[K];lastKey='';render()
}
function parseFlex(v){
 if(v.trim()==='initial')return {[G]:'0',[S]:'1',[B]:'auto'};
 const temp=document.createElement('div').style;
 if(!/^[\w. %+\-]+$/.test(v)||/inherit|revert|unset/i.test(v))throw Error('请检查 flex 的值');
 temp.flex=v;
 if(!temp.flexGrow||!valid(B,temp.flexBasis))throw Error('请输入有效的 flex 简写，例如 1 1 0px');
 return {[G]:temp.flexGrow,[S]:temp.flexShrink,[B]:temp.flexBasis}
}
function applyFlex(v){try{const triple=parseFlex(v);sel.forEach(i=>Object.assign(state.items[i].style,triple));lastKey=G;lesson='';short=true;tab='CSS';pending21={p:G,i:sel[0]};render()}catch(e){toast(e.message);panel();syncMenus()}}
const help={...helpText,display:'flex 让直接子元素参与弹性布局。',[D]:'排列方向决定主轴，起点可能在右边或下方。',[W]:'wrap 允许换行，wrap-reverse 还会翻转交叉轴。',[J]:'把伸缩和自动外边距处理后剩下的主轴空间分给间隙。',[A]:'控制每一行内子项沿交叉轴如何对齐。',[L]:'控制可换行容器中整组弹性行在交叉轴上的分布。',gap:'只在相邻项目或行之间留空，双值先行距后列距。',[R]:'行间距作用在垂直方向。',[K]:'列间距作用在水平方向。',flex:'三个参数依次表示放大系数、收缩系数、主轴基准尺寸。',border:'容器边框。','box-sizing':'border-box 使设置的宽高包含内边距和边框。'};
const tr={row:'从左向右','row-reverse':'从右向左',column:'从上向下','column-reverse':'从下向上',nowrap:'单行排列',wrap:'允许换行','wrap-reverse':'反向换行',center:'居中','flex-start':'靠近起点','flex-end':'靠近终点',stretch:'拉伸',baseline:'基线对齐','space-between':'两端对齐','space-around':'每项两侧等距','space-evenly':'所有空隙相等',auto:'自动'};
function remark(k,v){
 if(k==='flex'){const t=parseFlex(v);return '放大 '+t[G]+'，收缩 '+t[S]+'，基准 '+t[B]}
 if(k==='display')return v==='block'?'普通块布局':'建立弹性容器';
 if(k==='gap')return '行列间距 '+v;
 return ({[G]:'放大系数',[S]:'收缩系数',[B]:'主轴基准',[Y]:'单项对齐'}[k]||names[k]||k)+' · '+(tr[v]||v)
}
const block2=(name,o)=>name+' {\n'+Object.entries(o).map(([k,v])=>'  '+k+': '+v+';').join('\n')+'\n}';
function generate(full){
 const c=state.c,o=full?{...c}:{display:c.display,[D]:c[D],[W]:c[W],[J]:c[J],[A]:c[A]};
 if(!full){
 if(c[R]===c[K])o.gap=c[R];else{o[R]=c[R];o[K]=c[K]}
 for(const k in c)if(![R,K].includes(k)&&c[k]!==base[k])o[k]=c[k]
 }
 const styles=state.items.map(({style:s},i)=>{
 const r={};for(const k in s)if(full||![G,S,B,Y,'order','margin','padding','min-width','max-width','min-height','display'].includes(k)||s[k]!==item[k])r[k]=s[k];
 if(!full&&caption==="自由实验"&&s[B]==='auto'&&s[G]==='0'&&s[S]==='1')for(const dim of ["width","height"])if(s[dim]===fresh().items[i]?.style[dim])delete r[dim]
 if(short){for(const k of [G,S,B])delete r[k];r.flex=[s[G],s[S],s[B]].join(' ')}
 return r
 });
 const common={};for(const k in styles[0])if(styles.every(s=>s[k]===styles[0][k]))common[k]=styles[0][k];
 const blocks=[block2('.container',o)];if(Object.keys(common).length)blocks.push(block2('.item',common));
 styles.forEach((s,i)=>{const diff=Object.fromEntries(Object.entries(s).filter(([k])=>!(k in common)));if(Object.keys(diff).length)blocks.push(block2('.item:nth-child('+(i+1)+')',diff))});
 return blocks.join('\n\n')
}
function codeText(){return tab==='HTML'?html():generate(tab==='full')}
function annotated(){return codeText().split('\n').map(l=>{const m=l.match(/^  ([\w-]+): (.*);$/);return m?'  /* '+remark(m[1],m[2])+' */\n'+l:l}).join('\n')}
function copyMenu(){
 if(tab==='HTML')return copy();modal('复制 CSS','<button class="primary" id="pure">复制纯净代码</button> <button class="soft" id="notes">复制带注释的代码</button>');
 const pieces=generate(true).split('\n\n');
 for(const [label,value] of [['仅容器',pieces[0]],['仅子元素',pieces.slice(1).join('\n\n')]]){
 const btn=document.createElement('button');btn.textContent=label;btn.onclick=()=>{$('dialog').close();copy(value)};$('#content').append(btn)}
 for(const id of ['pure','notes'])$('#'+id).onclick=()=>{$('dialog').close();copy(id==='pure'?codeText():annotated())}
}
function explainKey(p,v,part){
 focusKey=p;
 let note=help[p]||'观察画布中这个属性对应的布局变化。';
 if(p==='flex'&&v){const a=parseFlex(v),k=[G,S,B][part];note=k?k+' = '+a[k]+'。'+help[k]:'展开为 '+[a[G],a[S],a[B]].join(' / ')+'。'+note}
 $('#explain21').innerHTML='<b>'+esc(p)+'</b><p>'+esc(note)+'</p><small>'+(lock?'已锁定 · Esc 解除':'点击属性锁定 · 核心 CSS 省略示例宽高')+'</small>'
}
let prevMap={};
function showCode(){
 breakdown();
 all('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
 const src=$('#source'),editable=['CSS','full'].includes(tab);
 $('#explain21').hidden=!editable;$('[data-do=edit]').hidden=!editable;$('[data-do=copy]').hidden=!editable&&tab!=='HTML';
 $('#short').classList.toggle('on',short);
 if(!editable){
 previous='';
 src.innerHTML=tab==='calc'?mathView():tab==='guide'?Object.entries(help).map(([p,s])=>'<p><b>'+p+'</b><br>'+s+'</p>').join(''):'<pre>'+esc(html())+'</pre>';return
 }
 const txt=codeText(),comments=$('#comments').checked;
 if(previous===txt)return;
 let owner=-1,map={},change;
 src.innerHTML='<pre>'+txt.split('\n').map((l,i)=>{
 if(l.startsWith('.'))owner=l.startsWith('.container')?-1:l.startsWith('.item ')?-2:+l.match(/\d+/)[0]-1;
 const m=l.match(/^  ([\w-]+): (.*);$/),id='<i>'+num(i+1)+'</i>';
 if(!m)return (l.startsWith('.item')?'<span class="rule21"></span>':'')+id+'<b>'+esc(l)+'</b>';
 const [,p,v]=m,key=owner+' '+p;map[key]=v;
 const changed=previous&&prevMap[key]!==v;if(changed&&!change)change=[p,v];
 const val=p==='flex'?v.split(' ').map((x,j)=>'<u data-part="'+j+'">'+esc(x)+'</u>').join(' '):paint21(v);
 return (comments?'<small class="comment">/* '+esc(remark(p,v))+' */</small>':'')+'<span class="decl '+(changed?'flash':'')+'" data-prop="'+p+'" data-owner="'+owner+'" data-value="'+esc(v)+'" tabindex="0">'+id+'  <em>'+p+'</em>: <span>'+val+'</span>;</span>'
 }).join('\n')+'</pre>';
 previous=txt;prevMap=map;explainKey(...(change||[lastKey||D,state.c[lastKey||D]]));
 const line=src.querySelector('.flash');if(line)src.scrollTop=Math.max(0,line.offsetTop-65)
}
function calcLine(ids){
 const {col,rs,gap,available}=layout,dim=col?'height':'width',a=ids.map(i=>{
 const s=state.items[i].style,txt=s[B]==='auto'?s[dim]:s[B],known=/^[\d.]+px$/.test(txt)&&/^0(px)?$/.test(s.margin)&&/^0(px)?$/.test(s.padding);
 return {i,base:known?n(txt):null,actual:rs[i][dim],grow:n(s[G]),shrink:n(s[S])}
 });
 const known=a.every(o=>o.base!==null),total=a.reduce((t,o)=>t+o.base,0),free=available-gap*(ids.length-1)-total;
 return {a,known,total,free}
}
const fmt=v=>Math.round(v*100)/100;
function issues(){
 const {lines,available,gap,col,rs}=layout,c=state.c,s=selected().style,dim=col?'height':'width',a=[],add=(x,y)=>a.push([x,y]);
 if(c.display==='block')return [['为什么弹性属性没生效？','当前容器为 block，改为 flex 后再试。']];
 if(c[W]==='nowrap'&&lastKey===L)add('为什么多行对齐没变化？','nowrap 强制单行排列，align-content 无法分配多行空间。');
 if(c[A]==='stretch'&&s[col?'width':'height']!=='auto')add('为什么没有拉伸？','选中项设置了固定交叉轴尺寸。尝试改为 auto，并检查 align-self。');
 if(s.margin.includes('auto'))add('为什么子项被推到另一端？','自动外边距先吸收对应方向的可用空间，再进行对齐。');
 if(s[B]!=='auto')add('为什么指定的'+(col?'高度':'宽度')+'不生效？','flex-basis 为 '+s[B]+'，优先作为主轴基准。切换 auto 可观察差别。');
 const line=lines.find(t=>t.includes(sel[0]))||lines[0],{a:rows,free,known}=calcLine(line);
 if(known){
 const t=rows.find(r=>r.i===sel[0]),delta=t?fmt(t.actual-t.base):0;
 if(delta&&state.items.every(o=>['min-width','min-height','max-width'].every(k=>o.style[k]===item[k])))add('第 '+num(sel[0]+1)+' 项为什么'+(delta>0?'变大':'变小')+'？','基准 '+t.base+'px，实测 '+fmt(t.actual)+'px。'+(delta>0?'按 grow 分配剩余空间，增加 ':'按 shrink × 基准尺寸加权收缩，减少 ')+Math.abs(delta)+'px。');
 if(rows.some(t=>t.grow)&&new Set(rows.map(t=>t.base)).size>1)add('为什么相同的 grow 不一定等宽？','grow 分配额外空间，原始基准尺寸可能不同。');
 if(rows.reduce((a,t)=>a+t.actual,0)+gap*(rows.length-1)>=available-.5)add('为什么主轴对齐没变化？','本行没有剩余空间。先减小子项基准或关闭放大。');
 if(c[W]!=='nowrap'&&rows[0].base>0&&calcLine(rs.map((_,i)=>i)).a.every(r=>r.base===rows[0].base)&&state.items.every(o=>['min-width','max-width','min-height'].every(k=>o.style[k]===item[k]))&&c[col?R:K].endsWith('px')&&c[dim]!=='auto'){
 const width=rows[0].base,cap=Math.max(0,Math.floor((available+gap)/(width+gap)));
 a.unshift(['何时能再放一项？','主轴内容区 '+fmt(available)+'px，每项基准 '+width+'px，间距 '+fmt(gap)+'px。可放约 '+cap+' 项，再放一项需 '+fmt((cap+1)*width+cap*gap)+'px。'])
 }}
 if(lines.length>1&&state.items.some(o=>n(o.style[G])))add('为什么最后一行变宽？','每行独立计算剩余空间，末行项目较少时每项可能分到更多。');
 if(state.items.some((o,i)=>layout.tiles[i].scrollWidth>layout.tiles[i].clientWidth+1))add('为什么文字放不下？','检查内容、最小宽度与收缩系数。长文本可尝试 min-width: 0 和允许断行。');
 if(c[W]==='nowrap')add('为什么元素一直在一行？','nowrap 强制维持一条弹性行。空间不足时，允许收缩的元素会先变小。');
 add('主轴现在朝哪里？',tr[c[D]]+'。justify-content 控制'+(col?'垂直':'水平')+'主轴，align-items 控制'+(col?'水平':'垂直')+'交叉轴。');
 return a
}
const structures=['容器','子项','主轴','交叉轴','弹性行','剩余空间','基准尺寸'];
function report(){
 const {col,rev,wr,lines,rs,available}=layout;
 $('#caption').textContent=caption;
 $('#layers').hidden=!layer;
 if(layer)$('#layers').innerHTML=structures.map((v,i)=>'<button class="'+(layer===v?'on':'')+'" data-layer="'+i+'">'+v+'</button>').join('')+'<button data-act="layers">✕</button>';
 $('#legend').insertAdjacentHTML('beforeend','<span>'+lines.length+' 条弹性行</span><button data-toggle="pad" style="--sample:#f1a129" aria-pressed="'+guides.pad+'">内边距</button>');
 const q=rs[sel[0]],s=selected().style;
 const desc=['容器的直接子元素参与排布，主轴内容区为 '+px(available)+'。','点击色块选择项目。每个子项可以单独设置伸缩与对齐。','主轴'+tr[state.c[D]]+'，justify-content 分配主轴余量。','交叉轴'+(col?(wr?'从右向左':'从左向右'):(wr?'从下向上':'从上向下'))+'，align-items 控制行内对齐。','当前共 '+lines.length+' 条弹性行，每行独立分配空间。','绿色表示伸缩和外边距处理后可用于对齐的空间。','绿色斜纹表示增加量，红色标签表示缩减量。复杂尺寸请查看空间计算。'];
 if(layer)$('#hint').textContent=desc[structures.indexOf(layer)];
 $('#view').dataset.axis=layer==='主轴'?'main':layer==='交叉轴'?'cross':'';
 if(layer)highlight(layer,sel[0]);
 all('[data-info]').forEach(b=>b.classList.toggle('on',b.dataset.info===infoTab));
 
 $('#info').innerHTML=infoTab==='diff'?diffView():infoTab==='item'?'<b>子项 '+num(sel[0]+1)+' · '+esc(selected().label)+'</b>　'+px(q.width)+' × '+px(q.height)+'<br>flex: '+esc([s[G],s[S],s[B]].join(' '))+'　·　order: '+s.order+'　·　align-self: '+s[Y]:'';
 coach21();
}
function mark(x,y,w,h,cl='',label=''){
 const el=document.createElement('i');el.className='mark '+cl;Object.assign(el.style,{left:x+'px',top:y+'px',width:Math.max(0,w)+'px',height:Math.max(0,h)+'px'});el.textContent=label;layout.over.append(el)
}
function clearMark(){all('.mark').forEach(e=>e.remove());all('.hot').forEach(e=>e.classList.remove('hot'));$('#view').dataset.focus=''}
function highlight(k,idx){
 const {col,rev,r,rs,lines,box}=layout;
 const fit=(q,cl='',label='')=>mark(q.left-r.left,q.top-r.top,q.width,q.height,cl,label);
 if(state.c.display==='block'&&k!=='display')return;
 if(k==='弹性行'||k===W||k===L){lines.forEach((ids,j)=>{const a=ids.map(i=>rs[i]),lo=Math.min(...a.map(q=>col?q.left:q.top)),hi=Math.max(...a.map(q=>col?q.right:q.bottom));col?mark(lo-r.left,0,hi-lo,r.height,'line','列 '+(j+1)):mark(0,lo-r.top,r.width,hi-lo,'line','行 '+(j+1))});return}
 if(k==='基准尺寸'||[G,S,B,'flex'].includes(k)){
 for(const ids of lines)for(const t of calcLine(ids).a){
 const q=rs[t.i],base=t.base;if(base===null){fit(q,'outlineFx');continue}
 const len=Math.abs(t.actual-base),start=(col?q.top-r.top:q.left-r.left)+(rev?t.actual-base:0),z=start+(rev?Math.min(0,base-t.actual):Math.min(base,t.actual));
 const bar=(a,b,cl)=>col?mark(q.left-r.left+5,a,q.width-10,b,cl):mark(a,q.top-r.top+5,b,q.height-10,cl);
 if(len>.5&&t.actual>base)bar(z,len,'positive');
 if(t.actual<base-.5){fit(q,'loss','−'+Math.round(len)+'px')}else bar(start,base,'outlineFx')
 }return}
 if(k==='容器'||k==='display')mark(0,0,r.width,r.height,'line');
 else if(k==='子项'||k==='order')rs.forEach((q,i)=>fit(q,'line',k==='order'?'顺序 '+state.items[i].style.order:num(i+1)));
 else if([D,J,A,'gap',K,R,'padding'].includes(k)&&idx===-1){
 $('#view').dataset.focus=k===A?'cross':k===D||k===J?'main':'gap';
 if(k==='padding'){const cs=getComputedStyle(box);const el=document.createElement('i');el.className='mark';el.style.cssText='inset:0;border:solid #ffad3555;border-width:'+cs.padding;layout.over.append(el)}
 }else if(rs[idx]&& !['主轴','交叉轴','剩余空间'].includes(k))fit(rs[idx],'line')
}
function unlock(){lock=null;clearMark();if(layer&&layout)highlight(layer,sel[0])}
function connect(el,pin=false){
 if(pin&&layer){layer='';$('#layers').hidden=true;$('#view').dataset.axis=''}
 if(!el||!layout||holding||layer||$('dialog').open||(!pin&&lock))return;
 const d=el.dataset,from=el.closest('#source'),tile=d.index!==undefined;
 let i=tile?+d.index:from?+d.owner:el.closest('#right')?sel[0]:-1;
 let p=tile?'flex':d.prop||d.p||d.key||d.slide||d.toggle||(el.id==='shortInput'?'flex':null);
 if(!p)return;
 if(pin&&lock===el){unlock();return}
 if(pin){$('main').classList.remove('hideLeft');lock=el;if(i>=0&&i!==sel[0]){sel=[i];render()}}
 clearMark();
 const keys=p==='flex'?[G,S,B,'flex']:p==='gap'?[K,R,'gap']:[p,...([G,S,B].includes(p)?['flex']:[K,R].includes(p)?['gap']:[])];
 const field=all((i===-1?'#left':'#right')+' [data-key],#left [data-p].on').filter(b=>keys.includes(b.dataset.key||b.dataset.p));
 for(const f of field){
 const group=f.closest('details');if(pin&&group){if(f.closest('.pro'))setMode(true);group.open=true}
 (group&&!group.open?group.querySelector('summary'):f.closest('.field,.choice')||f).classList.add('hot')
 }
 if(pin&&field[0]){
 const focus=field[0];
 if(innerWidth<=950)requestAnimationFrame(()=>focus.scrollIntoView({block:'center'}));
 else $('#controls').scrollTop+=rect(focus).top-rect($('#controls')).top-140;
 }
 if(i>=0)$('#right [data-index="'+i+'"]')?.classList.add('hot');
 const lines=all('.decl').filter(b=>keys.includes(b.dataset.prop)&&(+b.dataset.owner===i||i>=0&&b.dataset.owner==='-2'));
 for(const b of lines)b.classList.add('hot');
 if(!from&&lines[0]){const y=lines[0].offsetTop,src=$('#source');if(y<src.scrollTop||y>src.scrollTop+src.clientHeight-40)src.scrollTop=y-50}
 if(tab==='CSS'||tab==='full')explainKey(p,d.value||(p==='flex'?[G,S,B].map(k=>selected().style[k]).join(' '):''),null);
 if(tile)highlight('tile',i);else highlight(p,i<0&&i!==-1?sel[0]:i)
}
const hoverTargets='.decl,#controls [data-key],#controls [data-p],#shortInput,[data-slide],.tile[data-index],.chips button,[data-toggle]';
document.addEventListener('pointerover',e=>{connect(e.target.closest(hoverTargets));const part=e.target.closest('[data-part]');if(part&&!lock)explainKey('flex',part.parentElement.parentElement.dataset.value,+part.dataset.part)});
document.addEventListener('pointerout',e=>{if(!lock&&!layer&&e.target.closest(hoverTargets))clearMark()});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.decl')&&lock)unlock()},true);
document.addEventListener('click',e=>{
 const line=e.target.closest('.decl');if(line){connect(line,true);if(e.target.dataset.part)explainKey('flex',line.dataset.value,+e.target.dataset.part)}
});
$('#view').addEventListener('pointermove',e=>{
 const b=e.target.closest('.tile[data-index]'),tip=$('#tip');if(!b||drag||holding){tip.hidden=true;return}
 const i=+b.dataset.index,s=state.items[i].style,q=layout.rs[i];tip.textContent='子项 '+num(i+1)+'　'+px(q.width)+' × '+px(q.height)+'\nflex: '+s[G]+' '+s[S]+' '+s[B]+'　order: '+s.order;tip.hidden=false;tip.style.left=Math.max(3,Math.min(innerWidth-tip.offsetWidth-8,e.clientX+14))+'px';tip.style.top=Math.min(innerHeight-tip.offsetHeight-8,e.clientY+15)+'px'
});
$('#view').onpointerleave=()=>$('#tip').hidden=true;
