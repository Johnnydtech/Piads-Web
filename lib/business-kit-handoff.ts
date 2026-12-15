import { validateBusinessKit, type BusinessKit } from './business-kit'

type Handler = (signupUrl: string) => void
let active: { industry: string; handler: Handler } | null = null
const listeners = new Set<() => void>()
export function subscribeToKitSignup(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
export function activeKitIndustry() { return active?.industry }
export function registerKitSignup(industry: string, handler: Handler) {
  const entry = { industry, handler }
  active = entry
  listeners.forEach(notify => notify())
  return () => {
    if (active !== entry) return
    active = null
    listeners.forEach(notify => notify())
  }
}
export function startKitSignup(industry: string, signupUrl: string): boolean {
  if (active?.industry !== industry) return false
  active.handler(signupUrl)
  return true
}
/** Open synchronously in the click handler, before rasterization, for mobile popup policies. */
export function handoffBusinessKit(signupUrl: string, prepare: () => Promise<BusinessKit>): Promise<void> {
  const target = new URL('/kit-import', signupUrl)
  const request = crypto.randomUUID()
  target.searchParams.set('source', window.location.origin)
  target.searchParams.set('request', request)
  const signup = new URL(signupUrl)
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
    const value = signup.searchParams.get(key)
    if (value) target.searchParams.set(key, value)
  }
  const popup = window.open('about:blank', '_blank')
  if (!popup) return Promise.reject(new Error('Allow a new tab for PiAds, then try again. Your edits are still here.'))
  return new Promise<void>((resolve, reject) => {
    let kit: BusinessKit | null = null
    let ready = false, settled = false
    const finish = (error?: Error) => {
      if (settled) return
      settled = true
      clearTimeout(timeout); clearInterval(closed)
      window.removeEventListener('message', receive)
      error ? reject(error) : resolve()
    }
    const send = () => { if (ready && kit && !settled) popup.postMessage({ type: 'piads:kit-draft', request, kit }, target.origin) }
    const receive = (event: MessageEvent) => {
      if (event.origin !== target.origin || event.source !== popup || event.data?.request !== request) return
      if (event.data.type === 'piads:kit-ready') { ready = true; send() }
      if (event.data.type === 'piads:kit-saved') finish()
      if (event.data.type === 'piads:kit-error') finish(new Error('PiAds could not save your kit. Allow site storage and try again.'))
    }
    window.addEventListener('message', receive)
    const timeout = setTimeout(() => finish(new Error('The transfer took too long. Keep both tabs open and try again.')), 120000)
    const closed = setInterval(() => { if (popup.closed) finish(new Error('The signup tab was closed. Your kit is still here—try again.')) }, 1000)
    popup.location.href = target.toString()
    prepare().then(value => {
      kit = validateBusinessKit(value)
      if (!kit) throw new Error('Could not prepare all three designs. Please try again.')
      send()
    }).catch(error => {
      if (!settled) popup.close()
      finish(error instanceof Error ? error : new Error('Could not prepare your kit. Please try again.'))
    })
  })
}
