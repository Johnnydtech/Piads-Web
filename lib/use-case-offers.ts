import { EXPERIENCE_KITS } from './experience-kit'
export type StarterOffer = {
  id: string; title: string; cta: string; description: string; outcome: string
}
// Preserve the published IDs so acquisition reports remain continuous across the redesign.
const OFFER_IDS: Record<string,string> = {
  'cafes-coffee-shops':'cafe-specials-board',
  restaurants:'restaurant-menu-board',
  'gyms-fitness-studios':'fitness-class-board',
  'salons-barbershops':'salon-service-menu',
  'retail-stores':'retail-promotion-board',
  'medical-dental-offices':'practice-welcome-board',
}
export const STARTER_OFFERS: Record<string, StarterOffer> = Object.fromEntries(
  Object.entries(EXPERIENCE_KITS).map(([slug,kit])=>[slug,{
    id:OFFER_IDS[slug],title:`Free ${kit.title.toLowerCase().replace(/^the /,'')}`,
    cta:'Create my free kit',description:kit.description,outcome:kit.outcome,
  }]),
)
export const OFFER_UPDATED_AT = '2026-11-28'
export function starterOffer(slug: string): StarterOffer | undefined {
  return Object.prototype.hasOwnProperty.call(STARTER_OFFERS,slug) ? STARTER_OFFERS[slug] : undefined
}
export function offerForIndustry(slug: string) {
  if (slug === 'short-term-rentals') return {
    id: 'airbnb-welcome-guide', title: 'Free Airbnb welcome guide', cta: 'Create my free welcome guide',
    description: 'Make a printable welcome book, phone guide and TV greeting with house details and local favorites. Verify your email to download the guide.',
    href: '/airbnb-welcome-book-generator',
  }
  const offer=starterOffer(slug)
  return offer ? {...offer,href:'#free-starter'} : undefined
}
