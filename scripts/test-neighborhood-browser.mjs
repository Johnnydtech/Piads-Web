import assert from "node:assert/strict";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const origin = new URL(process.env.ROOM_TEST_URL || "http://localhost:3077")
  .origin;
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [width, height, motion] of [
    [1039, 955, true],
    [390, 844, true],
    [1440, 780, true],
    [375, 667, false],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: motion ? "no-preference" : "reduce",
    });
    page.setDefaultTimeout(6500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() =>
      localStorage.setItem("piads_consent", "declined"),
    );
    const photo = "/guest-demo/art/retreat-journal.jpg";
    const tv = {
      property_name: "Your stay in Charlottesville",
      guest_name: "",
      welcome_message:
        "Make yourself at home. Explore a few local favorites during your stay.",
      checkout_text: "Check your booking for checkout details.",
      background_url: photo,
      streaming: true,
      picks: ["bakery", "coast", "restaurant", "cafe"].map((name, i) => ({
        place_id: name,
        name: [
          "Neighborhood Bakery",
          "Lakeside Walk",
          "Main Street Kitchen",
          "Mill Street Coffee",
        ][i],
        photo_url: "/guest-demo/" + name + ".jpg",
        rating: 4.7,
        blurb: "Local favorite",
        map_url: "https://www.google.com/maps",
        credit: "Photo credit",
      })),
    };
    const phone = {
      ...tv,
      design: { style: "illustrated", artwork_url: photo },
      wifi: { ssid: "", password: "", security: "WPA" },
      house_notes: [],
    };
    let release;
    const gate = new Promise((resolve) => (release = resolve));
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      if (url.search === "?sample") return route.fulfill({ json: {} });
      if (url.pathname === "/api/room-preview") {
        await gate;
        return route.fulfill({ json: { tv, phone, key: "test" } });
      }
      return route.continue();
    });
    await page.goto(origin);
    await page.evaluate(() => document.fonts.ready);
    const snap = async (stage) => {
      if (process.env.SNAP_DIR)
        await page.screenshot({
          path: process.env.SNAP_DIR + "/" + stage + width + ".jpg",
          quality: 90,
        });
    };
    await page
      .locator("#rental-source")
      .fill("42 Example Avenue, Charlottesville");
    await page
      .getByRole("button", { name: "Preview my TV", exact: true })
      .click();
    await page.getByText(/Finding your rental/).waitFor();
    await page.waitForTimeout(1000);
    await snap("discover");
    release();
    const cue = page.getByRole("button", { name: "See the three setup steps" });
    await cue.waitFor();
    if (motion) {
      const tv = page.locator("#start-guide [data-welcome-marquee]").first();
      const start = (await tv.boundingBox()).width;
      await page.waitForTimeout(1120);
      const middle = (await tv.boundingBox()).width;
      await page.waitForTimeout(2000);
      const end = (await tv.boundingBox()).width;
      if (end > start + 2) {
        assert(
          middle > start && middle < end,
          JSON.stringify({ start, middle, end }),
        );
      }
    } else await page.waitForTimeout(100);
    await snap("zoom");
    const b = await cue.boundingBox();
    assert(
      b.x > 0 && b.x + b.width < width && b.y + b.height < height,
      JSON.stringify(b),
    );
    const card = page.locator("#start-guide [data-open-pick]").nth(1);
    // The TV strip moves continuously, so point at a visible tile just as a guest would.
    const tile = await card.boundingBox();
    await page.mouse.click(tile.x + tile.width / 2, tile.y + tile.height / 2);
    const dialog = page.getByRole("dialog", { name: "Nearby places" });
    await dialog.getByText("Lakeside Walk", { exact: true }).waitFor();
    await page.keyboard.press("ArrowRight");
    await dialog.getByText("Main Street Kitchen").waitFor();
    await snap("detail");
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await cue.click();
    await page.waitForTimeout(1200);
    await snap("gallery");
    assert(Math.abs((await page.locator("#quick-start").boundingBox()).y) < 50);
    const target = page.locator("#guest-neighborhood");
    await page
      .locator("#guest-phone")
      .getByRole("button", { name: "Nearby", exact: true })
      .click();
    await target.getByRole("button", { name: /Lakeside Walk/ }).click();
    await target
      .getByRole("region", { name: "Neighborhood places" })
      .getByText("Lakeside Walk", { exact: true })
      .waitFor();
    await page.keyboard.press("Escape");
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    assert.deepEqual(errors, []);
    console.log(
      width,
      "discovery, zoom, detail, keyboard, cue and neighborhood passed",
    );
    await page.close();
  }
} finally {
  await browser.close();
}
