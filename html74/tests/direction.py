for direction in ['normal','reverse','alternate','alternate-reverse']:
 for n in [1,2,2.5,3]:
  for t0 in [0,250,1000,n*1000]:
   x=sample(f"""w.m=model(undefined,{{g:'{direction}',n:{n},d:1000}});render();seek({t0});return new DOMMatrix(getComputedStyle(scene.box).transform).e""")
   j=min(int(t0/1000),int(n-.0001))
   rev=direction=='reverse' or direction=='alternate' and j%2==1 or direction=='alternate-reverse' and j%2==0
   f=t0/1000-j
   assert abs(x-200*(1-f if rev else f))<.02,(direction,n,t0,x)
c('compare')
for i in range(8):
 sel('mode',i);c('go');t.wait_for_timeout(130);c('halt');assert float(val('sync'))>0
 drag('#sync',.375,.5)
 if i==5:assert t.locator('.race').count()==4 and '←' in read('desc0')+read('desc1')
 if i==6:assert t.locator('.race').count()==4
 c('again')
c('close')
