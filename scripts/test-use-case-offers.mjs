// Run with Node 22+: node --experimental-strip-types scripts/test-use-case-offers.mjs
import assert from 'node:assert/strict'
import { classifyAcquisition } from '../lib/acquisition.ts'
import { STARTER_OFFERS, offerForIndustry } from '../lib/use-case-offers.ts'
import { starterBoardSvg } from '../lib/starter-board.ts'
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
  const svg=starterBoardSvg(o)
  assert.match(svg,/width="1920" height="1080"/)
  assert.ok(svg.includes(o.rows[0].title.replaceAll('&','&amp;')))
  assert.equal(offerForIndustry(slug).id,o.id)
}
const malicious=starterBoardSvg({...STARTER_OFFERS.restaurants,business:'<script>alert("x")</script>',color:'red" onload="alert(1)',heading:'x'.repeat(70)})
assert.ok(!malicious.includes('<script>'));assert.ok(!malicious.includes('onload='))
assert.equal(offerForIndustry('__proto__'),undefined)
assert.equal(offerForIndustry('short-term-rentals').href,'/airbnb-welcome-book-generator')
console.log('PASS: source attribution, paid/AI separation, hostile referrers, six exports, XML escaping, and Airbnb handoff')
