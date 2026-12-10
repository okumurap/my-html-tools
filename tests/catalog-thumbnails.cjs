const assert = require('node:assert/strict');
const { chromium } = require(process.env.TEST_PLAYWRIGHT_MODULE || 'playwright');
const root = new URL('my-html-tools/', (process.env.TEST_BASE_URL || 'http://127.0.0.1:8875').replace(/\/?$/, '/'));

async function verify() {
  const browser = await chromium.launch({
    executablePath: process.env.TEST_BROWSER_PATH || undefined,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  try {
    for (const width of [320, 375, 768, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 850 }, hasTouch: width === 375, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      assert.equal((await page.goto(root.href)).status(), 200);
      const cards = page.locator('#tool-list .tool-card');
      const thumbs = cards.locator('.tool-card__thumbnail');
      assert.ok(await cards.count() > 0);
      assert.equal(await thumbs.count(), await cards.count());
      assert.equal(await thumbs.first().getAttribute('alt'), '');
      assert.equal(await thumbs.first().getAttribute('loading'), 'lazy');
      const defaults = await thumbs.evaluateAll(images => {
        images.forEach(image => { image.loading = 'eager'; });
        return Promise.all(images.map(image => image.decode().then(() => image.src.endsWith('/default.svg'))));
      });
      assert.ok(defaults.every(isDefault => !isDefault), 'every current tool has its own decodable image');
      const urls = await thumbs.evaluateAll(images => images.map(image => image.src));
      assert.equal(new Set(urls).size, urls.length);
      assert.ok(urls.every(url => url.startsWith(new URL('assets/thumbnails/', root).href)));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.locator('#theme-select').selectOption('dark');
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
      if (process.env.TEST_SCREENSHOT_DIR) {
        await page.waitForTimeout(220);
        await page.screenshot({ path: `${process.env.TEST_SCREENSHOT_DIR}/catalog-${width}.png` });
        if (width === 375) {
          await cards.first().screenshot({ path: `${process.env.TEST_SCREENSHOT_DIR}/first-card-${width}.png` });
        }
        await page.locator('#theme-select').selectOption('light');
        await page.waitForTimeout(220);
        if (width === 375 || width === 1280) {
          await page.screenshot({ path: `${process.env.TEST_SCREENSHOT_DIR}/catalog-light-${width}.png` });
        }
      }
      if (width === 375) {
        const compact = page.locator('#compact-toggle');
        await compact.tap();
        assert.equal(await thumbs.count(), 0);
        await page.reload();
        assert.equal(await compact.getAttribute('aria-pressed'), 'true');
        assert.equal(await thumbs.count(), 0);
        await compact.tap();
        await page.route('**/csv-inspector.svg', route => route.abort());
        const search = page.locator('#tool-search');
        await search.fill('CSV Inspector');
        assert.equal(await cards.count(), 1);
        await thumbs.first().scrollIntoViewIfNeeded();
        await page.waitForFunction(() => {
          const img = document.querySelector('.tool-card__thumbnail');
          return img?.src.endsWith('/default.svg') && img.complete && img.naturalWidth > 0;
        });
        await page.locator('#tool-list .favorite-button').tap();
        assert.equal(await page.locator('#tool-list .favorite-button').getAttribute('aria-pressed'), 'true');
        await search.fill('');
        assert.equal(await page.locator('#favorites-list a[data-tool-id="csv-inspector"]').count(), 1);
        await page.locator('#mobile-category').selectOption('trains');
        assert.equal(await cards.locator('img[src*="train-crossing"]').count(), 1);
        await page.locator('#mobile-category').selectOption('all');
        await cards.filter({ hasText: 'CSV Inspector' }).tap();
        await page.waitForURL('**/tools/csv-inspector/');
        await page.goBack();
        assert.equal(await page.locator('#recent-list a[data-tool-id="csv-inspector"]').count(), 1);
      }
      assert.deepEqual(errors, []);
      console.log(`OK catalog thumbnails at ${width}px`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
