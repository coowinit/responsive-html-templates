c('free');c('reset')
for d,l,end in [(0,0,0),(0,500,500),(1000,0,1000),(1000,500,1500),(1000,-500,500),(1000,-1000,0),(1000,-1500,0),(1,0,1),(5000,3000,8000)]:
 ev(f'w.m=model([track(0,{d},"linear",{l})]);render()')
 assert ev('clock()')==end
 for tm in sorted({0,end/2,end}):
  ev(f'seek({tm})')
  delta=ev('new DOMMatrix(getComputedStyle($("sceneHost").shadowRoot.querySelector("#actual .box")).transform).e')
  expected=180*(max(0,min(1,(tm-l)/d)) if d else int(tm>=l))
  assert abs(delta-expected)<.02,(d,l,tm,delta,expected)
log('9 timing boundaries')
c('reset')
for i in range(7):
 tab('fx',i)
 for tm in [0,100,250,500,750,1000]:
  ev(f'seek({tm})')
  a,v=ev('[phase(w.m,row(),w.t).q*180,new DOMMatrix(getComputedStyle($("sceneHost").shadowRoot.querySelector("#actual .box")).transform).e]')
  assert abs(a-v)<.12,(i,tm,a,v)
tab('fx',5);drag('[data-point="0"]',2,-1);assert 'cubic-bezier' in val('editor');c('defaultCurve')
tab('fx',1);sel('add','1');inputKey('d',500);inputKey('l',300);assert ev('clock()')==1000
ev('seek(400)');assert '20%' in read('stats')
sel('scope',1);assert ev('finish(w.m,row())')==1000
sel('scope',2);assert ev('clock()')==0
c('reset');c('compare')
for i in range(10):
 t.select_option('#mode',index=i)
 if i==7:continue
 c('go');t.wait_for_timeout(80);c('halt');assert float(val('sync'))>0
 drag('#sync',.65,.5)
 if i==1:assert len(set(ev("all('.race i').map(a=>a.style.left)")))==5
c('close');log('curves + comparisons')
# Compare 8,008 time samples to the browser's actual transform matrix.
result=ev("""()=>{const out=[];for(const e of [...Object.keys(curves),'cubic-bezier(0.1, -0.4, 0.6, 1.4)','steps(5, start)','steps(5, end)']){
 w.m=model([track(0,1000,e)]);mount();let max=0;
 const el=$('sceneHost').shadowRoot.querySelector('#actual .box');
 for(let t=0;t<=1000;t++){display.show(t,false);const x=new DOMMatrix(getComputedStyle(el).transform).e;
 max=Math.max(max,Math.abs(x-180*progress(e,t/1000)))}out.push(max)}return out}""")
log('8008 samples max px',max(result));assert max(result)<.01
c('reset')
