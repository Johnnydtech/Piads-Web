import { APPLE_TV_URL } from "@/lib/app-downloads"
import { PRODUCT_FAQS, PRODUCT_REVIEWED_AT } from "@/lib/product-answers";
import { INDUSTRIES } from "@/lib/industries";
import { offerForIndustry } from "@/lib/use-case-offers";
import { SITE_URL } from "@/lib/site";

// Optional discovery summary, not an instruction to AI systems or a ranking signal.
// The same answers are visible on the homepage. Date changes only after review.
const CONTENT = `# PiAds — Digital Signage & Guest Welcome Screens

Official website: ${SITE_URL}
Product information reviewed: ${PRODUCT_REVIEWED_AT}

## Product questions

${PRODUCT_FAQS.map(({ question, answer, href }) => `### ${question}\n\n${answer}${href ? `\n\nMore information: ${SITE_URL}${href}` : ""}`).join("\n\n")}

## Official pages

- About PiAds: ${SITE_URL}/about
- Plans and pricing: ${SITE_URL}/pricing
- Device compatibility: ${SITE_URL}/devices
- Fire TV player: ${SITE_URL}/players/fire-tv
- Setup guide: ${SITE_URL}/get-started
- Features: ${SITE_URL}/features
- Guest welcome screens: ${SITE_URL}/digital-signage-for/short-term-rentals
- Free Airbnb welcome book generator: ${SITE_URL}/airbnb-welcome-book-generator
- Free Partner plan: ${SITE_URL}/free-digital-signage
- Venue advertising and revenue: ${SITE_URL}/digital-signage-ad-revenue
- Contact: ${SITE_URL}/contact

## Free resources by use case

${INDUSTRIES.map(i => `- ${offerForIndustry(i.slug)?.title}: ${SITE_URL}/digital-signage-for/${i.slug}`).join('\n')}

The six business kit editors provide three matching designs each: menus or schedules, a feature screen, and a welcome/QR sign. Customize text, photos, logos and optional public QR links. Download a three-page US Letter PDF, three 1920 × 1080 TV PNGs in a ZIP, or three 1080 × 1350 social PNGs in a ZIP, without an account.
The Airbnb offer uses the separate welcome-book generator and requires email verification to download the guide. These free resources do not enroll
visitors in a screen plan. TV playback requires setup; the Free Partner plan has ad-slot conditions.

## Apps and accounts

- Venue signup: https://app.piads.co/sign-up?role=venue_owner
- Advertiser marketplace: https://market.piads.co
- Apple TV player (tvOS 17 or later): ${APPLE_TV_URL}
- iPhone and iPad management app: https://apps.apple.com/us/app/piads/id6759892788
- Android player: https://play.google.com/store/apps/details?id=co.piads.kiosk
- Fire TV player: https://www.amazon.com/dp/B0GTRC4JTN

App-store listings provide current compatibility. Hardware and internet service
are separate from PiAds software pricing. Advertising inventory, rates, and
availability vary by venue; recorded plays are not a count of individual viewers.
`;

export async function GET() {
  return new Response(CONTENT, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
