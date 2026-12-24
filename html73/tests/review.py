# Repeat the rejected answers from the V1.0 review, then submit valid alternatives.
for i in (2,14,15,18):
 listitem('tasks',i);c('reset')
 original=val('editor')
 if i==2:
  edit(original.replace('600ms','1500ms')+' /* 1.5s */')
 elif i==14:
  edit(original.replace('1000 ease','1s ease')+' /* 1000ms */')
 elif i==15:
  edit(original.replace('transition: transform 200ms ease 800ms;', 'transition-property:transform;transition-duration:800ms;transition-delay:200ms;/* transition: */'))
 else:
  inputKey(1,-10);tab('d',300);tab('row',1);inputKey('d',400);tab('shadow',0)
 c('check');assert not t.is_visible('#why'),i
 log('rejected',i+1,read('feedback'))
 if i==2:edit(original.replace('600ms','1.500s'))
 elif i==14:edit(original.replace('1000 ease','1000ms ease'))
 elif i==15:edit(original.replace('200ms ease 800ms','800ms ease 200ms'))
 else:tab('shadow',20)
 c('check');assert t.is_visible('#why'),(i,read('feedback'))
c('leave');c('reset')
tab('fx',5);sel('add',1);sel('scope',1)
a=t.locator('[data-bez="0"]');a.fill('0.77');a.blur();assert '0.77' in val('editor')
tab('fx',6);t.fill('#count','8');t.locator('#count').blur();assert 'steps(8' in val('editor')
sel('scope',0);assert ev('row().e')=='ease'
c('reset');edit(val('editor').replace('1000ms','oops'));assert ev("$('fields').inert && $('curve').inert")
c('restore');c('undo');assert 'oops' in val('editor');c('redo')
c('reset');tab('jumpTo',50);tab('fx',2);assert val('seek')=='500' and '31.5' in read('stats')
tab('fx',0);inputKey('l',-500);c('reverse');t.wait_for_timeout(700);assert 'X 90 ' in read('live'),read('live')
c('start');assert 'X 0 ' in read('live')
c('reset');inputKey(2,360);c('end');assert '360°' in read('live')
inputKey(3,-1);assert '×-1' in read('live')
inputKey('d',-200);assert '不能为负' in read('inputMsg') and ev('clock()')==1000
c('reset');listitem('cases',10);c('loadSample')
def top():return ev("$('sceneHost').shadowRoot.querySelector('#actual .scene').getBoundingClientRect().top")
c('start');a=top();c('end');assert abs(top()-a)<1
c('free');c('reset')
log('review regressions')
edit(val('editor').replace('1000ms','0.0000004s'))
assert t.is_disabled('#download') and '1ms' in read('diagnosis')
c('usePanel');assert not t.is_disabled('#download')
c('reset');sel('add',1);inputKey('d',300);tab('row',0);c('on');tab('jumpto',50)
assert '本轨剩余 0ms' in read('stats') and '剩余 150ms' in read('clock')
c('reset');c('compare');c('close');tab('d',500);c('compare');assert '参数不同' in read('body')
c('useA');assert '参数不同' not in read('body');c('close');c('reset')
