# V1.1.1 release checks. Use the original browser animation as the reference.
def passed(n):
 log('T%02d'%n)
def openTask(n):
 listitem('tasks',n-1)
 if ev('w.err'):c('restore')
 c('reset')
def openLesson(n):
 c('learn');sel('pick',n-1);c('reset')
def lessonResult(expected):
 c('lessonCheck')
 assert t.is_visible('#nextLesson')==expected,(read('result'),val('editor'))
 if expected:c('close')
def taskResult(expected):
 c('check')
 assert t.is_visible('#why')==expected,(read('feedback'),val('editor'))
def openCase(n):
 listitem('cases',n-1);c('loadSample')
def seekAt(ms):
 t.locator('#seek').evaluate("(a,n)=>{a.value=n;a.dispatchEvent(new Event('input'))}",ms)
def sampleX(page,html):
 page.set_content(html)
 return page.evaluate("""()=>{const el=document.querySelector('.box'),a=el.getAnimations()[0];a.pause();return [0,250,500,1000,1500,2000].map(t=>{a.currentTime=t;return new DOMMatrix(getComputedStyle(el).transform).e})}""")
openTask(17)
correct='.box{animation:2s linear .5s forwards moveBox}@keyframes moveBox{to{transform:translateX(200px)}}'
invalid=correct.replace('2s','2/**/s')
edit(invalid);taskResult(False)
assert t.is_disabled('#download') and val('editor')==invalid and ev('!!w.err')
passed(25)
edit(correct.replace('2s','/* duration */2s').replace('linear','linear/**/'));taskResult(True);passed(26)
c('leave');c('free');c('reset')
duplicate='.box{animation:2s linear forwards go}@keyframes go{0%{transform:translateX(0px)}50%{transform:translateX(70px);animation-timing-function:ease}50%{transform:translateX(150px)}100%{transform:translateX(200px)}}'
edit(duplicate)
assert val('editor')==duplicate and '50%' in read('diagnosis') and t.is_disabled('#download')
c('restore');passed(27)
source=duplicate.replace('50%{transform:translateX(150px)}','')
edit(source);assert not ev('w.err')
refpage=b.new_page();refpage.context.set_offline(True)
reference=sampleX(refpage,'<style>'+source+'</style><div class="box"></div>')
actual=[]
for atMs in [0,250,500,1000,1500,2000]:
 seekAt(atMs);actual.append(ev('new DOMMatrix(getComputedStyle(scene.box).transform).e'))
tab('view',3)
preview=ev("""()=>{const a=scene.box.getAnimations()[0];a.pause();return [0,250,500,1000,1500,2000].map(t=>{a.currentTime=t;return new DOMMatrix(getComputedStyle(scene.box).transform).e})}""")
tab('view',2)
with t.expect_download() as dl:c('download')
exported=sampleX(refpage,dl.value.path().read_text(encoding='utf-8'));refpage.close()
assert reference==actual==preview==exported and reference[2]==35,(reference,actual,preview,exported)
passed(28)
openLesson(1);edit(val('editor').replace('.box {','.box {opacity:0;'));c('play');c('end');lessonResult(False)
assert '可见' in read('result');passed(29)
openLesson(6);num('l',1000);sel('f','both');edit(val('editor').replace('.box {','.box {opacity:0;'));lessonResult(False)
assert '透明度' in read('result');passed(30)
openLesson(8);sel('f','both');edit(val('editor').replace('missing','enterCard').replace('.box {','.box {width:0px;height:0px;'));tab('view',3);tab('view',2);lessonResult(False)
assert '尺寸' in read('result');passed(31)
spin='.box{animation:1s linear infinite spin}@keyframes spin{to{transform:rotate(360deg)}}'
openTask(4);edit(spin);taskResult(True);passed(32)
c('reset');edit(spin.replace('.box{','.box{transform:rotate(30deg);'));taskResult(False)
assert '30°' in read('feedback');passed(33)
openLesson(1);sel('g','alternate');c('play');c('end');lessonResult(True)
openLesson(3);num('d',4000);tab('node',50);num('offset',25);sel('g','alternate');lessonResult(True);passed(34)
openLesson(7);edit(val('editor').replace('0ms 1 normal forwards running moveBox;', '500ms 1 normal forwards running moveBox;animation-direction:alternate;animation-iteration-count:3;animation-play-state:paused;'))
assert not ev('w.err') and ev("w.m.g==='alternate'&&w.m.n===3&&w.m.s==='paused'")
lessonResult(False);assert '覆盖' in read('result');passed(35)
c('free');c('reset');tab('count',3);tab('node',50);seekAt(4971);num('v1',-70)
assert ev('w.cycle===2&&w.t===5000');c('undo');assert ev('w.t===4971&&w.inspect==null');passed(36)
sel('g','alternate');tab('node',50);num('offset',25);seekAt(3200);num('v1',-75)
assert ev('w.cycle===1&&w.t===3500'),read('clock');passed(37)
tab('count',2.5);num('offset',75);seekAt(4400);num('v1',-80)
assert t.is_visible('#windowNote') and '超出' in read('windowNote') and ev('w.t===5000');passed(38)
openCase(1);c('reset')
edit(spin.replace('to{','to{width:108px;'));tab('tick',50)
assert ev('getComputedStyle(scene.box).width')=='81px'
c('insert');assert ev('current().width===81') and ev('getComputedStyle(scene.box).width')=='81px';passed(39)
openCase(4);c('reset')
edit('.box{animation:1s linear forwards zoom}@keyframes zoom{to{height:96px;background-color:#000000}}');tab('tick',50)
pair="()=>{const s=getComputedStyle(scene.box);return [s.height,s.backgroundColor]}"
before=ev(pair);c('insert');assert before[0]=='81px' and ev(pair)==before,(before,ev(pair));passed(40)
num('d',4321);prior=val('editor');c('free');openCase(4)
assert val('editor')==prior and val('d')=='4321' and t.is_enabled('#undo')
edit(prior+'/*');c('free');openCase(4);assert val('editor')==prior+'/*' and t.is_disabled('#download')
c('restore');c('reset');passed(41)
assert not t.is_visible('#markers') and not t.is_visible('#route') and t.is_visible('#dots')
c('free');c('reset');assert t.is_visible('#markers') and t.is_visible('#route')
tab('node',50);num('offset',49);tab('tick',50);c('insert')
for width in [1366,320]:
 t.set_viewport_size({'width':width,'height':640});t.wait_for_timeout(150)
 for position in [49,50,49]:
  t.locator('[data-node="%d"]'%position).tap()
  assert ev('w.sel')==position,(position,ev('w.sel'))
t.set_viewport_size({'width':1366,'height':850});c('reset');passed(42)
