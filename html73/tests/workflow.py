c('play');inputKey('d',2000);tab('fx',2);drag('#seek',.36,.5);c('compare');c('race');c('go');t.wait_for_timeout(100);c('halt');c('close')
edit(val('editor').replace('2000ms','800ms'));assert t.is_visible('#begin'),read('tour')
c('begin')
for i in range(8):
 assert val('pick')==str(i)
 if i==0:tab('d',1000);c('play');c('end')
 if i==1:tab('row',1);c('on')
 if i==2:sel('unit',1);inputKey('d',1.5)
 if i==3:
  tab('fx',2);c('finish');assert not t.is_visible('#nextLesson')
  c('compare');c('race');c('go');t.wait_for_timeout(200);c('close')
 if i==4:inputKey('d',1000);inputKey('l',300)
 if i==5:edit(val('editor').replace('1000ms ease 0ms','800ms linear 100ms'))
 if i==6:tab('d',300);tab('row',1);inputKey('d',400)
 if i==7:
  sel('placement',0);c('finish');assert not t.is_visible('#nextLesson')
  sel('placement',1)
  for mode in [1,0]:
   sel('placement',mode);tab('view',3)
   obj=t.locator('#sceneHost .scene');obj.tap();obj.tap();tab('view',2)
 c('finish');assert t.is_visible('#nextLesson'),(i,read('result'),val('editor'));c('nextLesson')
assert '8 / 8' in read('body');c('close');log('8 chapters')
listitem('tasks',0);reasons=set()
for i in range(20):
 assert ev('w.i')==i
 if i==0:c('hint');c('check');assert not t.is_visible('#why');tab('d',1000)
 if i==1:tab('d',200)
 if i==2:sel('unit',1);inputKey('d',1.5)
 if i==3:inputKey('l',500)
 if i==4:c('on')
 if i in range(5,10):tab('fx',[0,2,3,4,6][i-5])
 if 10<=i<14:sel('answer',['1300ms','100px','1500ms','ease-out'][i-10])
 if 14<=i<=17:
  c('check');assert not t.is_visible('#why')
  text=val('editor')
  if i==14:edit(text.replace('1000 ease','1000ms ease'))
  if i==15:edit(text.replace('200ms ease 800ms','800ms ease 200ms'))
  if i==16:edit(text.replace('opacity','transform'))
  if i==17:
   line='  transition: background-color 250ms ease 0ms;'
   edit(text.replace(line,'').replace('}',line+'\n}',1))
 if i==18:inputKey(1,-10);tab('d',300);tab('row',1);inputKey('d',400)
 if i==19:tab('row',1);inputKey('l',200)
 c('check');assert t.is_visible('#why'),(i,read('feedback'),val('editor'),read('diagnosis'))
 sel('pick',4);c('why');reasons.add(read('reason'));c('close');c('more');log('task',i+1)
assert len(reasons)==20 and '20 / 20' in read('body')
c('close');t.reload();c('record');assert '20 / 20' in read('body');c('close')
