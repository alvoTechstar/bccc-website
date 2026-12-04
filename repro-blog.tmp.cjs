const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));

  await page.goto('http://localhost:5173/blog', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2500);

  const readBtn = page.locator('[data-testid^="button-read-more-"]').first();
  const count = await page.locator('[data-testid^="button-read-more-"]').count();
  console.log('read buttons found:', count);
  const href = await readBtn.getAttribute('href');
  console.log('first read href:', href);
  await readBtn.click();
  await page.waitForTimeout(3000);

  console.log('URL after click:', page.url());
  const state = await page.evaluate(() => {
    const main = document.querySelector('main');
    const style = main ? getComputedStyle(main) : null;
    const animated = document.querySelector('main > div');
    const aStyle = animated ? getComputedStyle(animated) : null;
    return {
      mainOpacity: style && style.opacity,
      animatedOpacity: aStyle && aStyle.opacity,
      animatedTransform: aStyle && aStyle.transform,
      mainText: main ? main.innerText.slice(0, 200) : 'NO MAIN',
      mainChildren: main ? main.childElementCount : -1,
      bodyH: document.body.scrollHeight,
    };
  });
  console.log(JSON.stringify(state, null, 2));
  console.log('CONSOLE ERRORS:', errors.length ? errors : 'none');
  await page.screenshot({ path: 'C:\\Users\\SAIGUR~1\\AppData\\Local\\Temp\\opencode\\blog-click.png' });
  await browser.close();
})().catch((e) => { console.error('SCRIPT FAIL:', e); process.exit(1); });
