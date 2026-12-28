// Run after next build with node --experimental-strip-types scripts/test-venue-pricing.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PLAN_ANSWER, VENUE_PLANS, LISTING_ANSWER } from '../lib/product-answers.ts'

assert.deepEqual(VENUE_PLANS.map(plan => [plan.price, plan.term]), [
  ['$0', 'per screen per month'],
  ['$10', 'per screen per month'],
])
assert.match(PLAN_ANSWER, /70% of cleared ad revenue/)
assert.match(PLAN_ANSWER, /even if no one books/)
assert.match(LISTING_ANSWER, /pair the screen and playback starts/)
for (const slug of ['pricing', 'free-digital-signage']) {
  const html = readFileSync(`.next/server/app/${slug}.html`, 'utf8')
  assert.ok(html.includes(PLAN_ANSWER) && html.includes(LISTING_ANSWER), slug)
  assert.doesNotMatch(html, /\btrial\b|\$100 (per (screen per )?year)|\$100\/year/i)
  assert.match(html, /sign-up\?role=venue_owner/)
  if (slug === 'pricing') assert.match(html, /venue\/settings\?tab=billing/)
  for (const plan of VENUE_PLANS) assert.ok(html.includes(plan.body))
  console.log('PASS', slug)
}
