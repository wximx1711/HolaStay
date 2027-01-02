import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({
  executablePath:
    process.env.EDGE_PATH ||
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
});
try {
  for (const role of ["LANDLORD", "ADMIN"]) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.name));
    await page.goto("http://127.0.0.1:5173/login");
    for (const field of ["email", "password"]) {
      const selector = "input[name=" + field + "]";
      const value = process.env["QA_" + role + "_" + field.toUpperCase()];
      assert(value, "Provide local QA credentials in the environment");
      await page.waitForSelector(selector);
      await page.type(selector, value);
    }
    await page.keyboard.press("Enter");
    await page.waitForSelector(".workspace nav a");
    if (role === "LANDLORD") {
      await page.waitForSelector("#my-rooms .room-line");
      await page.type(".work-filter input", "no-such-room-filter-test");
      await page.waitForSelector("#my-rooms .grid > button");
      await page.click("#my-rooms .grid > button");
      await page.waitForSelector("#my-rooms .room-line");
      await page.click(".work-stats a:last-child");
      assert.equal(
        await page.$eval(".work-filter select", (s) => s.value),
        "PENDING_REVIEW",
      );
      await page.click(".work-stats a:first-child");
      assert.equal(await page.$eval(".work-filter select", (s) => s.value), "");
    }
    const links = await page.$$eval(".workspace nav a", (anchors) =>
      anchors.map((a) => a.hash),
    );
    assert.equal(links.length, role === "ADMIN" ? 8 : 4);
    for (const width of [375, 390, 768, 1280, 1440]) {
      await page.setViewport({ width, height: 850 });
      for (const hash of links) {
        const selector = '.workspace nav a[href="' + hash + '"]';
        await page.$eval(selector, (a) =>
          a.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        await page.click(selector);
        await page.waitForSelector(selector + '[aria-current="page"]');
        await new Promise((r) => setTimeout(r, 250));
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          role + " " + width + " " + hash,
        );
      }
    }
    assert.deepEqual(errors, []);
    console.log("PASS", role, links.length * 5, "section checks");
    await context.close();
  }
} finally {
  await browser.close();
}
