'use strict';
const past=[],future=[],changes=[],plans=read('plans',[]),done=new Set(read('progress',[]));
let last=null,course=null;
function record(){return JSON.stringify({state,baseline,caption})}
function compareChanges(ref){
 const old=JSON.parse(ref).state,list=[];
 function diff(a,b,label){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(a[k]!==b[k])list.push('<div>'+label+'　<code>'+esc(k)+'</code>　<del>'+esc(a[k]??'默认')+'</del> → <ins>'+esc(b[k]??'默认')+'</ins></div>')}
 diff(old.c,state.c,'容器');if(old.items.length!==state.items.length)list.push('子项数量 '+old.items.length+' → '+state.items.length);
 state.items.forEach((o,i)=>{if(old.items[i])diff({...old.items[i].style,内容:old.items[i].label},{...o.style,内容:o.label},num(i+1))});
 return list
}
function diffView(){return (past.length?compareChanges(past.at(-1)).join(''):'')||'调整属性后，这里会列出修改前后的值。'}
function trackState(){
 if(sliding||drag)return;
 const now=record();
 if(last&&now!==last){
 if(course?.m==='quiz'&&$('#feedback')?.textContent.startsWith('✓'))$('#feedback').textContent=challenges[course.i][1]+' 修改后请重新检查。';
 const list=compareChanges(last);
 if(list.length){changes.unshift(list.join(''));changes.length=Math.min(8,changes.length);if(infoTab==='diff')$('#info').innerHTML=list.join('')}
 past.push(last);if(past.length>50)past.shift();future.length=0
 }
 last=now;buttons()
}
function buttons(){$('#hold').disabled=!past.length;$('[data-act=undo]').disabled=!past.length;$('[data-act=redo]').disabled=!future.length}
function travel(back){
 const src=back?past:future,dst=back?future:past;if(!src.length||holding)return;
 dst.push(last);last=src.pop();const data=JSON.parse(last);if(course&&data.caption!==caption)leaveTask();state=data.state;baseline=data.baseline;caption=data.caption;sel=[0];linked=state.c[R]===state.c[K];snapshot=null;layer='';lesson=lastKey='';if(course?.m==='quiz'&&$('#feedback'))$('#feedback').textContent=challenges[course.i][1];unlock();render();buttons()
}
function projectUI(){
 modal('我的方案','<div class="row"><input id="planName" placeholder="方案名称" maxlength="50"><button data-man="save" class="primary">保存当前</button></div><p>方案保存在本浏览器。更换设备前请导出 JSON。</p>'+plans.map((o,i)=>'<div class="row saved"><b>'+esc(o.name)+'</b><span class="push"></span>'+['加载','重命名','删除'].map((v,j)=>'<button data-man="'+j+'" data-i="'+i+'">'+v+'</button>').join('')+'</div>').join('')+'<hr><button class="soft" data-man="export">导出当前 JSON</button> <button data-man="import">导入 JSON</button><input id="file" type="file" hidden accept=".json"><p id="err"></p>')
}
function loadPlan(st){
 const check=(o,m)=>o&&Object.keys(m).every(k=>typeof o[k]==='string')&&Object.entries(o).every(([k,v])=>Object.hasOwn(m,k)&&typeof v==='string'&&v.length<180&&valid(k,v));
 if(!check(st?.c,base)||!Array.isArray(st.items)||!st.items.length||st.items.length>40||!st.items.every(o=>typeof o.label==='string'&&o.label.length>0&&o.label.length<=60&&check(o.style,o.style.display?{...item,display:'flex',[D]:'row',[A]:'center',...(J in o.style?{[J]:'center'}:{}),...(R in o.style?{[R]:'8px'}:{})}:item)))throw Error('方案格式或 CSS 值无效。');
 leaveTask();state=clone(st);baseline=clone(st);caption='我的方案';layer='';snapshot=null;sel=[0];lesson=lastKey='';linked=state.c[K]===state.c[R];$('dialog').close();render()
}
function manage(d){
 const a=d.man,i=+d.i,name=$('#planName').value.trim(),err=s=>$('#err').textContent=s;
 if(a==='export'){const el=document.createElement('a');el.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));el.download='flex-plan.json';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),2000);return}
 if(a==='import'){const f=$('#file');f.value='';f.onchange=async()=>{try{if(f.files[0].size>200000)throw Error();loadPlan(JSON.parse(await f.files[0].text()))}catch{err('无法载入，请使用本实验室导出的 JSON。')}};f.click();return}
 if(a==='0'){try{loadPlan(plans[i].state)}catch(e){err(e.message)}return}
 if(a==='2'){if(!confirm('删除此方案？'))return;plans.splice(i,1)}
 else{if(!name)return err('在顶部输入名称后重试。');if(plans.some((o,j)=>o.name===name&&j!==i))return err('名称已存在。');
 if(a==='save')plans.push({name,state:clone(state)});else plans[i].name=name}
 write('plans',plans);projectUI()
}
const experiments={
 grow:['放大分配','600px − 300px = 300px，按 1 : 2 : 1 分配。',{width:'600px',padding:'0px',[R]:'0px',[K]:'0px'},3,{width:'100px',height:'120px',[G]:'1'},{1:{[G]:'2'}}],
 shrink:['加权收缩','400px 容器放入 600px 的内容，按 shrink × 基准分摊 200px。',{width:'400px',padding:'0px',[R]:'0px',[K]:'0px'},3,{width:'200px',height:'120px'},{1:{[S]:'2'}}],
 wrap:['换行临界点','拖动右侧手柄，内容宽度到 768px 时可放入四项。',{width:'600px',height:'auto',padding:'0px',[W]:'wrap',[J]:'flex-start'},8,{[B]:'180px',[S]:'0',height:'60px'}]
};
function experiment(k){
 leaveTask();preset(experiments[k]);if(k!=='wrap'){layer='基准尺寸';setMode(true);openGroup(8);tab='calc';$('main').classList.remove('hideRight')}render()
}
function openGroup(i){main21.classList.remove('hideLeft');const g=$('[data-group="'+i+'"]');if(g.classList.contains('pro'))setMode(true);g.open=true;openGroups[i]=true;$('#controls').scrollTop+=rect(g).top-rect($('#controls')).top-30}
const pairs=[
 [D,'row','column','主轴从水平变成垂直。'],[D,'row','row-reverse','起点移到右边，HTML 顺序保留。'],[W,'nowrap','wrap','观察项目在同一行收缩，或进入下一行。'],[W,'wrap','wrap-reverse','第一行的位置由交叉轴起点决定。'],
 [J,'space-between','space-around','比较两端留白。'],[J,'space-around','space-evenly','around 的边缘空隙是内部空隙的一半。'],
 ['对齐','align-items','align-content','左侧让每行内的子项居中，右侧让整组弹性行居中。'],[G,'0','1','正的剩余空间可以分配给子项。'],[S,'0','1','第一个样本的子项不允许压缩，可能超出外框。'],
 [B,'auto','0px','相同的放大系数，不同的起始基准。'],['flex','1','auto','比较零基准与参考宽度的 auto 基准。'],['间距','gap','margin','每项两侧都加外边距时，容器边缘也会出现空白。']
];
function cards(title,arr,key){
 modal(title,'<div class="cards">'+arr.map(([a,b],i)=>'<button data-'+key+'="'+i+'"><b>'+num(i+1)+'　'+esc(a)+'</b><small>'+esc(b)+'</small></button>').join('')+'</div>')
}
function pair(i){
 const [p,a,b,note]=pairs[i];modal('写法对比 · '+p,'<label class="row">共同宽度 <output></output><input id="range" type="range" min="210" max="480" value="290"></label><div class="duo">'+[a,b].map((v,k)=>'<section><b>'+(k?'B':'A')+' · '+v+'</b><div class="scroll"><div class="model"></div></div><small></small></section>').join('')+'</div><p>'+note+'</p><button data-act="pairs">返回对比目录</button> <button class="primary" data-complete="pair-'+i+'">标记已学</button>');
 function show(){
 const w=$('#range').value+'px';$('output').textContent=w;
 all('.model').forEach((box,k)=>{
 const v=k?b:a;box.style.cssText='display:flex;align-items:center;gap:8px;height:194px;width:'+w+';';const s=box.style;
 if(i<6)s.setProperty(p,v);
 if(i===6){s.flexWrap='wrap';s.alignItems=k?'flex-start':'center';s.alignContent=k?'center':'stretch'}
 if(i===11)s.gap=k?'0':'16px';
 box.innerHTML='';for(let j=0;j<([2,3,6].includes(i)?6:3);j++){
 const el=document.createElement('div');el.textContent=num(j+1);el.style.cssText='background:'+colors[j]+';height:40px;width:'+([2,3,6].includes(i)?'30%':i===8?'172px':i===9||i===10?[42,90,48][j]+'px':'42px')+';min-width:0';
 if(i===7||i===8)el.style.setProperty(p,v);
 if(i===9){el.style.flexGrow='1';el.style.flexBasis=v}
 if(i===10)el.style.flex=v;
 if(i===11&&k)el.style.margin='8px';
 box.append(el)}
 box.parentElement.nextElementSibling.textContent='实测宽度 '+[...box.children].map(el=>fmt(rect(el).width)).join(' / ')+' px'
 })}
 $('#range').oninput=show;show()
}
const challenges=[
 ['主轴居中','保持横向排列，将整组子项沿主轴居中。',()=>state.c[J]==='center'&&state.c[D]==='row',J],
 ['方向切换','将主轴改为从上往下。',()=>state.c[D]==='column',D],
 ['允许换行','把换行方式改为 wrap。',()=>state.c[W]==='wrap',W],
 ['统一间距','将行距、列距都设成 20px。',()=>[R,K].every(k=>/^20(?:\.0+)?px$/i.test(state.c[k])),'gap'],
 ['独立对齐','让第 2 个元素独立靠近交叉轴末端。',()=>state.items[1]?.style[Y]==='flex-end'&&state.items.every((o,i)=>i===1||(o.style[Y]==='auto'?state.c[A]:o.style[Y])!=='flex-end'),Y],
 ['分配剩余空间','让三项的放大系数依次为 1、2、1。',()=>state.items.map(o=>+o.style[G]).join()==='1,2,1',G],
 ['固定侧栏','将第一项设为不放大、不缩小、基准 130px。',()=>+state.items[0].style[G]===0&&+state.items[0].style[S]===0&&/^130(?:\.0+)?px$/i.test(state.items[0].style[B]),'flex: 0 0 130px'],
 ['综合练习','允许换行，所有子项的 flex 为 1 1 160px。',()=>state.c[W]==='wrap'&&state.items.length===3&&state.items.every(o=>+o.style[G]===1&&+o.style[S]===1&&/^160(?:\.0+)?px$/i.test(o.style[B])),'全选后设置 flex，再开启 wrap']
];
const pathSteps=[['认识容器','learn',0],['主轴与交叉轴','learn',1],['对齐方式','learn',4],['换行与间距','learn',3],['弹性伸缩','learn',10],['基准尺寸','learn',12],['实际应用','examples',2],['独立练习','quiz',7]];
function progress(){write('progress',Array.from(done));$('#progress').textContent='进度 '+done.size+'/48'}
function finish(key){done.add(key);progress();toast('已记录学习进度')}
function leaveTask(){course=null;$('#task').hidden=true;$('#task').innerHTML=''}
function loadCourse(m,i){
 hintLevel=0;
 const path=m==='path';let stage=i;
 if(path)[,m,i]=pathSteps[i];
 const quiz=m==='quiz',entry=({learn:lessons,examples,quiz:challenges})[m][i];
 course={m,i,stage,path};preset(quiz?[entry[0],entry[1],{[J]:'flex-start'},3,{width:'80px',height:'50px'}]:entry);
 if(quiz&&i>=5){setMode(true);openGroup(8)}
 if(m==='learn'&&[8,9,10,11,12,13,14].includes(i))openGroup(i<10?9:i===14?10:8);
 if(m==='learn'&&i===13){short=true;previous='';source()}
 if(m==='learn'&&i<=7)openGroup([0,1,1,2,3,4,5,6][i]);
 if(quiz&&i<4)openGroup([3,1,2,6][i]);
 if(quiz&&i===4){sel=[1];render();openGroup(9)}
 const task=$('#task');task.hidden=false;
 task.innerHTML='<div class="row"><b>'+esc(entry[0])+'</b><span class="push"></span>'+(quiz?'<button data-act="help">提示</button><button data-act="check" class="primary">检查答案</button>':'<button data-complete="'+m+'-'+i+'">'+(done.has(m+'-'+i)?'✓ 已学':'标记已学')+'</button>')+((path?stage<7:i<({learn:15,examples:11,quiz:7})[m])?'<button data-act="next">下一步 ›</button>':'')+'<button data-act="exit">✕</button></div><small id="feedback">'+esc(entry[1])+'</small>';
 coach21();if(m==='examples')caseGuide(i);else $('#hint').textContent='修改属性后查看右侧代码和画布变化。'
}
function spaceLab(){
 modal('弹性空间实验','<div class="row"><label>模式 <select id="kind"><option>放大</option><option>收缩</option></select></label><label>第二项系数 <input id="weight" type="range" min="0" max="5" value="2"></label><output></output></div><p id="formula"></p><div id="scale"></div><p>蓝色为保留尺寸，绿色为增加，红色斜纹为减少。每条使用同一比例尺，无额外间距或尺寸限制。</p><button class="primary" id="useSpace">载入实验区</button>');
 const kind=$('#kind'),slider=$('#weight');
 function update(){
 const shrink=kind.selectedIndex,base=shrink?200:100,amount=shrink?200:300,total=+slider.value+2;
 $('output').textContent=slider.value;$('#formula').textContent=shrink?'总基准 600px − 可用 400px，需收缩 200px。':'可用 600px − 总基准 300px，多出 300px。';
 $('#scale').innerHTML=[1,+slider.value,1].map((v,i)=>{const delta=amount*v/total,res=base+(shrink?-delta:delta);
 return '<p><b>'+num(i+1)+'</b>　'+base+(shrink?' − ':' + ')+fmt(delta)+' = '+fmt(res)+'px　·　权重 '+v+' / '+total+'</p><div class="scale"><i style="width:'+Math.min(base,res)/3+'%"></i><i class="'+(shrink?'loss':'gain')+'" style="width:'+delta/3+'%"></i></div>'}).join('')
 }
 kind.onchange=slider.oninput=update;$('#useSpace').onclick=()=>{const k=kind.selectedIndex?S:G,example=clone(experiments[k===S?'shrink':'grow']);example[5][1][k]=slider.value;example[1]='调整第二项系数，观察各项尺寸。';leaveTask();preset(example);layer='基准尺寸';setMode(true);openGroup(8);tab='calc';main21.classList.remove('hideRight');render()};update()
}
function intro(){
 modal('一分钟入门 · 第一个弹性布局','<div class="walk"><progress max="6"></progress><p id="question"></p><div id="play">'+[1,2,3,4].map(i=>'<div>'+num(i)+'</div>').join('')+'</div><div class="row" id="answers"></div><pre id="sample"></pre><button data-do="close">跳过引导</button></div>');
 const play=$('#play'),s=play.style;
 const steps=[['点击 flex，让色块排成一行。','display',['block','flex'],'flex'],['试试 column，再选 row 继续。',D,['column','row'],'row'],['沿水平主轴居中排列。',J,['flex-start','center','flex-end'],'center'],['沿交叉轴居中排列。',A,['flex-start','center','flex-end'],'center'],['把相邻子项间距改为 16px。','gap',['8px','16px','24px'],'16px'],['容器变窄了。选择 wrap，允许子项换行。',W,['nowrap','wrap'],'wrap']];
 function step(i){
 const [msg,k,values,target]=steps[i]||['完成！调整容器宽度，观察换行。'];
 $('progress').value=Math.min(6,i+1);$('#question').textContent=(i<6?i+1+' / 6　':'')+msg;
 if(i===5)s.width='230px';
 $('#answers').innerHTML=i<6?'<b>'+k+'</b>'+values.map(v=>'<button class="soft">'+v+'</button>').join(''):'<button class="primary">载入实验区</button>';
 $('#sample').textContent='.container {\n  '+s.cssText.split('; ').join(';\n  ')+'\n}';
 $('#answers').onclick=e=>{
 if(!e.target.matches('button'))return;
 if(i===6){leaveTask();preset(['入门练习','拖动右边界观察换行。',{width:'230px',[W]:'wrap',padding:'0px'},4,{width:'74px',height:'40px',[S]:'0'}]);return}
 const v=e.target.textContent;s.setProperty(k,v);step(i+(v===target?1:0))
 }}
 step(0)
}
function runTool(a){
 switch(a){
 case 'intro':return intro();
 case 'space':return spaceLab();
 case 'grow':case 'shrink':case 'wrap':return experiment(a);
 case 'undo':case 'redo':return travel(a==='undo');
 case 'layers':layer=layer?'':'容器';guides.axes=true;unlock();draw();return;
 case 'short':short=!short;tab='CSS';previous='';source();return;
 case 'plans':return projectUI();
 case 'more':return modal(infoTab==='diff'?'最近修改记录':'当前实验详情',infoTab==='diff'?changes.join('<hr>')||'还没有修改记录。':infoTab==='item'?'<pre>'+esc(JSON.stringify(selected().style,null,2))+'</pre>':issues().map(([a,b])=>'<h3>'+esc(a)+'</h3><p>'+esc(b)+'</p>').join(''));
 case 'path':return cards('学习路径 · 八个阶段',pathSteps.map(([name,m,i])=>[name,({learn:lessons,examples,quiz:challenges})[m][i][1]]),'step');
 case 'pairs':return cards('写法对比 · 12 组',pairs.map(([p,a,b])=>[p,a+' 与 '+b]),'pair');
 case 'quiz':return cards('练习挑战 · 8 题',challenges,'quiz');
 case 'progress':return modal('学习进度 · '+done.size+' / 48','<progress max="48" value="'+done.size+'"></progress><p>课程和对比可手动标记，挑战通过后自动记录。点击标题重新练习。</p>'+Object.entries({learn:lessons,examples,pair:pairs,quiz:challenges}).map(([m,arr],i)=>'<h3>'+['属性学习','布局案例','写法对比','练习挑战'][i]+'</h3>'+arr.map(([name,b,c],j)=>'<button class="soft" data-resume="'+m+'" data-id="'+j+'">'+(done.has(m+'-'+j)?'✓ ':'')+esc(m==='pair'?b+' / '+c:name)+'</button>').join(' ')).join(''));
 case 'exit':leaveTask();action('free');return;
 case 'help':return quizHelp();
 case 'check':{if(state.c.display==='block'){$('#feedback').textContent='当前是 block。请先用 flex 或 inline-flex 建立弹性容器。';return}const ok=challenges[course.i][2]();$('#feedback').textContent=ok?'✓ 完成！符合本题的属性条件。':'再试一次。'+challenges[course.i][1];quizResult(ok);if(ok)finish('quiz-'+course.i);return}
 case 'next':return course.path?loadCourse('path',course.stage+1):loadCourse(course.m,course.i+1)
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.act)runTool(d.act);
 if(d.level)setMode(d.level==='1');
 if(d.info){infoTab=d.info;measure()}
 if(d.layer){layer=structures[+d.layer];guides.axes=true;if(layer==='剩余空间')guides.space=true;draw()}
 if(d.flex)applyFlex(d.flex);
 if(d.reset){e.preventDefault();resetFields(d.reset.split(','),!!b.closest('#right'))}
 if(d.step)loadCourse('path',+d.step);
 if(d.pair)pair(+d.pair);
 if(d.quiz)loadCourse('quiz',+d.quiz);
 if(d.man)manage(d);
 if(d.resume)d.resume==='pair'?pair(+d.id):loadCourse(d.resume,+d.id);
 if(d.complete){finish(d.complete);b.textContent='✓ 已学'}
});
document.addEventListener('change',e=>{
 if(e.target.id==='shortInput')applyFlex(e.target.value);
 if(e.target.id==='comments'){previous='';source()}
 if(e.target.id==='nums')$('#source').classList.toggle('hideNums',!e.target.checked)
});
document.addEventListener('keydown',e=>{
 if($('dialog').open)return;
 if(e.key==='Escape'){after21();layer='';unlock();draw()}
 if(e.key==='Enter'&&e.target.matches('.decl'))e.target.click();
 if(!e.target.matches('input,textarea,select')&&(e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();travel(e.key.toLowerCase()==='z'&&!e.shiftKey)}
});
setMode(read('level',false));progress();render();new ResizeObserver(measure).observe($('#view'));
