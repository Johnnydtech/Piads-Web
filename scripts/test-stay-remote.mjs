import assert from "node:assert/strict";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const origin = new URL(process.env.ROOM_TEST_URL || "http://localhost:3077")
  .origin;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const errors = [];
  const pageFor = async (width) => {
    const page = await browser.newPage({ viewport: { width, height: 844 } });
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(16000);
    await page.addInitScript(() =>
      localStorage.setItem("piads_consent", "declined"),
    );
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin === origin) return route.continue();
      if (url.hostname === "devapi.piads.co") return route.continue();
      return route.abort();
    });
    return page;
  };
  const page = await pageFor(1039);
  const snap = async (p, name) => {
    await p.waitForTimeout(680);
    if (process.env.SNAP_DIR)
      await p.screenshot({
        path: process.env.SNAP_DIR + "/" + name + ".jpg",
        quality: 92,
      });
  };
  const req = page.waitForResponse((r) =>
    r.url().endsWith("room-preview?sample"),
  );
  await page.goto(origin);
  const res = await req;
  let { key } = await res.json();
  assert(key, "no sample session " + res.status());
  if (process.env.TEST_ADDRESS) {
    await page
      .locator("#rental-source")
      .fill("119 1/2 W Main St, Charlottesville, VA 22902, USA");
    const result = page.waitForResponse(
      (r) =>
        r.url().endsWith("room-preview") && r.request().method() === "POST",
      { timeout: 65000 },
    );
    await page
      .getByRole("button", { name: "Preview my TV", exact: true })
      .click();
    const data = await (await result).json();
    assert(data.key && data.tv.picks.length);
    key = data.key;
    console.log("real address", data.tv.picks.length);
    await page.waitForTimeout(1400);
    await page.getByRole("button", { name: "Explore the TV remote" }).click();
  } else
    await page
      .locator("#guest-remote")
      .evaluate((e) => e.scrollIntoView({ block: "center" }));
  const story = page.locator("#guest-remote"),
    nearby = page.locator("#guest-neighborhood");
  await page.waitForTimeout(650);
  await snap(page, "remoteTV");
  const clickTab = (p, name) =>
    p
      .getByRole("navigation", { name: "TV remote" })
      .getByRole("button", { name, exact: true })
      .click();
  const phone = await pageFor(390);
  await phone.goto(origin + "/stay-preview#" + key);
  await phone.getByText("TV preview remote").waitFor();
  await clickTab(phone, "Remote");
  await phone.getByRole("button", { name: "Preview YouTube" }).click();
  await story.locator("[inert]").getByText("YouTube · Preview").waitFor();
  await phone.getByRole("button", { name: "Return to PiAds" }).click();
  await story.locator("[inert]").waitFor({ state: "detached" });
  await clickTab(phone, "Wi-Fi");
  await story
    .locator("[inert]")
    .getByText("Password", { exact: true })
    .waitFor();
  await snap(page, "remoteWiFi");
  await snap(phone, "remoteClient");
  await clickTab(phone, "Nearby");
  await phone.getByRole("button", { name: /Morning Bakery/ }).click();
  await story.locator("[inert]").getByText("RISE").waitFor();
  await snap(page, "remoteOffer");
  await clickTab(phone, "Home");
  await story.locator("[inert]").waitFor({ state: "detached" });
  await phone.close();
  console.log("paired, Wi-Fi, Nearby, offer and Home passed");
  await clickTab(story, "Guides");
  await story
    .locator("[inert]")
    .getByText("Checkout", { exact: true })
    .waitFor();
  await clickTab(story, "Home");
  for (const width of [1039, 390, 320, 1440]) {
    await page.setViewportSize({ width, height: width === 320 ? 667 : 844 });
    await story.evaluate((e) =>
      e.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await snap(page, "story" + width);
    await nearby.evaluate((e) =>
      e.scrollIntoView({ block: "start", behavior: "instant" }),
    );
    await snap(page, "places" + width);
    assert.equal(await nearby.locator("svg title").count(), 0);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow at " + width,
    );
    await nearby.getByRole("button", { name: /Morning Bakery/ }).click();
    const dialog = page.getByRole("dialog", { name: "Place details" });
    await dialog.getByText("RISE").waitFor();
    await snap(page, "offer" + width);
    await page.keyboard.press("ArrowRight");
    await dialog.getByText("RISE").waitFor({ state: "hidden" });
    await page.keyboard.press("Escape");
    console.log(width, "places and details passed");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
