import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";
const base = "http://127.0.0.1:5173";
const browser = await puppeteer.launch({
  executablePath:
    process.env.EDGE_PATH ||
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
});
const rooms = (await (await fetch(base + "/api/v1/rooms?size=30")).json())
  .content;
const reference = (
  await (await fetch(base + "/api/v1/rooms/references")).json()
).find((r) => r.photos.length > 1);
const refId = "ref-" + reference.id;
try {
  for (const role of ["GUEST", "LANDLORD", "ADMIN"]) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.name));
    if (role !== "GUEST") {
      await page.goto(base + "/login");
      for (const field of ["email", "password"]) {
        const selector = "input[name=" + field + "]";
        await page.waitForSelector(selector);
        await page.type(
          selector,
          process.env["QA_" + role + "_" + field.toUpperCase()],
        );
      }
      await page.keyboard.press("Enter");
      await page.waitForSelector(".workspace nav a");
    } else await page.goto(base);
    const owned =
      role === "LANDLORD"
        ? await page.evaluate(async () =>
            (
              await (await fetch("/api/v1/landlord/rooms?size=30")).json()
            ).content.map((r) => r.id),
          )
        : [];
    const other = rooms.find((r) => !owned.includes(r.id));
    const own = rooms.find((r) => owned.includes(r.id));
    if (role === "LANDLORD") assert(own);
    if (role !== "ADMIN")
      assert.equal(
        await page.evaluate(
          async () => (await fetch("/api/v1/admin/rooms/inventory")).status,
        ),
        role === "GUEST" ? 401 : 403,
      );
    for (const id of [refId, other.id, ...(own ? [own.id] : [])]) {
      const editable = role === "ADMIN" || owned.includes(id);
      await page.goto(base + "/rooms/" + id, { waitUntil: "networkidle2" });
      await page.waitForSelector(".listing h1");
      const title = await page.$eval("article h1", (el) => el.textContent);
      assert.equal(
        title,
        id === refId ? reference.name : rooms.find((r) => r.id === id).title,
      );
      if (role === "GUEST") {
        for (const width of [375, 390, 768, 1280, 1440]) {
          await page.setViewport({
            width,
            height: 850,
            deviceScaleFactor: 0.55,
          });
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            width + " overflow",
          );
        }
      }
      const edit = ".listing-tools a:nth-child(2)";
      if (editable) {
        await page.waitForSelector(edit);
        await page.click(edit);
        const field =
          id === refId
            ? "#references input[name=name]"
            : role === "ADMIN"
              ? "#inventory input[name=title]"
              : "#my-rooms details[open] input[name=title]";
        await page.waitForFunction(
          (s, t) => document.querySelector(s)?.value === t,
          { timeout: 10000 },
          field,
          title,
        );
      } else assert.equal(await page.$(edit), null);
      console.log(
        role,
        id === refId ? "map" : "managed",
        editable ? "editor matched" : "read only",
      );
    }
    assert.deepEqual(errors, []);
    await context.close();
  }
} finally {
  await browser.close();
}
