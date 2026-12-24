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
 c('skipTour');c('free');fill('x',80);fill('r',60)
 edit('rotate(45)');bad=val('editor');assert '语法' in read('diagnosis')
 c('display');c('close');t.locator('.source button').nth(1).click();t.locator('.source button').first.click();assert val('editor')==bad
 c('learn');c('free');assert val('editor')==bad and val('nx')=='80';c('restore')
 edit('translateX(20px) translateY(30px)');assert val('nx')=='20' and val('ny')=='30';c('format');assert 'translate(' in val('editor')
 edit('translateX(20px) rotate(45deg) translateY(30px)');assert '浏览器支持' in read('diagnosis')
 edit('rotate(60deg)');c('replay');t.wait_for_timeout(310);c('play');paused=val('editor');deg=t.evaluate('frame.r');assert 0<deg<60
 c('display');c('close');assert val('editor')==paused
 c('learn');c('free');assert val('editor')==paused
 c('next');t.wait_for_timeout(80);assert t.evaluate('frame.r')>=deg;t.wait_for_timeout(930);assert t.evaluate('frame.r')==60;c('steps')
 c('reset');fill('a',1.23);assert val('la')=='1.23';t.focus('#la');t.keyboard.press('Shift+ArrowRight');assert val('na')=='1.33'
 c('lock');assert val('nb')=='1.33';c('undo');assert not t.is_checked('#lock');c('redo');assert t.is_checked('#lock')
 c('reset');edit('rotate(90deg) translateX(100px)');assert '下100' in read('insight')
 c('twins');assert 'rotate(90deg)' in read('sideA');assert '0, 100' in read('sideA');assert '100, 0' in read('sideB')
 t.fill('#variant','transform: translate(30px, 40px);');assert '30, 40' in read('sideB')
 c('systems');c('back');assert '100, 0' in read('sideA') and '0, 0' in read('sideB')
 c('forward');assert '0, 100' in read('sideA') and '0, 100' in read('sideB')
 c('equal')
 for i in range(5):
  t.select_option('#which',str(i));assert '重合' in read('conclusion')
 c('close');c('reset');t.locator('[data-view=preview]').click();assert not t.locator('#pin').is_visible();c('before');c('before');t.locator('[data-view=teach]').click()
 task(18);bad=val('editor');c('display');c('close');assert val('editor')==bad;edit('none');c('check');assert not t.locator('#more').count()
 assert t.evaluate('document.querySelector("#fields").inert')
 edit('translateX(50px) rotate(30deg)');c('check');assert t.locator('#more').is_visible();assert not t.locator('#hint').is_visible()
 c('whyAnswer');c('close');c('learn');task(18);assert t.locator('#more').is_visible()
 c('retry');assert val('editor')==bad
 task(15);t.select_option('#answer','1');c('check');assert t.locator('#more').is_visible();c('reset')
 assert val('answer')=='-1' and not t.is_disabled('#answer') and not t.locator('#more').count()
 task(13)
 for _ in range(3):c('hint')
 fill('x',60);assert '1/3' in read('hint')
 c('free');task(13);assert val('nx')=='60'
 log('State regression',errors);assert not errors
