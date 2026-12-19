import assert from "node:assert/strict";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const base = new URL(process.env.ROOM_TEST_URL || "http://localhost:3077")
  .origin;
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [width, height, reduce] of [
    [1280, 800, false],
    [945, 738, false],
    [390, 844, false],
    [320, 667, false],
    [375, 667, true],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: reduce ? "reduce" : "no-preference",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() =>
      localStorage.setItem("piads_consent", "declined"),
    );
    await page.route("**/*", (route) =>
      new URL(route.request().url()).origin === base
        ? route.continue()
        : route.abort(),
    );
    await page.goto(base);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const offer = page.locator('[aria-label="Sample sponsor"]');
    const earn = page.locator("#pricing");
    const device = page.locator("#how-it-works");
    async function check(track, step, n, label) {
      const active = await track.evaluate((el) =>
        el.hasAttribute("data-scroll"),
      );
      if (reduce || width >= 390)
        assert.equal(active, !reduce, label + " sticky at " + width);
      await track.evaluate(
        (el, p) =>
          window.scrollBy({
            top:
              el.getBoundingClientRect().top +
              (el.offsetHeight - el.firstElementChild.offsetHeight) * p,
            behavior: "instant",
          }),
        (step + 0.56) / n,
      );
      if (!active && step) {
        if (track === earn) await earn.getByRole("button").nth(step).click();
        else await device.getByRole("button", { name: "Next device" }).click();
      }
      await page.waitForTimeout(process.env.SNAP_DIR ? 950 : 340);
      if (process.env.SNAP_DIR)
        await page.screenshot({
          path: process.env.SNAP_DIR + "/journey" + width + label + ".jpg",
          quality: 83,
        });
      const size = await track.evaluate((el) => [
        el.scrollWidth,
        el.clientWidth,
        el.firstElementChild.offsetHeight,
        el.hasAttribute("data-scroll"),
      ]);
      assert.ok(size[0] <= size[1] + 1, label + " overflow " + size);
      if (active)
        assert.ok(
          size[2] <= height + 1 && size[3],
          label + " too tall " + size,
        );
    }
    await check(offer, 0, 1, "bakery");
    for (let i = 0; i < 3; i++) {
      await check(earn, i, 3, "earn" + i);
      assert.equal(
        await earn.getByRole("button").nth(i).getAttribute("aria-pressed"),
        "true",
      );
    }
    const links = device.locator("nav a");
    assert.equal(await links.count(), 6);
    for (let i = 0; i < 6; i++) {
      await check(device, i, 6, "device" + i);
      assert.equal(await links.nth(i).getAttribute("data-featured"), "true");
      assert.equal(
        await links.nth(i).getAttribute("href"),
        await device
          .getByRole("link", { name: /^Set up / })
          .getAttribute("href"),
      );
    }
    await device
      .getByRole("button", { name: "Previous device" })
      .press("Enter");
    await page.waitForSelector(
      "#how-it-works nav a:nth-child(5)[data-featured=true]",
    );
    if (!reduce && width >= 390) {
      await check(earn, 1, 3, "reverse");
      assert.equal(
        await earn.getByRole("button").nth(1).getAttribute("aria-pressed"),
        "true",
      );
    }
    assert.deepEqual(errors, []);
    console.log(
      width,
      "offer, host shares, six player guides and keyboard controls passed",
    );
    await page.close();
  }
} finally {
  await browser.close();
}
