import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import places from "../src/components/places.json" with { type: "json" };
const browser = await puppeteer.launch({
  executablePath:
    process.env.EDGE_PATH ||
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  headless: true,
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.setViewport({ width: 375, height: 850 });
  await page.goto(process.env.E2E_BASE_URL || "http://127.0.0.1:5173");
  const select = 'select[aria-label="Đến địa điểm"]';
  await page.waitForSelector(".poi-pin");
  await page.select('select[aria-label="Loại tiện ích"]', "fun");
  const ids = await page.$$eval(select + " option", (opts) =>
    opts.map((o) => o.value).filter(Boolean),
  );
  assert(ids.length > 0);
  await page.waitForFunction(
    (n) => document.querySelectorAll(".poi-pin").length === n,
    {},
    ids.length,
  );
  for (const id of ids) {
    const p = places[Number(id)];
    await page.select(select, id);
    await page.waitForFunction(
      (name) =>
        document
          .querySelector(".leaflet-popup-content b")
          ?.textContent.endsWith(name),
      { timeout: 3500 },
      p.name,
    );
    const link = await page.$eval(".leaflet-popup-content a", (a) => a.href);
    assert.equal(new URL(link).searchParams.get("query"), p.lat + "," + p.lng);
  }
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  assert.deepEqual(errors, []);
  console.log("PASS", ids.length, "place popups and Google Maps coordinates");
} finally {
  await browser.close();
}
