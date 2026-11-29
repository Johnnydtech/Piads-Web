// Run against `npm run start -- -p 3028`; set PLAYWRIGHT_MODULE if Playwright is installed outside this repo.
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const base = process.env.OFFER_TEST_URL || 'http://localhost:3028'
const artifacts = process.env.OFFER_TEST_ARTIFACTS || '/tmp/piads-offer-review'
await fs.mkdir(artifacts,{recursive:true})
const browser=await chromium.launch({headless:true,channel:'chrome'})
const context=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true})
await context.route(/posthog|google-analytics|googletagmanager/,r=>r.abort())
await context.addInitScript(()=>{window.testEvents=[];window.posthog={__loaded:true,init:()=>{},opt_in_capturing:()=>{},opt_out_capturing:()=>{},capture:(event,props)=>window.testEvents.push({event,props})}})
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message))
await page.goto(base+'/digital-signage-for/restaurants?utm_source=chatgpt.com')
await page.getByLabel('Business name').fill('Depot City Kitchen')
assert.equal(await page.evaluate(()=>window.testEvents.length),0)
assert.equal(await page.evaluate(()=>sessionStorage.getItem('piads_acquisition_v1')),null)
await page.getByRole('button',{name:'Accept',exact:true}).click()
await page.waitForFunction(()=>window.testEvents.some(e=>e.event==='use_case_landing_view'))
await page.locator('#free-starter').scrollIntoViewIfNeeded()
await page.screenshot({path:artifacts+'/desktop.png'})
const slugs=['cafes-coffee-shops','restaurants','gyms-fitness-studios','salons-barbershops','retail-stores','medical-dental-offices']
for(const slug of slugs){
 await page.goto(base+'/digital-signage-for/'+slug,{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>window.testEvents.some(e=>e.event==='use_case_landing_view'))
 await page.getByLabel('Business name').fill('PiAds Local Business')
 const promise=page.waitForEvent('download');await page.getByRole('button',{name:/TV images/}).click();const d=await promise
 const path=artifacts+'/'+slug+'.zip';await d.saveAs(path);const b=await fs.readFile(path)
 let offset=0,count=0
 while(b.readUInt32LE(offset)===0x04034b50){
  const size=b.readUInt32LE(offset+18),start=offset+30+b.readUInt16LE(offset+26)+b.readUInt16LE(offset+28)
  const png=b.subarray(start,start+size);assert.equal(png.readUInt32BE(16),1920);assert.equal(png.readUInt32BE(20),1080)
  count++;offset=start+size
 }
 assert.equal(count,3)
 const events=await page.evaluate(()=>window.testEvents)
 assert(events.some(e=>e.event==='use_case_offer_download'&&e.props.industry===slug&&e.props.acquisition_source==='chatgpt.com'))
 console.log('PASS download & preserved source:',slug)
}
await page.goto(base+'/digital-signage-for/restaurants')
await page.setViewportSize({width:390,height:844})
await page.locator('#free-starter').scrollIntoViewIfNeeded()
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await page.screenshot({path:artifacts+'/mobile.png',fullPage:true})
let signupUrl='';await page.route('https://app.piads.co/**',async r=>{signupUrl=r.request().url();await r.fulfill({body:'signup test'})})
await page.locator('#free-starter').getByRole('link',{name:'Set up my screen'}).click()
await page.waitForURL(/app.piads.co/)
assert.equal(new URL(signupUrl).searchParams.get('utm_source'),'chatgpt.com')
assert.equal(new URL(signupUrl).searchParams.get('use_case'),'restaurant')
assert.deepEqual(errors,[])
console.log('PASS mobile overflow, accepted/absent consent, signup attribution, no page errors')
const declined=await browser.newContext({viewport:{width:390,height:844}})
await declined.route(/posthog|google-analytics|googletagmanager/,r=>r.abort())
await declined.addInitScript(()=>{localStorage.setItem('piads_consent','declined');window.testEvents=[];window.posthog={__loaded:true,init:()=>{},opt_in_capturing:()=>{},opt_out_capturing:()=>{},capture:(event,props)=>window.testEvents.push({event,props})}})
const dp=await declined.newPage()
await dp.goto(base+'/digital-signage-for/restaurants?utm_source=chatgpt.com')
await dp.getByLabel('Business name').fill('Private test')
await dp.getByRole('button',{name:/TV images/}).click()
await dp.getByRole('status').filter({hasText:'Your three matching images are ready'}).waitFor()
assert.equal(await dp.evaluate(()=>window.testEvents.length),0)
assert.equal(await dp.evaluate(()=>sessionStorage.getItem('piads_acquisition_v1')),null)
assert(!(await dp.locator('#free-starter').getByRole('link',{name:'Set up my screen'}).getAttribute('href')).includes('utm_'))
console.log('PASS declined consent still allows download with no analytics or handoff tags')
await browser.close()
