import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";

const base = process.env.E2E_BASE_URL || "http://127.0.0.1:5173";
const refs = await (await fetch(base + "/api/v1/rooms/references")).json();
const groups = Map.groupBy(refs, (r) => r.lat + "," + r.lng);
const browser = await puppeteer.launch({
  executablePath:
    process.env.EDGE_PATH ||
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  headless: true,
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(base + "/rooms");
  const selector = 'a[href^="/rooms/"]';
  await page.waitForSelector(selector);
  const seen = new Set();
  for (;;) {
    const urls = await page.$$eval(selector, (links) =>
      links.map((a) => a.pathname),
    );
    for (const url of urls) {
      assert(!seen.has(url));
      seen.add(url);
    }
    const next = await page.$("::-p-text(Trang sau)");
    if (await next.evaluate((b) => b.disabled)) break;
    await next.click();
    await page.waitForFunction(
      (s, prev) => document.querySelector(s)?.pathname !== prev,
      {},
      selector,
      urls[0],
    );
  }
  for (const r of refs) assert(seen.has("/rooms/ref-" + r.id));
  await page.click("::-p-text(Xem trên bản đồ)");
  await page.waitForFunction(
    (n) => document.querySelectorAll("[data-listing]").length === n,
    {},
    groups.size,
  );
  for (const multi of [false, true]) {
    const group = [...groups.values()].find(
      (g) => g.length > 1 === multi && g.at(-1).photos.length > 1,
    );
    if (!group) continue;
    const r = group.at(-1);
    const pin = '[data-listing="' + group[0].id + '"]';
    await page.$eval(pin, (el) => el.focus());
    await page.keyboard.press("Enter");
    const path = "/rooms/ref-" + r.id;
    if (multi) {
      const link = '.leaflet-popup a[href="' + path + '"]';
      await page.waitForSelector(link);
      await page.$eval(link, (el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" }),
      );
      await page.waitForFunction(
        (selector) => {
          const el = document.querySelector(selector);
          if (!el) return false;
          const box = el.getBoundingClientRect();
          return el.contains(
            document.elementFromPoint(
              box.x + box.width / 2,
              box.y + box.height / 2,
            ),
          );
        },
        {},
        link,
      );
      await page.click(link);
    }
    await page.waitForFunction(
      (p) => location.pathname === p && document.querySelector("article h1"),
      {},
      path,
    );
    assert.equal(await page.$eval("article h1", (h) => h.textContent), r.name);
    assert.equal(
      (await page.$$('button[aria-label^="Xem ảnh "]')).length,
      r.photos.length,
    );
    await page.click('button[aria-label="Ảnh sau"]');
    await page.waitForFunction(
      (id) => {
        const img = document.querySelector("article img");
        return (
          img &&
          new URL(img.src).pathname.endsWith("/" + id) &&
          img.naturalWidth > 0
        );
      },
      {},
      r.photos[1],
    );
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (!multi) {
      await page.goto(base + "/rooms");
      await page.waitForSelector(selector);
      await page.click("::-p-text(Xem trên bản đồ)");
      await page.waitForSelector(pin);
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS",
    seen.size,
    "cards,",
    refs.length,
    "map rooms,",
    groups.size,
    "locations",
  );
} finally {
  await browser.close();
}
