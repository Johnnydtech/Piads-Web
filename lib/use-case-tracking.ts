'use client'
import { track } from './analytics'
import { classifyAcquisition, type Acquisition } from './acquisition'
import { offerForIndustry } from './use-case-offers'
const KEY = 'piads_acquisition_v1'
let initial: Acquisition | undefined
export function hasAnalyticsConsent() {
  try { return localStorage.getItem('piads_consent') === 'accepted' } catch { return false }
}
export function acquisition() {
  if (typeof window === 'undefined') return undefined
  if (!initial) {
    if (hasAnalyticsConsent()) {
      try {
        const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null')
        if (saved && ['acquisition_source','acquisition_channel','acquisition_landing_page'].every(k => typeof saved[k] === 'string')) initial = saved
      } catch { /* Storage can be unavailable in private browsing. */ }
    }
    initial ||= classifyAcquisition(window.location.href, document.referrer)
  }
  if (hasAnalyticsConsent()) {
    try { sessionStorage.setItem(KEY, JSON.stringify(initial)) } catch { /* Optional analytics only. */ }
  }
  return initial
}
export function industryForPath(path: string) {
  if (/^\/airbnb-welcome-book-generator(?:\/|$)/.test(path)) return 'short-term-rentals'
  return path.match(/^\/digital-signage-for\/([^/]+)\/?$/)?.[1]
}
export function trackOffer(event: string, industry: string, extra: Record<string, string | number> = {}) {
  const source = acquisition()
  if (!hasAnalyticsConsent()) return
  track(event, { ...source, industry, offer_id: offerForIndustry(industry)?.id, ...extra })
}
