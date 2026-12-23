'use strict';
let free=0,recent=null,hot='',activeLesson=false;
const viewport=()=>free||widths[dev],styleOf=t=>frame.contentWindow.getComputedStyle(t);
function badge(n){
 const s=eff(n,dev);
 return s.display==='grid'?'Grid '+(s.cols||1)+'列':'Flex '+({row:'→',column:'↓','row-reverse':'←','column-reverse':'↑'}[s.direction||'row'])
}
function resizeLab(v){
 free=Math.max(320,Math.min(Math.round(v),1440));const d=free<=767?2:free<=1024?1:0;
 if(dev!==d){dev=d;sync(false)}else{paint(false);explain()}
}
$('#slider').oninput=e=>resizeLab(+e.target.value);
$('#measure').onchange=e=>resizeLab(+e.target.value);
for(const g of all('.gripper')){
 g.onpointerdown=e=>{
  g.setPointerCapture(e.pointerId);const x=e.clientX,w=viewport(),scale=frame.getBoundingClientRect().width/w;
  g.onpointermove=a=>resizeLab(w+(a.clientX-x)*g.dataset.dir*2/scale)
 };
 g.onlostpointercapture=()=>g.onpointermove=null
}
$('#axis').onchange=draw;$('#edges').onchange=()=>outlines();
function collapseInfo(fold){
 const b=$('#minimize');
 $('#bottom').classList.toggle('mini',fold);
 b.setAttribute('aria-expanded',String(!fold));
 b.title=fold?'展开教学区':'收起教学区';
 b.setAttribute('aria-label',b.title)
}
$('#minimize').onclick=()=>collapseInfo(!$('#bottom').classList.contains('mini'));
$('#tree').addEventListener('pointerover',e=>{const n=find(e.target.closest('.node')?.dataset.node);if(n)q(n)?.classList.add('hovercode')});
$('#tree').addEventListener('pointerout',()=>canvas.querySelectorAll('.hovercode').forEach(t=>t.classList.remove('hovercode')));
$('#panel').addEventListener('pointerover',e=>{const k=e.target.closest('.field')?.dataset.field||'';if(hot!==k){hot=k;draw()}});
$('#panel').addEventListener('pointerleave',()=>{hot='';draw()});
function draw(){
 const wrap=$('#overlay'),w=viewport();wrap.innerHTML='';
 $('#slider').value=$('#measure').value=w;$('#deviceName').textContent='px · '+devices[dev]+'规则';
 if(preview||document.body.classList.contains('empty')||!q(selected))return;
 const scale=frame.getBoundingClientRect().width/w;if(!scale)return;
 const unit=v=>Math.round(v*scale*10)/10+'px';
 function add(c,x,y,width,height,text=''){
  const el=document.createElement('div');el.className=c;el.style.cssText='left:'+unit(x)+';top:'+unit(y)+';width:'+(width==null?'auto':unit(width))+';height:'+(height==null?'auto':unit(height));el.textContent=text;wrap.append(el);return el
 }
 const el=q(selected),r=el.getBoundingClientRect(),is=isBox(selected),t=selected.boxed?el.querySelector('.inner'):el;
 if($('#edges').checked){
 const name=selected.name+'  ·  '+(is?badge(selected)+'  ·  ':'')+'第 '+ancestors(selected).length+' 层'+(is?'  ·  '+selected.children.length+' 项':'');
 const tag=add('nametag',r.left,Math.max(r.top-27/scale,-28/scale),null,null,name);
 tag.style.maxWidth=Math.max(78,Math.min(260,(w-r.left)*scale/2-36))+'px';
 if(r.top*scale<28&&r.top>0)tag.style.top=unit(r.top);if(r.width*scale<212)tag.hidden=true
 }
 if(['margin','padding','border','width','min'].includes(hot)){
  const cs=styleOf(el),a=['Top','Right','Bottom','Left'].map(d=>parseFloat(cs[hot+d+(hot==='border'?'Width':'')])||0),m=hot==='margin';
  if(['width','min'].includes(hot))add('sizeMark',r.x,r.y,r.width,r.height,Math.round(r.width)+' × '+Math.round(r.height)+' px');
  else if(!guides||hot==='border'){
   const z=add('shade '+hot,r.left-(m?a[3]:0),r.top-(m?a[0]:0),r.width+(m?a[1]+a[3]:0),r.height+(m?a[0]+a[2]:0));
   z.style.borderWidth=a.map(unit).join(' ');add('gaptext',r.x+6,r.y+6,null,null,labels[hot]+' '+a.join(' / ')+' px')
  }
 }
 if(!is||(!$('#axis').checked&&hot!=='gap')||!t)return;
 const cs=styleOf(t),b=t.getBoundingClientRect(),num=k=>parseFloat(cs[k])||0;
 const x=b.left+num('paddingLeft')+num('borderLeftWidth'),y=b.top+num('paddingTop')+num('borderTopWidth'),W=t.clientWidth-num('paddingLeft')-num('paddingRight'),H=t.clientHeight-num('paddingTop')-num('paddingBottom'),gx=num('columnGap'),gy=num('rowGap');
 if(W<1||H<1)return;
 const gap=(x,y,w,h,v)=>{if(w<=0||h<=0)return;add('gapmark',x,y,w,h);if(hot==='gap')add('gaptext',x,y,null,null,v+'px')};
 if(cs.display==='grid'){
  const tracks=k=>cs[k].split(' ').map(parseFloat).filter(Number.isFinite),cols=tracks('gridTemplateColumns'),rows=tracks('gridTemplateRows');
  let left=x;
  cols.forEach((cw,i)=>{
   let top=y;
   rows.forEach((rh,j)=>{
    const empty=j*cols.length+i>=selected.children.length;
    add('cell'+(empty?' vacant':''),left,top,cw,rh,empty&&cw*scale>55?'空位':'');
    if(!i){if(j)gap(x,top-gy,W,gy,gy);if(rh*scale>34)add('rowtag',x,top+rh/2,null,null,(j+1)+' · '+Math.round(rh)+'px')}
    top+=rh+gy
   });
   if(i)gap(left-gx,y,gx,H,gx);
   if(cw*scale>33)add('track',left,y,null,null,(i+1)+(cw*scale>82?'　'+Math.round(cw)+'px':''));
   left+=cw+gx
  });
  add('track last',left-gx,y,null,null,cols.length+1);
  if(rows.length)add('rowtag end',x,y+H,null,null,rows.length+1);
 }else{
  const horiz=cs.flexDirection.startsWith('row'),rev=cs.flexDirection.endsWith('reverse'),cross=cs.flexWrap==='wrap-reverse';
  function arrow(h,main,neg){
   const length=(h?W:H)*scale;if(length<40)return;
   const z=add('axis '+(h?'horizontal':'vertical')+(main?' primaryAxis':' crossAxis')+(neg?' reverse':'')+((hot==='justify'&&main||hot==='align'&&!main)?' strong':''),x,y,h?W:null,h?null:H);
   if(length>94){const txt=document.createElement('span');txt.textContent=main?'主轴':'交叉轴';z.append(txt)}
  }
  if($('#axis').checked){arrow(horiz,true,rev);arrow(!horiz,false,cross)}
  if(cs.flexWrap==='nowrap'&&itemsFree()>1&&hot==='justify'){
   const boxes=[...t.children].map(c=>c.getBoundingClientRect()).sort((a,b)=>horiz?a.left-b.left:a.top-b.top);
   let start=horiz?x:y;
   for(const r of boxes){const end=horiz?r.left:r.top;if(end-start>1)add('surplus',horiz?start:x,horiz?y:start,horiz?end-start:W,horiz?H:end-start);start=horiz?r.right+gx:r.bottom+gy}
   const rem=(horiz?x+W+gx:y+H+gy)-start;if(rem>1)add('surplus',horiz?start-gx:x,horiz?y:start-gy,horiz?rem:W,horiz?H:rem)
  }
  function itemsFree(){return t.children.length? (horiz?W:H)-[...t.children].reduce((n,a)=>n+(horiz?a.offsetWidth:a.offsetHeight),0)-(t.children.length-1)*(horiz?gx:gy):0}
  const kids=[...t.children].map(k=>k.getBoundingClientRect()).sort((a,b)=>horiz?a.x-b.x:a.y-b.y);
  if(hot==='gap'||guides)for(let i=0;i<kids.length;i++){
   const a=kids[i],b=kids.slice(i+1).find(b=>horiz?b.left>=a.right+gx-.5&&b.top<a.bottom&&a.top<b.bottom:b.top>=a.bottom+gy-.5&&b.left<a.right&&a.left<b.right);
   if(b)horiz?gap((a.right+b.left-gx)/2,Math.max(a.y,b.y),gx,Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y),gx):gap(Math.max(a.x,b.x),(a.bottom+b.top-gy)/2,Math.min(a.right,b.right)-Math.max(a.x,b.x),gy,gy)
  }
 }
}
function dropHint(r,inFrame,e){
 const dest=r.mode==='into'?r.n:parent(r.n),bad=drag.id&&(drag.id===r.n.id||ancestors(dest).includes(find(drag.id))),s=eff(dest,dev),hor=inFrame&&(s.display==='grid'||(s.direction||'row').startsWith('row'));
 if(bad){r.mode='bad';e.dataTransfer.dropEffect='none'}
 if(hor)r.el.dataset.hor='1';
 r.el.dataset.drop=inFrame&&s.display==='flex'&&s.direction?.endsWith('reverse')&&['before','after'].includes(r.mode)?(r.mode==='before'?'after':'before'):r.mode;if(!inFrame)r.el.classList.add(r.mode);
 $('#dropnote').textContent=bad?'无法放入自身或后代':r.mode==='into'?'放入「'+dest.name+'」内部，成为直接子项':'插入「'+r.n.name+'」'+(r.mode==='before'?'之前':'之后')+'，与它同级'
}
function highlightHTML(){
 const lines=all('#source span'),start=lines.findIndex(l=>+l.dataset.code===selected.id);
 if(start<0)return;const indent=lines[start].textContent.search(/\S/);
 lines[start].classList.add('htmlblock');
 for(let j=start+1;isBox(selected)&&selected.children.length&&j<lines.length;j++){const l=lines[j];l.classList.add('htmlblock');if(l.textContent.search(/\S/)<=indent)break}
 $('#source').scrollTop=lines[start].offsetTop-34
}
