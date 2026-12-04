const { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
  async function sample(tag) {
    const s = await page.evaluate(() => {
      return {
        url: location.pathname,
        kids: [...document.querySelectorAll('main > div')].map((d) => ({ op: getComputedStyle(d).opacity, h: d.offsetHeight })),
        scrollY: window.scrollY,
      };
    });
    console.log(tag, JSON.stringify(s));
  }
  await page.goto('http://localhost:5173/blog', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  // navigate blog -> giving via header nav
  await page.locator('header a[href="/giving"]').first().click();
  await page.waitForTimeout(1000); await sample('giving+1s');
  await page.waitForTimeout(2500); await sample('giving+3.5s');
  await page.waitForTimeout(3000); await sample('giving+6.5s');
  console.log('ERRORS:', errors.length ? errors : 'none');
  await browser.close();
})().catch((e) => { console.error('SCRIPT FAIL:', e); process.exit(1); });
