// Serve public/ on 8125. Start at the smoothie completion boundary, then
// use the actual room controls and verify that only the first visit pays out.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

async function check(browser) {
  const page = await browser.newPage({viewport: {width: 390, height: 844}, hasTouch: true});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (/객실 캐릭터|Smoothie reward preview/.test(m.text())) errors.push(m.text());
  });
  await page.goto((process.env.MAP_URL || 'http://127.0.0.1:8125/village-ddalba/index.html') + '?intro=0',
    {waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => window.village?.S);
  const room = page.frameLocator('iframe[title="립케어 체험"]');
  const step = name => room.locator('body[data-step="'+name+'"]').waitFor({state:'attached'});
  for (const replay of [false, true]) {
    await page.evaluate(() => {
      const g = village.SM;
      g.basket.strawberry = 3;
      g.basket.banana = 2;
      g.enter();
      g.step = 'cream';
      g.down = true;
      g.leave(true);
    });
    await page.getByText('립마스크 체험 미션 하기').waitFor();
    const look = await page.evaluate(() => village.DR.codeOf(village.DR.L));
    await page.getByText('립마스크 체험 미션 하기').click();
    await step('checkin');
    assert.equal(await room.locator('#restart').isVisible(), replay);
    await step('gift');
    assert.ok(await room.locator('#restart').isHidden());
    if (replay) {
      // A second visit can reach the product without touching the bag.
      await step('lid');
      // The replay check isolates the parent listener and the persistent award.
      await room.locator('body').evaluate(() => parent.postMessage('lip-care:complete', location.origin));
    } else {
      await room.locator('body').evaluate(body => {
        new MutationObserver(() => performance.mark('lip-' + body.dataset.step))
          .observe(body, {attributes: true, attributeFilter: ['data-step']});
      });
      await room.locator('#gift').tap();
      const rub = async (name, count) => {
        await step(name);
        const area = room.locator('#gesture');
        await area.waitFor();
        assert.ok(await room.locator('#step').isVisible());
        assert.ok(await room.locator('#meter').isVisible());
        for (let i = 0; i < count; i++) {
          if (await room.locator('#meter').getAttribute('aria-valuenow') === '100') break;
          await area.press('Enter');
        }
        assert.equal(await room.locator('#meter').getAttribute('aria-valuenow'), '100', name);
      };
      await rub('lid', 13);
      await rub('scoop', 12);
      await step('mirror');
      const sequence = await room.locator('body').evaluate(() =>
        performance.getEntriesByType('mark').map(entry => entry.name).filter(name => name.startsWith('lip-')));
      assert.deepEqual(sequence.slice(-2), ['lip-lift', 'lip-mirror']);
      await rub('apply', 18);
      await step('hydrated');
      await room.getByText('사용 직후 수분 135% 증가').waitFor();
      await step('dream');
      const bubbles = room.locator('#bubbles button');
      await bubbles.last().waitFor();
      assert.equal(await bubbles.count(), 4);
      assert.ok(await room.locator('#meter').isVisible());
      await bubbles.evaluateAll(items => Promise.all(items.flatMap(item =>
        item.getAnimations().filter(a => a.effect.getTiming().iterations === 1).map(a => a.finished))));
      assert.ok(await bubbles.evaluateAll(items => {
        const boxes = items.map(item => item.getBoundingClientRect());
        return boxes.every(({left, right, top, bottom}, i) =>
          left >= 0 && right <= innerWidth && top >= 0 && bottom <= innerHeight &&
          (right < innerWidth/2 || left > innerWidth/2 || bottom < innerHeight/2 || top > innerHeight/2) &&
          boxes.slice(i + 1).every(b => right <= b.left || left >= b.right || bottom <= b.top || top >= b.bottom));
      }), 'all bubbles stay onscreen and clear of each other and the mouth');
      for (const index of [3, 1, 0, 2]) await bubbles.nth(index).tap();
      await step('effects');
      assert.ok(await room.locator('#meter').isHidden());
      assert.equal(await room.locator('#feedback').textContent(), '보습 +2 · 매끈 +2');
      await step('wake');
      const duration = await room.locator('body').evaluate(() =>
        performance.measure('lip-result', 'lip-effects', 'lip-wake').duration);
      assert.ok(duration >= 1990, 'ingredient result stays for two seconds');
      await step('free');
      for (const item of await room.locator('#free .target').all()) {
        await item.tap();
        assert.ok(await item.isVisible());
        await item.press('x');
      }
      await rub('roll', 18);
      await step('done');
      assert.ok(await room.getByText(/첫 완료 시 별빛 발자국/).isVisible());
      assert.equal(await page.locator('#dreamReward').count(), 0);
      await room.locator('#action').tap();
      await step('admire');
      await step('exit');
    }
    await page.locator('iframe[title="립케어 체험"]').waitFor({state:'detached'});
    const reward = page.locator('#dreamReward');
    if (!replay) await reward.waitFor();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    assert.equal(await reward.count(), replay ? 0 : 1);
    const result = await page.evaluate(() => {
      const {S,DR,FP,SKY} = village;
      return [S.x, S.z, SKY.at, FP.dream, FP.on, DR.codeOf(DR.L)];
    });
    assert.deepEqual(result, [0,9.5,8,true,true,look]);
    if (!replay) await reward.locator('button').tap();
    await page.keyboard.down('w');
    await page.waitForFunction(() => village.FP.prints.some(p => p.kind >= 2));
    await page.keyboard.up('w');
  }
  assert.deepEqual(errors, []);
  console.log('PASS lip care, plaza, morning, outfit and one-time footsteps');
}

(async () => {
  const browser = await chromium.launch({channel:'chrome',args:['--enable-gpu','--enable-unsafe-swiftshader']});
  try { await check(browser); } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
