import assert from 'node:assert/strict'
import {existsSync,mkdirSync,writeFileSync} from 'node:fs'
import {loadTs} from './load-typescript.mjs'
const {EXPERIENCE_KITS,safeKitUrl,experienceKit}=loadTs('lib/experience-kit.ts')
const {kitSvg}=loadTs('lib/experience-kit-svg.ts')
const {zipFiles}=loadTs('components/use-case-offers/kit-export.ts')
assert.equal(Object.keys(EXPERIENCE_KITS).length,6)
assert.equal(experienceKit('__proto__'),undefined)
for(const invalid of ['javascript:alert(1)','data:text/html,hey','https://user:pass@example.com','example.com'])assert.equal(safeKitUrl(invalid),'')
assert.equal(safeKitUrl(' https://example.com/book?day=Mon&lang=fr '),'https://example.com/book?day=Mon&lang=fr')
assert.equal(safeKitUrl('https://example.org/'+'🌯'.repeat(210)), '', 'Reject links exceeding QR capacity after encoding')
for(const kit of Object.values(EXPERIENCE_KITS)) {
  assert.ok(existsSync(`public${kit.photo}`),kit.photo)
  assert.equal(kit.content.rows.length,6)
  for(const format of ['tv','print','social'])for(let slide=0;slide<3;slide++){
    const svg=kitSvg({content:kit.content,color:kit.colors[0],format,slide})
    assert.match(svg,format==='tv'?/width="1920" height="1080"/:format==='print'?/width="1200" height="1553"/:/width="1200" height="1500"/)
    assert.ok(!svg.includes('undefined'))
    assert.ok(!svg.includes('<image'),'No invented QR / no remote image requests')
    if(slide===0)assert.ok(svg.includes(kit.content.rows[5].title.replaceAll('&','&amp;')),'All six entries survive export')
  }
}
const malicious=kitSvg({content:{...EXPERIENCE_KITS.restaurants.content,business:'<script>bad()</script>'},color:'red" onload="bad()',photo:'https://evil.test/track',format:'tv',slide:1})
assert.ok(!malicious.includes('<script>'));assert.ok(!malicious.includes('onload='));assert.ok(!malicious.includes('evil.test'))
const zip=zipFiles([{name:'one.txt',bytes:new TextEncoder().encode('PiAds first design')},{name:'two.txt',bytes:new TextEncoder().encode('PiAds second design')}])
mkdirSync('/tmp/piads-kit-checks',{recursive:true});writeFileSync('/tmp/piads-kit-checks/test.zip',new Uint8Array(await zip.arrayBuffer()))
console.log('PASS: six complete kits, 54 render combinations, photo assets, safe URL handling, XML escaping, and ZIP fixture')
