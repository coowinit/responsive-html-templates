'use strict';
const missions=[
 ['向右移动 50px。',{x:50}],
 ['向左 50px，向上 30px。',{x:-50,y:-30}],
 ['逆时针旋转 90°。',{r:-90}],
 ['将宽高都缩至一半。',{a:.5,b:.5}],
 ['只沿 X 轴倾斜 30°。',{h:30}],
 ['以右下角为原点顺时针旋转 30°。',{u:100,w:100,r:30}],
 ['按书写顺序先写向右平移 60px，再写旋转 45°。',{x:60,r:45}],
 ['保留向右 100px 和顺时针 90°，交换两者，使中心落在 (100, 0)。',{x:100,r:90}]
];
function setupLesson(){
 panels.forEach((_,i)=>collapse(i,learning&&chapter<6&&![ [0],[0],[1],[2],[3],[1,2,4] ][chapter].includes(i)));
 if(learning)prefs.local=chapter===7;
 $('mission').hidden=!learning;
 if(!learning)return;
 $('mission').innerHTML='<b>本章验证</b><p>'+missions[chapter][0]+'</p><span id="result" role="status">'+(saved.done.includes(chapter)?'✓ 已掌握':'其余参数保持默认。')+'</span>';
 $('actions').insertAdjacentHTML('beforeend','<button id="skip">跳过本章</button>');
 $('finish').textContent='验证并继续 →';
 click('skip',()=>chapter<7?load(chapter+1):records());
 click('finish',()=>{
 const g={...base,...missions[chapter][1]},k=wrongField(g);
 if(step!==null||k||active(s).join()!==active(g).join()||draft.problem){
 $('result').textContent=step!==null?'请先结束演示。':k?'请再检查'+fieldName(k)+'。':'检查函数的书写顺序和输入语法。';$('mission').scrollIntoView({block:'nearest'});return}
 add('done',chapter);summaryLesson()
 })
}
exercises.push(
 ['向目标靠齐','用任意二维变换还原绿色图形。',{x:60,y:30,r:30}],
 ['方向还原','还原绿色目标，允许不同的函数组合。',{r:180}],
 ['预测中心','rotate(90deg) translateX(100px) 后中心移向哪里？',{r:90,x:100,order:'rtsk'},['向右','向下','向左','向上'],1],
 ['预测镜像','scale(-1, 1) 对 F 有什么影响？',{a:-1},['上下翻转','大小减半','左右翻转'],2],
 ['代码纠错','在编辑器中修复缺少单位的声明，让卡片顺时针旋转 45°。',{r:45}],
 ['代码纠错','合并重复声明，平移写在旋转左边。向右 50px，顺时针 30°。',{x:50,r:30}],
 ['上传进度','把进度填充从左侧中点开始缩至 75%。',{a:.75,u:0}],
 ['商品悬浮','让商品上移 15px，同时等比放大到 1.1 倍。平移写在左边。',{y:-15,a:1.1,b:1.1}]
);
const goal=()=>({...base,...exercises[task][2]});
const fieldName=k=>['平移 X','平移 Y','旋转','缩放 X','缩放 Y','倾斜 X','倾斜 Y','原点 X','原点 Y'][Object.keys(limits).indexOf(k)];
function wrongField(g){
 const p=effective(s);
 return Object.keys(limits).find(k=>Math.abs((k==='x'?dx(p):k==='y'?dy(p):p[k])-g[k])>('xy'.includes(k)?.011:.00001))
}
function matches(g){return corners(s).every((v,i)=>v.every((x,j)=>Math.abs(x-corners(g)[i][j])<.1))}
function status(i){
 return saved.independent.includes(i)?'独立完成':saved.passed.includes(i)?saved.wrong.includes(i)?'纠错完成':'提示后完成':saved.wrong.includes(i)?'待纠正':'未通过'
}
function records(){
 show('学习记录','<h2>练习进度　'+saved.passed.length+' / 20</h2><progress max="20" value="'+saved.passed.length+'"></progress><p>已掌握 '+saved.done.length+' / 8　独立完成 '+saved.independent.length+' 题　首次答对 '+saved.first.length+' 题</p><details><summary>章节详情</summary>'+lessons.map(([n],i)=>'<p>'+n+' · '+(saved.done.includes(i)?'已掌握':saved.touched.includes(i)?'已操作':saved.seen.includes(i)?'已阅读':'未学习')+'</p>').join('')+'</details><button id="resume">继续学习 · '+lessons[saved.last][0]+'</button><button id="all">全部练习与尝试次数</button><b>错题与提示回顾</b>'+exercises.map(([n],i)=>saved.wrong.includes(i)||saved.hints[i]?'<button data-review="'+i+'">'+(i+1)+'　'+n+' · '+status(i)+'</button>':'').join('')+'<small>'+(local?'仅保存在当前浏览器。':'无法持久保存，记录仅当前页面有效。')+'</small>');
 click('resume',()=>{dlg.close();load(saved.last)});click('all',taskList);document.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>start(+b.dataset.review))
}
click('record',records);
function taskList(){
 show('动手练习 · '+saved.passed.length+' / 20',exercises.map(([name,desc],i)=>'<button data-task="'+i+'">'+(i+1)+'　'+name+'　'+status(i)+'<small>'+desc+'<br>提交 '+(saved.tries[i]||0)+' 次 · 提示 '+(saved.hints[i]||0)+' 次</small></button>').join(''));
 document.querySelectorAll('[data-task]').forEach(b=>b.onclick=()=>start(+b.dataset.task))
}
click('tasks',taskList);
let editedTask=false;
function mountTask(i){
 editedTask=false;
 dlg.close();disconnectCase();if(i>=18)mountCase(i===18?3:0);
 task=i;learning=false;chapter=[1,1,1,2,2,3,3,4,4,5,5,7,6,3,7,3,2,6,3,6][i];
 const [name,desc,data,answers,right]=exercises[i];
 $('lesson').innerHTML='<b>练习 '+(i+1)+'/20</b>　'+desc+(answers?'<select id="answer"><option value="-1">请选择</option>'+answers.map((a,j)=>'<option value="'+j+'">'+a+'</option>').join('')+'</select>':i<12?' 其余保持默认。绿色为目标。':'')+' <button id="check">检查答案</button><button id="hint">提示 1/3</button><button id="leave">退出</button> <span id="feedback" role="status"></span>';
 if(answers)$('answer').onchange=()=>{quiz.answer=$('answer').value;quiz.message='';syncQuiz()};
 click('leave',free);view();reset();newHistory();home();if(innerWidth<=900||$('warn').textContent)adapt();$('caseBar').hidden=true;
 if(isCodeQuiz()){
  switchTab(0);draft={raw:i===16?'transform: rotate(45);':'transform: translateX(50px);\ntransform: rotate(30deg);',problem:'请修改这段有误的代码。',kind:'error'};
  code(frame)
 }
 click('hint',()=>grade(true));click('check',()=>grade(false))
}
const tourSteps=[['card','紫色卡片可以直接拖动。拖动方形手柄缩放，圆形手柄旋转。'],['lx','拖动平移 X 滑块，观察卡片如何移动。'],['compare','灰框标记初始位置，可以切换显示。'],['pin','拖动橙点调整原点。试试旋转后观察差别。'],['source','编辑 CSS 可改变图形。修改数值后，代码也会更新。'],['reset','重置所有变换，误操作可用工具栏撤销。']];
function home(){scrollTo(0,0);for(const k of ['main','aside','article'])document.querySelector(k).scrollTop=0}
function tour(i=0){
 document.querySelector('.touring')?.classList.remove('touring');const box=$('tour');
 tourIndex=i;if(i===6){box.hidden=true;saved.tour=true;save();home();return}
 if(i===1)collapse(0,false);const [id,msg]=tourSteps[i];const el=$(id);el.classList.add('touring');if(i===4)positionEditor();else home();
 box.hidden=false;box.innerHTML='<b>上手引导　'+(i+1)+' / 6</b><p>'+msg+'</p><button id="skipTour">跳过</button><button class="primary" id="nextTour">'+(i===5?'开始学习':'下一步')+'</button>';
 $('nextTour').disabled=true;box.querySelector('p').textContent=tourInstructions[i];if(i===4)switchTab(0);click('skipTour',()=>tour(6));click('nextTour',()=>tour(i+1))
}
$('body').addEventListener('click',e=>{if(e.target.id==='redoTour'){dlg.close();load(0);resetWorkspace();tour()}});
function summaryLesson(){
 const i=chapter;
 show('第 '+(i+1)+' 章 · 验证通过','<h2>'+lessons[i][0]+'</h2><p>'+lessons[i][1]+'</p><code>'+transform(s)+'</code><p>'+lessons[i][4]+'</p><button class="primary" id="continueLesson">'+(i<7?'下一章 · '+lessons[i+1][0]:'查看学习记录')+'</button><button id="reviewExercise">练一道相关题</button><button id="reviewCase">相关案例</button><button id="explore">自由实验</button>');
 click('continueLesson',()=>i<7?load(i+1):records());
 click('reviewExercise',()=>start([0,2,4,6,7,9,12,11][i]));
 click('reviewCase',()=>demo([0,1,2,3,5,6,0,7][i]));click('explore',free)
}
function updateQuiz(){
 if(restoring||task<0||quiz.solved)return;
 const k=wrongField(goal())||'order';
 if(k!==quiz.key){quiz.level=0;quiz.key=k}
 quiz.message='';syncQuiz()
}
function syncQuiz(){
 const locked=task>=0&&(isCodeQuiz()||quiz.solved||!!exercises[task][3]);
 for(const e of [document.querySelector('aside #fields'),$('orig'),$('chain'),$('pin')])e.inert=locked;
 $('reset').textContent=task>=0?'重新挑战':example>=0?'恢复案例':'重置';
 $('exportRow').hidden=example<0||task>=0;
 if(task<0||!$('check'))return;
 const solved=quiz.solved;
 $('check').hidden=solved;$('hint').hidden=solved;
 $('hint').textContent='提示 '+(quiz.level+1)+'/3';
 $('check').disabled=step!==null;$('hint').disabled=step!==null;
 if($('answer'))$('answer').disabled=solved;
 const out=$('feedback');out.textContent=quiz.message;
 if(solved){
 out.insertAdjacentHTML('beforeend','<button id="whyAnswer">查看解析</button><button id="retry">再练一次</button><button id="more">'+(task===19?'查看总结':'下一题 →')+'</button>');
 click('more',()=>task===19?records():start(task+1));click('retry',resetWorkspace);
 click('whyAnswer',reviewAnswer)
 }
}
function grade(hint){
 if(task<0||quiz.solved||step!==null)return;
 const i=task,g=goal(),answers=exercises[i][3],correct=exercises[i][4];
 let result=effective(s),invalid=false;
 if(isCodeQuiz()){
  const r=diagnose(draft.raw||'');invalid=!r.value;result=r.value||base
 }
 const k=Object.keys(limits).find(a=>Math.abs((a==='x'?dx(result):a==='y'?dy(result):result[a])-g[a])>('xy'.includes(a)?.011:.00001));
 const order=active(result).join()!==active(g).join(),equal=matches(g);
 const ok=answers?+quiz.answer===correct:!invalid&&!draft.problem&&(i===12||i===13?equal:!k&&!order);
 const say=msg=>{quiz.message=msg;syncQuiz();if(innerWidth<=900)$('lesson').scrollTop=$('lesson').scrollHeight};
 if(hint){
  saved.hints[i]=(saved.hints[i]||0)+1;save();
  const prompts=answers?(i===14?['从最右边开始。','把向右的点顺时针旋转四分之一圈。','最终向下。']:['观察哪个轴为负。','水平坐标变号。','左右翻转。']):isCodeQuiz()?[i===16?'检查角度的单位。':'同名声明会覆盖。',i===16?'使用 deg。':'用空格连接两个函数。',transform(g)]:!k?['比较结果与题目要求。','从右向左作用。','书写顺序为 '+active(g).map(a=>names[a]).join(' → ')]:['xy'.includes(k)?'先观察移动方向。':k==='r'?'注意箭头的旋转方向。':'ab'.includes(k)?'比较宽高与朝向。':'hv'.includes(k)?'观察平行边。':'寻找固定点。','调整'+fieldName(k)+'。',fieldName(k)+' 设为 '+g[k]+('xy'.includes(k)?'px':'uw'.includes(k)?'%':'rhv'.includes(k)?'°':' 倍')];
  const m=prompts[quiz.level];quiz.level=Math.min(2,quiz.level+1);return say(m)
 }
 if(answers&&quiz.answer==='-1')return say('请选择一个方向。');
 saved.tries[i]=(saved.tries[i]||0)+1;save();
 if(!ok){
  if(!saved.passed.includes(i))add('wrong',i);
  return say(answers?'再想想方向。':invalid||draft.problem?'请在编辑器中修复当前声明。':equal?'终点重合，但请检查指定方向、圈数或写法。':!k?'请检查函数的书写顺序。':'请调整'+fieldName(k)+'。')
 }
 if(!saved.wrong.includes(i))add('first',i);
 if(!saved.hints[i]&&!saved.wrong.includes(i))add('independent',i);
 add('passed',i);quiz.solved=true;
 if(answers){s=g;render();if(innerWidth<=900)adapt()}
 say('回答正确！'+(answers?(i===14?'向右的点顺时针旋转后落在下方。':'横坐标变号，左右翻转。'):''));
 code(frame);buttons();refresh()
}
let tourIndex=6;
const tourInstructions=['试着拖动紫色卡片，改变它的位置。','拖动左栏平移 X 滑块，或按方向键微调。','点击「原始位置」，观察灰框。','拖动橙色原点，或用方向键改变位置。','把代码中的 transform 改为 rotate(30deg)，或应用任意有效变换。','点击属性栏的重置，回到初始状态。'];
function tourAction(action){
 if(tourIndex>=6||['move','slide','compare','origin','editor','reset'][tourIndex]!==action)return;
 $('nextTour').disabled=false;$('tour').querySelector('p').textContent='✓ 已完成。'+tourInstructions[tourIndex]
}
$('lx').addEventListener('input',()=>tourAction('slide'));$('compare').addEventListener('change',()=>tourAction('compare'));pin.addEventListener('keydown',()=>tourAction('origin'));

 
// Indexed by exercise, independent of the chapter open in the reference panel.
const solutions=[
 'X 轴正向朝右。只给 X 加 80px，Y 保持 0，中心从 (0, 0) 到 (80, 0)。',
 '这里 Y 轴朝下为正，向上 60px 要写 −60px，X 不变。',
 '平移的第一个数控制左右，第二个控制上下。左移用 −70px，下移用 +40px，两者同时生效。',
 '当前页面从左到右书写。正角度顺时针，45° 是八分之一圈，默认原点在中心。',
 '逆时针转 30° 写 −30deg。顺时针 330° 虽然终点相同，却不符合指定的转动方向。',
 '70% 对应倍率 0.7。scale(0.7) 同时改变宽和高，面积变成原来的 49%。',
 'X 倍率取 −1，点到竖直中线的距离不变，左右对调。Y 倍率为 1，上下不变。',
 'skewX(20deg) 保留纵坐标。相对原点的水平位移等于纵坐标乘 tan(20°)，下边向右错开。',
 'skewY(-15deg) 保留横坐标。相对原点的纵向位移等于横坐标乘 tan(−15°)，右边向上错开。',
 '左上角是 0% 0%。将原点移到这里后旋转 35°，左上角固定，中心沿圆弧移动。',
 '0% 50% 位于左边中点。只把 X 放大到 1.5 倍，左边不动，右边增加原宽的 50%。',
 '在固定坐标系中从右往左作用。先将中心移至 (100, 0)，再绕初始中心顺时针旋转 90°，得到 (0, 100)。',
 '参考解先绕中心旋转 30°，再向右 60px、向下 30px。其他写法只要四个对应顶点在判题容差内重合，位置和朝向就符合目标。',
 '绕同一原点旋转 180° 与 scale(-1, -1) 都把相对坐标 (x, y) 变为 (−x, −y)。两种写法的最终图形等效，中间过程可以不同。',
 '答案是向下。局部 X 轴顺时针旋转 90° 后朝下，沿这条轴正向平移 100px，中心正好落在起点下方。',
 '答案是左右翻转。横坐标相对中心变号，纵坐标不变。F 的竖笔画会从左边换到右边。',
 'rotate(45) 缺少角度单位。这里要用 rotate(45deg) 表示顺时针 45°，数字和 deg 之间不能有空格。',
 '同一规则里两条同等优先级的有效 transform 声明以后者为准。用空格把函数合在一条声明里，平移写左边，旋转写右边，中心才会水平右移 50px。',
 '固定左侧中点 0% 50%，把填充条的 X 倍率设为 0.75，Y 保持 1。右端停在全长的四分之三处，实际进度通常在 0%–100% 之间。',
 '先绕中心等比放大至 1.1 倍，再上移 15px。平移写在缩放左边，若交换顺序，位移也会被放大，变成 16.5px。'
];
function reviewAnswer(){
 const g=goal(),multiple=task===12||task===13;
 show(exercises[task][0]+' · 解法','<p>'+exercises[task][1]+'</p>'+
  (multiple?'<h3>你的解法</h3><pre id="ownSolution"></pre>':'')+
  '<h3>参考解法</h3><pre>'+cssText(g)+'</pre><p id="reason">'+solutions[task]+'</p><p>参考解的最终中心 ('+point(g).map(fmt).join(', ')+')。</p>');
 if(multiple)$('ownSolution').textContent=draft.raw??cssText(effective(s))
}
