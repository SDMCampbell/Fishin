#!/usr/bin/env node
// Headless playtest: opens a build at phone-landscape and desktop sizes, runs a
// scenario, saves screenshots and reports console errors.
// Usage: node tools/playtest.cjs <path/to/index.html> <outdir> <scenario> [--only phone|desktop|portrait]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const VIEWPORTS = {
  phone: { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
  desktop: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
  portrait: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
};

const sleep = ms => new Promise(r => setTimeout(r, ms));

// Each scenario gets (page, shot, vpName) and drives the game.
// Since v16 a catch starts with a fishing-spot choice; take the first one.
async function skipSpots(page) {
  const b = await page.waitForSelector('.spots button', { timeout: 5000 }).catch(() => null);
  if (b) { await sleep(200); await page.locator('.spots button').first().click().catch(() => {}); }
}

const scenarios = {
  async smoke(page, shot) {
    await sleep(600); await shot('title');
  },
  async reel(page, shot) {
    await sleep(500); await shot('title');
    await page.keyboard.press('Enter');
    await skipSpots(page);
    await sleep(1500); await shot('cast');
    await page.waitForSelector('.lane', { timeout: 15000 });
    await sleep(4200); await shot('duel');
    await page.waitForSelector('.enemy', { timeout: 30000 });
    await sleep(1800); await shot('reveal');
  },
  async fight(page, shot) {
    await sleep(400);
    await page.keyboard.press('Enter');
    await skipSpots(page);
    await page.waitForSelector('.fight .menu button', { timeout: 40000 });
    await sleep(300); await shot('fight-menu');
    let shots = 0;
    for (let i = 0; i < 40; i++) {
      const state = await page.evaluate(() => document.querySelector('.blackout') ? 'lose' : document.querySelector('.fight .menu button:not([disabled])') ? 'menu' : document.querySelector('.lane, .prompt') ? 'next' : 'busy');
      if (state === 'lose' || state === 'next') { await shot('after-fight'); return; }
      if (state === 'menu') { await page.keyboard.press('Enter'); await sleep(450); if (shots++ < 1) await shot('attack'); }
      else { await sleep(300); if (shots === 1 && await page.$('.bubble')) { await shot('enemy-turn'); shots++; } }
    }
  },
  async stash(page, shot) {
    await sleep(400);
    await page.keyboard.press('Enter');
    await skipSpots(page);
    for (let i = 0; i < 3; i++) {
      await page.waitForSelector('.root-menu button', { timeout: 40000 });
      await sleep(200);
      await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
      await sleep(150); if (i === 0) await shot('stash-menu');
      await page.keyboard.press('Enter');
      await sleep(900); if (i === 0) await shot('drinking');
    }
    await page.waitForSelector('.root-menu button', { timeout: 40000 });
    await sleep(300); await shot('drunk');
  },
  async talk(page, shot) {
    await sleep(400);
    await page.keyboard.press('Enter');
    await skipSpots(page);
    for (let i = 0; i < 6; i++) {
      await page.waitForSelector('.root-menu button, .banner.peace, .banner', { timeout: 40000 });
      if (await page.$('.banner.peace')) { await shot('calmed'); return; }
      if (!(await page.$('.root-menu button'))) { await sleep(400); continue; }
      await sleep(200);
      await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
      await sleep(200); if (i === 0) await shot('talk-menu');
      await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
      await sleep(700); if (i === 0) await shot('offer');
      await sleep(1500); if (i === 0) await shot('reaction');
    }
  },
  async auto(page, shot) {
    // full autoplay: reel, fight and reward picks run themselves; we only watch
    await sleep(400);
    await page.keyboard.press('Enter');
    await page.waitForSelector('.rewards .card', { timeout: 90000 });
    await sleep(700); await shot('rewards');
    await page.waitForSelector('.rewards', { state: 'detached', timeout: 20000 });
    await sleep(800);
    if (await page.$('.spots')) { await shot('spots'); await page.click('.spot:not([disabled])'); }
    await page.waitForSelector('.fight .menu', { timeout: 60000 });
    await sleep(1500); await shot('fight2');
  },
  async fullrun(page, shot) {
    await sleep(400);
    await page.keyboard.press('Enter');
    const t0 = Date.now();
    await sleep(600); await shot('zone-intro');
    await page.waitForSelector('.intro-card.boss, .blackout', { timeout: 600000 });
    if (await page.$('.intro-card.boss')) { await sleep(900); await shot('boss'); }
    await page.waitForSelector('.blackout', { timeout: 900000 });
    await sleep(1500); await shot('end');
    console.log('run took', Math.round((Date.now() - t0) / 1000), 's; result:', await page.$eval('.blackout h2', e => e.textContent));
  },
  async swear(page, shot) {
    // start in the dusk zone; wait at the menu so the fish mutters
    await sleep(400);
    await page.keyboard.press('Enter');
    await skipSpots(page);
    await page.waitForSelector('.root-menu button', { timeout: 90000 });
    await page.waitForSelector('.bubble.mutter .censor', { timeout: 20000 });
    await sleep(250); await shot('mutter');
    await page.keyboard.press('Enter'); await sleep(200); await page.keyboard.press('Enter');
    await page.waitForSelector('.bubble .censor', { timeout: 20000 });
    await sleep(500); await shot('swear');
  },
  async lure(page, shot) {
    await sleep(400);
    await page.keyboard.press('Enter');
    await skipSpots(page);
    await page.waitForSelector('.zone-chip .lure', { timeout: 20000 });
    await sleep(300); await shot('chip');
    await page.waitForSelector('.fight .narr', { timeout: 90000 });
    await sleep(1200); await shot('lure-effect');
  },
  async shack(page, shot) {
    await page.evaluate(() => localStorage.setItem('fishin-save-v1', JSON.stringify({ bank: 420, boat: 1, upgrades: ['cooler'], runs: 2, wins: 0, bestZone: 1 })));
    await page.reload();
    await sleep(500);
    await page.keyboard.press('Enter');
    await page.waitForSelector('.shack', { timeout: 5000 });
    await sleep(400); await shot('shack');
    // buy the bass boat and finder with the mouse
    for (const name of ['Bass Boat', 'Fish Finder']) { await page.locator('.ware', { hasText: name }).first().click(); await sleep(250); }
    await sleep(300); await shot('shack-bought');
    await page.click('[data-go]');
    await page.waitForSelector('.spot .finder-tag', { timeout: 15000 });
    await sleep(300); await shot('finder');
  },
  async run(page, shot) {
    // generic: let the game's own test driver play; it calls window.__fishin.snap(name) for screenshots
    await page.exposeFunction('__snap', async name => { await shot(name); });
    await page.evaluate(() => { window.__fishin && window.__fishin.drive && window.__fishin.drive(); });
    await page.waitForFunction(() => window.__fishinDone === true, null, { timeout: 240000 });
  },
};

(async () => {
  const args = process.argv.slice(2);
  const [file, outdir, scenarioName = 'smoke'] = args;
  const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : ['phone', 'desktop'];
  const query = args.includes('--query') ? args[args.indexOf('--query') + 1] : 'test&autoplay=perfect&fast';
  fs.mkdirSync(outdir, { recursive: true });
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  let failures = 0;
  for (const vp of only) {
    const ctx = await browser.newContext(VIEWPORTS[vp]);
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(String(e)));
    const url = 'file://' + path.resolve(file) + '?' + query;
    await page.goto(url);
    const shot = async name => { await page.screenshot({ path: path.join(outdir, `${vp}-${name}.png`) }); };
    try {
      await scenarios[scenarioName](page, shot, vp);
    } catch (e) {
      errors.push('SCENARIO FAILED: ' + e.message);
      await shot('failure');
    }
    console.log(`[${vp}] ${errors.length ? 'ERRORS:\n  ' + errors.join('\n  ') : 'no console errors'}`);
    if (errors.length) failures++;
    await ctx.close();
  }
  await browser.close();
  process.exit(failures ? 1 : 0);
})();
