const { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  async function sample(tag) {
    const s = await page.evaluate(() => {
      return {
        url: location.pathname,
        kids: [...document.querySelectorAll('main > div')].map((d) => ({ op: getComputedStyle(d).opacity, h: d.offsetHeight, t: d.innerText.slice(0, 40).replace(/\n/g, ' | ') })),
        scrollY: window.scrollY,
      };
    });
    console.log(tag, JSON.stringify(s));
  }
  await page.goto('http://localhost:5173/giving', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  // giving -> first blog article directly via URL (entering article, exiting giving)
  const firstId = 'f02a6098-73d7-4310-8b24-798e3bb798a';
  await page.goto('http://localhost:5173/blog/' + firstId, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  await sample('article-direct-load');
  // article -> blog list via back link
  await page.locator('[data-testid="link-back-to-blog"]').click();
  await page.waitForTimeout(2500);
  await sample('article-to-blog');
  await browser.close();
})().catch((e) => { console.error('SCRIPT FAIL:', e); process.exit(1); });
