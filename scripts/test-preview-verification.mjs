// Run locally with NEXT_PUBLIC_TURNSTILE_SITE_KEY set to a Cloudflare test key.
// No preview API call leaves this test.
import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const origin = new URL(process.env.ROOM_TEST_URL || 'http://localhost:3077')
assert(['localhost', '127.0.0.1'].includes(origin.hostname))
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const width of [1130, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } })
    const requests = []
    await page.addInitScript(() => localStorage.setItem('piads_consent', 'declined'))
    await page.route('**/*', route => {
      const req = route.request()
      const url = new URL(req.url())
      if (url.origin === 'https://challenges.cloudflare.com' && url.pathname.endsWith('/api.js')) {
        return route.fulfill({
          contentType: 'text/javascript',
          body: `window.turnstile = {
            render(el, options) {
              window.challenge = options
              return 'test'
            },
            remove() { window.challenge = null }
          }`,
        })
      }
      if (url.origin !== origin.origin) return route.abort()
      if (url.pathname === '/api/room-preview' && req.method() === 'POST') {
        requests.push(req.postDataJSON().turnstile_token)
        return route.fulfill({ status: 503, json: { error: 'Test retry' } })
      }
      if (req.method() === 'GET') return route.continue()
      return route.abort()
    })
    await page.goto(origin.href)
    const form = page.locator('#start-guide form').first()
    const button = form.getByRole('button', { name: 'Preview my TV' })
    const field = form.locator('#rental-source')
    const wait = () => page.waitForFunction(() => !!window.challenge)
    await wait()
    await field.fill('123 Sample Street, Example City')
    const height = async () => (await form.boundingBox()).height
    const initial = await height()
    assert.equal(await page.evaluate(() => window.challenge.appearance), 'interaction-only')
    assert(await button.isDisabled())
    await form.evaluate(el => el.requestSubmit())
    assert.equal(requests.length, 0)
    await page.evaluate(() => window.challenge['before-interactive-callback']())
    assert(await button.isDisabled())
    await page.evaluate(() => window.challenge.callback('first'))
    await form.locator('button[type="submit"]:enabled').first().waitFor()
    assert.equal(await height(), initial)
    for (const event of ['expired-callback', 'error-callback', 'timeout-callback']) {
      await page.evaluate(name => window.challenge[name](), event)
      const retry = form.getByRole('button', { name: 'Retry verification' })
      await retry.waitFor()
      assert(await button.isDisabled())
      await retry.click()
      await wait()
      await page.evaluate(() => window.challenge.callback('fresh'))
      assert(await button.isEnabled())
    }
    await button.click()
    await form.getByText('Test retry').waitFor()
    assert.deepEqual(requests, ['fresh'])
    assert(await button.isDisabled())
    await page.close()
    console.log(width, 'passed background check, interaction, failure, expiry, retry and single-use submission')
  }
} finally { await browser.close() }
