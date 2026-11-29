// Run with Node 22+: node --experimental-strip-types scripts/test-use-case-offers.mjs
import assert from 'node:assert/strict'
import { classifyAcquisition } from '../lib/acquisition.ts'
import { loadTs } from './load-typescript.mjs'
const { STARTER_OFFERS, offerForIndustry } = loadTs('lib/use-case-offers.ts')
const base='https://www.piads.co/digital-signage-for/restaurants'
for (const [suffix, ref, source, channel] of [
  ['', 'https://www.google.com/search?q=menu', 'google', 'organic_search'],
  ['', 'https://www.google.co.uk/', 'google', 'organic_search'],
  ['?utm_source=chatgpt.com', '', 'chatgpt.com', 'ai_referral'],
  ['', 'https://www.perplexity.ai/search/example', 'perplexity.ai', 'ai_referral'],
  ['', 'https://claude.ai/chat/123', 'claude.ai', 'ai_referral'],
  ['', 'https://chatgpt.com.attacker.test/', 'chatgpt.com.attacker.test', 'referral'],
  ['?gclid=secret', 'https://www.google.com/', 'google','paid'],
  ['?utm_medium=paid_social', '', 'paid_unknown', 'paid'],
  ['', 'https://app.piads.co/', 'direct_unknown','direct_unknown'],
  ['', '', 'direct_unknown','direct_unknown'],
]) {
  const r=classifyAcquisition(base+suffix,ref)
  assert.equal(r.acquisition_source,source); assert.equal(r.acquisition_channel,channel)
  assert.equal(r.acquisition_landing_page,'/digital-signage-for/restaurants')
  assert.ok(!JSON.stringify(r).includes('secret'))
}
assert.equal(Object.keys(STARTER_OFFERS).length,6)
for(const [slug,o] of Object.entries(STARTER_OFFERS)) {
  assert.equal(offerForIndustry(slug).id,o.id)
}
assert.equal(offerForIndustry('__proto__'),undefined)
assert.equal(offerForIndustry('short-term-rentals').href,'/airbnb-welcome-book-generator')
console.log('PASS: source attribution, paid/AI separation, hostile referrers, six offer IDs, guarded lookup, and Airbnb handoff')
