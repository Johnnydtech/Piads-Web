import assert from "node:assert/strict";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const origin = new URL(process.env.ROOM_TEST_URL || "http://localhost:3077")
  .origin;
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [width, height] of [
    [952, 991],
    [390, 844],
    [320, 667],
    [1440, 810],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(11500);
    const requests = [],
      errors = [];
    const address = "112 Example Street, Portland";
    await p.addInitScript(() =>
      localStorage.setItem("piads_consent", "declined"),
    );
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route("**/*", async (route) => {
      const request = route.request(),
        u = new URL(request.url());
      if (u.origin !== origin) return route.abort();
      if (u.pathname === "/api/room-preview" && request.method() === "POST") {
        const body = request.postDataJSON();
        requests.push(body);
        const picks =
          requests.length === 1
            ? []
            : [
                {
                  name: "Eastside Books",
                  place_id: "books",
                  blurb: "Used books and maps",
                },
              ];
        const tv = {
          picks,
          guest_name: "",
          property_name: "Your stay in Portland",
          welcome_message: "Welcome",
          checkout_text: "Check out by 11",
          background_url: null,
        };
        const phone = {
          ...tv,
          wifi: { ssid: "", password: "", security: "WPA" },
          house_notes: [],
          design: { style: "illustrated", artwork_url: null },
        };
        return route.fulfill({
          json: { tv, phone, listingPhoto: false, key: null, credit: "" },
        });
      }
      if (request.method() === "GET") return route.continue();
      return route.abort();
    });
    await p.goto(origin);
    await p.evaluate(() => document.fonts.ready);
    const near = p.locator("#nearby-picks"),
      field = near.getByRole("textbox"),
      gallery = p.getByRole("dialog", { name: "Place details" });
    await p.locator("#rental-source:not([readonly])").waitFor();
    await near.evaluate((el) =>
      window.scrollBy({
        top: el.getBoundingClientRect().top - 140,
        behavior: "instant",
      }),
    );
    await p.waitForTimeout(580);
    const gap = await near.evaluate(
      (el) =>
        el.getBoundingClientRect().top -
        el.previousElementSibling
          .querySelector("button[aria-haspopup] > span:last-child")
          .getBoundingClientRect().bottom,
    );
    assert(gap >= 10 && gap <= 110, "Gap: " + gap);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.env.SNAP_DIR)
      await p.screenshot({
        path: process.env.SNAP_DIR + "/near-" + width + ".png",
      });
    await near
      .getByRole("heading", { name: "Find places near your rental" })
      .waitFor();
    assert.equal(await near.locator("img, [aria-haspopup=dialog]").count(), 0);
    assert.equal(await near.getByText(/Sample picks/).count(), 0);
    assert.equal(
      await near.evaluate((el) => getComputedStyle(el).paddingBottom === "0px"),
      true,
    );
    await p.getByRole("button", { name: /Sponsored · Sample offer/ }).click();
    await gallery.getByText("Sample sponsored offer").waitFor();
    assert.equal(
      await gallery.getByRole("button", { name: "Next place" }).count(),
      0,
    );
    await p.keyboard.press("Escape");
    await field.fill("https://www.airbnb.com/rooms/1234567");
    await field.press("Enter");
    await near.getByRole("alert").waitFor();
    assert.equal(requests.length, 0);
    await field.fill(address);
    await field.press("Enter");
    await near.getByText(/couldn’t find nearby/).waitFor();
    assert.equal(await near.getByText(/Sample picks/).count(), 0);
    await field.fill(address + " OR");
    await near.getByRole("button", { name: "Find places" }).click();
    await near.getByRole("heading", { name: "Your local picks" }).waitFor();
    await near.getByRole("button", { name: /Eastside Books/ }).click();
    await gallery.getByText("Eastside Books", { exact: true }).waitFor();
    assert.equal(
      await gallery.getByRole("button", { name: "Next place" }).count(),
      0,
    );
    await p.keyboard.press("Escape");
    assert.equal(requests.length, 2);
    assert.equal(requests[1].source, address + " OR");
    assert.equal(requests[1].authorized, false);
    await p
      .locator("#start-guide [data-welcome-marquee]")
      .getByText("Eastside Books")
      .first()
      .waitFor();
    await near.getByRole("link", { name: "See my TV preview" }).click();
    await p.waitForURL("**/#start-guide");
    await p
      .locator("#start-guide")
      .getByRole("button", { name: "Try the phone guide" })
      .first()
      .click();
    const phone = p.locator("#guest-phone article");
    await phone.getByRole("button", { name: "Nearby" }).click();
    await phone.getByText("Eastside Books").waitFor();
    assert.deepEqual(errors, []);
    console.log(
      width,
      Math.round(gap),
      "px gap, no sample gallery, validation, retry, TV and phone passed",
    );
    await p.close();
  }
} finally {
  await browser.close();
}
