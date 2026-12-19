/* Zero-dependency checks: node tests/static.cjs */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.window = {};
require('../js/buttons.js');
const {categories, buttons, filterButtons, getCode} = window.BUTTON_LIBRARY;
assert.equal(buttons.length,100);
const original = require('./original-ids.json');
const byId = new Map(buttons.map(b => [b.id,b]));
assert.equal(original.length,100);
for (const old of original) {
    const current = byId.get(old.id);
    assert.ok(current);
    assert.equal(current.name,old.name);
    assert.equal(current.className,old.className);
}
assert.ok(buttons.every(b => Array.isArray(b.tags) && b.tags.length >= 3 && b.tags.length <= 6));
assert.ok(filterButtons('all','3D').length >= 8);
assert.ok(filterButtons('all','hover').length >= 18);
assert.ok(filterButtons('all','CTA').length >= 10);
assert.equal(filterButtons('all','',new Set(['BTN-001','BTN-013'])).length,2);
assert.equal(filterButtons('business','',new Set(['BTN-001','BTN-013'])).length,1);
assert.equal(filterButtons('all','',new Set()).length,0);
assert.equal(categories.length,12);
assert.equal(new Set(buttons.map(b=>b.id)).size,100);
assert.equal(new Set(buttons.map(b=>b.className)).size,100);
assert.equal(new Set(buttons.map(b=>b.css.replaceAll(b.className,'SAMPLE'))).size,100);
const counts = [12,10,8,8,8,8,10,8,8,8,6,6];
categories.forEach(([id],i)=>assert.equal(filterButtons(id).length,counts[i]));
assert.equal(filterButtons().length,100);
assert.equal(filterButtons('all',' BTN-001 ')[0].id,'BTN-001');
assert.equal(filterButtons('all','quote primary').length,1);
assert.equal(filterButtons('basic','quote primary').length,0);
assert.equal(filterButtons('all','不存在').length,0);
assert.ok(filterButtons('all','商务').length >= 10);
const keyframes = new Set();
for (const b of buttons) {
    assert.ok(b.html.startsWith('<button type="button" class="'+b.className+'"'));
    assert.ok(b.html.endsWith('</button>'));
    assert.ok(b.css.startsWith('.'+b.className+' {'));
    assert.ok(b.css.includes(':focus-visible'));
    assert.ok(b.css.includes('prefers-reduced-motion'));
    assert.equal(b.css.split('{').length,b.css.split('}').length);
    assert.ok(!b.css.includes('@ANIM') && !b.css.includes('$'));
    // Verify all explicit class selectors belong to this item.
    for (const match of b.css.matchAll(/\.wem-btn-\d{3}/g)) assert.equal(match[0],'.'+b.className);
    for (const match of b.css.matchAll(/@keyframes\s+([\w-]+)/g)) {
        assert.ok(match[1].startsWith(b.className+'-'));
        assert.ok(!keyframes.has(match[1]));
        keyframes.add(match[1]);
    }
    assert.equal(getCode(b,'css'),b.css);
    assert.equal(getCode(b,'html'),b.html);
    assert.equal(getCode(b,'full'),'<style>\n/* '+b.id+' · '+b.name+' / '+b.nameEn+' */\n'+b.css+'\n</style>\n\n'+b.html);
}
const html = fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
for (const match of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)) assert.ok(fs.existsSync(path.join(__dirname,'..',match[1])));
assert.ok(!/https?:\/\//.test(html));
const app=fs.readFileSync(path.join(__dirname,'../js/app.js'),'utf8');
const markupIds=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(markupIds).size,markupIds.length);
for(const match of app.matchAll(/\$\('([^']+)'\)/g)) assert.ok(markupIds.includes(match[1]),'Missing DOM target: '+match[1]);
// Explicit color pairs: fallback focus ring and fill animation end states.
function luminance(hex) {
    return hex.replace('#','').match(/../g).map(x=>parseInt(x,16)/255)
        .map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
        .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
}
function contrast(a,b) {
    const [high,low] = [luminance(a),luminance(b)].sort((a,b)=>b-a);
    return (high+.05)/(low+.05);
}
let minFill=Infinity;
for(const b of buttons.filter(b=>b.category==='fill')) {
    const backgrounds = [...b.css.matchAll(/^\s*background:\s*(#[a-f0-9]{6});/gmi)].map(m=>m[1]);
    assert.equal(backgrounds.length,1);
    assert.ok(b.css.includes('color: #142033;'));
    const ratio=contrast('#142033',backgrounds[0]);
    minFill=Math.min(minFill,ratio);
    assert.ok(ratio >= 4.5,b.id+' fill contrast '+ratio);
    assert.ok(!b.css.includes('color: #fff;'));
}
const focusLight=contrast('#1d4ed8','#eef2f7');
const focusDark=contrast('#a5c4ff','#202b3e');
const fallbackLight=contrast('#5278c6','#eef2f7');
const fallbackDark=contrast('#5278c6','#202b3e');
assert.ok([focusLight,focusDark,fallbackLight,fallbackDark].every(x=>x>=3));
console.log('PASS: 100 fixed IDs, 100 tagged entries, 12 categories, keyword + favorites filter, 300 exports, scoped class and animation names, reduced-motion rules and local assets.');
console.log('PASS: minimum fill text contrast '+minFill.toFixed(2)+':1; focus contrast light/dark '+focusLight.toFixed(2)+'/'+focusDark.toFixed(2)+':1; fallback '+fallbackLight.toFixed(2)+'/'+fallbackDark.toFixed(2)+':1. Static color calculation only.');
