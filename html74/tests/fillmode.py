for f in ['none','forwards','backwards','both']:
 for g in ['normal','reverse','alternate','alternate-reverse']:
  for n in [1,2,2.5]:
   data=sample(f"""w.m={{...fillDemo(),f:'{f}',g:'{g}',n:{n}}};render();return [0,total(w.m)].map(t=>{{seek(t);let s=getComputedStyle(scene.box).transform;return s==='none'?0:new DOMMatrix(s).e}})""")
   start=240 if g in ('reverse','alternate-reverse') else 80
   end=160 if n==2.5 else start if n==2 and 'alternate' in g else 320-start
   assert data==[start if f in ('backwards','both') else 0,end if f in ('forwards','both') else 0],(f,g,n,data)
