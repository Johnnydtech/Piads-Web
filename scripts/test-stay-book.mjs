// Run against a local or staging marketing build with Playwright, jsQR and pngjs.
import assert from "node:assert/strict";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const { default: decode } = await import(process.env.JSQR_MODULE || "jsqr");
const { PNG } = await import(process.env.PNGJS_MODULE || "pngjs");
const base = new URL(process.env.ROOM_TEST_URL || "http://localhost:3077")
  .origin;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const context = await browser.newContext({
    deviceScaleFactor: 2,
    permissions: ["clipboard-read", "clipboard-write"],
  });
  await context.addInitScript(() =>
    location.protocol.startsWith("http") && localStorage.setItem("piads_consent", "declined"),
  );
  const errors = [];
  context.on("page", (page) =>
    page.on("pageerror", (e) => errors.push(e.message)),
  );
  await context.route("**/*", (route) => {
    const req = route.request();
    if (req.method() === "PATCH" || req.url().endsWith("?state"))
      errors.push("unexpected TV command");
    if (new URL(req.url()).origin === base) return route.continue();
    return route.abort();
  });
  const page = await context.newPage();
  await page.goto(base);
  await page.waitForSelector("#start-guide .gw-invite svg title", {
    state: "attached",
  });
  await page.waitForTimeout(950);
  // Read exactly what a camera sees on the TV.
  const qr = page
    .locator("#start-guide .gw-invite svg")
    .filter({ has: page.locator("title") })
    .first();
  const read = async (code = qr) => {
    const png = PNG.sync.read(await code.screenshot());
    const result = decode(
      new Uint8ClampedArray(png.data),
      png.width,
      png.height,
    );
    assert(result, "QR must decode from TV pixels");
    const url = new URL(result.data);
    assert.equal(url.origin, base);
    assert.equal(url.pathname, "/stay-preview");
    assert(!url.href.includes("password") && !url.href.includes("#tv="));
    return url;
  };
  const link = await read();
  assert(link.searchParams.get("style"));
  const phone = await context.newPage();
  const snap = async (label) => {
    if (process.env.SNAP_DIR) {
      await phone.waitForTimeout(470);
      await phone.screenshot({
        path: process.env.SNAP_DIR + "/handset-" + label + ".jpg",
        quality: 90,
      });
    }
  };
  async function walk(url, w, h) {
    await phone.setViewportSize({ width: w, height: h });
    await phone.goto(url.href);
    const button = (name) => phone.getByRole("button", { name, exact: true });
    await phone.getByRole("heading", { name: "Wi-Fi", exact: true }).waitFor();
    assert.equal(await phone.getByText(/remote/i).count(), 0);
    const kind = url.hash ? "rental" : "sample";
    await snap(kind + w + "wifi");
    await button("Copy password").click();
    await button("Copied").waitFor();
    assert(
      await phone.evaluate(
        async () => !!(await navigator.clipboard.readText()),
      ),
    );
    await button("Open guest book").click();
    await phone.getByRole("heading", { name: "Checkout" }).waitFor();
    await snap(kind + w + "guide");
    await button("Explore nearby").click();
    await phone.getByRole("heading", { name: "Nearby" }).waitFor();
    if (url.hash)
      assert(
        (await phone.getByRole("link", { name: /Get directions/ }).count()) > 0,
      );
    await snap(kind + w + "nearby");
    await phone.getByRole("button", { name: /Morning Bakery/ }).click();
    await phone.getByText("RISE", { exact: true }).waitFor();
    await snap(kind + w + "offer");
    assert(
      await phone.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await button("Wi-Fi").press("Enter");
    await button("Copy password").waitFor();
    console.log(kind, w, "QR, Wi-Fi, guest book, nearby and offer passed");
  }
  await walk(link, 390, 844);
  await walk(link, 320, 667);
  // The scrolling TV and phone should present the same guide as the first scan.
  const story = page.locator("#guest-phone");
  await story.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await page.waitForTimeout(600);
  const storyQr = story.locator(".gw-invite svg").filter({ has: page.locator("title") }).first();
  assert.equal((await read(storyQr)).href, link.href);
  const artwork = '[aria-label="Your guest guide"] header img';
  assert.equal(
    await story.locator(artwork).getAttribute("src"),
    await phone.locator(artwork).getAttribute("src"),
  );
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  if (process.env.TEST_ADDRESS) {
    await page
      .locator("#rental-source")
      .fill("119 1/2 W Main St, Charlottesville, VA 22902, USA");
    const loaded = page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/room-preview") &&
        r.request().method() === "POST",
      { timeout: 65000 },
    );
    await page
      .getByRole("button", { name: "Preview my TV", exact: true })
      .click();
    const res = await loaded;
    assert.equal(res.status(), 200);
    const data = await res.json();
    await page.waitForTimeout(3350);
    const personal = await read();
    assert(personal.hash.slice(1) === data.key);
    await walk(personal, 390, 844);
    assert(
      await phone.getByText(data.phone.property_name, { exact: true }).count(),
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
