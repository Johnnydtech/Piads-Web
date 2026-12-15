import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { loadTs } from './load-typescript.mjs'
const { validateBusinessKit, KIT_TTL, KIT_USE_CASES } = loadTs('lib/business-kit.ts')
const { industrySignup } = loadTs('lib/signup-links.ts')
const { EXPERIENCE_KITS } = loadTs('lib/experience-kit.ts')
const now=Date.now()
const valid={version:1,id:randomUUID(),createdAt:now,useCase:'cafe',business:'Local Café',designs:Array.from({length:3},(_,n)=>({name:`Design ${n+1}`,image:new Blob(['png'],{type:'image/png'})}))}
assert.ok(validateBusinessKit(valid))
assert.equal(validateBusinessKit({...valid,sampleName:true}).sampleName,true)
for(const patch of [{version:2},{id:'bad'},{createdAt:now-KIT_TTL-1},{createdAt:now+61000},{createdAt:NaN},{useCase:'unknown'},{business:''},{designs:valid.designs.slice(0,2)},{designs:valid.designs.map(d=>({...d,image:new Blob(['<svg/>'],{type:'image/svg+xml'})}))},{designs:valid.designs.map(d=>({...d,image:new Blob([new Uint8Array(8*1024*1024+1)],{type:'image/png'})}))}]) assert.equal(validateBusinessKit({...valid,...patch}),null)
assert.deepEqual(validateBusinessKit({...valid,mediaIds:['untrusted'],owner:'someone'}),valid)
for (const slug of Object.keys(EXPERIENCE_KITS)) assert.ok(KIT_USE_CASES.includes(industrySignup(slug)?.useCase),slug)
console.log('PASS: six kit signup mappings, blob bounds, version/expiry checks, and untrusted metadata stripping')

const {handoffBusinessKit,registerKitSignup,startKitSignup,activeKitIndustry,subscribeToKitSignup} = loadTs('lib/business-kit-handoff.ts')
let listener, opened=false, sent=[]
const popup={closed:false,location:{href:''},postMessage:(message,origin)=>sent.push({message,origin})}
globalThis.window={location:{origin:'https://www.piads.co'},open:()=>{opened=true;return popup},addEventListener:(_,fn)=>listener=fn,removeEventListener:()=>{listener=undefined}}
const transferred=handoffBusinessKit('https://app.piads.co/sign-up?role=venue_owner&use_case=cafe',async()=>{assert.ok(opened,'Popup must open before rendering begins');return valid})
const request=new URL(popup.location.href).searchParams.get('request')
assert.equal(new URL(popup.location.href).pathname,'/kit-import')
listener({origin:'https://evil.test',source:popup,data:{type:'piads:kit-ready',request}})
listener({origin:'https://app.piads.co',source:{},data:{type:'piads:kit-ready',request}})
listener({origin:'https://app.piads.co',source:popup,data:{type:'piads:kit-ready',request:'wrong'}})
await new Promise(resolve=>setTimeout(resolve,0))
assert.equal(sent.length,0)
listener({origin:'https://app.piads.co',source:popup,data:{type:'piads:kit-ready',request}})
assert.equal(sent.length,1);assert.equal(sent[0].origin,'https://app.piads.co');assert.deepEqual(sent[0].message.kit,valid)
listener({origin:'https://app.piads.co',source:popup,data:{type:'piads:kit-saved',request}})
await transferred;assert.equal(listener,undefined)
window.open=()=>null
await assert.rejects(handoffBusinessKit('https://app.piads.co/sign-up',async()=>valid),/Allow a new tab/)
const readiness=[]
const unsubscribe=subscribeToKitSignup(()=>readiness.push(activeKitIndustry()))
assert.equal(activeKitIndustry(),undefined)
let calls=0;const unregister=registerKitSignup('restaurants',()=>calls++)
assert.equal(startKitSignup('retail-stores','url'),false)
assert.equal(startKitSignup('restaurants','url'),true);assert.equal(calls,1)
unregister();unsubscribe();assert.deepEqual(readiness,['restaurants',undefined]);assert.equal(startKitSignup('restaurants','url'),false)
console.log('PASS: popup opens before rendering, exact origin/window/nonce checks, saved acknowledgement, blocked popup, route registry cleanup')

for (const [slug, kit] of Object.entries(EXPERIENCE_KITS)) {
  const kind=industrySignup(slug).useCase
  const source={version:1,kind,content:kit.content,theme:1,photo:'',logo:''}
  const kitDraft={...valid,useCase:kind,source}
  assert.deepEqual(validateBusinessKit(kitDraft)?.source,source,slug)
  for(const patch of [{theme:3},{photo:'https://bad.test'},{logo:'data:image/svg+xml;base64,abc'},{content:{...source.content,rows:[]}}])
    assert.equal(validateBusinessKit({...kitDraft,source:{...source,...patch}}),null)
}
console.log('PASS: all six editable sources survive handoff, invalid artwork rejected')
