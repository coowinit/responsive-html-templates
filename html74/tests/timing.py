result=sample("""let out=[];for(let e of [...Object.keys(curves),'cubic-bezier(0.1, -0.4, 0.6, 1.4)','steps(5, start)','steps(5, end)']){
let m=model(undefined,{e,d:1000}),a=mount($('sceneHost'),m),max=0
for(let t=0;t<=1000;t++){a.show(t);const x=new DOMMatrix(getComputedStyle(a.box).transform).e;max=Math.max(max,Math.abs(x-progress(e,t/1000)*200))}
out.push(max)} return out""")
log('8008 samples',result);assert max(result)<.01
for d,n,l,end in [(0,1,0,0),(0,'infinite',500,500),(1000,0,0,0),(1000,2.5,0,2500),(2000,3,-2500,3500),(2000,2,-5000,0),(2000,3,1000,7000)]:
 ev(f"()=>{{w.m=model(undefined,{{d:{d},n:{repr(n)},l:{l}}});render();seek(0)}}")
 assert ev('total(w.m)')==end
 if end==3500:assert 'X 50 ' in read('live') and '2 / 3' in read('stats')
 if end==2500:c('end');assert 'X 100 ' in read('live')
c('reset');tab('count','infinite');assert t.is_disabled('#end')
ev('seek(16000)');assert '∞' in read('clock')
c('play');t.wait_for_timeout(120);c('play');assert ev('w.t>16000&&!playing')
# Zero-duration infinite animation has no measurable active interval.
for g in ['normal','reverse','alternate','alternate-reverse']:
 assert sample(f"""w.m=model(undefined,{{d:0,g:'{g}',n:'infinite'}});render();seek(0);return phase(w.m,0).p===scene.anim.effect.getComputedTiming().progress""")
