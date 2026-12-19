// Run against a local build. No live credentials or guest data are needed.
import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const base = new URL(process.env.ROOM_TEST_URL || "http://localhost:3028")
  .origin;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ reducedMotion: "no-preference" });
  const errors = [];
  page.setDefaultTimeout(8500);
  await page.addInitScript(() =>
    localStorage.setItem("piads_consent", "declined"),
  );
  await page.route("**/*", (route) =>
    new URL(route.request().url()).origin === base
      ? route.continue()
      : route.abort(),
  );
  page.on("pageerror", (error) => errors.push(error.message));
  const story = page.locator("#guest-remote");
  for (const [width, height] of [
    [1280, 850],
    [1440, 740],
    [768, 1024],
    [390, 844],
    [320, 667],
    [375, 650],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(base);
    await page.evaluate(() => document.fonts.ready);
    const scrollTo = async (fraction) => {
      await story.evaluate(
        (el, f) =>
          window.scrollBy({
            top: el.parentElement.getBoundingClientRect().top - f * innerHeight,
            behavior: "instant",
          }),
        fraction,
      );
      await page.waitForFunction((f) => {
        const el = document.querySelector("#guest-remote").parentElement;
        return (
          Math.abs(el.getBoundingClientRect().top - f * innerHeight) < 2 &&
          Math.abs(
            Number(el.style.getPropertyValue("--pair")) - (f === 0 ? 1 : 0),
          ) < 0.01
        );
      }, fraction);
    };
    if (
      width >= 900 &&
      (await page.evaluate(() => CSS.supports("animation-timeline: view()")))
    ) {
      await story
        .locator(".gw-invite svg title")
        .waitFor({ state: "attached" });
      const positions = () =>
        story.evaluate((el) => {
          const qr = el.querySelector(".gw-invite");
          const tv = el
            .querySelector("[data-home]")
            .firstElementChild.lastElementChild.getBoundingClientRect();
          const phone = el
            .querySelector('[aria-label="Phone"]')
            .getBoundingClientRect();
          return {
            zoom: new DOMMatrix(getComputedStyle(qr).transform).a,
            gap: phone.left - tv.right,
            bottom: tv.bottom,
          };
        });
      await scrollTo(0);
      const scan = await positions();
      assert(
        scan.zoom > 1.2 && scan.gap > 8 && scan.bottom < height,
        JSON.stringify(scan),
      );
      await scrollTo(-0.3);
      const paired = await positions();
      assert(
        Math.abs(paired.zoom - 1) < 0.01 &&
          paired.gap > 8 &&
          paired.bottom < height,
        JSON.stringify(paired),
      );
      await scrollTo(0);
      assert(
        (await positions()).zoom > 1.2,
        "QR focus returns on upward scroll",
      );
    }
    await story.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await page.waitForFunction(
      () =>
        document
          .querySelector('#guest-remote [aria-label="Phone"]')
          ?.getBoundingClientRect().height > 0,
    );
    const phone = story.getByRole("region", { name: "Phone" });
    const navRemote = phone.getByRole("navigation", { name: "TV remote" });
    const states = [
      "home",
      "remote",
      "youtube",
      "guides",
      "wifi",
      "nearby",
      "offer",
      "home",
    ];
    const visit = async (index) => {
      await story.evaluate((stage, i) => {
        const track = stage.parentElement;
        const dy =
          track.getBoundingClientRect().top +
          ((i + 0.51) / 8) * (track.offsetHeight - stage.offsetHeight);
        window.scrollBy({ top: dy, behavior: "instant" });
      }, index);
      await story.locator('[data-tour="' + states[index] + '"]').waitFor();
      assert.equal(await story.getAttribute("data-chapter"), String(index));
      const fits = await phone.evaluate(async (el) => {
        await Promise.allSettled(
          el.getAnimations({ subtree: true }).map((a) => a.finished),
        );
        const body = el.children[1],
          panel = body.getBoundingClientRect();
        return (
          panel.left > 0 &&
          panel.right < innerWidth &&
          panel.bottom <= innerHeight &&
          body.scrollHeight <= body.clientHeight + 1 &&
          el.lastChild.getBoundingClientRect().bottom <= innerHeight
        );
      });
      assert(fits, "panel clipped " + states[index] + " at " + width);
    };
    for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 5, 1]) await visit(i);
    await phone.getByRole("button", { name: "Preview YouTube" }).click();
    await phone.getByRole("button", { name: "Return to PiAds" }).waitFor();
    await story.locator("[data-tour]").waitFor({ state: "detached" });
    await sleep(160);
    assert(
      await phone.evaluate(
        (el) =>
          el.getBoundingClientRect().top < innerHeight &&
          el.getBoundingClientRect().bottom > 0,
      ),
      "manual control moved offscreen",
    );
    await phone.getByRole("button", { name: "Return to PiAds" }).click();
    await navRemote.getByRole("button", { name: "Remote" }).click();
    await phone.getByRole("button", { name: "Right", exact: true }).click();
    await phone.getByRole("button", { name: "Preview Prime Video" }).waitFor();
    await phone.getByRole("button", { name: "Guide", exact: true }).click();
    await phone.getByRole("heading", { name: "House guide" }).waitFor();
    await navRemote.getByRole("button", { name: "Nearby" }).press("Enter");
    await phone.getByRole("button", { name: /Morning Bakery/ }).click();
    await phone.getByText("RISE", { exact: true }).waitFor();
    await navRemote.getByRole("button", { name: "Home" }).click();
    assert(await story.evaluate((el) => el.scrollWidth <= el.clientWidth));
    assert.equal(
      await page.getByText("Between stays", { exact: true }).count(),
      0,
    );
    await page
      .locator("#property-managers")
      .getByText("Local sponsorships", { exact: true })
      .waitFor();
    await page.locator("#pricing + #how-it-works").waitFor();
    const nav = page.getByRole("navigation", { name: "Device setup guides" });
    assert.deepEqual(
      await nav
        .locator("a")
        .evaluateAll((links) => links.map((link) => link.pathname)),
      [
        "fire-tv",
        "apple-tv",
        "android-tv",
        "chromecast",
        "raspberry-pi",
        "browser",
      ].map((id) => "/knowledge-base/" + id + "-setup"),
    );
    const pi = nav.locator('[data-device="raspberry-pi"]');
    assert(
      await pi.evaluate((el) =>
        getComputedStyle(el).backgroundImage.includes(
          "piads-raspberry-pi.webp",
        ),
      ),
    );
    assert.equal(await page.locator("#experience [data-theme]").count(), 0);
    assert.equal(
      await page.locator("#start-guide form #rental-source").count(),
      1,
    );
    await page.getByRole("navigation", { name: "Host resources" }).waitFor();
    const faq = page.locator("#question-0");
    await faq.press("Enter");
    await page.locator("#answer-0").waitFor();
    await faq.press("Enter");
    await page.locator("#answer-0").waitFor({ state: "hidden" });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    console.log(
      width,
      "offer, scan, phone tour, manual navigation, earnings and device links passed",
    );
  }
  await page.goto(base);
  await story.getByRole("link", { name: "Skip to local picks" }).click();
  await page.waitForFunction(
    () =>
      Math.abs(
        document.getElementById("guest-neighborhood").getBoundingClientRect()
          .top,
      ) < 50,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await story.locator("[data-tour]").waitFor({ state: "detached" });
  await story.getByRole("button", { name: "Wi-Fi", exact: true }).click();
  await story.getByRole("button", { name: "Copy password" }).waitFor();
  assert(
    await page
      .locator(
        "#guest-remote *, #guest-neighborhood *, #pricing, #pricing *, #how-it-works *, [data-reveal]",
      )
      .evaluateAll((elements) =>
        elements.every((el) => !el.getAnimations().length),
      ),
  );
  assert.equal(
    await page.getByRole("button", { name: /rental previews/ }).count(),
    0,
  );
  await page
    .getByRole("button", {
      name: "How do I describe local perks in my listing?",
    })
    .press("Enter");
  assert.match(
    await page
      .getByRole("region", {
        name: "How do I describe local perks in my listing?",
      })
      .innerText(),
    /current guest discounts/,
  );
  await page.getByRole("link", { name: "See the sample bakery offer" }).click();
  await page.waitForURL("**/guest-demo?style=forest#guest-offer");
  await page
    .locator("#guest-offer")
    .getByText("RISE", { exact: true })
    .waitFor();
  assert.deepEqual(errors, []);
  console.log("Reduced motion and browser error checks passed");
} finally {
  await browser.close();
}
