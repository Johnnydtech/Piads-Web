// Run against a local build. No live credentials or guest data are needed.
import assert from 'node:assert/strict'
import { setTimeout as sleep } from 'node:timers/promises'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base = new URL(process.env.ROOM_TEST_URL || 'http://localhost:3028').origin
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ reducedMotion: 'no-preference' })
  const errors = []
  page.setDefaultTimeout(8500)
  await page.addInitScript(() => localStorage.setItem('piads_consent', 'declined'))
  await page.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort())
  page.on('pageerror', error => errors.push(error.message))
  const story = page.locator('section[aria-label="A stay at The Willow House"]')
  const phone = story.locator('[role=region]')
  const progress = async fraction => {
    await story.evaluate((element,fraction) => {
      const top = element.getBoundingClientRect().top + scrollY
      window.scrollTo({ top: top + fraction * (element.clientHeight - element.firstElementChild.clientHeight), behavior:'instant' })
    },fraction)
    await sleep(145)
  }
  const visibleInPhone = async text => {
    const panel = await phone.boundingBox()
    const item = await phone.getByText(text, {exact:true}).first().boundingBox()
    assert(item.y >= panel.y && item.y + item.height <= panel.y + panel.height, text + ' is clipped')
  }
  for(const [width,height] of [[1280,850],[768,1024],[390,844],[320,667]]) {
    await page.setViewportSize({width,height})
    await page.goto(base)
    await page.evaluate(() => document.fonts.ready)
    await progress(.19)
    await story.getByText('for breakfast?',{exact:true}).waitFor()
    assert(await phone.evaluate(el => el.inert))
    await progress(.38)
    await story.getByText('One scan').waitFor({state:'attached'})
    await progress(.6)
    await visibleInPhone('Copy password')
    await progress(.71)
    await visibleInPhone('Checkout')
    await progress(.96)
    await visibleInPhone('The Morning Bakery')
    await visibleInPhone('Sponsored')
    await visibleInPhone('Free coffee with breakfast')
    await visibleInPhone('RISE')
    await visibleInPhone('Show before paying.')
    assert.match(await story.getByRole('link',{name:'See the sample offer'}).getAttribute('href'), /#guest-offer$/)
    await progress(.55)
    assert(await phone.evaluate(el => el.scrollWidth <= el.clientWidth && !el.inert))
    const hash = page.url()
    await phone.getByRole('link',{name:'Explore'}).press('Enter')
    await sleep(800)
    await visibleInPhone('The Morning Bakery')
    await phone.getByRole('link',{name:'Your stay'}).click()
    await sleep(750)
    await visibleInPhone('Checkout')
    assert.equal(page.url(),hash)
    assert(await story.evaluate(el=>el.getBoundingClientRect().bottom <= innerHeight + 3), 'page should unpin after manual exploration')
    await phone.hover()
    const prior = await phone.evaluate(el=>el.scrollTop)
    await page.mouse.wheel(0,200)
    await sleep(200)
    assert(await phone.evaluate(el=>el.scrollTop)>prior)
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
    await sleep(150)
    assert(await phone.evaluate(el=>el.inert))
    const rentals = page.locator('#property-managers')
    if (width === 1280) {
      await rentals.evaluate(el => el.scrollIntoView({block:'center', behavior:'instant'}))
      await rentals.getByText('Welcome, Alex.',{exact:true}).waitFor()
      await rentals.getByRole('button',{name:'Pause rental previews'}).click()
      await rentals.getByRole('button',{name:'Play rental previews'}).click()
    }
    await rentals.getByRole('button',{name:'The Coastal Retreat'}).click()
    await rentals.getByRole('button',{name:'Play rental previews'}).waitFor()
    await page.getByText('Welcome, Alex.',{exact:true}).waitFor()
    const nav = page.getByRole('navigation',{name:'Device setup guides'})
    assert.deepEqual(await nav.locator('a').evaluateAll(links=>links.map(link=>link.pathname)),
      ['fire-tv','apple-tv','android-tv','chromecast','raspberry-pi','browser'].map(id=>'/knowledge-base/'+id+'-setup'))
    const pi = nav.locator('[data-device="raspberry-pi"]')
    assert(await pi.evaluate(el => getComputedStyle(el).backgroundImage.includes('piads-raspberry-pi.webp')))
    assert.equal(await page.locator('main a[href^="/airbnb-welcome-book-generator?panel="]:not(dialog a)').count(), 1)
    assert.equal(await page.locator('#experience form[action^="/airbnb-welcome-book-generator?panel="]').count(), 1)
    await page.getByRole('navigation', {name:'Host resources'}).waitFor()
    const faq = page.locator('#question-0')
    await faq.press('Enter')
    await page.locator('#answer-0').waitFor()
    await faq.press('Enter')
    await page.locator('#answer-0').waitFor({state:'hidden'})
    assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth))
    console.log(width,'offer, scan, phone tour, manual navigation, rentals and device links passed')
  }
  // A clipping wrapper must not become a second scroll container.
  if (await page.evaluate(() => CSS.supports('animation-timeline: view()'))) {
    const book = page.locator('#experience [data-theme]').first()
    for (const [fraction, finished] of [[0.1, false], [0.92, true]]) {
      await book.evaluate((element, fraction) => {
        const top = scrollY + element.getBoundingClientRect().top - innerHeight * (1 - fraction)
        window.scrollTo({top, behavior:'instant'})
      }, fraction)
      await sleep(240)
      const scale = await book.locator(':scope > div').first().evaluate(el => parseFloat(getComputedStyle(el).scale))
      assert(finished ? scale === 1 : scale < 1, 'book pages should move with the viewport')
    }
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await progress(0)
  assert(await story.evaluate(el=>getComputedStyle(el.firstElementChild).position!=='sticky'))
  await phone.getByRole('link',{name:'Explore'}).click()
  await visibleInPhone('The Morning Bakery')
  assert(await page.locator('[data-reveal], #pricing circle, #experience [data-theme] > div, [data-device]')
    .evaluateAll(elements => elements.every(el => !el.getAnimations().length)))
  assert.equal(await page.getByRole('button',{name:/rental previews/}).count(), 0)
  await page.getByRole('button',{name:'The Garden Loft'}).press('Enter')
  await page.getByText('Welcome, Sam.',{exact:true}).waitFor()
  assert.deepEqual(errors,[])
  console.log('Reduced motion and browser error checks passed')
} finally {
  await browser.close()
}
