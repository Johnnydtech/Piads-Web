// Run against a marketing build, with the same NEXT_PUBLIC_* origins as the build.
import assert from "node:assert/strict";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const base = new URL(process.env.ROOM_TEST_URL || "http://localhost:3077")
  .origin;
const targets = [
  [
    "Rental hosts",
    new URL(process.env.NEXT_PUBLIC_GUEST_URL || "https://guest.piads.co").href,
  ],
  [
    "Venues & businesses",
    new URL(process.env.NEXT_PUBLIC_APP_URL || "https://app.piads.co").href,
  ],
  [
    "Advertisers",
    new URL(
      "/sign-in",
      process.env.NEXT_PUBLIC_MARKET_URL || "https://market.piads.co",
    ).href,
  ],
];
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const path of ["/", "/pricing"]) {
    const ctx = await browser.newContext({
      reducedMotion: "reduce",
      hasTouch: true,
    });
    await ctx.route("**/*", (route) => {
      const request = route.request();
      if (new URL(request.url()).origin === base && request.method() === "GET")
        return route.continue();
      return route.abort();
    });
    await ctx.addInitScript(() =>
      localStorage.setItem("piads_consent", "declined"),
    );
    const page = await ctx.newPage();
    page.setDefaultTimeout(6000);
    await page.goto(base + path, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const header = page.locator("header").first();
    const login = header.getByRole("button", { name: "Log in", exact: true });
    const menu = page.getByRole("group", { name: "Log in to PiAds" });
    const links = menu.getByRole("link");
    const focused = async (el) =>
      assert(await el.evaluate((e) => e === document.activeElement));
    const bounds = async (el) => {
      const b = await el.boundingBox();
      const { width, height } = page.viewportSize();
      assert(
        b &&
          b.x >= 0 &&
          b.y >= 0 &&
          b.x + b.width <= width + 1 &&
          b.y + b.height <= height + 1,
        JSON.stringify({ width, height, b }),
      );
      return b;
    };
    await login.waitFor();
    for (const width of [1280, 1051, 1024, 961, 801, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
      const brand = await bounds(
        header.getByRole("link", { name: "PiAds home" }),
      );
      assert(brand.x + brand.width <= (await bounds(login)).x);
      await bounds(
        header.getByRole("link", { name: /^(Get started|Start free)$/ }),
      );
      if (width <= 800) {
        const toggle = header.getByRole("button", { name: "Open navigation" });
        await bounds(toggle);
        await toggle.tap();
        await login.tap();
        await toggle.waitFor();
      } else {
        await login.click();
      }
      await menu.waitFor();
      await bounds(menu);
      assert.equal(await links.count(), 3);
      for (const [i, [name, href]] of targets.entries()) {
        const link = links.nth(i);
        assert((await link.innerText()).startsWith(name));
        assert.equal(await link.evaluate((e) => e.href), href);
        await bounds(link);
        await link.click({ trial: true });
      }
      if (
        process.env.LOGIN_SCREENSHOTS &&
        [320, 390, 961, 1280].includes(width)
      )
        await page.screenshot({
          path:
            process.env.LOGIN_SCREENSHOTS +
            "/login-" +
            (path === "/" ? "room" : "pricing") +
            "-" +
            width +
            ".png",
          clip: { x: 0, y: 0, width, height: 380 },
        });
      await page.mouse.click(4, 390);
      assert.equal(await login.getAttribute("aria-expanded"), "false");
      await login.press("ArrowDown");
      await links.first().waitFor();
      await focused(links.first());
      for (const [key, i] of [
        ["ArrowUp", 2],
        ["Home", 0],
        ["ArrowDown", 1],
        ["End", 2],
      ]) {
        await page.keyboard.press(key);
        await focused(links.nth(i));
      }
      await page.keyboard.press("Escape");
      await focused(login);
      await login.press("Enter");
      await page.keyboard.press("Tab");
      await focused(links.first());
      await page.keyboard.press("End");
      await page.keyboard.press("Tab");
      assert.equal(await login.getAttribute("aria-expanded"), "false");
      const footer = page
        .locator("footer")
        .getByRole("button", { name: "Log in", exact: true });
      await page.evaluate(() =>
        window.scrollTo({
          top: document.body.scrollHeight,
          behavior: "instant",
        }),
      );
      await footer.click();
      await bounds(menu);
      assert.deepEqual(
        await links.evaluateAll((els) => els.map((e) => e.href)),
        targets.map((t) => t[1]),
      );
      await footer.press("Escape");
      console.log(path, width, "OK");
    }
    await ctx.close();
  }
} finally {
  await browser.close();
}
