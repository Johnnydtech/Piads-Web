// Run with the Guest staging pair. Mock the provider, mail, transfer and Guest receiver.
import assert from "node:assert/strict";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const base = new URL(process.env.ROOM_TEST_URL || "http://localhost:3077")
  .origin;
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [width, path, listing] of [
    [1280, "/", true],
    [390, "/", true],
    [390, "/digital-signage-for/short-term-rentals", false],
  ]) {
    const ctx = await browser.newContext({
      viewport: { width, height: 850 },
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    await page.addInitScript(() =>
      localStorage.setItem("piads_consent", "declined"),
    );
    const errors = [],
      requests = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const guest = "https://piads-guest-staging.vercel.app";
    const photo = base + "/stays/coastal-retreat.webp";
    const artwork = listing
      ? photo
      : "https://devapi.piads.co/api/v1/places/photo?name=places/one/photos/landmark";
    const property = listing ? "Sample home" : "Your stay in Sample town";
    const source = listing
      ? "https://www.airbnb.com/rooms/1234567"
      : "42 Example Avenue, Sample town";
    const picks = [
      {
        place_id: "one",
        name: "Nearby bakery",
        photo_url: photo,
        blurb: "Breakfast",
      },
    ];
    const tv = {
      property_name: property,
      guest_name: "",
      welcome_message: "Enjoy your stay",
      checkout_text: "Check out by 11",
      background_url: artwork,
      picks,
    };
    const phone = {
      ...tv,
      design: { style: "illustrated", artwork_url: artwork },
      wifi: { ssid: "", password: "", security: "WPA" },
      house_notes: listing ? ["No smoking"] : [],
    };
    let transfer = "";
    let available = false;
    await ctx.route("**/*", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.search === "?sample") return route.fulfill({ json: {} });
      if (url.pathname === "/api/room-preview") {
        if (request.method() === "GET") {
          assert.equal(url.search, "?check=listing");
          return route.fulfill({ json: { available } });
        }
        requests.push(request.postDataJSON());
        await new Promise((r) => setTimeout(r, 400));
        if (requests.length === 1)
          return route.fulfill({
            status: 429,
            json: { error: "Try again later" },
          });
        return route.fulfill({
          json: { tv, phone, listingPhoto: listing, key: null, credit: "" },
        });
      }
      if (url.pathname.startsWith("/api/v1/guests/generator/")) {
        if (url.pathname.endsWith("/transfer")) {
          assert.equal(request.headers().authorization, "Bearer fixture");
          transfer = request.postDataBuffer().toString("latin1");
          return route.fulfill({ json: { data: { token: "x".repeat(43) } } });
        }
        return route.fulfill({ json: { data: { token: "fixture" } } });
      }
      if (url.origin === guest && url.pathname === "/welcome-import") {
        assert.equal(url.searchParams.get("source"), base);
        return route.fulfill({
          contentType: "text/html",
          body: `<script>
          const request=new URLSearchParams(location.search).get("request");
          onmessage=e=>{if(e.source===opener && e.data.request===request){
            document.body.textContent=JSON.stringify(e.data.draft);
            opener.postMessage({type:'piads:welcome-saved',request},e.origin)
          }};
          opener.postMessage({type:'piads:welcome-ready',request},${JSON.stringify(base)})
        </script><body></body>`,
        });
      }
      if (url.href === artwork && !listing)
        return route.fulfill({ path: "public/stays/coastal-retreat.webp" });
      if (url.origin === base && request.method() === "GET")
        return route.continue();
      return route.abort();
    });
    page.setDefaultTimeout(15000);
    await page.goto(base + path);
    await page.evaluate(() => document.fonts.ready);
    const input = page.locator("#rental-source");
    const start = page.locator("#start-guide");
    const quick = page.locator("#quick-start");
    assert.equal(await quick.getByRole("link", { name: "Sign up for free" }).getAttribute("href"), guest + "/sign-in?mode=signup");
    await page.locator("#rental-source:not([readonly])").waitFor();
    await quick.getByRole("link", {name:"Paste your Airbnb link"}).click();
    assert(await input.evaluate(el => el === document.activeElement));
    const preview = start.getByRole("button", {
      name: "Preview my TV",
      exact: true,
    });
    await input.fill("https://www.airbnb.com/rooms/1234567");
    await start.getByText(/Airbnb imports are temporarily paused/).waitFor();
    assert.equal(await start.getByRole("checkbox").count(), 0);
    await start.getByRole("button", { name: "Use an address" }).click();
    assert(
      await input.evaluate((el) => el === document.activeElement && !el.value),
    );
    available = true;
    await input.fill("https://airbnb.com/rooms/broken");
    await preview.click();
    await start.getByRole("alert").waitFor();
    await input.fill(
      listing ? "airbnb.ca/rooms/1234567/?share=private#token" : source,
    );
    if (listing) {
      const consent = start.getByRole("checkbox");
      await preview.click();
      await start.getByText(/Confirm you can use/).waitFor();
      await preview.press("Tab");
      assert(await consent.evaluate((el) => el.matches(":focus-visible")));
      await page.keyboard.press("Space");
      assert(await consent.isChecked());
      await input.fill(source + "?token=private");
      assert(!(await consent.isChecked()));
      await consent.check();
    }
    assert.equal(requests.length, 0);
    await preview.click();
    await start.getByText(/Finding your rental/).waitFor();
    await start.getByText("Try again later").waitFor();
    assert.equal((await input.inputValue()) !== "", true);
    if (listing) await preview.click();
    else await start.getByRole("button", { name: "Try the phone guide" }).click();
    await start
      .locator("[data-welcome-marquee]")
      .getByText("Nearby bakery", { exact: true })
      .first()
      .waitFor();
    assert.equal(requests.length, 2);
    assert.equal(requests[1].source, source);
    assert.equal(requests[1].authorized, listing);
    assert(!/private|1234567|Example/.test(page.url()));
    assert.equal(
      await start.getByText("Sponsored", { exact: true }).count(),
      0,
    );
    if (listing)
      await start.locator('button[title="Try the phone guide"]').first().click();
    const story = page
      .locator("#guest-phone")
      .getByRole("article", { name: "Your guest guide" });
    await story.getByText(property, {exact:true}).waitFor();
    await story.getByRole("button", { name: "Nearby", exact: true }).click();
    await story.getByText("Nearby bakery", {exact:true}).waitFor();
    assert.equal(await quick.locator("li").nth(1).getAttribute("aria-current"), "step");
    if (width <= 390) await quick.getByRole("button", { name: "Sign up for free" }).click();
    else await page.locator("#guest-neighborhood").getByRole("button", { name: "Put it on my TV" }).click();
    await page
      .getByLabel("Email", { exact: true })
      .fill("host@example.invalid");
    await page.getByText("Send verification code").click();
    await page.getByLabel("Verification code", { exact: true }).fill("123456");
    await page.getByText("Verify & continue", { exact: true }).click();
    const next = page.waitForEvent("popup");
    await page.getByText("Continue to PiAds Guest", { exact: true }).click();
    const popup = await next;
    await popup.waitForFunction(() =>
      document.body.innerText.includes("importToken"),
    );
    const draft = JSON.parse(await popup.locator("body").innerText());
    assert.equal(draft.propertyName, property);
    assert.equal(draft.preferPersonal, listing);
    assert.deepEqual(Object.keys(draft).sort(), [
      "createdAt",
      "importToken",
      "preferPersonal",
      "propertyName",
    ]);
    assert(!popup.url().includes(draft.importToken));
    assert(transfer.includes("Nearby bakery"));
    assert(
      transfer.includes(
        listing ? "guide-artwork.jpg" : "places/one/photos/landmark",
      ),
    );
    assert.deepEqual(errors, []);
    console.log(
      width,
      "input, consent, retry, TV, phone, verification and private transfer passed",
    );
    await ctx.close();
  }
} finally {
  await browser.close();
}
