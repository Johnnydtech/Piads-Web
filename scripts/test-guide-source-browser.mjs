// Run once with NEXT_PUBLIC_GUEST_LISTING_IMPORT_ENABLED=true and once without.
// All provider requests, including email delivery, stay inside the test.
import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base = new URL(process.env.ROOM_TEST_URL || 'http://localhost:3028').origin
const browser = await chromium.launch({channel:'chrome'})
try {
  for (const [width, path, withPhoto] of [[1280, '/', true], [390, '/digital-signage-for/short-term-rentals', false]]) {
    const page = await browser.newPage({viewport:{width,height:850}, reducedMotion:'reduce'})
    await page.addInitScript(() => localStorage.setItem('piads_consent','declined'))
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const requests = []
    const photo = '/stays/coastal-retreat.webp'
    const landmark = '/guest-demo/coast.jpg'
    await page.route('**/*', route => {
      const request = route.request()
      const url = new URL(request.url())
      if (url.pathname === '/api/v1/guests/generate') {
        const body = request.postDataJSON()
        requests.push(body)
        return route.fulfill({json:{data:{
          location:{formatted_address:'Sample town',city:'Sample town'},
          background_url:landmark, picks:[], utc_offset_minutes:null,
          listing:body.listing_authorized ? {title:'Sample home',description:'',amenities:[],rules:[],warnings:[],photos:withPhoto?[{url:photo}]:[]} : undefined
        }}})
      }
      if (url.pathname === '/api/v1/guests/generator/contact') return route.fulfill({json:{data:{token:'fixture'}}})
      return url.origin === base && request.method() === 'GET' ? route.continue() : route.abort()
    })
    page.setDefaultTimeout(12000)
    await page.goto(base+path)
    const start = page.locator('#experience')
    const input = start.locator('input')
    const enabled = (await input.getAttribute('placeholder')).includes('airbnb')
    const submit = start.locator('button[type=submit]')
    await input.fill('https://airbnb.com/rooms/broken')
    await submit.click()
    await start.getByRole('alert').waitFor()
    const source = enabled ? 'https://www.airbnb.com/rooms/1234567' : '42 Example Avenue, Sample town'
    await input.fill(enabled ? 'airbnb.ca/rooms/1234567/?share=private#token' : source)
    await start.getByRole('button',{name:'Weekend Postcard'}).click()
    await submit.click()
    await page.waitForURL('**/airbnb-welcome-book-generator?panel=*&theme=coast')
    await page.waitForFunction(s=>document.querySelector('input[name=address]')?.value===s, source)
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('piads:guide-source')),null)
    assert(!/private|1234567|Example/.test(page.url()))
    await page.locator('input[name=email]').fill('test@example.invalid')
    if (enabled) {
      const consent = page.getByRole('checkbox',{name:/manage this property/})
      assert(!await consent.isChecked())
      await page.locator('form button[type=submit]').first().click()
      assert.equal(requests.length,0)
      await consent.check()
      await page.locator('input[name=address]').fill(source+'/')
      assert(!await consent.isChecked())
      await consent.check()
    }
    assert.equal(requests.length,0)
    await page.locator('form button[type=submit]').first().click()
    await page.waitForURL('**/your-guide')
    assert.equal(requests.length,1)
    assert.equal(requests[0].address,source)
    assert.equal(requests[0].listing_authorized,enabled)
    await page.getByRole('dialog').getByRole('button',{name:'Close'}).click()
    await page.getByRole('button',{name:'Make a change',exact:true}).click()
    await page.getByRole('button',{name:'Preview your TV welcome'}).click()
    const expected = enabled && withPhoto ? photo : landmark
    const background = page.getByRole('dialog').locator('img[src="'+expected+'"]').first()
    await background.waitFor()
    await background.evaluate(img=>img.decode())
    assert.deepEqual(errors,[])
    console.log(width,enabled?'Airbnb':'Address',expected,'guide handoff and TV preview passed')
    await page.close()
  }
} finally { await browser.close() }
