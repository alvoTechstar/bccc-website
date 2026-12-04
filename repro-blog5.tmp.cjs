const { chromium } = require('playwright-core');
async function sample(page, tag) {
  const s = await page.evaluate(() => ({
    url: location.pathname,
    kids: [...document.querySelectorAll('main > div')].map((d) => ({ op: getComputedStyle(d).opacity, h: d.offsetHeight, t: d.innerText.slice(0, 30).replace(/\n/g, ' ') })),
  }));
  console.log(tag, JSON.stringify(s));
}
(async () => {
  const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('pageerror', (e) => console.log('PAGEERROR: ' + e.message));
  await page.goto('http://localhost:5173/blog', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  await page.locator('[data-testid^="button-read-more-"]').first().click();
  await page.waitForTimeout(1000); await sample(page, 't+1s');
  await page.waitForTimeout(3000); await sample(page, 't+4s');
  await page.waitForTimeout(4000); await sample(page, 't+8s');
  await browser.close();
})().catch((e) => { console.error('SCRIPT FAIL:', e); process.exit(1); });
