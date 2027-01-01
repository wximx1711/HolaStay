import puppeteer from "puppeteer-core";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
const {
  QA_ADMIN_PASSWORD: admin,
  QA_LANDLORD_PASSWORD: owner,
  QA_ADMIN_EMAIL: ae,
  QA_LANDLORD_EMAIL: le,
} = process.env;
assert.ok(admin && owner && ae && le, "Use isolated QA accounts only");
const base = "http://127.0.0.1:15173";
const b = await puppeteer.launch({
  executablePath:
    process.env.EDGE_PATH ||
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
});
const go = async (p, path) => {
  await p.goto(base + path, { waitUntil: "networkidle2" });
};
async function section(p, hash) {
  const selector = 'nav a[href="' + hash + '"]';
  await p.bringToFront();
  await p.$eval(selector, (el) => el.scrollIntoView({ block: "center" }));
  await p.click(selector);
  await p.waitForSelector(hash + ":not([hidden])");
}
const fill = async (p, selector, values) => {
  await p.waitForSelector(selector);
  await p.$eval(
    selector,
    (el, values) => {
      for (const [k, v] of Object.entries(values)) {
        const i = el.querySelector('[name="' + k + '"]');
        if (!i) throw Error(k);
        Object.getOwnPropertyDescriptor(
          Object.getPrototypeOf(i),
          "value",
        ).set.call(i, v);
        i.dispatchEvent(new Event("input", { bubbles: true }));
        i.dispatchEvent(new Event("change", { bubbles: true }));
      }
    },
    values,
  );
};
async function action(p, fn, path) {
  const response = p.waitForResponse(
    (r) =>
      r.url().includes(path) &&
      !["GET", "OPTIONS"].includes(r.request().method()),
  );
  await fn();
  const r = await response;
  console.log(path, r.status());
  assert.ok(r.ok());
  return r.status() === 204 ? {} : r.json();
}
const submit = (p, sel, path) =>
  action(
    p,
    () =>
      p.$eval(sel, (f) => {
        if (!f.reportValidity())
          throw Error(
            "invalid " + [...f.querySelectorAll(":invalid")].map((i) => i.name),
          );
        f.requestSubmit();
      }),
    path,
  );
async function btn(p, t, scope = "body") {
  await p.waitForFunction(
    (t, s) =>
      [...document.querySelectorAll(s + " button")].some(
        (i) =>
          i.textContent.trim() === t &&
          !i.disabled &&
          i.getClientRects().length,
      ),
    {},
    t,
    scope,
  );
  await p.evaluate(
    (t, s) =>
      [...document.querySelectorAll(s + " button")]
        .find(
          (i) =>
            i.textContent.trim() === t &&
            !i.disabled &&
            i.getClientRects().length,
        )
        .click(),
    t,
    scope,
  );
}
async function page(role) {
  const p = await (await b.createBrowserContext()).newPage();
  p.setDefaultTimeout(16000);
  p.on("pageerror", (e) => console.log("JS", e.message));
  if (role) {
    await go(p, "/login");
    await fill(p, "form", {
      email: role === "admin" ? ae : le,
      password: role === "admin" ? admin : owner,
    });
    await submit(p, "form", "/auth/login");
    await p.waitForSelector(
      'a[href="#' + (role === "admin" ? "pending-listings" : "my-rooms") + '"]',
    );
  }
  return p;
}
const email = "guest@example.invalid",
  guestName = "QA Guest",
  desiredAt = new Date(Date.now() + 86400000).toISOString().slice(0, 16);
const title = "QA " + Date.now();
try {
  const [l, a, g] = await Promise.all([
    page("landlord"),
    page("admin"),
    page(),
  ]);
  await l.click('a[href="#create-property"]');
  await fill(l, "#create-property form", {
    name: title,
    address: "Khu A, đường Hòa Lạc",
    area: "Hòa Lạc",
    latitude: 21.02,
    longitude: 105.52,
  });
  const property = await submit(l, "#create-property form", "/properties");
  await l.waitForSelector(
    '#create-room:not([hidden]) option[value="' + property.id + '"]',
  );
  await fill(l, "#create-room form", {
    propertyId: property.id,
    title,
    description: "Phòng khép kín có cửa sổ, khu để xe và nhà bếp riêng.",
    roomType: "Studio",
    sizeM2: 23,
    maxOccupancy: 2,
    rentVnd: 2200000,
    depositVnd: 2200000,
    electricityVnd: 3500,
    waterVnd: 15000,
    internetVnd: 50000,
    serviceVnd: 30000,
    parkingVnd: 0,
  });
  const room = await submit(l, "#create-room form", "/landlord/rooms");
  assert.equal(room.propertyId, property.id);
  await l.waitForFunction(
    (t) => document.querySelector("#my-rooms h3")?.textContent === t,
    {},
    title,
  );
  const file = await l.$("#my-rooms input[type=file]");
  await action(
    l,
    () =>
      file.uploadFile(
        fileURLToPath(
          new URL(
            "../../database/dev-assets/hoa-lac-room.png",
            import.meta.url,
          ),
        ),
      ),
    "/media",
  );
  await action(l, () => btn(l, "Gửi duyệt", "#my-rooms"), "/submit");
  const detail = "/rooms/" + room.id;
  assert.equal((await fetch(base + "/api/v1" + detail)).status, 404);
  await a.reload({ waitUntil: "networkidle2" });
  await a.waitForFunction(
    (t) =>
      document.querySelector("#pending-listings h2.text-lg")?.textContent === t,
    {},
    title,
  );
  await btn(a, "Duyệt tin", "#pending-listings");
  await action(a, () => btn(a, "Duyệt và công khai"), "/approve");
  await go(g, detail);
  await g.waitForFunction(
    (t) => document.querySelector("h1")?.textContent === t,
    {},
    title,
  );
  await fill(g, "form:has([name=guestName])", {
    guestName,
    guestEmail: email,
    desiredAt,
  });
  const ap = await submit(g, "form:has([name=guestName])", "/viewing-requests");
  await section(l, "#viewing-requests");
  await action(
    l,
    () => btn(l, "Xác nhận", '[data-viewing-id="' + ap.id + '"]'),
    "/confirm",
  );
  await go(g, "/viewing-status");
  await fill(g, "form", { id: ap.id, email });
  assert.equal(
    (await submit(g, "form", "/viewing-status")).status,
    "CONFIRMED",
  );
  console.log("confirmed guest lookup");
  await section(l, "#my-rooms");
  await action(
    l,
    () => btn(l, "Yêu cầu xác minh", "#my-rooms"),
    "/verification-requests",
  );
  await section(a, "#verification-queue");
  await btn(a, "Xử lý yêu cầu");
  // Inspection time is entered at second precision after the request.
  await new Promise((resolve) => setTimeout(resolve, 1100));
  await a.$eval("#verification-queue input", (i) => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    ).set.call(
      i,
      new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 19),
    );
    i.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await a.type(
    "#verification-queue textarea",
    "Kiểm thử xác minh bằng dữ liệu giả lập nội bộ.",
  );
  await action(a, () => btn(a, "Xác nhận đã kiểm tra"), "/decision");
  assert.equal(
    (await (await fetch(base + "/api/v1" + detail)).json()).verificationStatus,
    "VERIFIED",
  );
  console.log("verification pass");
  await go(g, "/moving");
  await g.click("main button[type=button]");
  await fill(g, "form:has([name=guestName])", {
    guestName,
    guestEmail: email,
    pickupAddress: "Địa điểm A, Hòa Lạc",
    dropoffAddress: "Địa điểm B, Hà Nội",
    desiredAt,
  });
  const order = await submit(g, "form:has([name=guestName])", "/moving/orders");
  await section(a, "#moving-management");
  await a.waitForSelector("form:has(select[name=status])");
  await submit(a, "form:has(select[name=status])", "/status");
  await fill(g, "form:has([name=orderId])", { orderId: order.id, email });
  const status = await submit(g, "form:has([name=orderId])", "/status");
  assert.equal(status.status, "CONFIRMED");
  console.log("moving pass");
} finally {
  await b.close();
}
