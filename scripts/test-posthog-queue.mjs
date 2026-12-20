import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'

// Exercise the actual bootstrap while the network script is still pending.
const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8')
const script = layout.split('<Script').find(part => part.includes('posthog.init('))
const id = script.match(/id="([^"]+)"/)[1]
const code = script.split('__html: `')[1].split('`')[0]

function boot(choice, pathname = '/airbnb-welcome-book-generator/guest-demo') {
  const inserted = []
  const page = {
    // Browsers expose elements with ids as named properties on window.
    [id]: { tagName: 'SCRIPT', id },
    document: {
      createElement: () => ({}),
      getElementsByTagName: () => [{ parentNode: { insertBefore: el => inserted.push(el) } }],
    },
    localStorage: { getItem: key => key === 'piads_consent' ? choice : null },
    location: { pathname },
  }
  page.window = page
  runInNewContext(code, page, { timeout: 1000 })
  return { queue: page.posthog, inserted }
}

test('returning visitors who accepted analytics queue a single opt-in', () => {
  const { queue, inserted } = boot('accepted')
  assert.equal(inserted.length, 1)
  assert.ok(Array.isArray(queue))
  assert.deepEqual(Array.from(queue, item => item[0]), ['opt_in_capturing'])
})

test('analytics stays opted out until consent is granted', () => {
  for (const decision of [null, 'declined']) {
    const { queue } = boot(decision)
    assert.equal(queue._i[0][1].opt_out_capturing_by_default, true)
    assert.equal(queue.length, 0)
    queue.opt_out_capturing()
    assert.equal(queue[0][0], 'opt_out_capturing')
  }
})

test('the private stay preview skips analytics entirely', () => {
  assert.equal(boot('accepted', '/stay-preview').inserted.length, 0)
})
