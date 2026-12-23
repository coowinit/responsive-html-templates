// V2.3 — 使用原实验室的状态、代码和浏览器实测轨道。
window.baseline23??=fresh();
const paths23={
 undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',redo:'M15 5l6 6-6 6M21 11H10a6 6 0 0 0-6 6v2',
 add:'M5 12h14M12 5v14',duplicate:'M9 9h12v12H9zM5 15H3V3h12v2',remove:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 guides:'M3 8h18M3 16h18M8 3v18M16 3v18',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
 paint:'M4 8V4h4m4 0h3m4 0h1v4M4 12v3m0 4v1h4m4 0h3m5-8v3m-9-4 10 5-4 1-1 4Z',
 export:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',reset:'M4 4v6h6M4 10a8 8 0 1 1 1 6',
 play:'M7 4 20 12 7 20Z', ruler:'M3 6h18v12H3zM7 6v6m5-6v4m5-4v6',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'
};
function icon23(k){return '<svg class="icon23" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths23[k]+'"/></svg>'}
for(const [a,label] of Object.entries({undo:'',redo:'',add:'添加元素',duplicate:'复制',remove:'删除',guides:'辅助线',expand:'',reset:'重置',export:'导出 HTML'})){
 const b=$('[data-do="'+a+'"]');b.innerHTML=icon23(a)+label;
 if(!label)b.setAttribute('aria-label',b.title);
}
$('#start23').innerHTML=icon23('play')+'一分钟入门';
$('#compare23').innerHTML=icon23('ruler')+'尺寸单位';
$('#anatomy').innerHTML=icon23('book')+'认识网格';
$('#line23 input').onchange=e=>$('#source').classList.toggle('hideLines23',!e.target.checked);
$('#left').addEventListener('toggle',e=>{
 if(!e.target.matches('details[data-group]')||!e.target.isConnected)return;
 groups[e.target.dataset.group]=e.target.open;
 try{localStorage.setItem('groups23',JSON.stringify(groups))}catch{}
},true);
function refinePanel23(){
 $('[data-do=paint]').innerHTML=icon23('paint')+(painting?'退出拖选':'拖选定位');
 for(const input of all('#controls [data-key]')){
 const label=input.closest('label');if(!label)continue;
 const b=document.createElement('button');b.type='button';b.className='one23';b.innerHTML=icon23('reset');b.title='恢复 '+input.dataset.key;b.setAttribute('aria-label',b.title);
 label.classList.add('canReset23');label.append(b);
 b.onclick=e=>{
 e.preventDefault();e.stopPropagation();
 const p=input.dataset.key;
 if(input.closest('#right'))sel.forEach(i=>state.items[i].style[p]=baseline23.items[i]?.style[p]??item[p]);
 else state.c[p]=baseline23.c[p];
 linked=state.c[R]===state.c[K];lesson='已恢复 '+p+'，可撤销。';render()
 }
 }
}
function refresh23(){
 all('.spacing23').forEach(el=>el.remove());
 if(sliding&&geometry){
 const {box}=geometry;
 const badge=document.createElement('b');badge.className='spacing23';
 badge.textContent='行距 '+state.c[R]+' · 列距 '+state.c[K];geometry.over.append(badge)
 }
 for(const b of all('.one23')){
 const inp=b.parentElement.querySelector('[data-key]'),k=inp.dataset.key;
 b.hidden=b.closest('#right')?sel.every(i=>state.items[i].style[k]===(baseline23.items[i]?.style[k]??item[k])):state.c[k]===baseline23.c[k]
 }
}
function dragNote23(u,v,m,k){
 const overlap=geometry.loc.some((q,i)=>i!==sel[0]&&state.items[i].style[X]!=='auto'&&state.items[i].style[Y]!=='auto'&&fits(q,[u,v,m,k]));
 $('#insight').innerHTML='<b>第 '+num(sel[0]+1)+' 项</b>　列线 '+(u+1)+' → '+(m+2)+'　行线 '+(v+1)+' → '+(k+2)+'　共 '+((m-u+1)*(k-v+1))+' 格<p>'+(overlap?'注意，目标范围内有已定位的元素。':'跨 '+(m-u+1)+' 列 × '+(k-v+1)+' 行，自动排布的元素会重新寻找位置。')+'</p>'
}
function padding23(force=false){
 if(!geometry||look||(!guides.pad23&&!force))return;
 const {box,over}=geometry,cs=getComputedStyle(box);
 over.querySelectorAll('.pad23').forEach(el=>el.remove());
 const frame=document.createElement('i');frame.className='pad23'+(force&&!guides.pad23?' glow22':'');
 frame.style.borderWidth=['Top','Right','Bottom','Left'].map(side=>cs['padding'+side]).join(' ');
 over.append(frame)
}
const source23=$('#source');
function value23(p,v){
 let j=0;
 return v.split(/(auto-fit|auto-fill|repeat|minmax|span|auto|-?(?:\d*\.)?\d+(?:fr|px|%|rem|vw)?)/g).map((s,i)=>i%2?'<span role="button" tabindex="0" class="part23" data-part="'+(j++)+'">'+esc(s)+'</span>':esc(s)).join('')
}
function desc23(part){
 const line=part.closest('.decl'),p=line.dataset.key21,v=line.dataset.val21,t=part.textContent,j=+part.dataset.part;
 const axis=p===T||p===Y?'行':'列',prev=v.slice(0,[...v.matchAll(/auto-fit|auto-fill|repeat|minmax|span|auto|-?(?:\d*\.)?\d+(?:fr|px|%|rem|vw)?/g)][j]?.index);
 const map={repeat:'按第一个参数确定重复次数，逗号后面是每次要创建的轨道。',minmax:'第一个值是轨道下限，第二个值是上限。','auto-fit':'根据空间计算轨道数量，折叠没有内容的空轨道。','auto-fill':'根据空间计算轨道数量，保留没有内容的空轨道。',span:'后面的数字表示跨越的轨道数量。',auto:'交给浏览器根据内容和可用空间自动计算。'};
 if(map[t])return map[t];
 if([X,Y].includes(p))return /span\s*$/.test(prev)?'跨越 '+t+' '+axis+'，这里的数字表示跨度。':(prev.includes('/')?'结束':'起始')+axis+'线 '+t+(t[0]==='-'?'，从显式网格末端倒数。':'，线号从 1 开始。');
 if(/repeat\(\s*$/.test(prev))return '将逗号后的轨道定义重复 '+t+' 次。';
 const limit=/minmax\(\s*$/.test(prev)?'最小尺寸为 ': /minmax\([^)]*,\s*$/.test(prev)?'最大轨道尺寸为 ':'';
 if(t.endsWith('fr'))return limit+t+'。扣除固定轨道和间距后，按 '+parseFloat(t)+' 份参与剩余空间分配。';
 if(t.endsWith('%'))return '百分比 '+t+' 以对应轴的参照尺寸计算，轨道间距还需另算。';
 if(t.endsWith('px'))return limit+t+'，即 '+parseFloat(t)+' 个 CSS 像素。'+([C,T].includes(p)&&!limit?'固定轨道不会跟随容器等比伸缩。':'');
 return tips[p]||'当前属性使用的数值。'
}
function markPart23(part){
 if(!part||!['CSS','full'].includes(tab))return;
 all('.pick23').forEach(e=>e.classList.remove('pick23'));part.classList.add('pick23');
 const line=part.closest('.decl'),p=line.dataset.key21,v=line.dataset.val21,j=+part.dataset.part;
 $('#explain21').innerHTML='<b>'+esc(part.textContent)+'</b>　<small>'+esc(p)+'</small><p>'+esc(desc23(part))+'</p><small>选择其他参数继续查看 · Esc 退出</small>';
 if([C,T].includes(p)&&!v.includes('(')&&tokens(v).length===line.querySelectorAll('.part23').length&&look===0&&layer22<0){
 const a=(p===C?geometry.xs:geometry.ys)[j];if(!a)return;
 all('.glow22').forEach(e=>e.remove());
 p===C?overlay22(a.start,0,a.size,geometry.box.clientHeight,'列 '+(j+1)):overlay22(0,a.start,geometry.box.clientWidth,a.size,'行 '+(j+1),'row22')
 }
}
for(const type of ['pointerover','click','focusin'])document.addEventListener(type,e=>{
 const part=e.target.closest('.part23');
 if(part&&(type!=='pointerover'||!locked22))markPart23(part);
 if(type==='click'&&!part)all('.pick23').forEach(e=>e.classList.remove('pick23'))
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')all('.pick23').forEach(x=>x.classList.remove('pick23'))});
function tip23(e,txt){
 inspector.hidden=false;inspector.textContent=txt;
 inspector.style.left=Math.max(3,Math.min(innerWidth-inspector.offsetWidth-6,e.clientX+16))+'px';
 inspector.style.top=Math.max(3,Math.min(innerHeight-inspector.offsetHeight-6,e.clientY+18))+'px'
}
view.addEventListener('pointermove',e=>{
 if(!guides.inspect||painting||motion||drag||!geometry||look||layer22>=0||!geometry.box.closest('.pane').contains(e.target))return;
 const {box,xs,ys,ex,ey}=geometry,r=rect(box),x=e.clientX-r.left,y=e.clientY-r.top,cs=getComputedStyle(box);
 all('.trackGlow23').forEach(t=>t.remove());
 const inside=x>=0&&x<=r.width&&y>=0&&y<=r.height;
 if(inside){
 const side=x<n(cs.paddingLeft)?'Left':x>r.width-n(cs.paddingRight)?'Right':y<n(cs.paddingTop)?'Top':y>r.height-n(cs.paddingBottom)?'Bottom':null;
 if(side){if(!guides.pad23)padding23(true);return tip23(e,'padding-'+side.toLowerCase()+': '+cs['padding'+side]+'\n容器内侧的留白')}
 if(!guides.pad23)geometry.over.querySelector('.pad23')?.remove();
 for(const [arr,pos,key] of [[xs,x,K],[ys,y,R]]){
 if(arr.some((a,i)=>i&&pos>=Math.max(arr[i-1].end,a.start-n(cs[key]))&&pos<a.start)&&!e.target.closest('.tile'))return tip23(e,key+': '+cs[key]+'\n相邻'+(key===K?'列':'行')+'之间的间距')
 }
 }
 const col=y<0&&y>=-40&&x>=0&&x<r.width,row=x<0&&x>=-46&&y>=0&&y<r.height;
 if(!col&&!row&&!inside){inspector.hidden=true;return}
 if(e.target.closest('[data-guideaxis]'))return tip23(e,(col?'列':'行')+'网格线 '+e.target.textContent);
 const a=row?ys:xs,pos=row?y:x,k=row?T:C,idx=a.findIndex(t=>pos>=t.start&&pos<t.end);
 if(idx<0){inspector.hidden=true;return;}
 const arr=tokens(state.c[k]),val=idx>=(row?ey:ex)?state.c[row?AR:AC]:arr[idx]||arr.find(s=>s.includes('auto-'))||'自动';
 const frac=arr.every(s=>/^[\d.]+fr$/.test(s))&&arr.length===a.length?arr.reduce((s,t)=>s+n(t),0):0;
 const share=frac>=1&&Math.abs(a[idx].size/a.reduce((s,t)=>s+t.size,0)-n(val)/frac)<.002?' · '+Math.round(n(val)/frac*1000)/10+'%':'';
 const id=e.target.closest('.tile')?.dataset.index;
 const part=source23.querySelector('.decl[data-key21="'+k+'"]');
 if(!locked22&&part){
 all('.pick23').forEach(t=>t.classList.remove('pick23'));
 const parts=part.querySelectorAll('.part23');
 if(col||row){
   all('.trackGlow23').forEach(t=>t.remove());
   const a=arr[idx];
   row?overlay22(0,a.start,box.clientWidth,a.size,'','trackGlow23'):overlay22(a.start,0,a.size,box.clientHeight,'','trackGlow23')
 }
 if(!state.c[k].includes('(')&&parts.length===arr.length)parts[idx]?.classList.add('pick23')
 }
 const context=id!=null&&geometry.loc[id]?'\n元素 '+num(+id+1)+' · '+positionNote(geometry.loc[id]):'';
 tip23(e,'第 '+(idx+1)+(row?' 行':' 列')+' · '+val+' → '+round(a[idx].size)+'px'+share+'\n'+(row?'行':'列')+'线 '+(idx+1)+' → '+(idx+2)+context)
});
view.addEventListener('pointerleave',()=>{all('.trackGlow23').forEach(t=>t.remove());if(!guides.pad23)geometry?.over.querySelector('.pad23')?.remove();if(!locked22)all('.pick23').forEach(x=>x.classList.remove('pick23'))});

// 各样本实际按指定 CSS 像素排版，窄屏时只缩小显示比例。
const samples23=['200px 200px','50% 50%','1fr 1fr','1fr 2fr','200px 1fr','auto 1fr'];
function unit23(){
 modal('尺寸单位实验 · px / % / fr / auto','<div class="unit23"><div class="row"><b>内容宽度 <output id="cw23"></output></b><input type="range" min="320" max="900" step="10" value="600" id="size23" aria-label="内容宽度"><button class="soft" id="long23">加长文字</button></div><p>每组列距固定为 20px。拖动滑块，比较哪些列会改变宽度。虚线右边是容器外部。</p>'+samples23.map((v,i)=>'<section><div class="row"><code>'+v+'</code><span class="push"></span><small></small></div><div class="scale23"><div class="unitGrid" style="grid-template-columns:'+v+'"><div>'+(i===5?'产品':'A')+'</div><div>B</div></div></div></section>').join('')+'<p>px 固定尺寸，% 按内容区计算，fr 分配剩余空间。最后一组的 auto 列会参考文字宽度。</p></div>');
 const root=$('.unit23'),slider=$('#size23');
 function update(){
 const w=+slider.value;$('#cw23').textContent=w+'px';
 const ratio=Math.min(1,root.clientWidth/Math.max(w+24,424));
 for(const g of all('.unitGrid')){
 g.style.width=w+'px';g.style.transform='scaleX('+ratio+')';
 const sizes=[...g.children].map(el=>round(rect(el).width/ratio)),rest=Math.round(w-20-sizes[0]-sizes[1]);
 const label=g.closest('section').querySelector('small');
 label.textContent=sizes.map(x=>Math.round(x*100)/100+'px').join(' + ')+(rest>0?' · 剩余 '+rest+'px':rest<0?' · 超出 '+(-rest)+'px':' · 刚好填满');
 label.style.color=rest<0?'var(--axis)':'var(--mut)'
 }}
 slider.oninput=update;$('#long23').onclick=e=>{
 const a=$('.unit23 section:last-of-type .unitGrid div'),short=a.textContent==='产品';
 a.textContent=short?'户外庭院地板与围栏产品':'产品';e.currentTarget.textContent=short?'缩短文字':'加长文字';update()
 };
 const ro=new ResizeObserver(update);ro.observe(root);$('dialog').addEventListener('close',()=>ro.disconnect(),{once:true});update()
}
$('#compare23').onclick=unit23;
function tour23(){
 const tasks=['认识容器','设置三列','设置两行','调整间距','跨列定位','阅读代码'];
 const model={cols:2,rows:3,gap:8,span:1};
 let step=0,from=null;
 modal('一分钟入门 · 第一个 Grid','<div class="walk23"><div class="row"><b id="step23"></b><span class="push"></span><button id="quit23">跳过引导</button></div><progress max="6" value="1"></progress><p id="ask23"></p><div id="demo23"></div><div id="act23" class="row"></div><div id="feedback23" aria-live="polite"></div><pre id="example23"></pre></div>');
 const demo=$('#demo23'),act=$('#act23'),msg=$('#feedback23');
 $('#quit23').onclick=()=>$('dialog').close();
 function sample(){
 const {cols,rows,gap,span}=model;
 demo.style.gridTemplateColumns=equal(cols);demo.style.gridTemplateRows=equal(rows);demo.style.gap=gap+'px';
 demo.firstChild.style.gridColumn=span===2?'1 / 3':'auto';
 $('#example23').textContent='.container {\n  display: grid;\n  grid-template-columns: '+equal(cols)+';\n  grid-template-rows: '+equal(rows)+';\n  gap: '+gap+'px;\n}'+(span===2?'\n.item:first-child { grid-column: 1 / 3; }':'')
 }
 function next(){step++;show()}
 function span(a,b){
 if(step!==4)return;
 if(Math.min(a,b)===0&&Math.max(a,b)===1){model.span=2;next()}
 else msg.textContent='请从第一行的 01 拖到 02，也可以从 02 反向拖到 01。'
 }
 function show(){
 const last=step===5;
 $('#step23').textContent=(step+1)+' / 6　'+tasks[step];$('.walk23 progress').value=step+1;
 $('#ask23').textContent=['外框是容器，里面的五个色块是子项。点击下方按钮，查看让容器变成网格的第一行声明。','把列数改成 3。观察第 03 项怎样移动到第一行。','现在有三列。将显式行数改为 2，去掉空白的第三行。','把 gap 调整到 16px。它会同时改变行间距和列间距。','从 01 拖到 02，让第一个元素横跨两列。也可用下方按钮完成。','完成！第 1 条到第 3 条列线之间有两列。最后一条声明也可以写成 1 / span 2。'][step];
 msg.textContent='';act.innerHTML='';demo.innerHTML=Array.from({length:5},(_,i)=>'<div data-cell23="'+i+'">'+num(i+1)+'</div>').join('');
 demo.classList.toggle('drag23',step===4);sample();
 function button(text,fn,strong=false){const b=document.createElement('button');b.className=strong?'primary':'soft';b.textContent=text;b.onclick=fn;act.append(b)}
 if(step===0)button('认识 display: grid',next,true);
 if(step===1||step===2)for(const v of [2,3,4]){
 const col=step===1;button(v+(col?' 列':' 行'),()=>{model[col?'cols':'rows']=v;sample();if(v===(col?3:2))next();else msg.textContent='看看轨道数量，试试 '+(col?'3 列':'2 行')+'。'})
 }
 if(step===3){
 act.innerHTML='<input type="range" min="0" max="32" step="4" value="8" aria-label="练习间距"><output>8px</output>';
 const slider=act.firstChild;
 slider.oninput=()=>{model.gap=+slider.value;act.querySelector('output').textContent=model.gap+'px';sample()};
 slider.onchange=()=>{if(model.gap===16)next();else msg.textContent='目标是 16px，试着再移动一格。'};
 button('设为 16px',()=>{model.gap=16;next()})
 }
 if(step===4)button('让 01 跨两列',()=>span(0,1));
 if(last){
 $('#quit23').textContent='关闭';button('再练一次',tour23);button('载入实验区',()=>{academy.leave();layers22Set(-1);preset(['入门练习','继续修改列数，观察子项如何移动。',create(5,{[C]:equal(3),[T]:equal(2),[R]:'16px',[K]:'16px'},[{[X]:'1 / 3'}])]);desk22Select('item')},true)
 }
 }
 demo.onpointerdown=e=>{if(step===4&&e.target.dataset.cell23!=null){from=+e.target.dataset.cell23;demo.setPointerCapture(e.pointerId);e.preventDefault()}};
 demo.onpointermove=e=>{if(from==null)return;const k=+document.elementFromPoint(e.clientX,e.clientY)?.dataset.cell23;[...demo.children].forEach((el,j)=>el.classList.toggle('over23',j>=Math.min(from,k)&&j<=Math.max(from,k)))};
 demo.onpointerup=e=>{if(from!=null){const a=from;from=null;span(a,+document.elementFromPoint(e.clientX,e.clientY)?.dataset.cell23);[...demo.children].forEach(el=>el.classList.remove('over23'))}};
 demo.onpointercancel=()=>{from=null};show()
}
$('#start23').onclick=tour23;
lastCode='';render()
