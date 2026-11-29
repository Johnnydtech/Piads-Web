'use client'

import Link from 'next/link'
import { startKitSignup } from '@/lib/business-kit-handoff'
import { usePathname } from 'next/navigation'
import { forwardRef, useEffect, useState, type ComponentProps } from 'react'
import { acquisition, hasAnalyticsConsent, industryForPath, trackOffer } from '@/lib/use-case-tracking'
import { hostSignupUrl, signupUseCaseForPath } from '@/lib/signup-links'

// Shared chrome keeps the same introduction as the current industry page.
export const SignupLink = forwardRef<HTMLAnchorElement, ComponentProps<typeof Link>>(function SignupLink(props, ref) {
  const pathname = usePathname()
  const baseHref = hostSignupUrl(process.env.NEXT_PUBLIC_APP_URL || 'https://app.piads.co', signupUseCaseForPath(pathname || ''))
  const [attributed, setAttributed] = useState<{ base: string; href: string }>()
  const industry = industryForPath(pathname || '')
  useEffect(() => {
    function update() {
      if (!industry || !hasAnalyticsConsent()) { setAttributed(undefined); return }
      const source = acquisition()
      const target = new URL(baseHref)
      target.searchParams.set('utm_source', source?.acquisition_source || 'piads.co')
      target.searchParams.set('utm_medium', source?.acquisition_channel || 'website')
      target.searchParams.set('utm_campaign', 'use_case_starters')
      target.searchParams.set('utm_content', industry)
      setAttributed({base: baseHref, href: target.toString()})
    }
    update()
    window.addEventListener('piads-consent-decided', update)
    return () => window.removeEventListener('piads-consent-decided', update)
  }, [baseHref, industry])
  const href = attributed?.base === baseHref ? attributed.href : baseHref
  return <Link {...props} ref={ref} href={href} onClick={event => {
    props.onClick?.(event)
    if (event.defaultPrevented) return
    if (industry) trackOffer('use_case_signup_click', industry)
    if (industry && startKitSignup(industry, href)) event.preventDefault()
  }} />
})
