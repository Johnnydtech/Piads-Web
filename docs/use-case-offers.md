# Use-case offers and acquisition

Implemented 2026-11-28 on the existing canonical industry URLs. No new duplicate SEO pages.

| Audience | URL suffix under /digital-signage-for/ | Free offer |
| --- | --- | --- |
| Airbnb / short-term rentals | short-term-rentals | Existing welcome-guide generator |
| Cafés | cafes-coffee-shops | Menu, daily special and counter kit |
| Restaurants | restaurants | Menu, signature dish and table kit |
| Gyms, Pilates, yoga | gyms-fitness-studios | Schedule, introduction offer and first-visit kit |
| Salons / barbers | salons-barbershops | Service menu, signature treatment and booking kit |
| Retail | retail-stores | Product collection, promotion and shop kit |
| Medical / dental | medical-dental-offices | Reception, practice welcome and visit-information kit |

The six business offers now export complete, coordinated kits: three TV PNGs, three social PNGs, and a three-page printable PDF, all locally without signup, card, backend storage, or ad enrollment. See [kit details and research](use-case-kit-research.md). The existing Airbnb tool retains its email verification and delivery flow. These downloads are distinct from the Free Partner screen plan, which requires enabled, approved ad slots on participating screens. TV playback requires a supported player and setup.

## Measurement

[PostHog dashboard](https://us.posthog.com/project/260558/dashboard/2425954): landing visits, downloads, and signup clicks by use case; landing visits and signup clicks by source. Five saved native bar charts, last 30 days, restricted to piads.co/www.piads.co. Queries were executed and returned no data before deployment. Counts include repeats; they are not unique-user conversion rates.

Events:
- `use_case_card_click`: directory selection.
- `use_case_landing_view`: industry page or base Airbnb generator viewed, once per route visit.
- `use_case_offer_open`: primary free-offer CTA clicked.
- `use_case_offer_started`: first kit edit / existing Airbnb generation submitted.
- `use_case_offer_download`: successful kit export initiated / existing Airbnb download email accepted. Browser saves cannot be confirmed; delivery=email distinguishes the Airbnb flow.
- `use_case_signup_click`: signup handoff clicked, **not registration completed**.
- `use_case_offer_error`: Kit export failed.

All have `industry`, `offer_id`, `acquisition_source`, `acquisition_channel`, `acquisition_landing_page`, and current `path`. Board text is excluded from event payloads and inputs/preview are marked `ph-no-capture`. The new events and session attribution persistence require analytics consent. The initial referral is retained in memory before consent; no events are backfilled. After acceptance it is stored in sessionStorage for that browser tab. Declining excludes the visitor from these metrics.

Classification uses UTM tags, paid click markers, or a known referring hostname. Google organic, AI referrals, paid, campaigns, other referrals, and direct/unknown remain distinct. ChatGPT, Perplexity, Claude, Gemini, Copilot, Grok and Mistral hosts are recognized. Missing referrers stay unknown; no claim that all AI traffic is identifiable. Signup links forward consented source tags and the existing use_case onboarding parameter. No conversion identity stitching or completed-signup event was added to the app.

## How to compare

1. Deploy, then verify one consenting real visit and download per offer in production. Do not count test runs as campaign results.
2. Use Search Console's page filters for each canonical URL to compare search impressions, clicks, queries, and CTR. PostHog measures on-site behavior, not search impressions. Search Console connection/configuration is outside this code change.
3. Filter the dashboard by `acquisition_channel` (e.g. organic_search or ai_referral), then compare use cases. Check traffic volume before calling a winner.
4. For conversion analysis, create an ordered unique-user funnel landing → download → signup click, with the same industry on each step. A download is optional in the real signup flow, so also compare landing → signup click directly. Do not divide raw event totals and call the result a user conversion rate.
5. Compare complete weeks, source mix, and sample sizes. Improve the offer and copy that generate meaningful intent, not just the page with the most traffic. Confirm completed registrations/screen connections in app analytics before scaling spend.

Search metadata, visible offer FAQs, WebApplication schema for real editors, internal links, and sitemap dates were updated. `llms.txt` is an optional factual summary; it is not a ranking guarantee.

## Checks

- `npm run build` (includes TypeScript checks)
- `node --experimental-strip-types scripts/test-use-case-offers.mjs`
- `PIADS_BUILT_PAGES=.next/server/app node --experimental-strip-types scripts/test-signup-links.mjs`
- Browser: actual PNG exports for all six editors; 1920×1080 signature; mobile overflow; consent gating; source retained through navigation and signup; no page errors. Analytics mocked, external requests blocked during local checks.


## Automatic business-kit signup handoff

All signup CTAs on the six business pages use the current editor artwork (or its initial kit if the visitor has not edited it). A new PiAds tab opens synchronously, and three 1920×1080 PNGs travel via a nonce-bound, exact-origin/window postMessage handshake. The receiving `/kit-import` page stores them in IndexedDB before acknowledging and continuing to signup. Artwork, business text and QR destinations are never URL parameters or analytics properties. Local drafts expire after 24 hours.

The CMS signup carries an opaque draft ID through Clerk metadata for same-browser email-tab continuation. Account setup confirms the venue address, uploads each image with the normal checked-media pipeline, and stores progress for retry. The API verifies ownership, successful security inspection, image type and venue boundaries before creating a deterministic three-item playlist and first screen. The first screen loops the three images at 20 seconds each. Existing venues/screens are preserved. Airbnb continues to use its existing welcome-guide transfer.

Deploy in order: **API → CMS → marketing**. The marketing handoff requires the CMS `/kit-import` receiver; the CMS requires API support for `starter_media_ids` and `kit_import_id`. No database migration or new production environment variable is needed. Complete signup in the same browser; a different device cannot access its local draft.

Validation: `node scripts/test-business-kit.mjs`, existing artwork/acquisition/signup-link checks, marketing production build, API signup retry/ownership tests, and the CMS isolated `scripts/preview-business-kit.cjs` browser fixture (edited café kit, interrupted second upload + resume, default retail kit + reload). Local fixtures never create live accounts or upload customer data.
