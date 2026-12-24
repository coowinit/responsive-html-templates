'use strict';
const dlg=document.querySelector('dialog');
let pending=0;
function show(title,html,wide=false){
 cancelAnimationFrame(pending);pauseMain();dlg.classList.toggle('wide',wide);$('heading').textContent=title;$('body').innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
click('close',()=>dlg.close());dlg.onclose=()=>cancelAnimationFrame(pending);
let saved={seen:[],touched:[],tries:{},hints:{},independent:[],done:[],passed:[],wrong:[],first:[],last:0},local=true;
try{Object.assign(saved,JSON.parse(localStorage.getItem('transform-lab-13')))}catch{local=false}
function save(){try{localStorage.setItem('transform-lab-13',JSON.stringify(saved))}catch{local=false}}
function add(k,n){if(!saved[k].includes(n))saved[k].push(n);save()}
function view(){
 $('learn').classList.toggle('on',learning);$('free').classList.toggle('on',!learning&&task<0&&example<0);
 $('cases').classList.toggle('on',example>=0&&task<0);$('tasks').classList.toggle('on',task>=0);$('lesson').hidden=task<0;
 const [title,desc,syntax,how,err]=lessons[chapter];
 $('chap').innerHTML='<small>'+(learning?'课程进度　'+saved.done.length+' / 8':'知识速查')+'</small>'+(learning?'<progress value="'+saved.done.length+'" max="8"></progress>':'')+'<div class="picker"><span id="chapterTitle"></span><select aria-label="选择章节" id="pick">'+lessons.map(([name],i)=>'<option value="'+i+'">0'+(i+1)+'　'+name+(saved.done.includes(i)?' ✓':'')+'</option>').join('')+'</select></div>';
 $('pick').value=chapter;$('chapterTitle').textContent=$('pick').selectedOptions[0].textContent;$('pick').onchange=()=>{const i=+$('pick').value;if(learning)load(i);else{chapter=i;view()}};
 $('teach').innerHTML='<h2>'+title+'</h2><p>'+desc+'</p><code>'+syntax+'</code><h3>动手试试</h3><p>'+how+(chapter===1?'<span id="measureTip"></span>':'')+'</p><h3>容易忽略的细节</h3><p>'+err+'</p>';
 $('actions').innerHTML='<button id="flow">文档流实验 ↗</button><button id="pair">顺序对比 ↗</button>'+(learning?'<button class="primary" id="finish">'+(chapter===7?'完成本章，查看记录':'完成本章，继续学习 →')+'</button>':'');
 measureTipText();click('flow',flow);click('pair',()=>compareLab('current'));
 setupLesson()
}
function mountLesson(i){
 disconnectCase();task=-1;chapter=i;add("seen",i);learning=true;saved.last=i;save();document.body.classList.remove('hide');view();reset(lessons[i][5]);newHistory();home();if((innerWidth<=900&&i>0)||$('warn').textContent)adapt()
}
click('learn',()=>load(saved.last));
function free(){enter('free')}
click('free',free);click('fold',()=>document.body.classList.toggle('hide'));
click('top',()=>scrollTo(0,0));
document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{const e=document.querySelector(b.dataset.jump);window.scrollBy(0,e.getBoundingClientRect().top-$('stage').offsetHeight-4)});
click('help',()=>show('快速上手','<button id="redoTour">重新体验操作引导</button>'+[
 '拖动卡片移动，白色手柄缩放，紫色圆柄旋转。按住 Shift 等比缩放或每 15° 吸附。用 Ctrl / ⌘ + Z 撤销，Ctrl / ⌘ + Y 重做。',
 '显示设置可开启局部坐标轴。红色 X′、蓝色 Y′ 随元素转动，灰色固定轴保持不动。组合变换的橙色弧线标注参数角度。',
 '点击属性标题折叠，眼睛图标暂停单项，回转箭头重置单项。选中函数后按左右方向键调整位置，Esc 取消。',
 '编辑器每类变换可写一次，平移共用一个单位。输入合法后会自动替换当前变换，缺省属性回到默认值。各章节、练习和案例分别保留当前会话中的操作历史。',
 '学习模式按章节载入示例，自由实验会保留当前参数。点击属性面板的重置恢复初始状态。',
 '灰框是原始位置。拖动橙点设置原点，紫点表示变换后的同一点。重合时橙点在上。',
 '画布中心为 (0, 0)，X 向右、Y 向下。拖动背景平移视图，点击倍率恢复 100% 并居中。适应画布只调整本次显示。',
 '点选两个函数交换顺序。分步演示按固定坐标系从右往左计算。结束演示后再检查练习。',
 '手机可通过底栏定位面板。绿色半透明卡片为练习目标，留意字母和箭头。',
 '代码区可复制当前步骤。应用案例提供独立网页示例。学习记录保存在当前浏览器中，离线文件的存储取决于浏览器设置。'
].map((v,i)=>'<p>0'+(i+1)+'　'+v+'</p>').join('')));
function flow(){
 show('文档流实验 · 观察 C 的位置','<p>改变中间元素 B 的位置或宽度，观察 C 是否跟着移动。虚线标记 B 的初始位置。</p><div id="abc"><div>A</div><div>B</div><div>C</div></div><div class="row" id="methods">'+['初始','transform','相对定位','margin','width'].map(v=>'<button>'+v+'</button>').join('')+'</div><code id="rule"></code><p id="why"></p>');
 const buttons=document.querySelectorAll('#methods button');
 buttons.forEach((b,i)=>b.onclick=()=>{
 buttons.forEach(e=>e.classList.toggle('on',b===e));
 const css=['transform: none','transform: translateX(35px)','position: relative; left: 35px','margin-left: 35px','width: 85px'][i];
 $('abc').children[1].style.cssText=css;$('rule').textContent=css+';';$('why').textContent=i===0?'三个元素的宽度均为 50px。':i<3?'B 向右移动，但原来的空间保留。C 没有移动。':'在这个不收缩的弹性布局中，B 占用的空间增加，C 向右移动了 35px。'
 });buttons[0].click()
}
function dual(slant){
 let n=0,playing=false;
 show(slant?'旋转与倾斜 · 同角度比较':'双画布 · 平移与旋转','<div class="row">'+(slant?'':'<label>向右 <input type="range" id="dist" min="0" max="150" value="100"> <output id="dval"></output></label>')+'<label>角度 <input type="range" id="angle" min="-180" max="180" value="'+(slant?30:90)+'"> <output id="aval"></output></label></div><div class="duo"><div id="sideA"></div><div id="sideB"></div></div><div class="row"><button id="back">上一步</button><button id="auto" class="primary">同步播放</button><button id="forward">下一步</button><span id="phase"></span></div><p>'+(slant?'旋转保留直角，水平倾斜会让上下边错开。':'固定坐标系下从右向左计算。A 先旋转再平移，B 先平移再绕初始中心旋转。虚线记录中心轨迹。')+'</p>',true);
 if(slant){$('angle').min=-45;$('angle').max=45}
 const max=slant?1:2;
 function paintBoth(){
 const x=slant?0:+$('dist').value,r=+$('angle').value;
 $('aval').textContent=r+'°';if(!slant)$('dval').textContent=x+'px';
 for(let i=0;i<2;i++){
 const p={...base,x,r:slant&&i?0:r,h:slant&&i?r:0,order:i?'rtsk':'trsk'};
 function frame(t){
 const a=Math.min(1,t),b=Math.max(0,t-1);
 return {...p,x:p.x*(i?a:b),r:p.r*(i&&!slant?b:a),h:p.h*a}
 }
 const q=frame(n),[X,Y]=point(q);
 let trail='';for(let t=0;t<n;t+=.04)trail+=point(frame(t)).join(',')+' ';
 const title=slant?(i?'skewX('+r+'deg)':'rotate('+r+'deg)'):i?'rotate('+r+'deg) translateX('+x+'px)':'translateX('+x+'px) rotate('+r+'deg)';
 $(i?'sideB':'sideA').innerHTML='<b>'+(i?'B':'A')+'</b><code>'+title+'</code><svg viewBox="-230 -225 460 450">'+axes(230,225)+'<rect x="-48" y="-32" width="96" height="64" fill="none" stroke="#9da4bc" stroke-dasharray="5 4"/><polyline fill="none" stroke="#008176" stroke-width="3" stroke-dasharray="5 3" points="'+trail+X+','+Y+'"/><g transform="translate('+X+' '+Y+') rotate('+q.r+') skewX('+q.h+')"><rect x="-48" y="-32" width="96" height="64" fill="#5947e3" rx="6"/><text x="-35" y="17" font-size="46" fill="white">F ↗</text></g>'+dot(X,Y,'#fd7d37',6)+'</svg><small>中心 ('+fmt(X)+', '+fmt(Y)+')</small>'
 }
 $('phase').textContent='步骤 '+fmt(n)+' / '+max;$('back').disabled=n===0;$('forward').disabled=n===max;$('auto').textContent=playing?'暂停':'同步播放'
 }
 function pause(){playing=false;cancelAnimationFrame(pending)}
 click('back',()=>{pause();n=Math.max(0,Math.ceil(n)-1);paintBoth()});click('forward',()=>{pause();n=Math.min(max,Math.floor(n)+1);paintBoth()});
 click('auto',()=>{
 if(playing){pause();paintBoth();return}
 if(n===max)n=0;playing=true;let start=performance.now()-n*1300;
 function run(now){n=Math.max(0,Math.min(max,(now-start)/1300));if(n===max)playing=false;paintBoth();if(playing)pending=requestAnimationFrame(run)}
 pending=requestAnimationFrame(run)
 });
 $('angle').oninput=paintBoth;if(!slant)$('dist').oninput=paintBoth;n=max;paintBoth()
}
click('slant',()=>dual(true));click('twins',()=>compareLab('current'));
// 案例采用独立 HTML 和 CSS，预览与复制使用同一份源代码。
const demos=[
 ['商品卡片悬浮','点击开关或悬停在商品上。上移 10px 并放大，不改变列表占位。','<div class="product"><div class="lamp"></div><b>Halo　桌灯</b><p>磨砂白　¥ 269</p></div>',
 '.product{background:white;padding:13px;width:170px;border-radius:15px;box-shadow:0 6px 20px #30376c20}\n.lamp{height:93px;margin-bottom:10px;background:radial-gradient(ellipse at 50% 85%,#7a6756 10%,transparent 11%),linear-gradient(#7a6756,#7a6756) center 80% / 5px 52% no-repeat,#ece6da;border-radius:9px}\n.lamp:before{content:"";display:block;margin:auto;width:83px;height:48px;background:#fffaf2;border-radius:50px 50px 4px 4px;transform:translateY(8px)}',
 '.product:hover,#switch:checked ~ main .product{transform:translateY(-10px) scale(1.05);box-shadow:0 14px 24px #30376c38}'],
 ['侧栏滑出','点击开关隐藏导航。平移 -100% 对应侧栏自身的完整宽度。','<div class="screen"><h3>工作台</h3><aside>项目首页<br>我的文件<br>团队成员</aside></div>',
 '.screen{width:min(260px,calc(100vw - 26px));height:170px;position:relative;overflow:hidden;background:white;border-radius:12px;text-align:right;padding:20px}\naside{position:absolute;inset:0 auto 0 0;padding:20px;background:#262852;color:white;text-align:left;line-height:2.6}',
 '#switch:checked ~ main aside{transform:translateX(-100%)}'],
 ['拍立得照片','观察照片底边中点。它是本次旋转的固定点。','<figure><div></div>Sunset　/　07</figure>',
 'figure{padding:10px;background:white;box-shadow:0 10px 20px #1b224528;margin:0;text-align:center;font:italic 16px/2 Georgia}\nfigure div{width:158px;height:125px;background:linear-gradient(150deg,transparent 62%,#193e51 62%),linear-gradient(38deg,#316c78 34%,transparent 34%),radial-gradient(circle at 60% 35%,#fff5bf 14%,transparent 15%),linear-gradient(#fa957c,#ffe3b3)}',
 '#switch:checked ~ main figure{transform-origin:50% 100%;transform:rotate(-13deg)}'],
 ['上传进度条','切换到 65% 进度。固定左边缘，只压缩彩色填充条。','<section>上传项目文件 <b></b><div><i></i></div></section>',
 'section{background:white;padding:20px;border-radius:13px;width:min(250px,calc(100vw - 26px))}b{float:right}b:after{content:"100%"}section div{margin-top:15px;background:#e4e6f5;border-radius:8px;overflow:hidden}i{display:block;height:12px;background:#6153ee}',
 '#switch:checked ~ main i{transform-origin:left center;transform:scaleX(.65)}\n#switch:checked ~ main b:after{content:"65%"}'],
 ['导航图标镜像','点击切换前后方向。只翻转箭头，文字仍可正常阅读。','<div><b>阅读章节</b><span>➜</span></div>',
 'div{background:white;display:flex;align-items:center;padding:15px 22px;gap:20px;border-radius:40px}span{font-size:32px;color:#5846e9}',
 '#switch:checked ~ main span{transform:scaleX(-1)}'],
 ['促销标签','让背景倾斜，文字保持水平。伪元素独立承担变换。','<strong>限时优惠　−20%</strong>',
 'strong{position:relative;isolation:isolate;padding:14px 23px;color:white;font-size:19px}strong:before{content:"";position:absolute;inset:0;z-index:-1;background:#e95234}',
 '#switch:checked ~ main strong:before{transform:skewX(-18deg)}'],
 ['折叠菜单','从顶部收起菜单。观察下方内容的位置，缩放不会自动收回布局空间。','<div><b>项目分类 ▾</b><section>设计资源<br>开发工具</section><small>下方内容</small></div>',
 'div{width:190px}b,section{display:block;padding:10px 16px;background:white;border-radius:8px}section{margin:5px 0;line-height:2;background:#e1dffe}',
 '#switch:checked ~ main section{transform-origin:top;transform:scaleY(0)}'],
 ['环形快捷入口','旋转决定方位，平移决定半径。末尾反向旋转让文字保持正向。','<div>'+['画','笔','剪','贴','形','色'].map((v,i)=>'<i style="--a:'+60*i+'deg">'+v+'</i>').join('')+'</div>',
 'div{display:grid;grid-template-columns:repeat(3,44px);gap:9px}i{display:grid;place-items:center;color:white;background:#5749df;border-radius:50%;height:44px;font-style:normal}',
 '#switch:checked ~ main div{grid-template-columns:44px}#switch:checked ~ main i{grid-area:1/1;transform:rotate(var(--a)) translateX(82px) rotate(calc(-1 * var(--a)))}']
];
function caseMenu(){
 show('应用案例 · 12 个可操作组件',demos.map(([name,desc],i)=>'<button data-demo="'+i+'">'+String(i+1).padStart(2,'0')+'　'+name+'<small>'+desc+'</small></button>').join(''));
 document.querySelectorAll('[data-demo]').forEach(b=>b.onclick=()=>demo(+b.dataset.demo))
}
click('cases',caseMenu);
function demo(i){
 const [title,desc,html,style,effect]=demos[i];
 const page='<!doctype html>\n<html lang="zh-CN"><meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>'+title+'</title>\n<style>\n*{box-sizing:border-box}body{margin:0;padding:12px;background:#f4f6fc;color:#262852;font:14px/1.5 system-ui}main{display:grid;place-items:center;height:245px}p{margin:0}input{accent-color:#5846e9}label{cursor:pointer}\n'+style+'\n'+effect+'\n</style>\n<input id="switch" type="checkbox"><label for="switch">切换变换效果</label>\n<main>'+html+'</main></html>';
 show(String(i+1).padStart(2,'0')+'　'+title,'<p>'+desc+'</p><iframe title="组件预览" sandbox=""></iframe><code id="effect"></code><div class="row"><button id="useCase" class="primary">载入实验室</button><button id="again">返回案例</button><button id="following">下个案例</button><button id="get" class="primary">复制完整 HTML</button></div><details><summary>查看完整 HTML 与 CSS</summary><pre id="demoCode"></pre></details>');
 document.querySelector('iframe').srcdoc=page;$('effect').textContent=effect;$('demoCode').textContent=page;
 click('useCase',()=>loadCase(i));click('again',caseMenu);click('following',()=>demo((i+1)%demos.length));click('get',async()=>{
 try{await navigator.clipboard.writeText(page);$('get').textContent='已复制'}catch{$('demoCode').parentElement.open=true;getSelection().selectAllChildren($('demoCode'));$('get').textContent=document.execCommand('copy')?'已复制':'请手动复制'}
 })
}

demos.push(
 ['水平垂直居中','left 和 top 各取父容器的 50%，再向左、向上各移自身尺寸的一半。','<div class="well"><b>正中</b></div>',
 '.well{width:min(224px,90%);height:144px;position:relative;border:1px dashed #7774bf;background:#ebebff}.well b{position:absolute;top:50%;left:50%;width:76px;text-align:center;line-height:40px;background:#5544dc;color:white;border-radius:9px}',
 '#switch:checked ~ main .well b{transform:translate(-50%,-50%)}'],
 ['图片悬停放大','指向图片或使用开关。图片放大时外框裁切溢出的部分。','<div class="photo"><div></div></div>',
 '.photo{width:206px;height:144px;overflow:hidden;border-radius:14px}.photo div{width:100%;height:100%;background:linear-gradient(150deg,transparent 58%,#143e51 59%),linear-gradient(40deg,#46898c 40%,transparent 41%),radial-gradient(circle at 64% 34%,#fff6c5 12%,transparent 13%),linear-gradient(#ee9e77,#ffddbc)}',
 '.photo:hover div,#switch:checked ~ main .photo div{transform:scale(1.25)}'],
 ['展开箭头','点击开关，观察箭头绕中心翻转。','<section class="faq">查看详情 <span>⌄</span><p>继续阅读使用说明。</p></section>',
 '.faq{background:white;padding:15px;border-radius:10px;width:200px}.faq span{display:inline-grid;place-items:center;width:32px;height:32px;float:right;font-size:22px;line-height:1}.faq p{display:none;padding-top:22px;color:#777}',
 '#switch:checked ~ main .faq span{transform:rotate(180deg)}#switch:checked ~ main p{display:block}'],
 ['商品角标定位','右上角由绝对定位确定。移动徽章自身的一半，让中心落在角点。','<div class="tile">Studio Kit<b>NEW</b></div>',
 '.tile{position:relative;background:#262850;color:white;border-radius:14px;padding:36px 24px;width:150px}.tile b{position:absolute;right:0;top:0;background:#fd7542;color:white;padding:6px 12px;border-radius:18px}',
 '#switch:checked ~ main b{transform:translate(50%,-50%)}']
);
