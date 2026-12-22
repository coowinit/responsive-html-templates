const {chromium}=require('playwright'),assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
(async()=>{
const dir=path.resolve(__dirname,'..'), browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,headless:true,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1440,height:1000},permissions:['clipboard-read','clipboard-write']});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('file://'+dir+'/index.html');await page.locator('.card').first().waitFor();assert.equal(await page.locator('.card').count(),8);
const data=await page.evaluate(()=>WEM62.assets);assert.equal(new Set(data.map(a=>a.id)).size,8);
for(const a of data){assert(!/<(?:form|script)\b|\son\w+=|https?:\/\//i.test(a.html));assert(!/https?:\/\//i.test(a.css));assert(a.css.includes('.'+a.cls));}
const sha=await page.evaluate(()=>WEM62Test.sha256('abc'));assert.equal(sha,crypto.createHash('sha256').update('abc').digest('hex'));
await page.screenshot({path:path.join(dir,'desktop.png'),fullPage:true});
for(const width of [320,390,768,1024,1400,1440,1600]){await page.setViewportSize({width,height:900});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow '+width);}
await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(dir,'mobile.png'),fullPage:true});
await page.setViewportSize({width:1440,height:900});
const focusState=async el=>el.evaluate(e=>{const s=getComputedStyle(e);return {focus:e===document.activeElement,border:s.borderTopColor,outline:s.outlineColor,shadow:s.boxShadow,token:getComputedStyle(e).getPropertyValue('--wem-focus').trim()}});
const targets=['[data-id=FORM-002] input[type=text]','[data-id=FORM-002] textarea','[data-id=FORM-008] input[type=number]','[data-id=FORM-011] select','[data-id=FORM-011] input[type=date]','[data-id=FORM-012] input[type=file]'];
for(const selector of targets){
 const el=page.locator(selector).first(); await el.focus(); const state=await focusState(el);
 assert(state.focus&&state.outline==='rgba(0, 0, 0, 0)'&&state.shadow!=='none'&&!state.shadow.includes('5px'),JSON.stringify(state));
 const rgb=await el.evaluate(e=>{let probe=document.createElement('span');probe.style.color=getComputedStyle(e).getPropertyValue('--wem-focus');document.body.append(probe);const c=getComputedStyle(probe).color;probe.remove();return c});
 assert.equal(state.border,rgb);
 await el.blur();assert.equal((await focusState(el)).shadow,'none');
}
const name=page.locator('[data-id=FORM-002] input[type=text]').first();
await name.click();assert.equal((await focusState(name)).outline,'rgba(0, 0, 0, 0)');
await page.keyboard.press('Tab');assert.equal(await page.locator('[data-id=FORM-002] input[type=email]').evaluate(e=>e===document.activeElement),true);
await page.screenshot({path:path.join(dir,'focus.png')});
await page.emulateMedia({forcedColors:'active'});await name.focus();assert.equal(await name.evaluate(e=>getComputedStyle(e).outlineWidth),'2px');await page.emulateMedia({forcedColors:'none'});

await page.locator('#search').click();const searchStyle=await page.locator('.search').evaluate(e=>{let s=getComputedStyle(e);return [s.outlineColor,s.boxShadow,s.borderColor]});assert.equal(searchStyle[0],'rgba(0, 0, 0, 0)');assert(searchStyle[1].includes('3px'));assert.equal(searchStyle[2],'rgb(36, 84, 214)');
await page.locator('#search').fill('浮动');assert.equal(await page.locator('.card:visible').count(),1);await page.locator('#search').fill('');
await page.locator('[data-filter=form]').click();assert.equal(await page.locator('.card:visible').count(),4);await page.locator('[data-filter=all]').click();
await page.locator('[data-id=FIELD-001] .favorite').click();await page.locator('#favorites').click();assert.equal(await page.locator('.card:visible').count(),1);await page.locator('#favorites').click();
await page.locator('[data-id=FIELD-001] input').fill('example@example.com');await page.locator('[data-bg=dark]').click();assert.equal(await page.locator('[data-id=FIELD-001] input').inputValue(),'example@example.com');await page.locator('[data-bg=light]').click();
await page.locator('[data-id=FIELD-006] .edit').click();await page.locator('#editor-preview input').fill('Example Ltd');await page.locator('#param-radius').evaluate(e=>{e.value=20;e.dispatchEvent(new Event('input',{bubbles:true}))});const variant=await page.locator('#editor-preview > div').getAttribute('class');assert(variant.includes('wem-variant-'));assert.equal(await page.locator('#editor-preview input').inputValue(),'Example Ltd');
await page.locator('[data-format=full]').click();const full=await page.locator('#code').inputValue();assert(full.includes(variant.split(' ')[1]));assert(!/<script\b|<form\b/i.test(full));
await page.locator('#copy').click();await page.waitForTimeout(300);let clip=await page.evaluate(()=>navigator.clipboard.readText()).catch(()=>null);assert.equal(clip,full);
await page.locator('#new-instance').click();const next=await page.locator('#code').inputValue();assert.notEqual(next,full);assert(next.includes(variant.split(' ')[1]));
await page.screenshot({path:path.join(dir,'editor.png')});await page.locator('#reset').click();assert(!(await page.locator('#editor-preview > div').getAttribute('class')).includes('variant'));await page.locator('#close').click();
// Focus/primary relationship and selected card semantics.
await page.locator('[data-id=FORM-012] .edit').click();
const setColor=async(k,v)=>page.locator('#param-'+k).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},v);
assert(await page.locator('#follow-focus').isChecked());assert(await page.locator('#param-focus').isDisabled());
await setColor('primary','#176b5b');assert.equal(await page.locator('#param-focus').inputValue(),'#176b5b');
const root=page.locator('#editor-preview>div');const tokens=()=>root.evaluate(e=>['primary','focus','scheme'].map(k=>getComputedStyle(e).getPropertyValue('--wem-'+k).trim()));assert.deepEqual(await tokens(),['#176b5b','#176b5b','light']);
const picked=page.locator('#editor-preview .wf-pick').nth(1);await picked.click();assert(await picked.locator('input').isChecked());assert.equal(await picked.evaluate(e=>getComputedStyle(e).boxShadow),'none');assert.equal(await picked.evaluate(e=>getComputedStyle(e).borderColor),'rgb(23, 107, 91)');
await page.locator('#follow-focus').uncheck();await setColor('focus','#bc1b1b');assert.deepEqual(await tokens(),['#176b5b','#bc1b1b','light']);assert.equal(await picked.evaluate(e=>getComputedStyle(e).borderColor),'rgb(23, 107, 91)');
await page.locator('#editor-preview input[type=tel]').focus();await page.keyboard.press('Tab');assert(await picked.locator('input').evaluate(e=>e.matches(':focus-visible')));assert.equal(await picked.evaluate(e=>getComputedStyle(e).outlineColor),'rgba(0, 0, 0, 0)');assert((await picked.evaluate(e=>getComputedStyle(e).boxShadow)).includes('3px'));assert.equal(await picked.locator('input').evaluate(e=>getComputedStyle(e).outlineStyle),'none');
await page.screenshot({path:path.join(dir,'selection.png')});
await setColor('primary','#334155');assert.deepEqual(await tokens(),['#334155','#bc1b1b','light']);
await setColor('surface','#121212');assert.equal((await tokens())[2],'dark');assert(await page.locator('#contrast').evaluate(e=>e.classList.contains('warn')));
await page.locator('#follow-focus').check();assert.deepEqual(await tokens(),['#334155','#334155','dark']);
await page.locator('[data-format=full]').click();assert((await page.locator('#code').inputValue()).includes('--wem-scheme: dark;'));
await page.locator('#reset').click();assert.deepEqual(await tokens(),['#2454d6','#2454d6','light']);assert(await page.locator('#follow-focus').isChecked());
await page.locator('#close').click();
// Action text colors: every existing form, auto/manual modes, secondary text, offline export.
const actionColor=()=>page.locator('#editor-preview .wf-action').evaluate(e=>getComputedStyle(e).color);
const actionExports=[];
for(const id of ['FORM-002','FORM-008','FORM-011','FORM-012']){
 await page.locator('[data-id='+id+'] .edit').click();
 assert(await page.locator('#auto-button-text').isChecked());assert(await page.locator('#param-button-text').isDisabled());
 await setColor('primary','#b46ff6');assert.equal(await actionColor(),'rgb(0, 0, 0)');assert.equal(await page.locator('#param-button-text').inputValue(),'#000000');
 await page.locator('#auto-button-text').uncheck();await setColor('button-text','#ffffff');assert.equal(await actionColor(),'rgb(255, 255, 255)');assert(await page.locator('#contrast').evaluate(e=>e.classList.contains('warn')));
 await setColor('primary','#333333');assert.equal(await actionColor(),'rgb(255, 255, 255)');
 await setColor('button-text','#ffcc00');await setColor('text','#0f766e');assert.equal(await actionColor(),'rgb(255, 204, 0)');
 if(id==='FORM-011'){
  const secondary=page.locator('#editor-preview .wf-secondary');
  assert(await page.locator('#follow-secondary-text').isChecked());assert.equal(await secondary.evaluate(e=>getComputedStyle(e).color),'rgb(15, 118, 110)');
  await page.locator('#follow-secondary-text').uncheck();await setColor('secondary-text','#b91c1c');await setColor('text','#222222');assert.equal(await secondary.evaluate(e=>getComputedStyle(e).color),'rgb(185, 28, 28)');
 }
 await page.locator('[data-format=full]').click();const code=await page.locator('#code').inputValue();assert(code.includes('--wem-button-text: #ffcc00;'));
 if(id==='FORM-011')assert(code.includes('--wem-secondary-text: #b91c1c;'));
 actionExports.push(code);
 if(id==='FORM-008')await page.screenshot({path:path.join(dir,'button-colors.png')});
 await page.locator('#auto-button-text').check();assert.equal(await actionColor(),'rgb(255, 255, 255)');
 await setColor('primary','#eeeeee');assert.equal(await actionColor(),'rgb(0, 0, 0)');
 await page.locator('#reset').click();assert(await page.locator('#auto-button-text').isChecked());if(id==='FORM-011')assert(await page.locator('#follow-secondary-text').isChecked());
 await page.locator('#close').click();
}
await page.locator('[data-id=FIELD-014] .edit').click();assert.equal(await page.locator('#param-button-text').count(),0);assert.equal(await page.locator('#param-secondary-text').count(),0);await page.locator('#close').click();
fs.writeFileSync(path.join(dir,'tests','action-color-fixture.html'),'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><main>'+actionExports.join('\n')+'</main>');
// Simulate unavailable clipboard and execCommand; offer the manual code path.
await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('denied'))}});document.execCommand=()=>false});
await page.locator('[data-id=FIELD-001] .cp').click();await page.waitForFunction(()=>document.querySelector('#editor').open&&document.activeElement.id==='code');assert((await page.locator('#toast').textContent()).includes('复制失败'));await page.locator('#close').click();
// Simulate localStorage write failure; in-memory favorite remains usable.
await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new Error('storage denied')}});
const fav=page.locator('[data-id=FIELD-006] .favorite');await fav.click();assert.equal(await fav.getAttribute('aria-pressed'),'true');assert((await page.locator('#toast').textContent()).includes('本次页面会话'));
const variants=await page.evaluate(()=>{let a=WEM62.assets.find(x=>x.id==='FIELD-014');const v1={...a.tokens,primary:'#aa2222',focus:'#aa2222'},v2={...a.tokens,primary:'#3355dd',focus:'#3355dd'};const x=WEM62Test.variant(a,v1),y=WEM62Test.variant(a,v2),again=WEM62Test.variant(a,v1);return {x,y,again,css:a.css,html:[WEM62Test.html(a,'example-default'),WEM62Test.html(a,'example-a',x.cls),WEM62Test.html(a,'example-b',y.cls)]}});
assert.equal(variants.x.cls,variants.again.cls);assert.notEqual(variants.x.cls,variants.y.cls);
const fixture='<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+data.map(a=>a.css).join('\n')+'\n'+variants.x.css+'\n'+variants.y.css+'</style><main style="max-width:320px">'+data.map((a,i)=>a.html.replaceAll('__ID__','test-'+i)).join('\n')+variants.html.join('\n')+'</main>';
fs.writeFileSync(path.join(dir,'tests','isolated-fixture.html'),fixture);
const off=await browser.newContext({javaScriptEnabled:false,viewport:{width:1440,height:900}});const standalone=await off.newPage();await standalone.goto('file://'+dir+'/tests/isolated-fixture.html');assert.equal(await standalone.locator('main > div').count(),11);
assert.equal(await standalone.locator('main > div').evaluateAll(els=>els.filter(e=>e.scrollWidth>e.clientWidth+2).length),0);
await standalone.locator('#test-0-email').fill('off@example.com');assert.equal((await focusState(standalone.locator('#test-0-email'))).outline,'rgba(0, 0, 0, 0)');assert.notEqual((await focusState(standalone.locator('#test-0-email'))).shadow,'none');await standalone.locator('#test-1-company').fill('No JS');await standalone.locator('#test-6-status').selectOption('New');await standalone.locator('#example-a-role-1').check();assert(await standalone.locator('#example-b-role-0').isChecked());assert(await standalone.locator('#example-default-role-0').isChecked());
const color=await standalone.locator('[class*="wem-variant-"]').evaluateAll(els=>els.map(el=>getComputedStyle(el).getPropertyValue('--wem-primary').trim()));assert.deepEqual(color,['#aa2222','#3355dd']);
await standalone.locator('#test-7-delivery').fill('2027-01-01');await standalone.locator('#test-7-file').setInputFiles({name:'test.txt',mimeType:'text/plain',buffer:Buffer.from('demo')});await standalone.locator('#test-7-file').setInputFiles([]);
await standalone.locator('.wem-form-002 button').click();assert(standalone.url().endsWith('isolated-fixture.html'));assert.equal(errors.length,0,errors.join('\n'));
const colorOff=await off.newPage();await colorOff.goto('file://'+dir+'/tests/action-color-fixture.html');assert.equal(await colorOff.locator('.wf-action').count(),4);assert.deepEqual(await colorOff.locator('.wf-action').evaluateAll(x=>x.map(e=>getComputedStyle(e).color)),Array(4).fill('rgb(255, 204, 0)'));assert.equal(await colorOff.locator('.wf-secondary').evaluate(e=>getComputedStyle(e).color),'rgb(185, 28, 28)');
const one=await context.newPage();const singleErrors=[];one.on('pageerror',e=>singleErrors.push(e.message));await one.goto('file://'+path.resolve(dir,'../html62-preview-sample-v0.4.html'));assert.equal(await one.locator('.card').count(),8);await one.locator('[data-id=FORM-008] .edit').click();assert(await one.locator('#editor').isVisible());assert.equal(singleErrors.length,0);
await browser.close();console.log('PASS: 8 assets; 7 viewport widths; search/filter/favorite; backgrounds; SHA-256; variants; clipboard; instance renewal; reset; offline no-JS fixture including 320px host, radio isolation, native date/file, no navigation; 4 primary buttons auto/manual, secondary text, contrast and disabled-JS action exports.');
})().catch(e=>{console.error(e);process.exit(1)});
