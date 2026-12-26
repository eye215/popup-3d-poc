// Run with public/ served on port 8126. No camera or external service needed.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
  });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.setDefaultTimeout(120000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route(/googleapis|gstatic|hivemq|mosquitto|emqx/, route => route.abort());
    await page.goto('http://127.0.0.1:8126/village-ddalba/?intro=0');
    await page.waitForFunction(() => window.village?.DR.on);
    const { url, code } = await page.evaluate(() => {
      const dress = village.DR;
      dress.set('hair', 2);
      dress.set('hue', 3);
      dress.set('top', 3);
      dress.set('bot', 2);
      dress.set('head', 3);
      document.querySelector('#dr .ok').click();
      let url;
      window.open = path => { url = new URL(path, location.href).href; };
      document.querySelector('#photo').click();
      localStorage.removeItem('ddalba.outfit');
      return { url, code: dress.codeOf(dress.L) };
    });
    assert.equal(new URL(url).hash, '#' + code);
    await page.goto(url);
    await page.click('[data-mode=as]');
    await page.waitForFunction(() => window.__booth?.stage && document.querySelector('#loading').hidden);
    assert.equal(await page.getByText('찜질방').count(), 0);
    await page.evaluate(() => document.querySelector('[data-tab=face]').click());
    assert.equal(await page.locator('.opt').count(), 9);
    await page.evaluate(() => {
      Array.from(document.querySelectorAll('.opt')).find(b => b.textContent.includes('윙크')).click();
      document.querySelector('#timer').click();
      document.querySelector('#timer').click();
    });
    await page.waitForFunction(() => window.__booth.state.expression === 'wink');
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => {
      document.querySelector('#shutter').click();
      resolve();
    })));
    await page.waitForFunction(() => document.querySelector('#photo').naturalWidth === 1080);
    assert.deepEqual(errors, []);
    console.log('PASS outfit link, expression controls and 1080px capture');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
