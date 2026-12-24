from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME'),args=['--no-sandbox','--disable-gpu','--use-gl=disabled'])
 t=b.new_page(viewport={'width':1366,'height':850})
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.set_default_timeout(2000)
 t.context.set_offline(True)
 t.goto((Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'index.html').resolve().as_uri())
 t.set_default_timeout(3500)
 c=lambda id:t.locator('#'+id).click(timeout=1500)
 def fill(k,v):t.fill('#n'+k,str(v))
 def box(k):return t.locator('#'+k).bounding_box()
 def read(k):return t.inner_text('#'+k)
 def val(k):return t.input_value('#'+k)
 def edit(css):t.fill('#editor','transform: '+css+';')
 def log(*a):print(*a,flush=True)
 def move(sel,dx,dy):
  r=t.locator(sel).bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
  if sel=='#card':x-=37
  t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+dx,y+dy,steps=6);t.mouse.up();t.wait_for_timeout(80)
 def task(i):c('tasks');t.locator('[data-task]').nth(i-1).click()
 move('#card',20,10);c('nextTour');t.focus('#lx');t.keyboard.press('ArrowRight');c('nextTour');c('compare');c('nextTour');move('#pin',15,15);c('nextTour');edit('rotate(30deg)');c('nextTour');c('reset');c('nextTour')
 log('scroll',t.evaluate("['main','aside','article'].map(k=>{let a=document.querySelector(k);return [a.clientHeight,a.scrollHeight,a.scrollTop]})"))
 c('finish');assert '检查' in read('result')
 for i,css in enumerate(['translateX(50px)','translate(-50px,-30px)','rotate(-90deg)','scale(.5)','skewX(30deg)','rotate(30deg);transform-origin:right bottom','translateX(60px) rotate(45deg)','translateX(100px) rotate(90deg)']):
  assert val('pick')==str(i),(i,val('pick'),read('result'))
  edit(css);log('chapter',i,read('diagnosis'));c('finish');c('continueLesson')
 log(read('body'));c('close');c('free');c('reset')
 t.evaluate("document.querySelector('main').scrollTop=0")
 move('#card',60,30);log('drag',val('nx'),val('ny'));assert val('nx')=='60'
 c('undo');assert val('nx')=='0';c('redo');assert val('nx')=='60'
 c('reset');move('[data-handle="1,1"]',45,32.5);log('scale',val('na'),val('nb'));assert abs(float(val('na'))-1.5)<.03
 c('reset');move('[data-handle="r"]',91,91);log('rotate',val('nr'));assert abs(float(val('nr'))-90)<2
 c('reset');move('#pin',-90,-65);assert val('nu')=='0'
 c('reset');fill('r',90);t.locator('#chain button').first.click();t.locator('#chain button').nth(1).click();move('#card',50,0);log('combo',read('stats'))
 c('reset');fill('x',80);t.select_option('#unit','%');t.select_option('#unit','px');assert val('nx')=='80'
 fill('h',45);fill('v',45);assert '一条线' in read('warn')
 c('reset');edit('translateX(120px) rotate(30deg) scale(1.2)');assert val('nx')=='120'
 for css in ['rotate(45)','translateX(100)','scale(1);transform:rotate(15deg)','scale(1) scale(2)']:
  edit(css);log('diagnosis',read('diagnosis'));assert val('nx')=='120'
 c('restore');c('replay');t.wait_for_timeout(310);c('play');log('paused',val('editor'));v=val('editor');t.locator('.source button').nth(1).click();assert 'none' not in t.inner_text('pre');t.locator('.source button').first.click();assert v==val('editor');c('steps')
 edit('scaleX(.25) translateX(360px)');c('automatic');c('steps');c('next');t.wait_for_timeout(900);log('auto',read('fit'),read('warn'));assert not read('warn')
 c('steps');c('twins');c('classic');log(read('sideA')[-12:],read('sideB')[-12:]);c('close')
 for i in range(12):
  c('cases');t.locator('[data-demo]').nth(i).click();t.frame_locator('iframe').locator('#switch').check();c('useCase')
  log('case',i,read('stats'),val('editor'));assert box('card')['width']>0 or i==6
  fill('r',20);assert t.evaluate("component.style.transform.includes('20deg')")
  t.locator('.source button').nth(2).click();assert '20deg' in t.inner_text('pre')
  t.locator('.source button').first.click();c('exitCase')
 log('before exercise',errors)
 task(1);reasons=set()
 for i,css in enumerate(['translateX(80px)','translateY(-60px)','translate(-70px,40px)','rotate(45deg)','rotate(-30deg)','scale(.7)','scaleX(-1)','skewX(20deg)','skewY(-15deg)','rotate(35deg);transform-origin:left top','scaleX(1.5);transform-origin:left center','rotate(90deg) translateX(100px)','translate(60px,30px) rotate(30deg)','scale(-1,-1)','','','rotate(45deg)','translateX(50px) rotate(30deg)','scaleX(.75);transform-origin:left','translateY(-15px) scale(1.1)']):
  if i==0:
   for _ in range(3):c('hint')
  if i==1:
   t.focus('#ly')
   for _ in range(60):t.keyboard.press('ArrowLeft')
   assert val('ny')=='-60'
  elif i in [14,15]:t.select_option('#answer',str(i-13))
  else:
   if i==4:edit('rotate(330deg)');c('check');assert '重合' in read('feedback')
   edit(css)
  c('check');log(i+1,read('feedback'));assert t.locator('#more').count(),read('diagnosis')
  t.select_option('#pick',str(1 if i==18 else 0))
  c('whyAnswer');reason=read('reason');reasons.add(reason)
  keyword=['80px','−60px','−70px','45°','330°','0.7','−1','skewX','skewY','左上角','1.5','(0, 100)','四个对应顶点','等效','向下','左右翻转','45deg','声明','0.75','16.5px'][i]
  assert keyword in reason,(i,reason)
  if i in (12,13):assert css in read('ownSolution') and '参考解法' in read('body')
  c('close');c('more')
 assert len(reasons)==20
 log(read('body'));c('close');t.reload();c('record');assert '20 / 20' in read('body');c('close')
 for w in [320,375,768,901,1024,1151,1280]:
  t.set_viewport_size({'width':w,'height':690});task(12);t.wait_for_timeout(100)
  log('width',w,t.evaluate('[document.body.scrollWidth,document.querySelector("main").scrollWidth]'))
  assert t.evaluate('document.body.scrollWidth')==w
 log(errors);assert not errors
