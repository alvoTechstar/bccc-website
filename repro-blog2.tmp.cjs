const { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
  await page.goto('http://localhost:5173/blog', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2500);
  await page.locator('[data-testid^="button-read-more-"]').first().click();
  await page.waitForTimeout(2500);
  const kids = await page.evaluate(() => {
    return [...document.querySelectorAll('main > div')].map((d) => {
      const s = getComputedStyle(d);
      return { opacity: s.opacity, transform: s.transform, text: d.innerText.slice(0, 60) };
    });
  });
  console.log(JSON.stringify(kids, null, 2));
  console.log('ERRORS:', errors.length ? errors : 'none');
  await page.screenshot({ path: 'blog-after-fix.png' });
  await browser.close();
})().catch((e) => { console.error('SCRIPT FAIL:', e); process.exit(1); });
