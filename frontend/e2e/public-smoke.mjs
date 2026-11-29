import puppeteer from 'puppeteer-core';

const baseUrl = process.env.E2E_BASE_URL || 'http://127.0.0.1:5173';
const edgePath = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: edgePath, headless: true, args: ['--no-sandbox'] });
const routes = ['/', '/rooms', '/moving', '/login', '/register', '/forgot-password'];
const widths = [375, 390, 768, 1280, 1440];
try {
  for (const route of routes) {
    for (const width of widths) {
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.setViewport({ width, height: 850 });
      await page.goto(baseUrl + route, { waitUntil: 'networkidle2' });
      const result = await page.evaluate(() => ({
        hasTitle: Boolean(document.querySelector('h1')?.textContent?.trim()),
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        brokenImages: [...document.images].some((image) => image.complete && image.naturalWidth === 0),
      }));
      if (!result.hasTitle || result.overflow || result.brokenImages || errors.length) {
        throw new Error(`${route} at ${width}px failed: ${JSON.stringify({ ...result, errors })}`);
      }
      await page.close();
    }
  }
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(baseUrl + '/rooms', { waitUntil: 'networkidle2' });
  await page.waitForSelector('a[href^="/rooms/"] img');
  await page.type('input[type="number"]', '2300000');
  await page.evaluate(() => [...document.querySelectorAll('button')].find((button) => button.textContent?.includes('Áp dụng bộ lọc'))?.click());
  await page.waitForFunction(() => new URLSearchParams(location.search).get('minRent') === '2300000');
  await page.evaluate(() => [...document.querySelectorAll('button')].find((button) => button.textContent?.includes('Xem trên bản đồ'))?.click());
  await page.waitForSelector('.leaflet-interactive', { timeout: 15000 });
  const cardCount = await page.$$('a[href^="/rooms/"] img');
  if (cardCount.length < 2) throw new Error('Seeded public rooms are unavailable');
  await page.evaluate(() => [...document.querySelectorAll('button')].filter((button) => button.textContent?.includes('So sánh phòng')).slice(0, 2).forEach((button) => button.click()));
  await page.waitForFunction(() => document.querySelectorAll('section[aria-label="So sánh phòng"] tbody tr').length === 2);
  const firstRoomUrl = await page.$eval('a[href^="/rooms/"]', (anchor) => anchor.href);
  await page.goto(firstRoomUrl, { waitUntil: 'networkidle2' });
  await page.waitForFunction(() => document.body.textContent?.includes('Ước tính hàng tháng'));
  const reportForm = await page.$('form:has(textarea[name="details"]):has(select[name="reason"])');
  if (!reportForm) throw new Error('Room report form is missing');
  await page.$eval('details:has(form textarea[name="details"]) summary', (summary) => summary.click());
  const reportVisible = await page.$eval('textarea[name="details"]', (field) => field.getClientRects().length > 0);
  if (!reportVisible) throw new Error('Room report form did not open');
  await page.goto(baseUrl + '/login', { waitUntil: 'networkidle2' });
  await page.evaluate(() => [...document.querySelectorAll('form button')].find((button) => button.textContent?.includes('Đăng nhập'))?.click());
  await page.waitForSelector('#email-error');
  await page.waitForSelector('#password-error');
  await page.close();
  console.log(`PASS: ${routes.length * widths.length} responsive page checks; room filter, map, comparison, detail and inline auth validation`);
} finally {
  await browser.close();
}
