export type BoardRow = { title: string; detail: string }
export type StarterOffer = {
  id: string; title: string; cta: string; description: string; outcome: string
  business: string; heading: string; eyebrow: string; footer: string
  rowLabel: string; detailLabel: string; color: string; rows: BoardRow[]
}

// Each offer is a real, browser-generated download. No account or ad enrollment required.
export const STARTER_OFFERS: Record<string, StarterOffer> = {
  'cafes-coffee-shops': {
    id: 'cafe-specials-board', title: 'Free café specials board', cta: 'Make my free specials board',
    description: 'Give today’s drinks and pastries a place above the counter. Add your café name, edit the specials, and download a TV-ready image.',
    outcome: 'A daily specials board you can change before the morning rush.',
    business: 'Your neighborhood café', heading: 'Good mornings start here.', eyebrow: 'FRESH FROM THE COUNTER', footer: 'Ask us about today’s pastry pairing.',
    rowLabel: 'Drink or special', detailLabel: 'Price', color: '#5c4938',
    rows: [{title:'Maple oat latte',detail:'$5.50'},{title:'Butter croissant',detail:'$3.75'},{title:'Cold brew',detail:'$4.50'}],
  },
  restaurants: {
    id: 'restaurant-menu-board', title: 'Free restaurant menu board', cta: 'Make my free menu board',
    description: 'Put your best dishes on the screen. Customize a menu with your restaurant name, dishes, and prices, then download it for free.',
    outcome: 'A readable menu for the counter, pickup area, or dining room.',
    business: 'Your neighborhood kitchen', heading: 'Made for your appetite.', eyebrow: 'TODAY’S FAVORITES', footer: 'Please let our team know about food allergies.',
    rowLabel: 'Dish', detailLabel: 'Price', color: '#994a30',
    rows: [{title:'Margherita pizza',detail:'$14'},{title:'Roasted veggie bowl',detail:'$12'},{title:'House burger & fries',detail:'$16'}],
  },
  'gyms-fitness-studios': {
    id: 'fitness-class-board', title: 'Free gym & studio class board', cta: 'Make my free class board',
    description: 'Help members find their next class. Add your gym, yoga, or Pilates studio name and today’s sessions, then download your board.',
    outcome: 'A class board members can read as soon as they walk in.',
    business: 'Your movement studio', heading: 'Make time for you.', eyebrow: 'ON THE SCHEDULE', footer: 'All levels welcome. Check in at the front desk.',
    rowLabel: 'Class or workout', detailLabel: 'Time', color: '#243f38',
    rows: [{title:'Morning strength',detail:'7:00 AM'},{title:'Pilates flow',detail:'12:00 PM'},{title:'Evening reset',detail:'6:00 PM'}],
  },
  'salons-barbershops': {
    id: 'salon-service-menu', title: 'Free salon & barber service menu', cta: 'Make my free service menu',
    description: 'Make your services easy to discover. Add your salon name, signature treatments, and starting prices to a free screen-ready menu.',
    outcome: 'A service menu for your reception area or styling stations.',
    business: 'Your neighborhood salon', heading: 'A little time for yourself.', eyebrow: 'THE SERVICE EDIT', footer: 'Ask your stylist about your next appointment.',
    rowLabel: 'Service', detailLabel: 'Starting price', color: '#69505b',
    rows: [{title:'Cut & finish',detail:'From $45'},{title:'Color refresh',detail:'From $80'},{title:'Conditioning treatment',detail:'From $25'}],
  },
  'retail-stores': {
    id: 'retail-promotion-board', title: 'Free retail promotion board', cta: 'Make my free promo board',
    description: 'Give new arrivals and store updates their own spotlight. Edit your shop name and three highlights, then download a free display image.',
    outcome: 'A promotion board for your shop window or checkout counter.',
    business: 'Your neighborhood shop', heading: 'Something worth stopping for.', eyebrow: 'IN STORE THIS WEEK', footer: 'Good finds. Right around the corner.',
    rowLabel: 'Highlight', detailLabel: 'Short detail', color: '#384b67',
    rows: [{title:'The weekend collection',detail:'Just arrived'},{title:'Gifts they’ll love',detail:'Find your favorite'},{title:'Shop local, feel good',detail:'Thank you'}],
  },
  'medical-dental-offices': {
    id: 'practice-welcome-board', title: 'Free waiting-room welcome board', cta: 'Make my free welcome board',
    description: 'Give visitors a clear, calm welcome. Add your practice name and general check-in instructions to a free waiting-room screen.',
    outcome: 'A welcoming information board without patient names or private details.',
    business: 'Your neighborhood practice', heading: 'Welcome. Make yourself comfortable.', eyebrow: 'GOOD TO SEE YOU', footer: 'Questions? Our front-desk team is happy to help.',
    rowLabel: 'Visitor information', detailLabel: 'Short detail', color: '#34636a',
    rows: [{title:'Check in at reception',detail:'We’ll help you'},{title:'Update your contact details',detail:'At the front desk'},{title:'Book your next visit',detail:'Before you leave'}],
  },
}
export const OFFER_UPDATED_AT = '2026-11-28'
export function starterOffer(slug: string): StarterOffer | undefined {
  return Object.prototype.hasOwnProperty.call(STARTER_OFFERS, slug) ? STARTER_OFFERS[slug] : undefined
}
export function offerForIndustry(slug: string) {
  if (slug === 'short-term-rentals') return {
    id: 'airbnb-welcome-guide', title: 'Free Airbnb welcome guide', cta: 'Create my free welcome guide',
    description: 'Create a guest guide with house details and nearby places using our existing welcome-book generator.',
    href: '/airbnb-welcome-book-generator',
  }
  const offer = starterOffer(slug)
  return offer ? { ...offer, href: '#free-starter' } : undefined
}
