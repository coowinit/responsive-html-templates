'use strict';
let root=Object.assign(box('页面',{padding:24,min:280},[]),{start:true}),selected=root,dev=0,side='edit',tab='local',info='why',task=0,preview=false,zoom=false,guides=false,change='修改属性后，这里会显示修改前后的值。',drag=null,baseline=clone(root),caseNo=-1;
const frame=$('iframe'),doc=frame.contentDocument, collapsed=new Set(),historyBack=[],historyNext=[],opened={布局:true,尺寸:true,样式:false,子项:false,内容:true};
const find=id=>{let result;walk(root,n=>{if(n.id===+id)result=n});return result};
const parent=x=>{let result;walk(root,(n,p)=>{if(n===x)result=p});return result};
const ancestors=x=>{const a=[];while(x){a.unshift(x);x=parent(x)}return a};
const target=()=>isBox(selected)?selected:parent(selected);
const btn=(a,t,c='')=>'<button data-a="'+a+'" class="'+c+'">'+t+'</button>';
const choices={textAlign:['left','center','right'],shadow:['none','soft'],display:['flex','grid'],direction:['row','column','row-reverse','column-reverse'],align:['stretch','flex-start','center','flex-end','baseline'],justify:['flex-start','center','flex-end','space-between','space-around','space-evenly'],wrap:['nowrap','wrap','wrap-reverse'],self:['auto','flex-start','center','flex-end','stretch'],tag:['h1','h2','h3'],boxed:['full','boxed']};
const labels={textAlign:'文字对齐',shadow:'阴影',border:'边框宽度',display:'布局',direction:'排列方向',justify:'主轴分布',align:'交叉轴对齐',wrap:'换行',cols:'列数',rows:'自动行高',gap:'间距',padding:'内边距',margin:'外边距',width:'宽度',min:'最小高度',height:'高度',bg:'背景颜色',color:'文字颜色',radius:'圆角',size:'字号',grow:'放大系数',shrink:'收缩系数',basis:'基准尺寸',self:'单项对齐',order:'排列顺序',limit:'内容限宽',name:'结构名称',tag:'标题标签',text:'文字',boxed:'内容宽度'};
const descriptions={display:'只决定直接子项如何排布。子容器可再选择自己的布局。',direction:'row 沿水平方向排列，column 沿垂直方向排列。反向排列不会改变 HTML 顺序。',justify:'Flex 沿主轴分配余量。被 grow 或自动外边距用完后，对齐可能没有变化。',align:'Flex 控制交叉轴，Grid 控制单元格内的块轴对齐。拉伸需要对应尺寸为 auto。',cols:'把可用宽度扣除列间距后分成等份。超出的子项会自动进入下一行。',rows:'自动产生的网格行有多高。用 auto 适应内容，固定值较小时内容可能溢出。',gap:'相邻子项之间的间隔，不会给容器外沿加留白。',padding:'内容与容器边缘之间的留白，在背景之内。',margin:'元素外部的留白。普通块的垂直外边距可能合并。',limit:'Boxed 为容器增加居中的内层，max-width 约束内层宽度，外层背景保持铺满。',grow:'按比例分配主轴剩余空间，比例不直接等于最终宽度比。',shrink:'空间不足时按收缩系数和基准尺寸加权缩小。',basis:'主轴尺寸的计算起点，auto 会参考宽或高。',width:'这里控制元素自身宽度。Flex 子项的实际宽度还受伸缩和基准尺寸影响。',self:'只改变这个子项在父容器里的对齐，auto 跟随父级。',order:'改变显示顺序，HTML 与键盘阅读顺序保持原样。',min:'最小高度为内容预留空间。',wrap:'开启 wrap 后，空间不足时子项可换行或换列。',size:'字号可以继承，但标题和按钮可能有自己的字号。',boxed:'内容模式由所有设备共用，限宽值可以分设备调整。'};
const translations={left:'左对齐',right:'右对齐',none:'无',soft:'柔和',flex:'Flexbox',grid:'Grid',row:'→ 横向',column:'↓ 纵向','row-reverse':'← 反向横排','column-reverse':'↑ 反向竖排','flex-start':'起点',center:'居中','flex-end':'终点',stretch:'拉伸','space-between':'两端对齐','space-around':'环绕分布','space-evenly':'均匀分布',nowrap:'不换行',wrap:'允许换行','wrap-reverse':'反向换行',baseline:'基线',auto:'自动',full:'Full Width · 全宽',boxed:'Boxed · 限宽'};
const defaults={textAlign:'left',shadow:'none',border:0,direction:'row',align:'stretch',justify:'flex-start',wrap:'nowrap',cols:1,rows:'auto',gap:0,padding:0,margin:0,width:'auto',min:0,height:'auto',bg:'#ffffff',color:'#173f3a',radius:0,size:18,grow:0,shrink:1,basis:'auto',self:'auto',order:0,limit:'860px'};
const ranges={border:16,gap:96,padding:120,margin:100,radius:80,size:96,cols:8,min:650};
const globalKey=k=>['name','text','tag','boxed'].includes(k);
function value(n,k){return globalKey(k)?k==='boxed'?(n.boxed?'boxed':'full'):n[k]??tags[n.type]:eff(n,dev)[k]??defaults[k]}
function tree(reveal=false){
 const t=$('#tree'),pos=t.scrollTop;
 function branch(n,d){
 const shut=collapsed.has(n.id);
 return '<div draggable="'+(n!==root)+'" tabindex="0" role="button" data-node="'+n.id+'" class="node '+(selected===n?'active':'')+'" style="padding-left:'+d*14+'px">'+(n.children.length?'<button data-fold="'+n.id+'" aria-expanded="'+!shut+'" title="'+(shut?'展开':'折叠')+'子项">'+symbol('down')+'</button>':'<span class="leaf"></span>')+'<i>'+symbol(isBox(n)?eff(n,dev).display:n.type)+'</i>'+esc(n.name)+(isBox(n)?'<small>'+badge(n)+' · '+n.children.length+'</small>':'')+'</div>'+(shut?'':n.children.map(k=>branch(k,d+1)).join(''))
 }
 t.innerHTML=branch(root,0);t.scrollTop=pos;
 const active=t.querySelector('.active');
 const foot=$('#structure .foot');
 foot.textContent=active?'双击改名 · 拖动排序或嵌套':'当前选中 · '+selected.name;
 foot.title=selected.name;if(reveal&&active){const y=active.getBoundingClientRect().top-t.getBoundingClientRect().top;if(y<0||y>t.clientHeight-32)t.scrollTop+=y-t.clientHeight/2}
 t.querySelectorAll('.node').forEach(el=>el.classList.toggle('ancestor',ancestors(selected).slice(0,-1).includes(find(el.dataset.node))));
 $('#crumb').innerHTML=ancestors(selected).map(n=>'<button data-pick="'+n.id+'">'+esc(n.name)+'</button>').join(' › ')
}
doc.open();doc.write('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style id="sheet"></style><style id="lab"></style><body><main></main></body></html>');doc.close();
const canvas=doc.querySelector('main'),q=n=>doc.querySelector('[data-id="'+n.id+'"]');
function fit(){
 const avail=Math.max(180,$('#workspace').clientWidth-52),w=viewport();
 frame.style.width=w+'px';
 const h=Math.max(130,Math.ceil(canvas.getBoundingClientRect().height),canvas.scrollHeight)+2;
 const k=zoom?1:Math.min(1,avail/w,Math.max(dev===2?.68:.48,($('#workspace').clientHeight-90)/h));frame.style.transform='scale('+k+')';
 frame.style.height=h+'px';$('#surface').style.width=Math.ceil(w*k)+'px';$('#surface').style.height=Math.ceil(h*k)+'px';
 $('#pixels').textContent=Math.round(k*100)+'%';$('#zoom').textContent=zoom?'适应画布':'原大 100%';
 draw();locate();
 $('#stats').textContent=canvas.scrollWidth>w+1?'横向溢出 '+(canvas.scrollWidth-w)+'px':canvas.querySelectorAll('[data-id]').length+' 个节点'
}
function outlines(){
 frame.style.width=viewport()+'px';const p=parent(selected),t=q(selected);if(!t)return;
 doc.querySelector('#lab').textContent=preview?'':`
 [data-id]{cursor:pointer;position:relative}
 [data-id]:hover{outline:2px solid #9282ff;outline-offset:-3px}
 :where(div[data-id]:empty:not(.spacer),.inner:empty){min-height:85px;background:#f2efff}
 div[data-id]:empty:not(.spacer):after,.inner:empty:after{content:'＋ 添加组件';position:absolute;inset:0;display:grid;place-items:center;border:2px dashed #c2baf2;color:#6854ce;font:17px system-ui}.inner:empty{position:relative}
 .${cls(selected)} > [data-id],.${cls(selected)} > .inner > [data-id]{outline:1.5px dashed #14a079;outline-offset:-2px}
 ${p?'.'+cls(p)+'{outline:2px dashed #3396ee;outline-offset:-2px}':''}
 .${cls(selected)}[data-id]{outline:3px solid #7051ed;outline-offset:-3px}
 ${!$('#edges').checked?'[data-id]{outline:none!important}':''}
 [data-drop=into]{background-color:#d9faeb!important;box-shadow:inset 0 0 0 4px #13a27a!important}
 [data-drop=bad]{outline:3px solid #e0355b!important}
 [data-drop=before][data-hor]{box-shadow:inset 5px 0 #653df8!important}
 [data-drop=after][data-hor]{box-shadow:inset -5px 0 #653df8!important}
 [data-drop=before]{box-shadow:inset 0 6px #653df8!important}
 [data-drop=after]{box-shadow:inset 0 -6px #653df8!important}
 .hovercode{outline:4px solid #e08314!important;outline-offset:-4px}
 `;
 canvas.querySelectorAll('[data-id]').forEach(el=>{el.draggable=!preview&&el!==q(root);el.classList.toggle('spacer',find(el.dataset.id)?.type==='space')});
 const old=doc.getElementById('model');if(old)old.remove();
 if(guides&&!preview)model(t);else $('#boxlegend').textContent='';fit()
}
function paint(rebuild=true){
 if(rebuild)canvas.innerHTML=markup(root,0,true);
 // Use a stable reference viewport for vh while the frame expands to fit its contents.
 const vh=[800,1024,844][dev];
 const sheet=styles(root);
 doc.querySelector('#sheet').textContent=sheet.replace(/(\d+(?:\.\d+)?)vh\b/g,(_,v)=>Number(v)*vh/100+'px');
 $('#ruler').title=sheet.includes('vh')?'当前预览中 100vh = '+vh+'px，导出使用真实视口高度。':'拖动改变预览宽度，不会修改样式。';
 outlines();
}
let sourceText='';
function code(){
 all('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
 const isHTML=tab==='html',notes=$('#comments').checked;
 $('#comments').disabled=isHTML;
 sourceText=tab==='media'?mediaCSS(notes):isHTML?'<main>\n'+markup(root,1)+'\n</main>':styles(root,tab==='local'?selected:null,notes);
 const str=isHTML?'<main>\n'+markup(root,1,false,true)+'\n</main>':sourceText,src=$('#source'),position=src.scrollTop;
 let id=0,level=0;
 src.innerHTML=str.split('\n').map(line=>{
 if(line.startsWith('@media'))level=line.includes('1024px')?1:2;
 const match=line.match(/(?:^\s*\.|class=")block-(\d+)/);if(match)id=+match[1];
 const prop=line.trim().split(':')[0],k=Object.keys(props).find(k=>props[k]===prop)||'';
 const content=k?esc(line.slice(0,line.indexOf(':')+1))+'<em>'+esc(line.slice(line.indexOf(':')+1))+'</em>':esc(line);
 const itemId=isHTML&&!match?0:id;
 return '<span class="'+(line.trim().startsWith('/*')?'comment':match&&id===selected.id?'focus':'')+'" data-level="'+level+'" data-code="'+itemId+'" data-prop="'+k+'">'+(content||' ')+'</span>'
 }).join('');
 src.scrollTop=position;if(!isHTML&&learning)showLine(recent?.n===selected&&recent.dev===dev?recent.k:undefined);if(isHTML)highlightHTML();
 help('');
}
function help(k){
 $('#help').innerHTML='<b>'+esc(props[k]||('.'+cls(selected)+' · '+selected.name))+'</b><p>'+esc(descriptions[k]|| (tab==='html'?'缩进表示嵌套关系。图片数据在这里缩写，复制时保留完整数据。':tab==='local'?'显示当前节点的全部断点规则。点击属性行可定位设置。':'包含基础样式与全部节点规则。点击类名定位画布。'))+'</p><small>桌面默认　平板 ≤ 1024　手机 ≤ 767 px</small>'
}
function explain(){
 const n=selected,s=eff(n,dev),p=parent(n),r=q(n).getBoundingClientRect(),size=Math.round(r.width)+' × '+Math.round(r.height)+'px';
 all('[data-info]').forEach(b=>b.classList.toggle('on',b.dataset.info===info));
 $('[data-a=check]').hidden=info!=='task';
 if(document.body.classList.contains('empty')&&info==='why'){$('#info').innerHTML='<b>先看内容怎样排列</b><br>一组内容沿一个方向排列，先试 Flexbox。需要同时对齐行和列，先试 Grid。';return}
 let why=isBox(n)?(s.display==='grid'?'Grid 将 '+n.children.length+' 个直接子项自动排入 '+(s.cols||1)+' 列，先扣除列间距，再等分剩余宽度。':'Flex '+({row:'从左到右',column:'从上到下','row-reverse':'从右到左','column-reverse':'从下到上'}[s.direction||'row'])+'排列 '+n.children.length+' 个直接子项。更深层的内容由各自父容器控制。'):'它是「'+p.name+'」的直接子项。改变它和同级元素的位置，请选中父容器。';
 if(isBox(n)&&!n.children.length)why='这是一个空容器。点击画布中央的加号，添加标题、图片或另一个容器。';
 if(n.boxed)why+=' 背景属于外层，.inner 负责限宽和排列。';if(Object.values(s).some(v=>String(v).endsWith('vh')))why+=' 本预览 100vh 按 '+[800,1024,844][dev]+'px 计算，导出后随视口高度变化。';
 if(dev){const changes=Object.keys(n.s[dev]);why+=changes.length?' '+devices[dev]+'已覆盖'+changes.map(k=>labels[k]).join('、')+'。':' '+devices[dev]+'完全继承上级样式。'}
 if(isBox(n)&&s.display==='grid'&&s.direction)why+=' Grid 不使用 flex-direction。';
 $('#info').innerHTML=info==='why'?'<b>'+esc(n.name)+'　·　'+size+'</b><br>'+esc(why):info==='change'?esc(change):'<b>'+esc(tasks[task][0])+'</b><br>'+esc(tasks[task][1])+' <span id="result"></span>';teach(why,size)
}
function sync(rebuild=true){
 updateActions();
 all('[data-dev]').forEach(b=>b.classList.toggle('on',+b.dataset.dev===dev));
 $('#undo').disabled=!historyBack.length;$('#redo').disabled=!historyNext.length;
 modes();$('#guides').classList.toggle('on',guides);
 panel();tree(true);paint(rebuild);code();explain()
}
function pick(n,fromCode=false){
 if(!n)return;if(folded&&!preview)folded=false;if(n!==selected&&!fromCode)pane='layout';selected=n;side='edit';ancestors(n).forEach(k=>collapsed.delete(k.id));
 sync(false);$('#panel').scrollTop=0;
 const source=$('#source'),line=source.querySelector('.focus');if(!fromCode&&!dev)source.scrollTop=line?line.getBoundingClientRect().top-source.getBoundingClientRect().top+source.scrollTop-30:0;
 const r=q(n).getBoundingClientRect(),w=$('#workspace'),scale=$('#surface').clientWidth/viewport();
 if(r.top*scale<w.scrollTop||r.bottom*scale>w.scrollTop+w.clientHeight)w.scrollTop=r.top*scale;locate();
}
