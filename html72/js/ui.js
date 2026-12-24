'use strict';
const paths={
 undo:'M8 4 3 9l5 5 M3 9h11a6 6 0 0 1 0 12h-3',redo:'M16 4l5 5-5 5 M21 9H10a6 6 0 0 0 0 12h3',
 history:'M3 11a9 9 0 1 1 2 7M3 4v7h7m2-4v6l4 2',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12 M15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 off:'M3 3l18 18M2 12q3-4 5-5m3-2q7-1 12 7l-3 4m-3 2Q8 22 2 12',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 leftFold:'M3 4h18v16H3z M9 4v16',fold:'M3 4h18v16H3z M15 4v16',
 copy:'M8 8h12v13H8zM4 16V3h12v2',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',replay:'M6 3v18l15-9z',
 display:'M3 6h18M3 12h18M3 18h18M7 4v4m8 2v4m-6 2v4'
};
function icon(el,path,title,text=''){
 el.innerHTML='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[path]+'"/></svg>'+text;
 el.title=title;el.setAttribute('aria-label',title)
}
function positionEditor(){
 if(innerWidth<=900){
  const top=$('editor').getBoundingClientRect().top;
  scrollBy(0,top-$('stage').offsetHeight-12)
 }else $('source').scrollIntoView({block:'end'})
}
function syncView(){
 document.body.dataset.view=ui.mode;
 document.querySelectorAll('[data-view]').forEach(b=>{b.classList.toggle('on',b.dataset.view===ui.mode);b.setAttribute('aria-pressed',b.dataset.view===ui.mode)});
 $('before').hidden=ui.mode!=='preview';$('before').textContent=ui.before?'查看结果':'查看原始';
 $('canvas').classList.toggle('dots',$('dots').checked&&ui.mode!=='preview')
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{ui.mode=b.dataset.view;ui.before=false;syncView();refresh()});
click('before',()=>{ui.before=!ui.before;syncView();refresh()});
function inspectFrame(p,x,y,size){
 const clean=ui.mode==='clean',preview=ui.mode==='preview',teaching=ui.mode==='teach';
 $('pin').hidden=clean||preview||quiz.solved||isCodeQuiz()||step!==null||!!(drag&&drag.mode!=='origin')||(example>=0&&Math.min(BW,BH)*zoom<36&&ui.mode==='edit');
 $('lines').style.display=preview||clean||(!teaching&&!drag&&step===null)?'none':'';
 $('axes').style.display=teaching?'':'none';
 $('handles').style.display=preview||clean?'none':'';
 if(preview&&ui.before){paint('card',base);paintSample(base)}
 if(example===6&&p.b===0)$('warn').textContent='菜单已收起 · 将 Y 缩放改为 1 可展开';
 if((example===3||task===18)&&(p.a<0||p.a>1))$('warn').textContent='实验值超出正常进度范围 0%–100%';
 const d=(x,y)=>{const a=fmt(x),b=fmt(y);return [a?('向'+(a>0?'右':'左')+fmt(Math.abs(a))+'px'):'',b?('向'+(b>0?'下':'上')+fmt(Math.abs(b))+'px'):''].filter(Boolean).join('，')||((Math.abs(x)+Math.abs(y))>1e-9?'移动不足 0.1px':'没有移动')};
 const a=point(p,1,0),b=point(p,0,1);
 const heading=Math.atan2(a[1]-y,a[0]-x)/rad;
 const direction=Math.hypot(a[1]-y,a[0]-x)<.00001?'已压缩':Math.abs(heading%90)<.01?['右','下','左','上'][(Math.round(heading/90)+4)%4]:'与水平正向夹角 '+fmt(heading)+'°';
 const list=active(p).reverse();
 const shifts=point({...p,x:0,y:0});
 const parts=[];
 if(p.x||p.y)parts.push('平移参数 '+readable(p.x)+p.unit+' / '+readable(p.y)+p.unit+'。这一步对最终位置的贡献为'+d(x-shifts[0],y-shifts[1])+'。');
 if(p.r)parts.push('绕参考点'+(p.r>0?'顺':'逆')+'时针 '+readable(Math.abs(p.r))+'°。'+(Math.abs(p.r)===360?'转满一圈，方向复原。':''));
 if(p.a!==1||p.b!==1)parts.push('缩放 X '+readable(p.a*100)+'%，Y '+readable(p.b*100)+'%。'+(!p.a||!p.b?'零倍率会压扁图形。':(p.a<0?'水平翻转。':'')+(p.b<0?'垂直翻转。':'')+(Math.abs(p.a)!==Math.abs(p.b)?'两轴倍率不同，形状会改变。':'两轴等比。')));
 if(p.h||p.v)parts.push('倾斜使边线错开。'+(Math.abs(1-Math.tan(p.h*rad)*Math.tan(p.v*rad))<1e-7?'现在图形面积为零。':'观察四个顶点的位置。'));
 if(p.u!==50||p.w!==50)parts.push('原点 '+origin(p)+'。只有平移时，原点不影响结果。');
 if(!parts.length)parts.push('卡片仍在原位。拖动卡片或编辑 CSS 开始实验。');
 const summary='中心'+d(x,y);
 const marker=example>=0?example:p.a<0?4:p.b===0?6:p.a!==1||p.b!==1?3:p.h||p.v?5:p.r?2:1;
 if($('linkCase').dataset.index!==String(marker)){
   $('linkCase').dataset.index=marker;$('linkCase').textContent='相关案例 · '+demos[marker][0]+' ↗';$('linkCase').onclick=()=>demo(marker)
 }
 $('live').textContent=(list.length>1?list.map(k=>names[k]).join(' → ')+' · ':list.length?explain(p)+' · ':'')+summary;
 $('insight').innerHTML='<b>实时解析</b><div>'+summary+'</div><small>局部 X′ 指向'+direction+' · 外接框 '+size(0)+' × '+size(1)+'</small><p>'+parts.join(' ')+'</p><small>原布局仍占 '+fmt(BW)+' × '+fmt(BH)+'px</small>';
}
click('leftFold',()=>document.body.classList.toggle('noLeft'));
click('full',async()=>{
 if(document.fullscreenElement)return document.exitFullscreen();
 if(document.body.classList.contains('focusView')){document.body.classList.remove('focusView');return}
 try{await $('stage').requestFullscreen()}catch{document.body.classList.add('focusView')}
});
click('bigEdit',()=>{
 const v=document.body.classList.toggle('bigEdit');$('bigEdit').textContent=v?'返回画布':'展开编辑';if(v)$('editor').focus();else positionEditor()
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.body.classList.remove('bigEdit','focusView');$('bigEdit').textContent='展开编辑'}});
for(const id of ['leftGrip','rightGrip']){
 const el=$(id),left=id==='leftGrip';
 el.onpointerdown=e=>el.setPointerCapture(e.pointerId);
 el.onpointermove=e=>{
  if(!el.hasPointerCapture(e.pointerId))return;
  const r=document.querySelector('main').getBoundingClientRect();
  document.body.style.setProperty(left?'--panel':'--right',Math.min(420,Math.max(240,left?e.clientX-r.left:r.right-e.clientX))+'px')
 }
}
for(const [id,title,txt] of [['undo','撤销 Ctrl+Z'],['redo','重做 Ctrl+Y'],['history','操作历史','历史'],['full','全屏画布'],['leftFold','折叠属性面板'],['fold','折叠知识讲解'],['display','显示设置'],['replay','重播','重播'],['download','导出静态 HTML','静态 HTML']])icon($(id),id,title,txt);
const cp=$('copy');icon(cp,'copy','复制当前代码','复制');
new MutationObserver(()=>{if(!cp.querySelector('svg')&&cp.textContent==='复制代码')icon(cp,'copy','复制当前代码','复制')}).observe(cp,{childList:true});
for(const k of 'trsko')icon($('clear'+k),'reset',$('clear'+k).title);
$('canvas').classList.add('dots');load(saved.last);if(!saved.tour)tour();
new ResizeObserver(()=>document.body.style.setProperty('--lh',$('lesson').offsetHeight+'px')).observe($('lesson'));
new ResizeObserver(()=>$('automatic').checked?adapt():refresh()).observe($('canvas'));

const measureSticky=new ResizeObserver(()=>{
 const root=document.documentElement.style;
 root.setProperty('--stageHeight',$('stage').offsetHeight+'px');
 root.setProperty('--footHeight',$('lesson').offsetHeight+'px')
});
for(const id of ['stage','lesson'])measureSticky.observe($(id));
