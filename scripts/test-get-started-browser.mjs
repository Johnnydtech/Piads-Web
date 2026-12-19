// Use a local Next build. Block third-party requests and never submit a signup.
import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base = new URL(process.env.ROOM_TEST_URL || 'http://localhost:3028').origin
const guestUrl = process.env.NEXT_PUBLIC_GUEST_URL || 'https://guest.piads.co/'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 850 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(6500)
  await page.addInitScript(() => localStorage.setItem('piads_consent', 'declined'))
  await page.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort())
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const main = page.locator('main')
  const role = id => main.locator('nav a#' + id)
  const active = id => main.locator('nav a#' + id + '[aria-current=page]').waitFor()
  const enlarge = main.locator('button[aria-label^="Enlarge screenshot"]:visible')
  const fit = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'page overflows viewport')
  const open = async button => {
    await button.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    await dialog.locator('img').evaluate(img => img.decode())
    assert.equal(await dialog.locator('button:focus').count(), 1)
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'detached' })
    assert(await button.evaluate(el => document.activeElement === el))
  }
  await page.goto(base + '/')
  assert(await main.locator('a[href="/get-started#guest"]').count())
  assert(await page.locator(`a[href="${guestUrl}"]`).count())
  await page.goto(base + '/get-started')
  await active('guest')
  assert.equal(await page.locator('a[href*="role=venue_owner"]').count(), 0)
  assert.equal(await main.getByRole('link', { name: 'Open PiAds Guest' }).getAttribute('href'), guestUrl)
  const paths = await main.locator('#devices a[href^="/knowledge-base/"]').evaluateAll(links => links.map(a => a.pathname))
  assert.equal(paths.length, 6)
  for (const width of [1440, 1024, 861, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 800 })
    for (const [id, count] of [['guest', 5], ['venues', 3], ['advertisers', 3]]) {
      await role(id).click()
      await active(id)
      await fit()
      assert.equal(await main.locator('ol li').count(), count)
      if (width > 860) {
        for (let i = 0; i < count; i++) {
          const item = main.locator('ol li').nth(i)
          await item.locator('h3 button').click()
          await main.locator('ol li:nth-child(' + (i + 1) + ')[data-active=true]').waitFor()
          await main.locator('figure img').evaluate(img => img.decode())
        }
      } else {
        assert.equal(await enlarge.count(), count)
        for (const img of await enlarge.locator('img').all()) {
          await img.scrollIntoViewIfNeeded()
          await img.evaluate(el => el.decode())
        }
      }
      await open(enlarge.last())
    }
    console.log('Passed all three paths at', width)
  }
  for (const [anchor, id] of [['upload-media', 'venues'], ['book-ad-slots', 'advertisers'], ['guest-code', 'guest']]) {
    await page.goto(base + '/get-started#' + anchor)
    await active(id)
    await main.locator('details#' + anchor + '[open]').waitFor()
  }
  const search = main.getByRole('searchbox')
  await search.fill('blank')
  assert.equal(await main.locator('details').count(), 1)
  await search.fill('unmatched phrase')
  await main.getByRole('button', { name: 'Clear search' }).click()
  assert.equal(await main.locator('details').count(), 5)
  for (const path of paths) {
    await page.goto(base + path)
    assert(await main.locator(`a[href="${guestUrl}"]`).count(), path)
    assert(await main.locator('a[href$="/venue/screens"]').count(), path)
  }
  assert.deepEqual(errors, [])
  console.log('Deep links, search, image viewer and device paths passed')
} finally {
  await browser.close()
}
