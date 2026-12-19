/* Optional development test. Requires Node.js + Playwright and Chromium.
 * Run from any folder: node html61/tests/smoke.cjs
 * CHROMIUM_PATH can set a system Chromium executable instead of Playwright's.
 */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH || undefined,
        headless: true, args: ['--no-sandbox']
    });
    try {
        const page = await browser.newPage({ viewport: {width: 1440, height: 900} });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
        await page.locator('.button-card').first().waitFor();
        assert.equal(await page.locator('.button-card').count(), 100);
        const data = await page.evaluate(() => ({categories:window.BUTTON_LIBRARY.categories,buttons:window.BUTTON_LIBRARY.buttons}));
        assert.equal(new Set(data.buttons.map(b => b.className)).size, 100);
        assert.equal(new Set(data.buttons.map(b => b.css.replaceAll(b.className, 'SAMPLE'))).size, 100);
        const audit = await page.evaluate(() => {
            const {buttons} = window.BUTTON_LIBRARY;
            return buttons.map(b => {
                const el = document.querySelector('.' + b.className);
                const style = document.createElement('style');
                style.textContent = b.css;
                document.head.append(style);
                const rules = [...style.sheet.cssRules];
                const scoped = rules.every(r => r.cssText.includes(b.className));
                const valid = rules.some(r => r.selectorText === '.' + b.className && r.style.display === 'inline-flex');
                style.remove();
                return {id:b.id, valid, scoped, rendered: !!el && getComputedStyle(el).display === 'inline-flex', width:el?.getBoundingClientRect().width};
            });
        });
        assert.ok(audit.every(x => x.valid && x.scoped && x.rendered && x.width > 0), JSON.stringify(audit.filter(x => !x.valid || !x.scoped || !x.rendered || !x.width)));
        for (const [key] of data.categories) {
            await page.locator('[data-category="' + key + '"]').click();
            assert.equal(await page.locator('.button-card').count(), data.buttons.filter(b => b.category === key).length);
        }
        await page.locator('[data-category="all"]').click();
        await page.locator('#search').fill('btn-001');
        assert.equal(await page.locator('.button-card').count(), 1);
        await page.locator('#search').fill('quote primary');
        assert.equal(await page.locator('.button-card').count(), 1);
        await page.locator('#search').fill('不存在-test');
        assert.ok(await page.locator('#empty').isVisible());
        await page.locator('#reset').click();
        assert.equal(await page.locator('.button-card').count(), 100);
        await page.locator('[data-theme="white"]').click();
        assert.equal(await page.locator('.preview').first().evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(255, 255, 255)');
        await page.locator('[data-theme="dark"]').click();
        assert.equal(await page.locator('.preview').first().evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(32, 43, 62)');
        await page.locator('[data-theme="light"]').click();
        // Favorite toggle, combined filters and persistence when storage is supported.
        const favorite = page.locator('[data-id="BTN-001"] [data-action="favorite"]');
        const storageAvailable = await page.evaluate(() => {
            try {localStorage.setItem('html61.favorites.test','1');localStorage.removeItem('html61.favorites.test');return true;} catch (_) {return false;}
        });
        await favorite.click();
        assert.equal(await favorite.getAttribute('aria-pressed'),'true');
        await page.locator('[data-id="BTN-013"] [data-action="favorite"]').click();
        assert.equal(await page.locator('#favorite-count').textContent(),'2');
        await page.locator('#favorites-filter').click();
        assert.equal(await page.locator('.button-card').count(),2);
        await page.locator('[data-category="basic"]').click();
        assert.equal(await page.locator('.button-card').count(),1);
        await favorite.click();
        assert.ok(await page.locator('#empty').isVisible());
        await page.locator('#reset').click();
        assert.equal(await page.locator('.button-card').count(),100);
        assert.equal(await page.locator('#favorite-count').textContent(),'1');
        if (storageAvailable) {
            await page.reload();
            assert.equal(await page.locator('#favorite-count').textContent(),'1');
            assert.equal(await page.locator('[data-id="BTN-013"] [data-action="favorite"]').getAttribute('aria-pressed'),'true');
        }
        await page.locator('[data-id="BTN-013"] [data-action="favorite"]').click();
        assert.equal(await page.locator('#favorite-count').textContent(),'0');
        // Mock clipboard transport only; verify exactly what is sent for all three formats.
        await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {configurable:true,value:{writeText: async text => {window.__copied=text;}}}));
        await page.locator('.copy-btn').first().click();
        assert.equal(await page.evaluate(() => window.__copied), data.buttons[0].css);
        assert.ok(await page.locator('.copy-btn').first().evaluate(e=>e.classList.contains('is-copied')));
        const trigger = page.locator('[data-action="code"]').first();
        await trigger.click();
        assert.ok(await page.locator('dialog').isVisible());
        for (const [kind, expected] of [['css',data.buttons[0].css],['html',data.buttons[0].html],['full','<style>\n/* '+data.buttons[0].id+' · '+data.buttons[0].name+' / '+data.buttons[0].nameEn+' */\n'+data.buttons[0].css+'\n</style>\n\n'+data.buttons[0].html]]) {
            await page.locator('[data-format="'+kind+'"]').click();
            assert.equal(await page.locator('#code-output').inputValue(),expected);
            await page.locator('#copy-code').click();
            assert.equal(await page.evaluate(() => window.__copied),expected);
            assert.ok(await page.locator('#copy-code').evaluate(e=>e.classList.contains('is-copied')));
        }
        await page.keyboard.press('Escape');
        assert.ok(!(await page.locator('dialog').isVisible()));
        assert.ok(await trigger.evaluate(e => e === document.activeElement));
        // Failed modern AND legacy clipboard -> manual copy selection.
        await page.evaluate(() => {
            navigator.clipboard.writeText = async () => { throw Error('denied'); };
            document.execCommand = () => false;
        });
        await page.locator('.copy-btn').first().click();
        await page.locator('dialog').waitFor();
        assert.equal(await page.locator('#code-output').evaluate(e => e.selectionEnd - e.selectionStart), data.buttons[0].css.length);
        await page.locator('#close-dialog').click();
        // Real browser hover: the first preview changes background.
        const first = page.locator('.wem-btn-001');
        const initial = await first.evaluate(e => getComputedStyle(e).backgroundColor);
        await first.hover();
        await page.waitForTimeout(300);
        assert.notEqual(await first.evaluate(e => getComputedStyle(e).backgroundColor),initial);
        await page.mouse.move(0,0);
        await page.evaluate(()=>window.scrollTo(0,1200));
        assert.ok(await page.locator('.toolbar').evaluate(e=>e.getBoundingClientRect().top>=0 && e.getBoundingClientRect().top<30));
        await page.evaluate(()=>window.scrollTo(0,0));
        await page.emulateMedia({ reducedMotion: 'reduce' });
        assert.equal(await page.locator('.wem-btn-095 span').evaluate(e=>getComputedStyle(e).animationName),'none');
        for (const [width, columns] of [[1600,4],[1440,4],[1024,3],[768,2],[390,1],[320,1]]) {
            await page.setViewportSize({width,height:900});
            const result = await page.evaluate(() => ({
                overflow: document.documentElement.scrollWidth > innerWidth,
                columns: getComputedStyle(document.querySelector('.gallery')).gridTemplateColumns.split(' ').length,
                maxWidth: document.querySelector('main').getBoundingClientRect().width,
                clipped: [...document.querySelectorAll('.preview > button')].filter(b => b.getBoundingClientRect().width > b.parentElement.clientWidth - 8).map(b=>b.className)
            }));
            assert.ok(!result.overflow && result.columns===columns && result.maxWidth<=1400 && !result.clipped.length, JSON.stringify({width,...result}));
        }
        assert.deepEqual(errors,[]);
        if (process.env.SCREENSHOT_DIR) {
            await page.setViewportSize({width:1440,height:900});
            await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'desktop.png')});
            await page.locator('[data-category="light"]').click();
            await page.locator('[data-theme="dark"]').click();
            await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'dark.png')});
            await page.locator('[data-action="code"]').first().click();
            await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'code.png')});
            await page.keyboard.press('Escape');
            await page.setViewportSize({width:390,height:844});
            await page.locator('[data-category="all"]').click();
            await page.locator('[data-theme="light"]').click();
            await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'mobile.png')});
        }
        console.log('PASS: 100 unique, scoped CSS entries; 12 category filters; search/reset; favorites + persistence; three preview backgrounds; sticky toolbar; copy payloads (mocked); manual fallback; dialog/focus; hover; reduced motion; 6 responsive widths; no JS errors.');
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode=1; });
