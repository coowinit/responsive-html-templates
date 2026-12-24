'use strict';
// 固定参考系从右向左取后缀，局部参考系从左向右取前缀。
function phase(p,fraction,local){
 const seq=active(p);if(!local)seq.reverse();
 const q={...p};
 seq.forEach((k,i)=>{for(const a of groups[keys.indexOf(k)][2])q[a]=base[a]+(p[a]-base[a])*Math.max(0,Math.min(1,fraction*seq.length-i))});
 return q
}
function compareLab(mode){
 const dualSystem=mode==='systems',equivalent=mode==='equal';
 let A=effective(s),B={...A,order:[...A.order].reverse().join('')};
 const pairs=[
 ['旋转一圈与原始位置',{r:360},{}],
 ['反向四分之一圈',{r:-90},{r:270}],
 ['双轴镜像与半圈',{a:-1,b:-1},{r:180}],
 ['百分比与像素',{x:50,unit:'%'},{x:BW/2}],
 ['单值缩放与双值缩放',{a:2,b:2},{a:2,b:2}]
 ];
 if(dualSystem)B={...A};
 show('双画布实验',(step===null?'':'<p id="compareNotice">主画布已暂停。当前实验按完整参数对比，不读取中间帧。经典预设和等效示例使用各自的参数。</p>')+'<div class="row modes"><button id="current">当前实验</button><button id="classic">经典预设</button><button id="systems">两种坐标系</button><button id="equal">等效变换</button></div><div id="pairOptions"></div><div class="duo"><div id="sideA"></div><div id="sideB"></div></div><div class="row"><button id="back">上一步</button><button class="primary" id="auto">同步播放</button><button id="forward">下一步</button><span id="phase"></span></div><p id="conclusion"></p>',true);
 $(mode).classList.add('on');
 for(const k of ['current','systems','equal'])click(k,()=>compareLab(k));
 click('classic',()=>dual(false));
 let f=1,playing=false,scale=1,count=1;
 function pause(){playing=false;cancelAnimationFrame(pending);$('auto').textContent='同步播放'}
 function setup(){
  pause();f=1;count=Math.max(1,active(A).length,active(B).length);
  const pts=[];
  for(let n=0;n<=80;n++)for(const p of [phase(A,n/80,false),phase(B,n/80,dualSystem)])pts.push(...corners(p));
  scale=Math.min(1.35,193/extent(pts,0),135/extent(pts,1));drawBoth()
 }
 function drawBoth(){
  let pos=[];
  for(let i=0;i<2;i++){
   const p=i?B:A,local=dualSystem&&i===1,q=phase(p,f,local),[X,Y]=point(q);
   pos.push([X,Y]);const [u,v]=pivot(q),c=point(q,u,v);
   const pts=corners(q).map(pt=>pt.join(',')).join(' ');
   let trail='';for(let j=0;j<=60;j++)trail+=point(phase(p,j*f/60,local)).join(',')+' ';
   const a=point(q,1,0),b=point(q,0,1);
   const matrix=[a[0]-X,a[1]-Y,b[0]-X,b[1]-Y,X,Y];
   let arrows='';
   if(local||!dualSystem)for(const [vec,name,color] of [[a,'X′','#d43828'],[b,'Y′','#0075c2']]){
    const d=Math.hypot(vec[0]-X,vec[1]-Y)||1,x=X+(vec[0]-X)*80/(scale*d),y=Y+(vec[1]-Y)*80/(scale*d);
    arrows+=line(X,Y,x,y,color)+label(x,y,name,color)
   }
   const funcsNow=active(p);if(!local)funcsNow.reverse();
   let title=transform(p);if(equivalent&&$('which').value==='4'&&!i)title='scale(2)';
   const marker=funcsNow[Math.max(0,Math.ceil(funcsNow.length*f)-1)];
   $(i?'sideB':'sideA').innerHTML='<b>'+(i?'B　':'A　')+(dualSystem?(i?'局部坐标 · 从左向右':'固定坐标 · 从右向左'):(i?'对照':'原方案'))+'</b><code>'+title+'<br>原点 '+origin(p)+'</code><svg viewBox="-225 -170 450 340"><g transform="scale('+scale+')">'+axes(225/scale,170/scale)+'<rect x="'+(-BW/2)+'" y="'+(-BH/2)+'" width="'+BW+'" height="'+BH+'" fill="none" stroke="#9da4bc" stroke-dasharray="5 4"/><polygon points="'+pts+'" fill="'+(i?'#147e82':'#5749df')+'" opacity=".86"/><text transform="matrix('+matrix.join(' ')+')" x="'+(-BW*.36)+'" y="'+(BH*.22)+'" fill="white" font-size="'+Math.min(BW*.45,BH*.56)+'" font-weight="bold">F</text><polyline fill="none" stroke="#ee843a" stroke-width="2" points="'+trail+'"/>'+arrows+dot(...c,'#ef792b',5)+'</g></svg><small>'+(f&&marker?names[marker]:'初始')+' · 中心 ('+fmt(X)+', '+fmt(Y)+')</small>'
  }
  $('phase').textContent=Math.round(f*100)+'% · '+count+' 段';
  $('back').disabled=f===0;$('forward').disabled=f===1;
  const same=corners(A).every((v,j)=>v.every((x,k)=>Math.abs(x-corners(B)[j][k])<.001));
  $('conclusion').textContent=(dualSystem?'A 逐次变换图形，B 逐次改变局部坐标轴。红色和蓝色表示局部正方向。':'以 F 形标记追踪同一尺寸的参考框。')+(same?'两侧最终对应顶点重合，过程可能不同。':'两侧最终效果不同。')+(!active(A).length&&!equivalent?' 当前没有变换，可选择经典预设。':'')
 }
 if(equivalent){
  $('pairOptions').innerHTML='<select id="which">'+pairs.map(([title],i)=>'<option value="'+i+'">'+title+'</option>').join('')+'</select>';
  $('which').onchange=()=>{const [,a,b]=pairs[+$('which').value];A={...base,...a};B={...base,...b};setup()};$('which').onchange()
 }else if(!dualSystem){
  $('pairOptions').innerHTML='<label>修改 B 的 CSS</label><textarea id="variant" spellcheck="false"></textarea><div class="row"><button id="syncB">复制 A</button><button id="reverseB">反转 B 顺序</button><small id="notice"></small></div>';
  const input=$('variant');input.value=cssText(B);input.oninput=()=>{const r=diagnose(input.value);$('notice').textContent=r.problem||'已更新 B';if(r.value){B=r.value;setup()}};
  click('syncB',()=>{input.value=cssText(A);input.oninput()});click('reverseB',()=>{input.value=cssText({...B,order:[...B.order].reverse().join('')});input.oninput()})
 }
 click('back',()=>{pause();f=Math.max(0,(Math.ceil(f*count)-1)/count);drawBoth()});
 click('forward',()=>{pause();f=Math.min(1,(Math.floor(f*count)+1)/count);drawBoth()});
 click('auto',()=>{
  if(playing)return pause();if(f===1)f=0;playing=true;
  const duration=count*1400,at=performance.now()-f*duration;$('auto').textContent='暂停';
  function run(now){f=Math.min(1,Math.max(0,(now-at)/duration));drawBoth();if(f<1)pending=requestAnimationFrame(run);else pause()}
  pending=requestAnimationFrame(run)
 });setup()
}
