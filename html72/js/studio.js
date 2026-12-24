'use strict';
const prefs={axis:true,ticks:true,distance:true,arc:true,vertices:true,local:false,handles:true};
const labels={axis:'固定坐标轴',ticks:'坐标刻度',distance:'中心位移',arc:'旋转角度',vertices:'顶点连线',local:'局部坐标轴 X′ / Y′',handles:'变换手柄'};
click('display',()=>{
 show('画布显示','<p>固定轴以灰色显示。红色 X′ 与蓝色 Y′ 表示变换后局部正方向。橙点可拖动，圆形手柄旋转，方形手柄缩放。</p>'+Object.keys(prefs).map(k=>'<label><input type="checkbox" id="opt'+k+'" '+(prefs[k]?'checked':'')+'>'+labels[k]+'</label>').join(''));
 for(let k in prefs)$('opt'+k).onchange=e=>{prefs[k]=e.target.checked;$('guides').checked=true;refresh()}
});
function effective(p){
 const q={...p};
 for(let k of p.off)for(let a of k==='o'?'uw':groups[keys.indexOf(k)][2])q[a]=base[a];
 return q
}
const keyOf=a=>'uw'.includes(a)?'o':keys[groups.findIndex(g=>g[2].includes(a))];
function enableKey(a){s.off=s.off.replace(keyOf(a),'')}
function localAxes(p){
 if(!prefs.local)return '';
 const [x,y]=point(p);let result='';
 for(const [a,b,c,t] of [[1,0,'#dc372e','X′'],[0,1,'#007adb','Y′']]){
 const [u,v]=point(p,a,b),n=Math.hypot(u-x,v-y);if(n<1e-6)continue;
 const h=(u-x)/n,j=(v-y)/n,r=Math.min(92,$('canvas').clientHeight*.36)/zoom,X=x+r*h,Y=y+r*j;
 result+=line(x,y,X,Y,c)+line(X,Y,X-(9*h-5*j)/zoom,Y-(9*j+5*h)/zoom,c)+line(X,Y,X-(9*h+5*j)/zoom,Y-(9*j-5*h)/zoom,c)+label(X+4,Y-4,t,c)
 }
 return result
}
let stack=[],cursor=-1,grouping=null;
function newHistory(){stack=[snap('初始状态')];cursor=0;grouping=null;buttons()}
function buttons(){if(isCodeQuiz()||quiz.solved){$("undo").disabled=$("redo").disabled=true;return}$('undo').disabled=cursor<1;$('redo').disabled=cursor>=stack.length-1}
function changed(e){
 if(restoring||cursor<0||drag||sameState(stack[cursor]))return;
 const last=stack[cursor].state;
 const name=e===$('editor')?'编辑 CSS':last.order!==s.order?'调整顺序':last.off!==s.off?'切换属性':last.unit!==s.unit?'切换单位':Object.keys(limits).filter(k=>s[k]!==last[k]).map(a=>keyOf(a)==='o'?'origin':names[keyOf(a)]).filter((v,i,l)=>l.indexOf(v)===i).join(' + ')||'调整';
 if(e&&grouping===e&&cursor===stack.length-1&&cursor>0)stack.pop();else stack.splice(cursor+1);
 stack.push(snap(name));if(stack.length>100)stack.shift();cursor=stack.length-1;grouping=e||null;buttons();
 if(learning&&!saved.touched.includes(chapter))add('touched',chapter)
}
document.addEventListener('focusout',()=>grouping=null);
document.addEventListener('pointerup',()=>grouping=null);
function jump(i){
 if(isCodeQuiz()||quiz.solved||!stack[i])return;
 cursor=i;const item=stack[i];s={...item.state};draft={...item.draft};grouping=null;$('lock').checked=item.lock;stop();step=null;render();updateQuiz();buttons()
}
click('undo',()=>jump(cursor-1));click('redo',()=>jump(cursor+1));
click('history',()=>{
 show('操作历史 · 当前实验',stack.map(({name,state},i)=>'<button data-log="'+i+'">'+(i===cursor?'● ':'')+(i+1)+'　'+name+'<small>'+transform(state)+' · '+origin(state)+'</small></button>').reverse().join(''));
 document.querySelectorAll('[data-log]').forEach(b=>b.onclick=()=>{jump(+b.dataset.log);dlg.close()})
});
document.addEventListener('keydown',e=>{
 if(dlg.open||e.target===$('editor')||isCodeQuiz()||quiz.solved)return;
 if(e.key==='Escape'&&selected){selected='';render()}
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();jump(cursor+(e.shiftKey||e.key.toLowerCase()==='y'?1:-1))}
});
function sortKey(e,k){
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();const a=[...s.order],i=a.indexOf(k),j=i+(e.key==='ArrowLeft'?-1:1);
 if(!a[j])return;[a[i],a[j]]=[a[j],a[i]];s.order=a.join('');edit()
}
const panels=[...document.querySelectorAll('.group'),$('orig')];
panels.forEach((g,i)=>{
 const key='trsko'[i],head=g.firstElementChild,title=head.querySelector('b').textContent;
 head.innerHTML='<button class="switch" id="show'+key+'">'+title+' ▾</button><code>'+(names[key]||'origin')+'</code><button id="enable'+key+'" title="临时启用或禁用'+title+'">◉</button><button title="重置'+title+'" id="clear'+key+'">↺</button>';
 click('show'+key,()=>collapse(i,!g.classList.contains('closed')));
 click('enable'+key,()=>{s.off=s.off.includes(key)?s.off.replace(key,''):s.off+key;edit()});
 click('clear'+key,()=>{for(let a of i===4?'uw':groups[i][2])s[a]=base[a];s.off=s.off.replace(key,'');edit()})
});
function collapse(i,closed){panels[i].classList.toggle('closed',closed);const b=panels[i].querySelector('.switch');b.setAttribute('aria-expanded',!closed);b.textContent=b.textContent.slice(0,-1)+(closed?'▸':'▾')}
function syncPanel(){[...'trsko'].forEach((k,i)=>{const muted=s.off.includes(k);icon($('enable'+k),muted?'off':'eye',(muted?'启用':'禁用')+(names[k]||'原点'));$('enable'+k).setAttribute('aria-pressed',!muted);panels[i].classList.toggle('muted',muted)})}
// 用变换后的基向量把屏幕位移换算为属性增量。
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot2=(a,b)=>a[0]*b[0]+a[1]*b[1];
function solve([x,y],[u,v],[a,b]){
 const det=x*v-y*u;
 if(Math.abs(det)<1e-7)return null;
 return [(a*v-b*u)/det,(b*x-a*y)/det]
}
function at(e){const r=$('world').getBoundingClientRect();return [(e.clientX-r.left)/zoom,(e.clientY-r.top)/zoom]}
function handles(p){
 const panel=$('handles');panel.replaceChildren();if(step!==null||!prefs.handles||['clean','preview'].includes(ui.mode)||isCodeQuiz()||quiz.solved||drag||Math.abs(p.a*p.b)<1e-6)return;
 const node=(xy,k,cursor)=>{
 const el=document.createElement('i');el.dataset.handle=k;el.title=k==='r'?'旋转 · Shift 吸附 15°':'缩放 · Shift 等比';el.style.cssText='left:'+xy[0]+'px;top:'+xy[1]+'px;cursor:'+cursor;panel.append(el)
 };
 for(let a of [-1,0,1])for(let b of [-1,0,1])if((a||b)&&(!(BW*zoom<60||BH*zoom<35)||(a===1&&b===1)))node(point(p,a*BW/2,b*BH/2),a+','+b,!a?'ns-resize':!b?'ew-resize':a*b>0?'nwse-resize':'nesw-resize');
 const c=point(p),t=point(p,0,-BH/2),v=sub(t,c),d=Math.hypot(...v)||1;
 node(t.map((x,i)=>x+26*v[i]/zoom/d),'r','grab')
}
$('canvas').onpointerdown=e=>{
 if(e.target.closest('.zoom')||drag||e.button!==0)return;
 const mode=e.target.dataset.handle||(e.target===pin?'origin':e.target.closest('#card')?'move':'pan');
 if((step!==null||isCodeQuiz()||quiz.solved||ui.mode==='preview')&&mode!=='pan')return;
 if(mode==='pan'&&e.target.closest('#warn'))return;const pos=at(e);drag={mode,pos,p:effective(s),x:e.clientX-px,y:e.clientY-py};$('canvas').setPointerCapture(e.pointerId)
};
$('canvas').onpointermove=e=>{
 if(!drag)return;
 const {mode,pos,p}=drag,q=at(e),d=sub(q,pos);
 if(mode==="pan"){$('automatic').checked=false;px=e.clientX-drag.x;py=e.clientY-drag.y;refresh();return}
 if(mode==='origin'){
 enableKey('u');s.u=clamp('u',Math.round(p.u+d[0]*100/BW));s.w=clamp('w',Math.round(p.w+d[1]*100/BH))
 }else if(mode==='r'){
 const prefix={...p,order:p.order.split('r')[0]},[u,v]=pivot(p),o=point(prefix,u,v);
 const vx=sub(point(prefix,u+1,v),o),vy=sub(point(prefix,u,v+1),o);
 const l=solve(vx,vy,sub(pos,o)),r=solve(vx,vy,sub(q,o));if(!l||!r)return;
 const diff=(Math.atan2(r[1],r[0])-Math.atan2(l[1],l[0]))/rad;
 let a=p.r+((diff+540)%360-180);if(a>360)a-=360;if(a< -360)a+=360;
 enableKey('r');s.r=round(e.shiftKey?Math.round(a/15)*15:a)
 }else{
 const moving=mode==='move',[i,j]=moving?[1,1]:mode.split(',').map(Number);
 const [a,b]=moving?'xy':'ab',xy=moving?[0,0]:[i*BW/2,j*BH/2],o=point(p,...xy);
 const x=sub(point({...p,[a]:p[a]+1},...xy),o),y=sub(point({...p,[b]:p[b]+1},...xy),o);
 let inc;
 if(!moving&&(e.shiftKey||$('lock').checked)){
 const v=x.map((n,k)=>n*p.a+y[k]*p.b),t=dot2(d,v)/(dot2(v,v)||1);inc=[p.a*t,p.b*t]
 }else if(i&&j)inc=solve(x,y,d);
 else inc=[i?dot2(d,x)/(dot2(x,x)||1):0,j?dot2(d,y)/(dot2(y,y)||1):0];
 if(!inc){$('warn').textContent='当前位置无法反算，请换一个手柄或使用参数面板。';return}
 enableKey(a);s[a]=clamp(a,p[a]+inc[0]);s[b]=clamp(b,p[b]+inc[1])
 }
 edit()
};
$('canvas').onlostpointercapture=()=>{if(!drag)return;const mode=drag.mode,moved=JSON.stringify(effective(s))!==JSON.stringify(drag.p);drag=null;changed();if($('automatic').checked)adapt();else refresh();if(moved)tourAction(mode)};
const shadow=$('sample').attachShadow({mode:'open'});
const targets=['.product','aside','figure','i','span','strong','section','div'];
const preset=[{y:-10,a:1.05,b:1.05},{x:-100,unit:'%'},{r:-13,w:100},{a:.65,u:0},{a:-1},{h:-18},{b:0,w:0},{r:30}];
let component=null;
function sampleCSS(i){
 return '*{box-sizing:border-box}main{display:grid;place-items:center;width:300px;height:260px;font:14px/1.5 system-ui;color:#242b48;margin:auto}p{margin:0}'+demos[i][3]+
 ['','.screen{overflow:visible}','', 'section div{overflow:visible}b:after{content:var(--amount,"65%")}','','strong{position:relative}strong .box{position:absolute;inset:0;background:#e95234;z-index:-1}strong:before{display:none}','','div{grid-template-columns:44px;width:208px;height:208px;place-content:center}i{grid-area:1/1;transform:rotate(var(--a)) translateX(82px) rotate(calc(-1 * var(--a)))}','','','',''][i]
}
function progressText(a){return a<0||a>1?'实验值 '+readable(a*100):readable(a*100)}
function sampleHTML(i,p){
 const host=document.createElement('main');host.innerHTML=demos[i][2];
 if(i===5)host.querySelector('strong').insertAdjacentHTML('afterbegin','<span class="box"></span>');else host.querySelector(targets[i]).classList.add('box');
 if(i===3)host.style.setProperty('--amount','"'+progressText(p.a)+'%"');
 return host.outerHTML
}
function paintSample(p){
 if(!component)return;
 component.style.transformOrigin=origin(p);component.style.transform=transform(p);
 if(example===3)shadow.querySelector('main').style.setProperty('--amount','"'+progressText(p.a)+'%"')
}
function measureTipText(){
 if($('measureTip'))$('measureTip').textContent='当前参考框 '+BW+' × '+BH+'px，X 的 50% 为 '+BW/2+'px，Y 的 50% 为 '+BH/2+'px。'
}
function resizeBox(){
 measureTipText();
 for(const id of ['card','ghost','target'])Object.assign($(id).style,{width:BW+'px',height:BH+'px',left:-BW/2+'px',top:-BH/2+'px'})
}
function disconnectCase(){
 example=-1;component=null;BW=180;BH=130;resizeBox();$('sample').hidden=$('caseBar').hidden=true;$('card').style.opacity='';shadow.replaceChildren()
}
function mountCase(i){
 dlg.close();stop();disconnectCase();example=i;task=-1;learning=false;view();
 $('sample').hidden=$('caseBar').hidden=false;$('card').style.opacity='0';$('world').style.transform='none';
 shadow.innerHTML='<style>'+sampleCSS(i)+'</style>'+sampleHTML(i,preset[i]);component=shadow.querySelector('.box');
 const host=$('sample'),r=component.getBoundingClientRect(),h=host.getBoundingClientRect();
 BW=r.width;BH=r.height;host.style.left=(h.x-r.x-BW/2)+'px';host.style.top=(h.y-r.y-BH/2)+'px';resizeBox();
 $('caseBar').innerHTML='<b>'+demos[i][0]+'</b><p>'+(i===7?'已排成环形，调整整组的方向与大小。':i===1?'展开外框以观察移出路径。':i===6?'Y 为 0 表示收起。改成 1 可查看展开效果。':demos[i][1].replace(/点击开关.*?。/,'注意原始位置。'))+'</p><button id="defaultCase">恢复案例</button><button id="exitCase">退出案例</button>';
 click('defaultCase',()=>reset(preset[i]));click('exitCase',free);
 reset(preset[i]);newHistory();home();adapt()
}
targets.push('.well b','.photo div','.faq span','.tile b');
preset.push({x:-50,y:-50,unit:'%'},{a:1.25,b:1.25},{r:180},{x:50,y:-50,unit:'%'});
function interactivePage(p){
 const i=example;
 const hover=i===0?', main .product:hover':i===9?', main .photo:hover .box':'';
 const extra=['#toggle:checked ~ main .product,main .product:hover{box-shadow:0 12px 22px #24285228}',
 '.screen{overflow:hidden}','','#toggle:not(:checked) ~ main b:after{content:"100%"}','','','','','','','#toggle:checked ~ main .faq p{display:block}',''][i];
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+demos[i][0]+'</title>\n<style>'+sampleCSS(i)+'\nbody{margin:0;padding:14px;background:#f4f6fc;font:14px system-ui;color:#27314b}main{max-width:100%}label{cursor:pointer}#toggle{accent-color:#5545dc}\n'+cssText(p,false,'#toggle:checked ~ main .box'+hover)+'\n'+extra+'</style>\n<input type="checkbox" id="toggle"><label for="toggle">切换效果 · '+demos[i][0]+'</label>'+sampleHTML(i,p)+'</html>'
}
click('exportCase',()=>downloadPage(interactivePage(frame),'Transform-Interactive-'+(example+1)+'.html'));
click('tryCase',()=>{
 const html=interactivePage(frame);show(demos[example][0]+' · 测试修改后的效果','<iframe sandbox="" title="交互测试"></iframe><button id="saveLive" class="primary">下载当前交互组件</button>');
 document.querySelector('#body iframe').srcdoc=html;click('saveLive',()=>downloadPage(html,'Transform-Interactive-'+(example+1)+'.html'))
});
