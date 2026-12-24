'use strict';
// 每个工作区独立保留参数、编辑器、历史、播放位置和练习状态。
const sessions=new Map(),blankDraft=()=>({raw:null,problem:'',kind:''});
const emptyQuiz=()=>({solved:false,answer:'-1',level:0,key:'',message:'',tried:false});
let workspace='',draft=blankDraft(),quiz=emptyQuiz(),restoring=false;
const ui={mode:'teach',before:false},isCodeQuiz=()=>task===16||task===17;
function snap(name){return {name,state:{...s},draft:{...draft},lock:$('lock').checked}}
function sameState(h){return JSON.stringify([h.state,h.draft,h.lock])===JSON.stringify([s,draft,$('lock').checked])}
function switchTab(i){
 const tabs=document.querySelectorAll('.source>.row:first-child button:not(#copy)');
 tabs.forEach((b,j)=>b.classList.toggle('on',j===i));tab=i;code(frame)
}
function stash(){
 if(!workspace)return;
 pauseMain();
 sessions.set(workspace,{...snap(''),chapter,step,resumeAt,stack,cursor,quiz:{...quiz},tab,zoom,px,py,
  mode:ui.mode,prefs:{...prefs},collapsed:panels.map(g=>g.classList.contains('closed')),
  opts:['dots','compare','automatic','guides'].map(id=>$(id).checked)})
}
function enter(key,restart=false){
 dlg.close();stash();stop();
 if(tourIndex<6&&workspace&&workspace!==key)tour(6);
 if(restart)sessions.delete(key);
 const old=sessions.get(key),carry=effective(s);
 workspace=key;restoring=true;step=null;cursor=-1;selected='';quiz=emptyQuiz();draft=blankDraft();
 task=-1;$('lesson').replaceChildren();disconnectCase();$('automatic').checked=false;
 $('compare').checked=$('dots').checked=$('guides').checked=true;
 document.body.classList.remove('bigEdit','focusView','noLeft');$('bigEdit').textContent='展开编辑';
 $('editor').blur();
 $('canvas').classList.add('dots');$('ghost').hidden=false;
 ui.before=false;ui.mode='teach';
 const [kind,index]=key.split('/'),i=Number(index);
 if(kind==='chapter')mountLesson(i);
 if(kind==='case'){mountCase(i);ui.mode='edit'}
 if(kind==='task')mountTask(i);
 if(kind==='free'){learning=false;chapter=old?.chapter??chapter;view();reset(old?{}:carry);ui.mode='edit'}
 if(old){
  if(!learning&&chapter!==old.chapter){chapter=old.chapter;view()}
  s={...old.state};stack=old.stack;cursor=old.cursor;step=old.step;resumeAt=old.resumeAt;
  draft={...old.draft};quiz={...old.quiz};zoom=old.zoom;px=old.px;py=old.py;
  Object.assign(prefs,old.prefs);ui.mode=old.mode;$('lock').checked=old.lock;
  old.collapsed.forEach((v,j)=>collapse(j,v));
  ['dots','compare','automatic','guides'].forEach((id,j)=>$(id).checked=old.opts[j]);
  $('canvas').classList.toggle('dots',$('dots').checked);$('ghost').hidden=!$('compare').checked;
  if($('answer'))$('answer').value=quiz.answer
 }else{newHistory()}
 restoring=false;grouping=null;syncView();render();buttons();switchTab(old?.tab??0);home();
 if(resumeAt){$('play').textContent='继续';$('progress').textContent='已暂停 · '+round(step)+' / '+active(s).length}
 if(isCodeQuiz()&&!quiz.solved)positionEditor();
}
function load(i){enter('chapter/'+i)}
function start(i){enter('task/'+i)}
function loadCase(i){enter('case/'+i)}
function resetWorkspace(){
 if(task>=0){enter(workspace,true);return}
 draft=blankDraft();reset(example>=0?preset[example]:{});tourAction('reset')
}
// 分数步骤本身就是当前帧。暂停、逐步和弹窗共享同一个位置。
function pauseMain(){
 if(!running)return;
 cancelAnimationFrame(raf);running=false;$('play').textContent='继续'
}
function animateTo(end,continuous=false){
 const from=step;stop();const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.max(40,Math.abs(end-from)*850);
 const begin=performance.now();running=true;resumeAt=[end,continuous];$('play').textContent='暂停';
 function tick(now){
  const t=Math.min(1,Math.max(0,(now-begin)/duration));
  step=t===1?end:from+(end-from)*t;
  const p=effective(portion(s,step));draw(p);code(p);
  const n=Math.ceil(Math.max(from,end)),k=active(s).reverse()[n-1];
  $('progress').textContent='第 '+n+' 步 · '+Math.round((step-n+1)*100)+'%';
  $('prev').disabled=step===0;$('next').disabled=step===active(s).length;
  document.querySelector('[data-fn="'+k+'"]')?.classList.add('on');
  panels.forEach((g,i)=>{g.classList.toggle('focus',keys[i]===k);if(keys[i]===k)g.style.opacity=1});
  if(t<1){raf=requestAnimationFrame(tick);return}
  stop();render();if(continuous&&step<active(s).length)animateTo(step+1,true)
 }
 raf=requestAnimationFrame(tick)
}
click('prev',()=>animateTo(Math.max(0,Math.ceil(step)-1)));
click('next',()=>animateTo(Math.min(active(s).length,Math.floor(step)+1)));
click('play',()=>{
 if(running)return pauseMain();
 if(resumeAt)return animateTo(...resumeAt);
 if(step===active(s).length){step=0;render()}animateTo(Math.floor(step)+1,true)
});
click('replay',()=>{stop();step=0;selected='';render();animateTo(1,true)});
// 只规范化有效表达式。错误输入保留在独立草稿内。
function panelValue(n){return +n.toFixed(+$('precision').value)}
function indicatePrecision(){
 const approx=[];
 for(const k in limits){
  const input=$('n'+k),actual=s[k],short=panelValue(actual);
  if(!input)continue;
  const diff=actual!==short;
  input.classList.toggle('approx',diff);
  input.title=diff?'≈ '+short+'，实际值 '+decimal(actual):'';
  if(diff)approx.push(fieldName(k)+' ≈ '+short);
 }
 return approx.length?' · 面板近似值 '+approx.join('、')+'，CSS 保留实际值':''
}
function code(p){
 if(!p)return;
 $('work').hidden=tab!==0;const pre=document.querySelector('.source pre');pre.hidden=tab===0;
 const paused=step!==null,raw=!paused&&draft.raw!==null;
 $('editor').readOnly=paused||quiz.solved;
 const text=raw?draft.raw:cssText(p);
 if(!writing&&$('editor').value!==text)$('editor').value=text;
 const d=$('diagnosis');d.className=raw?draft.kind:'';
 d.textContent=paused?'演示只读 · 结束演示后恢复草稿':raw&&draft.problem?draft.problem+' 画布保留最近有效状态。':raw?'✓ 已应用 · 保留输入写法':'输入完整声明后自动应用';
 d.textContent+=indicatePrecision();
 for(const id of ['copy','download','tryCase','exportCase'])$(id).disabled=!!(raw&&draft.problem)&&(id!=='copy'||tab===0);
 if(raw&&draft.problem)d.textContent+=' 请先修正或还原草稿。';
 pre.textContent=tab===2?htmlPage(p):cssText(p,true);
 if(paused&&step>0&&tab===1){
 const word=funcs(p)[active(s).reverse()[Math.ceil(step)-1]];
 if(word)pre.innerHTML=pre.innerHTML.replace(word,'<mark>'+word+'</mark>')
 }
 $('restore').disabled=$('format').disabled=paused||quiz.solved||isCodeQuiz();
 $('format').disabled||=!!draft.problem;
}
function diagnose(raw){
 try{return {value:parseCSS(raw)}}
 catch(err){
 const parts=raw.replace(/\/\*[\s\S]*?\*\//g,'').replace(/^[^{]*\{/,'').replace(/\}\s*$/,'').split(';').filter(a=>a.trim());
 const valid=parts.length&&parts.every(a=>{const i=a.indexOf(':');return i>0&&CSS.supports(a.slice(0,i).trim(),a.slice(i+1).trim())});
 return {kind:valid?'limit':'error',problem:(valid?'浏览器支持此写法，面板有限制。':'语法提示 · ')+err.message}
 }
}
$('editor').oninput=()=>{
 if(step!==null||quiz.solved)return;
 const raw=$('editor').value,r=diagnose(raw);
 draft={raw,kind:r.kind||'',problem:r.problem||''};
 if(!r.value){code(frame);changed($('editor'));updateQuiz();return}
 writing=true;s=r.value;$('lock').checked=false;edit($('editor'));writing=false;tourAction('editor')
};
$('precision').onchange=()=>{for(const k in limits)$('n'+k).value=panelValue(s[k]);code(frame)};
for(const id of ['restore','format'])click(id,()=>{draft=blankDraft();code(frame);changed()});
function downloadPage(text,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/html;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
click('download',()=>downloadPage(htmlPage(frame),'Transform-Example.html'));
