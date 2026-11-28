'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { acquisition, hasAnalyticsConsent, industryForPath, trackOffer } from '@/lib/use-case-tracking'

export function UseCaseTracking() {
  const pathname = usePathname()
  const last = useRef({path: '', sent: false})
  useEffect(() => {
    acquisition()
    if (last.current.path !== pathname) last.current = {path: pathname, sent: false}
    const landing = /^\/digital-signage-for\/[^/]+\/?$/.test(pathname) || pathname === '/airbnb-welcome-book-generator'
    if (!landing) return
    let timer: ReturnType<typeof setInterval> | undefined
    function capture() {
      const industry = industryForPath(pathname)
      if (!hasAnalyticsConsent() || !industry || last.current.sent) return
      // The analytics snippet loads after hydration; retry until its queue exists.
      if (!window.posthog?.capture) return
      trackOffer('use_case_landing_view', industry)
      last.current.sent = true
      if (timer) clearInterval(timer)
    }
    capture()
    if (!last.current.sent) timer = setInterval(capture, 1000)
    window.addEventListener('piads-consent-decided', capture)
    return () => { clearInterval(timer); window.removeEventListener('piads-consent-decided', capture) }
  }, [pathname])
  return null
}
export function OfferLink({ industry, location, ...props }: ComponentProps<typeof Link> & { industry: string; location: string }) {
  return <Link {...props} onClick={event => {
    props.onClick?.(event)
    if (!event.defaultPrevented) trackOffer(location === 'use_case_directory' ? 'use_case_card_click' : 'use_case_offer_open', industry, { location })
  }} />
}
