import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({
  executablePath:
    process.env.EDGE_PATH ||
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  headless: true,
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 375, height: 844 });
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  await page.goto(process.env.E2E_BASE_URL || "http://127.0.0.1:5173");
  await page.waitForSelector(".finder");
  await page.keyboard.press("Tab");
  assert(await page.$eval(".skip-link", (el) => el === document.activeElement));
  await page.keyboard.press("Enter");
  await page.waitForSelector("#main-content:focus");
  await page.waitForFunction(
    () => document.querySelector(".showcase-photo")?.naturalWidth > 0,
  );
  const first = await page.$eval(".showcase-switch a", (a) => a.href);
  await page.click('button[aria-label="Phòng tiếp theo"]');
  await page.waitForFunction(
    (prev) =>
      document.querySelector(".showcase-switch a").href !== prev &&
      document.querySelector(".showcase-photo").naturalWidth > 0,
    {},
    first,
  );
  await page.click('button[aria-label="Phòng trước"]');
  await page.waitForFunction(
    (prev) => document.querySelector(".showcase-switch a").href === prev,
    {},
    first,
  );
  for (const width of [375, 390, 768, 1280, 1440]) {
    await page.setViewport({ width, height: 844 });
    assert(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [
            ...document.querySelectorAll(
              ".finder input,.finder select,.finder button",
            ),
          ].every((el) => el.getBoundingClientRect().height >= 44),
      ),
    );
  }
  await page.setViewport({ width: 375, height: 844 });
  await page.type(".finder input", "Tân Xã");
  await page.select(".finder select", "3000000");
  await page.click(".finder button");
  await page.waitForSelector(".room-filters");
  await page.waitForSelector(".room-card");
  const url = new URL(page.url());
  assert.equal(url.searchParams.get("keyword"), "Tân Xã");
  assert.equal(url.searchParams.get("maxRent"), "3000000");
  assert.equal(
    await page.$eval(
      ".room-card",
      (el) => getComputedStyle(el).transitionDuration,
    ),
    "0s",
  );
  await page.click(".room-card");
  await page.waitForSelector("article h1");
  console.log(
    "PASS skip link, 5 finder widths, reduced motion, keyword + budget to detail",
  );
} finally {
  await browser.close();
}
