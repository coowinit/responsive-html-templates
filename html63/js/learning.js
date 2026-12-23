'use strict';
let motion=read('motion21',true),pending21=null,hintLevel=0,holding=null,highlightTimer;
const main21=$('main'), hold=$('#hold');
for(const side of ['left','right']){
 const t=$('#'+side+'Toggle'),cl=side==='left'?'hideLeft':'hideRight';
 t.onclick=()=>{main21.classList.toggle(cl);t.setAttribute('aria-expanded',String(!main21.classList.contains(cl)))}
}
function paint21(v){return esc(v).replace(/(-?[\d.]+)(px|em|rem|%|vh|vw)?/g,(_,val,u)=>'<strong>'+val+'</strong>'+(u?'<sup>'+u+'</sup>':''))}
function pulse21(){
 if(!pending21)return;
 const {p,i}=pending21;pending21=null;
 const el=$((i<0?'#left':'#right')+' [data-key="'+p+'"]')||$('[data-p="'+p+'"].on');
 if(!el||layer||sliding)return;
 connect(el);clearTimeout(highlightTimer);
 highlightTimer=setTimeout(()=>{if(!lock&&!layer)clearMark()},1500)
}
function breakdown(){
 const el=$('#splitFlex');el.hidden=!short||!['CSS','full'].includes(tab);if(el.hidden)return;
 const s=selected().style;
 el.innerHTML='<div class="row"><b>子项 '+num(sel[0]+1)+' · flex 拆解</b><span class="push"></span><button id="longhand">切回长写</button></div><div class="parts">'+[G,S,B].map((k,i)=>'<button data-jump="'+k+'">'+k+'<strong>'+esc(s[k])+'</strong>'+['放大系数','收缩系数','主轴基准'][i]+'</button>').join('')+'</div><div class="row">'+['1','auto','none','initial','0 0 200px'].map(v=>'<button data-flex="'+v+'">'+v+'</button>').join('')+'</div><small>'+(s[B]==='0%'?'0% 在主轴尺寸不确定时可能按内容计算，0px 则始终为零。':'点击简写试用，作用于所选子项。')+'</small>';
 $('#longhand').onclick=()=>runTool('short')
}
function mathView(){
 if(state.c.display==='block')return '请将容器设为 flex，再查看空间分配。';
 const {lines,gap,available,col}=layout;
 return lines.map((ids,j)=>{
 const {a,known,free,total}=calcLine(ids),grow=free>=0,weight=t=>grow?t.grow:t.shrink*t.base,sum=a.reduce((s,t)=>s+weight(t),0),gaps=gap*(ids.length-1);
 const reliable=known&&a.every(t=>Math.abs(t.actual-t.base-(sum?free*weight(t)/sum:0))<.04);
 const table='<table><tr><th>子项</th><th>基准</th><th>变化</th><th>实测 px</th></tr>'+a.map(t=>'<tr><td>'+num(t.i+1)+'</td><td>'+(known?t.base:'—')+'</td><td>'+(known?(t.actual>t.base?'+':'')+fmt(t.actual-t.base):'—')+'</td><td>'+fmt(t.actual)+'</td></tr>').join('')+'</table>';
 let out='<article><b>弹性行 '+(j+1)+'　·　'+(col?'高度':'宽度')+' '+fmt(available)+'px</b>';
 if(!known)return out+'<p>基准受内容、百分比或边距影响，仅列浏览器实测尺寸。</p>'+table+'</article>';
 out+='<h4>01　'+(grow?'计算剩余空间':'计算空间缺口')+'</h4>可用 '+fmt(available)+' − 间距 '+fmt(gaps)+' − 基准 '+fmt(total)+'<br>= '+fmt(free)+'px';
 if(!reliable)return out+'<p>尺寸限制或系数之和不足 1 等因素可能影响分配。以下变化以实测为准。</p>'+table+'</article>';
 out+='<h4>02　'+(grow?'放大系数':'收缩系数 × 基准')+'分配</h4>';
 if(!sum||!free)out+=!free?'没有多余空间，也无需收缩。':grow?'没有放大权重，余量留给自动外边距或对齐。':'没有收缩权重，内容可能溢出。';
 else out+=a.map(t=>{const percent=100*weight(t)/sum;return '<div class="ratio">'+num(t.i+1)+'<span>'+(grow?t.grow:'('+t.shrink+' × '+t.base+')')+' / '+fmt(sum)+'</span><i><u style="width:'+percent+'%"></u></i>'+fmt(percent)+'%</div>'}).join('');
 return out+'<h4>03　基准加上变化量</h4>'+table+'<p>'+ (grow?'按比例分的是剩余空间。最终宽度或高度还包含原来的基准。':'基准越大，同一收缩系数对应的权重也越大。')+'</p></article>'
 }).join('')
}
function coach21(){
 const {lines,col,rev,wr,available,gap,rs}=layout,c=state.c,s=selected().style,dim=col?'height':'width',cross=col?'width':'height',idx=sel[0],line=lines.find(l=>l.includes(idx))||lines[0];
 const main=col?(rev?'↑':'↓'):(rev?'←':'→'),other=col?(wr?'←':'→'):(wr?'↑':'↓');
 if(c.display!=='block'&&guides.axes){const labels=all('#legend span');labels[0].textContent=main+' 主轴';labels[1].textContent=other+' 交叉轴'}
 if(infoTab!=='why')return;
 const show=(p,title,msg,trial)=>{$('#info').innerHTML='<button data-jump="'+p+'" class="try">试一试 ›</button><b>'+esc(title)+'</b><br>'+esc(msg)+' <span>'+esc(trial)+'</span>'};
 if(c.display==='block')return show('display','当前是普通块布局','弹性属性只对弹性容器生效。','切换为 flex。');
 const {a,known}=calcLine(line),t=a.find(v=>v.i===idx),delta=fmt(t.actual-t.base);
 const room=available-line.reduce((v,i)=>{const cs=getComputedStyle(layout.tiles[i]);return v+rs[i][dim]+n(cs[col?'marginTop':'marginLeft'])+n(cs[col?'marginBottom':'marginRight'])},0)-gap*(line.length-1);
 const autoIdx=line.find(i=>{const a=state.items[i].style.margin.split(/\s+/);if(col)return a[0]==='auto'||a[2]==='auto';return (a[1]||a[0])==='auto'||a[3]==='auto'});
 if(autoIdx!==undefined&&(lastKey===J||!lastKey))return show('margin','第 '+num(autoIdx+1)+' 项设有自动外边距','主轴上的 auto 外边距会先吸收正的余量。','选中该项并将 margin 改为 0。');
 if(c[W]!=='nowrap'&&(lastKey!==W||!wr)&&(drag||['width','height',W,B,R,K].includes(lastKey)||caption==='换行临界点')){
 const allRows=calcLine(state.items.map((_,i)=>i)),w=allRows.a[0].base,per=lines.map(l=>l.length).join(' / ');
 if(allRows.known&&w>0&&allRows.a.every(r=>r.base===w)&&state.items.every(o=>['min-width','max-width','min-height'].every(k=>o.style[k]===item[k]))&&c[col?R:K].endsWith('px')&&c[dim]!=='auto'){
 const count=Math.floor((available+gap)/(w+gap)),target=Math.min(count+1,rs.length),need=target*w+(target-1)*gap;
 return show(dim,'每行项数 '+per+'　·　内容区 '+fmt(available)+'px',target+' × '+w+' + '+(target-1)+' × '+gap+' = '+fmt(need)+'px。',count<rs.length?'再增加 '+fmt(need-available)+'px 可放下 '+target+' 项。':'全部放下了，缩至 '+fmt(need)+'px 以下观察换行。')
 }
 return show(W,'每行项数 '+per,'当前内容区 '+fmt(available)+'px，按实际排布显示。','拖动容器边界观察行数。')
 }
 if(lastKey===W&&c[W]==='wrap-reverse'&&!drag)return show(W,'交叉轴已反向 '+other,'第一条弹性行从交叉轴的新起点开始。','对比 wrap，观察行序。');
 if(lastKey===L&&c[W]==='nowrap')return show(W,'多行对齐为什么没变化？','nowrap 强制单行，align-content 不参与排布。','开启 wrap。');
 if(lastKey===L)return show(cross,'整组弹性行沿交叉轴 '+other+' 分布','开启换行时，即使只排出一行，align-content 也可分配交叉轴余量。','增大交叉轴尺寸试试。');
 if(lastKey===J&&room<.5)return show(G,'主轴没有可分配的余量','项目与间距已占满主轴。','检查 grow 或减小基准尺寸。');
 
 if(lastKey===dim&&lastScope==='item'&&s[B]!=='auto')return show(B,'主轴基准优先于 '+dim,'当前 flex-basis 为 '+s[B]+'。','改成 auto 比较差异。');
 if(lastKey===A&&s[Y]!=='auto')return show(Y,'选中项有自己的对齐规则','align-self 会覆盖容器的 align-items。','切回 auto 观察。');
 if(lastKey===A&&c[A]==='stretch'&&s[cross]!=='auto')return show(cross,'为什么色块没有拉伸？','选中项的 '+cross+' 是 '+s[cross]+'。','将交叉轴尺寸设为 auto。');
 if(known&&delta&&![D,J,A,W].includes(lastKey)){
 const grows=delta>0,key=grows?G:S,reason=grows?'分得剩余空间':'按系数 × 基准收缩';
 if((grows?t.grow:t.shrink)>0&&a.every(r=>['min-width','max-width','min-height'].every(k=>state.items[r.i].style[k]===item[k])))return show(key,'子项 '+num(idx+1)+'　'+t.base+'px → '+fmt(t.actual)+'px',reason+'，'+(grows?'增加':'减少')+Math.abs(delta)+'px。','将 '+key+' 改成 0 观察。')
 }
 if(course?.m==='quiz'&&!lastKey)return show([J,D,W,R,Y,G,B,W][course.i],'先观察，再动手',challenges[course.i][1],'完成后点击检查答案。');
 if(lastKey===W&&c[W]==='nowrap')return show(W,'为什么只排一行？','nowrap 禁止换行，空间不足时允许收缩的子项会变小。','改成 wrap。');
 if([G,S,B].includes(lastKey))return show(lastKey,'子项 '+num(idx+1)+' · '+lastKey+' = '+s[lastKey],help[lastKey],'尝试调整数值。');
 show(lastKey===J?A:J,'主轴 '+main+'　'+tr[c[D]]+'　·　交叉轴 '+other,'justify-content 沿主轴'+tr[c[J]]+'，align-items 沿交叉轴'+tr[c[A]]+'。',lastKey===J?'试试改变交叉轴对齐。':'试试两端对齐。')
}
function jump21(p){
 main21.classList.remove('hideLeft');layer='';unlock();
 const side=[G,S,B,Y,'order','margin'].includes(p)||([ 'width','height'].includes(p)&&lastKey===A)?'#right':'#left';
 const input=$(side+' [data-key="'+p+'"]')||$('[data-p="'+p+'"].on');
 if(!input)return;
 if(input.closest('.pro'))setMode(true);
 input.closest('details').open=true;input.scrollIntoView({block:'center'});input.focus({preventScroll:true});connect(input,true);setTimeout(()=>{if(lock===input&&input.isConnected)input.focus({preventScroll:true})},230);$('#layers').hidden=true;$('#view').dataset.axis=''
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-jump]');if(b)jump21(b.dataset.jump)});
document.addEventListener('change',e=>{if(e.target.id==='motion'){motion=e.target.checked;write('motion21',motion)}});
function before21(){
 if(holding||!past.length)return;$('#tip').hidden=true;
 holding=JSON.parse(past.at(-1)).state;
 $('#view').innerHTML=boxHTML(holding,true);measure();
 $('#info').innerHTML='<b>修改前 → 当前值</b>'+diffView();hold.classList.add('isHeld');$('#measure').textContent='正在查看修改前';$('#legend').textContent='预览上一步 · 右侧保留当前代码'
}
function after21(){if(!holding)return;holding=null;hold.classList.remove('isHeld');draw()}
hold.onpointerdown=e=>{hold.setPointerCapture(e.pointerId);before21()};
hold.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();before21()}};
hold.onkeyup=hold.onblur=after21;
for(const ev of ['pointerup','pointercancel','blur'])window.addEventListener(ev,after21);
const guideCases=[
 ['justify-content: center','把主轴改为 flex-end，观察上下位置是否改变。'],
 ['justify-content: space-between','切到 center，比较两端留白。'],
 ['margin-left: auto','选中登录项，清零 margin，观察它向谁靠近。'],
 ['flex: 1 1 0px','把第二项 grow 调到 2，比较三列宽度。'],
 ['flex-shrink: 0','缩小容器，观察侧栏是否保持 130px。'],
 ['flex-grow: 1','把中间项 grow 改为 0，看看余量去了哪里。'],
 ['flex-wrap: wrap','拖窄容器，再切换 nowrap，观察每行项数。'],
 ['align-items: stretch','切换 center，比较三张卡片的高度。'],
 ['margin-top: auto','调整容器高度，观察卡片内按钮与卡片底边的关系。'],
 ['flex-shrink: 0','缩小容器，观察图文中哪一项先变窄。'],
 ['flex-direction: column','把内容区 grow 设为 0，观察页脚位置。'],
 ['flex: 1 1 160px','缩窄容器，比较最后一行与首行的卡片宽度。']
];
function caseGuide(i){const [css,doIt]=guideCases[i];$('#feedback').innerHTML=esc(examples[i][1])+' <code>'+css+'</code>　'+doIt}
const answers21=[
 ['找出当前水平方向对应的轴。',J,'justify-content: center','整组沿主轴居中。'],
 ['观察红色箭头，目标是向下。',D,'flex-direction: column','主轴从上指向下。'],
 ['允许空间不足时另起一行。',W,'flex-wrap: wrap','空间足够时仍可保持一行。'],
 ['行距和列距相同，可以同步修改。','gap','gap: 20px','单值同时设置行列间距。'],
 ['选中第 2 项，其他项保持不同的对齐方式。',Y,'align-self: flex-end','单项覆盖容器的交叉轴对齐。'],
 ['中间项应分得两倍的剩余空间。',G,'第一、三项 flex-grow: 1，第二项 flex-grow: 2','比例只作用于余量。'],
 ['依次检查放大、收缩和基准。','flex','flex: 0 0 130px','第一项不参与伸缩。'],
 ['先开启换行，再全选三个子项。','flex-wrap 和 flex','容器 flex-wrap: wrap，子项 flex: 1 1 160px','各行独立分配空间。']
];
function quizHelp(){
 const [a,p,code,msg]=answers21[course.i];hintLevel=Math.min(3,hintLevel+1);
 $('#feedback').textContent=[a,'检查 '+p+' 属性。',code+'。'+msg][hintLevel-1];
 $('[data-act=help]').textContent=hintLevel===1?'进一步提示':'查看答案'
}
function quizResult(ok){
 const i=course.i,[a,p,code,msg]=answers21[i];
 $('#feedback').textContent=ok?'✓ '+code+'　'+msg:i===0?(state.c[D]!=='row'?'请先把主轴设为从左向右。':'align-items 控制交叉轴。要沿水平主轴居中，请调整 justify-content。'):a+' 检查 '+p+'。'
}
