'use client'

import { useEffect, useRef, useState } from 'react'

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string
      reset: (id?: string) => void
      remove?: (id: string) => void
    }
  }
}

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

/** A fresh widget issues a single-use token. Failed verification never unlocks submission. */
export function TurnstileWidget({
  onToken, resetKey = 0, appearance = 'always',
}: {
  onToken: (token: string | null) => void
  resetKey?: number
  appearance?: 'always' | 'interaction-only'
}) {
  const quiet = appearance === 'interaction-only'
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  const host = useRef<HTMLDivElement>(null)
  const onTokenRef = useRef(onToken)
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<'loading' | 'waiting' | 'interactive' | 'ready' | 'retry'>('loading')

  useEffect(() => { onTokenRef.current = onToken }, [onToken])

  useEffect(() => {
    if (!siteKey || !host.current) return
    let cancelled = false
    let widgetId: string | null = null
    let frame = 0
    let readinessTimer: ReturnType<typeof setTimeout> | undefined
    setStatus('loading')
    onTokenRef.current(null)
    // Fast background checks need no placeholder. Explain a longer wait while
    // the preview button is still disabled.
    const waitingTimer = quiet ? setTimeout(() => {
      if (!cancelled) setStatus(current => current === 'loading' ? 'waiting' : current)
    }, 2500) : undefined
    const stalledTimer = setTimeout(() => {
      clearTimeout(readinessTimer)
      if (!cancelled) setStatus(current => current === 'ready' ? current : 'retry')
    }, 15000)
    const failed = () => {
      if (cancelled) return
      onTokenRef.current(null)
      setStatus('retry')
    }
    const render = () => {
      if (cancelled || !host.current || widgetId) return
      // A dialog portal or a client-side navigation can mount before the shared
      // script is ready. Wait for both the API and the visible container.
      if (!window.turnstile || host.current.getBoundingClientRect().width === 0) {
        readinessTimer = setTimeout(render, 100)
        return
      }
      try {
        widgetId = window.turnstile.render(host.current, {
          sitekey: siteKey,
          appearance,
          'before-interactive-callback': () => {
            if (cancelled) return
            // Turnstile handles interaction timeouts. Give people time to respond.
            clearTimeout(stalledTimer)
            setStatus('interactive')
          },
          callback: (token: string) => {
            if (cancelled) return
            clearTimeout(stalledTimer)
            setStatus('ready')
            onTokenRef.current(token)
          },
          'expired-callback': failed,
          'error-callback': failed,
          'timeout-callback': failed,
          'unsupported-callback': failed,
          theme: 'light',
          size: quiet && host.current.clientWidth < 300 ? 'compact' : 'flexible',
        })
      } catch { failed() }
    }

    let script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`)
    // Retry a failed script download; leave a healthy shared script in place.
    if (script?.dataset.loadFailed === 'true' && !window.turnstile) {
      script.remove()
      script = null
    }
    if (!script && !window.turnstile) {
      script = document.createElement('script')
      script.src = SCRIPT_SRC
      script.async = true
      document.head.appendChild(script)
    }
    const scriptFailed = () => {
      if (script) script.dataset.loadFailed = 'true'
      clearTimeout(readinessTimer)
      failed()
    }
    script?.addEventListener('error', scriptFailed)
    frame = requestAnimationFrame(render)

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      clearTimeout(waitingTimer)
      clearTimeout(readinessTimer)
      clearTimeout(stalledTimer)
      script?.removeEventListener('error', scriptFailed)
      if (widgetId && window.turnstile?.remove) {
        try { window.turnstile.remove(widgetId) } catch {}
      }
    }
  }, [siteKey, resetKey, attempt, appearance, quiet])

  if (!siteKey) return null
  const checking = status === 'waiting' || (!quiet && status === 'loading')
  return (
    <div style={{ marginTop: !quiet || status === 'interactive' ? 12 : 0 }}>
      <div ref={host} style={quiet ? { maxWidth: 300, marginInline: 'auto', lineHeight: 0 } : undefined} />
      {(checking || status === 'retry') && (
        <p role="status" style={{ fontSize: 13, marginTop: 8 }}>
          {checking ? 'Checking your browser…' : (
            <>
              Verification is taking longer than expected.{' '}
              <button type="button" onClick={() => setAttempt(n => n + 1)} style={{ textDecoration: 'underline', fontWeight: 600 }}>
                Retry verification
              </button>
            </>
          )}
        </p>
      )}
    </div>
  )
}
