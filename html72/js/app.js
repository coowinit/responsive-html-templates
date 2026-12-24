'use strict';
const $=id=>document.getElementById(id), click=(id,f)=>$(id).onclick=f;
const base={x:0,y:0,r:0,a:1,b:1,h:0,v:0,u:50,w:50,order:'trsk',unit:'px',off:''};
let BW=180,BH=130,frame=null,example=-1;
let s={...base},selected='',step=null,zoom=1,px=0,py=0,task=-1,chapter=0,learning=true,tab=0;
const round=n=>+n.toFixed(2),fmt=n=>+n.toFixed(1);
const groups=[['平移','translate','xy',250,1,'px'],['旋转','rotate','r',360,1,'°'],['缩放','scale','ab',3,.01,'×'],['倾斜','skew','hv',60,1,'°']];
const keys='trsk',names={},limits={};
const tips=['左上','顶部居中','右上','左侧居中','中心','右侧居中','左下','底部居中','右下'];
const options=[
 '<div class="unitBox"><span id="unitText">px ▾</span><select id="unit" aria-label="平移单位"><option value="px">px ▾</option><option value="%">% ▾</option></select></div><button data-val="x:50,y:0">向右 50</button><button data-val="x:0,y:-50">向上 50</button>',
 [-90,-45,0,45,90,180,360].map(v=>'<button data-val="r:'+v+'">'+v+'°</button>').join(''),
 '<label><input type="checkbox" id="lock">等比</label><button data-val="a:1.5,b:1.5">1.5×</button><button data-val="a:0.5,b:0.5">0.5×</button><button data-val="a:-1,b:1">水平镜像</button><button data-val="a:1,b:-1">垂直镜像</button><button data-val="a:-1,b:-1">双向翻转</button>',
 '<button id="slant">旋转与倾斜对比 ↗</button>'
];
groups.forEach(([title,fn,list,max,delta,unit],i)=>{
 names[keys[i]]=fn;
 let html='<div class="group" id="group'+i+'"><div class="row"><b>'+title+'</b><code>'+fn+'()</code></div>';
 [...list].forEach((k,j)=>{
 limits[k]=[-max,max,delta];
 let attr=' min="-'+max+'" max="'+max+'" step="'+delta+'" aria-label="'+title+(j?' Y':' X')+'"';
 html+='<div class="control">'+(k==='r'?'θ':j?'Y':'X')+'<input type="range" id="l'+k+'"'+attr+'><div><input type="number" id="n'+k+'"'+attr+'><span>'+unit+'</span></div></div>';
 });
 $('fields').insertAdjacentHTML('beforeend',html+'<div class="chips">'+options[i]+'</div></div>');
});
for(let k of 'uw'){
 limits[k]=[0,100,1];
 $('coords').insertAdjacentHTML('beforeend','<label>'+(k==='u'?'X':'Y')+'<input type="number" min="0" max="100" id="n'+k+'">%</label>');
}
function clamp(k,n){return Math.max(limits[k][0],Math.min(limits[k][1],round(n)))}
function linked(k){if($('lock').checked&&'ab'.includes(k))s[k==='a'?'b':'a']=s[k]}
for(const k in limits){
 for(const e of [$('l'+k),$('n'+k)].filter(Boolean)){
 if(e.type==='number')e.step=.01;
 if('ab'.includes(k))e.onkeydown=ev=>{if(ev.shiftKey&&['ArrowRight','ArrowUp','ArrowDown','ArrowLeft'].includes(ev.key)){ev.preventDefault();e.value=round(+e.value+(['ArrowUp','ArrowRight'].includes(ev.key)?.1:-.1));e.oninput()}};
 e.oninput=()=>{if(!e.value)return;enableKey(k);s[k]=e.type==='number'?Math.max(limits[k][0],Math.min(limits[k][1],+e.value)):clamp(k,+e.value);linked(k);edit(e);if(+e.value!==s[k])$('live').textContent='输入超出范围或精度，实际应用 '+s[k]+'。'};
 e.onblur=e.onchange=()=>e.value=panelValue(s[k]);
 }
}
$('unit').onchange=()=>{
 const f=$('unit').value==='%'?-1:1;
 s.x=s.x*(BW/100)**f;s.y=s.y*(BH/100)**f;s.unit=$('unit').value;edit()
};
$('lock').onchange=()=>{linked('a');edit()};
document.querySelectorAll('[data-val]').forEach(e=>e.onclick=()=>{
 for(let pair of e.dataset.val.split(',')){const [k,v]=pair.split(':');enableKey(k);s[k]=+v}
 if(s.a!==s.b)$('lock').checked=false;edit()
});
for(let i=0;i<9;i++){
 const u=i%3*50,w=Math.floor(i/3)*50,b=document.createElement('button');
 b.title=tips[i]+' · '+u+'% '+w+'%';b.onclick=()=>{enableKey('u');Object.assign(s,{u,w});edit()};$('grid').append(b)
}
// Keep CSS round-trippable even below the panel's smallest display step.
function decimal(n){
 const [m,e]=String(Math.abs(n)).split('e-');
 return e?(n<0?'-':'')+'0.'+'0'.repeat(Number(e)-1)+m.replace('.',''):String(n)
}
function funcs(raw){const p={...raw};for(const k in limits)p[k]=decimal(raw[k]);return {t:'translate('+p.x+p.unit+', '+p.y+p.unit+')',r:'rotate('+p.r+'deg)',s:'scale('+p.a+', '+p.b+')',k:'skew('+p.h+'deg, '+p.v+'deg)'}}
function active(p){return [...p.order].filter(k=>!p.off.includes(k)&&({t:p.x||p.y,r:p.r,s:p.a!==1||p.b!==1,k:p.h||p.v})[k])}
function transform(p){return active(p).map(k=>funcs(p)[k]).join(' ')||'none'}
function origin(p){return p.off.includes('o')?'50% 50%':decimal(p.u)+'% '+decimal(p.w)+'%'}
function paint(id,p){$(id).style.transformOrigin=origin(p);$(id).style.transform=transform(p)}
const dx=p=>p.x*(p.unit==='%'?BW/100:1),dy=p=>p.y*(p.unit==='%'?BH/100:1);
const pivot=p=>p.off.includes('o')?[0,0]:[(p.u-50)*BW/100,(p.w-50)*BH/100],rad=Math.PI/180;
// 固定坐标系中，按 CSS 函数列表从右向左作用于点。
function point(p,x=0,y=0){
 const [u,w]=pivot(p);x-=u;y-=w;
 for(let k of active(p).reverse()){
 const a=p.r*rad,c=Math.cos(a),d=Math.sin(a);
 if(k==='r')[x,y]=[x*c-y*d,x*d+y*c];
 if(k==='t'){x+=dx(p);y+=dy(p)}
 if(k==='s'){x*=p.a;y*=p.b}
 if(k==='k')[x,y]=[x+y*Math.tan(p.h*rad),y+x*Math.tan(p.v*rad)]
 }
 return [x+u,y+w]
}
function portion(p,n){
 if(n===null)return p;
 const q={...p};
 active(p).reverse().forEach((k,i)=>{
 for(let a of groups[keys.indexOf(k)][2])q[a]=n>=i+1?p[a]:base[a]+(p[a]-base[a])*Math.max(0,n-i)
 });return q
}
const corners=p=>[[-BW/2,-BH/2],[BW/2,-BH/2],[BW/2,BH/2],[-BW/2,BH/2]].map(a=>point(p,...a));
const extent=(a,i)=>Math.max(...a.map(v=>Math.abs(v[i])));
const line=(x,y,X,Y,color='#969fba',dash='')=>'<line x1="'+x+'" x2="'+X+'" y1="'+y+'" y2="'+Y+'" stroke="'+color+'" stroke-dasharray="'+dash+'" vector-effect="non-scaling-stroke"/>';
const dot=(x,y,c,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="white"/>';
const label=(x,y,t,c='#697894')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="12" paint-order="stroke" stroke="#f7f8fd" stroke-width="3">'+t+'</text>';
function axes(W,H,main=false){
 if(main&&!prefs.axis)return "";
 let a=line(-W,0,W,0,'#bac4dc')+line(0,-H,0,H,'#bac4dc')+label(W-42,-9,'X →')+label(8,H-10,'Y ↓');
 if(!main||prefs.ticks)for(let j of [0,1])for(let i=50;i<(j?H:W)-50;i+=main&&zoom<.75?100:50)for(let sign of [-1,1]){
 const v=i*sign;
 a+=j?line(-3,v,3,v)+label(7,v+4,v):line(v,-3,v,3)+label(v-11,17,v)
 }return a
}
function overlay(p){
 const [u,w]=pivot(p),[x,y]=point(p),[a,b]=point(p,u,w);
 let g=dot(0,0,'#78839b')+line(u,w,a,b,'#e56938','5 4')+dot(a,b,'#5127c8',6);
 if(prefs.distance&&(!drag||drag.mode==='move')&&(p.x||p.y)){
 g+=line(0,0,x,0,'#138b87','4 3')+line(x,0,x,y,'#138b87','4 3')+dot(x,y,'#138b87');
 if(Math.abs(x)>12)g+=label(x/2-14,-9,fmt(x)+'px','#006b65');
 if(Math.abs(y)>12)g+=label(x+8,y/2,fmt(y)+'px','#006b65');
 }
 if(p.r&&prefs.arc&&(!drag||drag.mode==='r')){
 const prefix={...p,order:p.order.split('r')[0]},[u,w]=point(prefix,...pivot(p));

 let path='';const R=55;
 for(let j=0;j<=90;j++){const t=p.r*rad*j/90;path+=(j?' L':'M')+(u+R*Math.cos(t))+' '+(w+R*Math.sin(t))}
 g+=line(u,w,u+R,w,'#f69947','4 3')+line(u,w,u+R*Math.cos(p.r*rad),w+R*Math.sin(p.r*rad),'#eb8235')+'<path d="'+path+'" fill="none" stroke="#ff9b43" stroke-width="2" marker-end="url(#arrow)"/>'+label(u+12,w-26,(p.r>0?'↻ ':'↺ ')+(active(p).length>1?'参数 ':'')+fmt(p.r)+'°','#ac500f')
 }
 if(prefs.vertices&&(p.h||p.v))corners({...p,h:0,v:0}).forEach(([x,y],i)=>{const [a,b]=corners(p)[i];g+=line(x,y,a,b,'#058681','4 3')+dot(a,b,'#058681')});
 return g+localAxes(p)
}
function readable(n){return n!==0&&!round(n)?decimal(n):round(n)}
function explain(p){
 const msg=[];
 if(p.x||p.y)msg.push([p.x?'向'+(p.x<0?'左':'右')+Math.abs(readable(dx(p)))+'px':'',p.y?'向'+(p.y<0?'上':'下')+Math.abs(readable(dy(p)))+'px':''].filter(Boolean).join('，'));
 if(p.r)msg.push((p.r>0?'顺时针':'逆时针')+Math.abs(readable(p.r))+'°'+(Math.abs(p.r)===360?'，转一整圈后方向不变':''));
 if(p.a!==1||p.b!==1)msg.push('横向 '+readable(p.a)+' 倍，纵向 '+readable(p.b)+' 倍'+(p.a<0?'，水平翻转':'')+(p.b<0?'，垂直翻转':''));
 if(p.h||p.v)msg.push('倾斜 X '+readable(p.h)+'° / Y '+readable(p.v)+'°');
 if(!p.r&&!p.h&&!p.v&&p.a===1&&p.b===1&&(p.u!==50||p.w!==50))msg.push('改变原点不影响单独平移，试试旋转');
 return msg.join(' · ')||(learning&&chapter===0?'先把平移 X 调到 50，观察卡片与原始位置的距离。':'原始位置 · 尚未应用变换')
}
function draw(p){
 p=effective(p);frame=p;
 const W=$('canvas').clientWidth/2,H=$('canvas').clientHeight/2;
 const [u,w]=pivot(p),[x,y]=point(p),c=corners(p);
 $('world').style.transform='translate('+px+'px,'+py+'px) scale('+zoom+')';
 $('world').style.setProperty('--inv',1/zoom);$('fit').textContent=Math.round(zoom*100)+'%';
 $('canvas').style.backgroundSize=20*zoom+'px '+20*zoom+'px';
 $('canvas').style.backgroundPosition='calc(50% + '+(px+zoom*10)+'px) calc(50% + '+(py+zoom*10)+'px)';
 $('pin').style.left=u+'px';$('pin').style.top=w+'px';
 paint('card',p);paintSample(p);handles(p);$('target').hidden=task<0||task===14||task===15;if(task>=0)paint('target',goal());$('target').classList.toggle('compact',example>=0);
 $('lines').innerHTML=$('guides').checked?'<defs><marker id="arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path fill="#ff9b43" d="M0 0L5 2.5L0 5Z"/></marker></defs>'+overlay(p):'';
 document.getElementById('axes').innerHTML=document.getElementById('guides').checked?axes((W+Math.abs(px))/zoom,(H+Math.abs(py))/zoom,true):'';
 const size=i=>fmt(Math.max(...c.map(q=>q[i]))-Math.min(...c.map(q=>q[i])));
 $('stats').textContent='原始 '+fmt(BW)+' × '+fmt(BH)+'　外接框 '+size(0)+' × '+size(1)+' px　中心 ('+fmt(x)+', '+fmt(y)+')';
 const out=c.concat(task>=0?corners(goal()):[]).some(([a,b])=>Math.abs(a*zoom+px)>W||Math.abs(b*zoom+py)>H);
 $('warn').textContent=Math.abs(1-Math.tan(p.h*rad)*Math.tan(p.v*rad))<1e-7?'双向倾斜将图形压成一条线，请将一个角度改为 30°。':!p.a||!p.b?'缩放为 0，图形已被压扁。将数值改回 1。':out?'超出边界 · 拖动画布或点击适应画布':'';
 $('live').textContent=(active(p).length>1?'参数 · ':'')+explain(p)+(active(p).length>1?'。最终中心 ('+fmt(x)+', '+fmt(y)+')':'');
 inspectFrame(p,x,y,size);
 if(ui.mode==='teach'&&$('guides').checked)spaceLabels();
}
click('automatic',()=>{if($('automatic').checked)adapt()});
function spaceLabels(){
 const canvas=$('canvas').getBoundingClientRect();
 const occupied=Array.from(document.querySelectorAll('#pin,[data-handle]'),e=>e.getBoundingClientRect()).filter(r=>r.width);
 const boxes=[$('card'),$('target')].map(e=>e.getBoundingClientRect()).filter(r=>r.width);
 for(const layer of ['lines','axes']){
 if(layer==='axes')occupied.push(...boxes);
 for(const el of $(layer).querySelectorAll('text')){
  const r=el.getBoundingClientRect();
  if(r.left<canvas.left||r.top<canvas.top||r.right>canvas.right||r.bottom>canvas.bottom||
    occupied.some(a=>r.left<a.right+4&&r.right>a.left-4&&r.top<a.bottom+3&&r.bottom>a.top-3))el.style.display='none';
  else occupied.push(r)
 }
 }
}
function adapt(){
 const arr=[...corners(base),...corners(s),...(task>=0?corners(goal()):[])];
 for(let j=0;j<active(s).length*60;j++)arr.push(...corners(portion(s,j/60)));
 if(innerWidth<=900){
  const bounds=[0,1].map(i=>{const v=arr.map(a=>a[i]);return [Math.min(...v),Math.max(...v)]});
  const [[l,r],[t,b]]=bounds;
  zoom=Math.max(.01,Math.min(1,($('canvas').clientWidth-30)/(r-l),($('canvas').clientHeight-32)/(b-t)));
  px=-(l+r)*zoom/2;py=-(t+b)*zoom/2;
  refresh();return
 }
 px=py=0;zoom=Math.min(1,($('canvas').clientWidth-30)/2/extent(arr,0),($('canvas').clientHeight-60)/2/extent(arr,1));refresh()
}
const refresh=()=>draw(portion(s,step));
for(const id of ['minus','plus','fit'])click(id,()=>{
 $('automatic').checked=false;if(id==='fit'){zoom=1;px=py=0}else zoom=Math.max(.05,Math.min(3,zoom*(id==='plus'?1.2:1/1.2)));refresh()
});
click('adapt',adapt);
let drag=null;
const pin=$('pin');
pin.onkeydown=e=>{
 const map={ArrowLeft:['u',-1],ArrowRight:['u',1],ArrowUp:['w',-1],ArrowDown:['w',1]};
 if(map[e.key]){e.preventDefault();let [k,d]=map[e.key];enableKey(k);s[k]=clamp(k,s[k]+d);edit()}
};
click('compare',()=>{$('ghost').hidden=!$('compare').checked});
click('dots',()=>$('canvas').classList.toggle('dots',$('dots').checked));
click('copy',async()=>{
 let code=tab===0?$('editor').value:document.querySelector('pre').textContent;
 try{await navigator.clipboard.writeText(code);$('copy').textContent='已复制'}
 catch{if(tab===0){$('editor').select();$('copy').textContent=document.execCommand('copy')?'已复制':'请手动复制';setTimeout(()=>$('copy').textContent='复制代码',1800);return}const r=document.createRange();r.selectNodeContents(document.querySelector('pre'));getSelection().removeAllRanges();getSelection().addRange(r);$('copy').textContent=document.execCommand('copy')?'已复制':'请手动复制'}
 setTimeout(()=>$('copy').textContent='复制代码',1800);
});
click('guides',refresh);
let raf=0,running=false;
let resumeAt=null;
function stop(){resumeAt=null;cancelAnimationFrame(raf);running=false;$('play').textContent='播放'}
function edit(e){stop();selected='';step=null;if(!writing&&!restoring&&!draft.problem&&!isCodeQuiz()&&draft.raw!==null&&stack[cursor]&&JSON.stringify(stack[cursor].state)!==JSON.stringify(s))draft=blankDraft();render(e);changed(e);updateQuiz()}
function reset(data={}){
 s={...base,...data};zoom=1;px=py=0;$('lock').checked=false;edit()
}
click('reset',()=>resetWorkspace());
document.querySelectorAll('.source>.row:first-child button:not(#copy)').forEach((b,i)=>b.onclick=()=>{
 switchTab(i)
});
function render(el){
 const seq=active(s).reverse(),p=portion(s,step);
 $('unit').value=s.unit;$('unitText').textContent=s.unit+' ▾';
 document.querySelectorAll('#group0 .control span').forEach(e=>e.textContent=s.unit);
 for(let k in limits){
 if('xy'.includes(k)){
 const m=s.unit==='%'?Math.max(300,Math.ceil(36000/(k==='x'?BW:BH)),Math.ceil(Math.abs(s[k]))):Math.max(360,Math.ceil(Math.abs(s[k])));limits[k]=[-m,m];for(let a of ['n','l']){$(a+k).min=-m;$(a+k).max=m}
 }
 for(let a of ['n','l']){const e=$(a+k);if(e&&e!==el)e.value=panelValue(s[k])}
 }
 Array.from($('grid').children).forEach((b,i)=>b.classList.toggle('on',i%3*50===s.u&&Math.floor(i/3)*50===s.w));
 const focused=document.activeElement.dataset.fn;$('chain').replaceChildren();
 [...s.order].forEach((k,i)=>{
 const b=document.createElement('button');b.dataset.fn=k;b.textContent=names[k];b.onkeydown=e=>sortKey(e,k);b.classList.toggle('on',selected===k||step!==null&&seq.slice(0,step).includes(k));
 b.onclick=()=>{stop();if(!selected){selected=k;step=null;render();return}
 s.order=[...s.order].map(c=>c===k?selected:c===selected?k:c).join('');edit()};
 if(i)$('chain').append('·');$('chain').append(b)
 });
 if(focused)$('chain').querySelector('[data-fn='+focused+']')?.focus({preventScroll:true});
 keys.split('').forEach((k,i)=>{
 const g=$('group'+i);g.classList.toggle('focus',step===null?learning&&chapter===i+1:seq[step-1]===k);
 g.style.opacity=step!==null&&!seq.slice(0,step).includes(k)?.48:1
 });
 $('orig').classList.toggle('focus',learning&&chapter===5);
 $('walk').hidden=step===null;$('steps').textContent=step===null?'分步演示':'结束演示';
 $('steps').disabled=$('replay').disabled=!seq.length;
 $('prev').disabled=!step;$('next').disabled=step===seq.length;
 $('progress').textContent=(step||0)+' / '+seq.length+'　'+(step?funcs(s)[seq[Math.ceil(step)-1]]:'初始位置');
 $('note').textContent=selected?'再点一个函数交换位置，点击自身取消。':!seq.length?'调节参数后，可逐步查看变换。':'固定坐标系下从右向左计算：'+seq.map(k=>names[k]).join(' → ')+(step!==null?'。浅色参数未应用，代码仅显示当前步骤。':'。');
 if($('check')&&task>=0){$('check').disabled=step!==null;$('check').textContent=step!==null?'先结束演示':'检查答案'} syncPanel();syncQuiz();
 if($('automatic').checked&&!drag)adapt();else draw(p);code(effective(p))
}
click('steps',()=>{stop();step=step===null?0:null;selected='';render()});
