# Business experience kits — 2026-11-28

## Product direction
The homepage's existing HomeGuidePreview and WelcomeScreen are the hospitality reference: useful, coordinated outputs, rather than a promotional image alone. The Airbnb industry route now reuses HomeContent, including the existing printed book, phone guide, real TV welcome preview and generator flow. Signup links retain the rental use-case context.

The other six audiences receive original PiAds designs, with editable examples and three matching pieces:

| Audience | Piece 1 | Piece 2 | Piece 3 |
| --- | --- | --- | --- |
| Café | Six-item menu with descriptions | Daily special | Counter welcome / ordering QR |
| Restaurant | Six-dish menu | Signature-dish feature | Table information / reservation QR |
| Fitness | Weekly schedule with instructors | Introductory-class offer | First-visit checklist / booking QR |
| Salon | Services with durations and starting prices | Signature-treatment feature | Visit information / booking QR |
| Retail | Product collection with prices | New-arrivals feature | Shop information / website QR |
| Medical/dental | Reception instructions | Practice welcome | Visit preparation / practice website QR |

Each kit supports three color treatments, business/location text, local photo/logo uploads, all customer-facing copy, and an optional real QR URL. No fake/sample QR is rendered when the URL is empty. Invalid schemes and embedded credentials are rejected. All prices/businesses are explicitly examples. Medical content is general reception information, not advice or patient data.

Exports: three 1920×1080 TV PNGs in one ZIP; three 1080×1350 social PNGs in one ZIP; a three-page US Letter PDF (use Fit for A4). Print and portrait layouts are composed for their format, not cropped TV screenshots. The same SVG renderer drives previews and exports. PDFs contain raster artwork, not editable text. No photo or entered text is sent to a backend; edits reset on leaving. Photos, QR generation and PDF exports do not require an account. The existing hospitality guide's verification/delivery flow remains intact.

Downloads remain available without an account. Signup from a business use-case page now transfers the three rendered TV designs into PiAds automatically, including current edits, photos, logo and optional QR. After account creation, first-space setup uploads them through the checked-media pipeline and creates a three-item playlist on the first screen. Existing screens are never replaced. These remain image-based kits, not native editable CMS template types. Downloads are independent of screen plan eligibility.

## Research evidence
Reviewed accessible marketplace and official template pages for product patterns, not for copying artwork or product descriptions:

- [Etsy digital-menu bundle](https://www.etsy.com/listing/4464666907/diy-tv-digital-menu-board-template): coordinated menu screens and reusable restaurant/café templates.
- [Etsy fitness welcome pack](https://www.etsy.com/listing/1742057223/gym-fitness-welcome-pack-client): onboarding information beyond a class schedule.
- [Etsy salon starter kits](https://www.etsy.com/market/salon_business_starter_kit): coordinated service menus, welcome information and repeat-visit materials.
- [Etsy QR-sign bundle](https://www.etsy.com/listing/4458369068/qr-code-signs-bundle-for-small): counter signs with business-specific destinations.
- [Etsy dental waiting-room products](https://www.etsy.com/market/dental_waiting_room): reception welcome and visitor-facing print materials.
- [ScreenCloud design tools](https://screencloud.com/design): custom text, images and brand assets in signage.
- [Nearfield fitness template](https://getnearfield.com/templates/fitness-studio): class schedules, booking links and new-member offers.
- [Pomp restaurant templates](https://pomp.co.nz/templates/restaurants): menus, specials and reservation information.

Pinterest search was attempted in the browser, but its sign-in wall prevented reviewing pins. No Pinterest artwork was used. All layouts and copy here are original. Photos are existing PiAds assets; guest-demo photo sources are recorded in public/guest-demo/SOURCES.md. No paid templates were bought or copied.

## Measurement
Existing consent-gated use-case events and stable offer IDs continue. Download `format` now distinguishes `tv_png_zip`, `social_png_zip`, and `pdf`, with `design_count: 3`. No customer text, uploaded images or QR destinations are included in event properties. Inputs and previews are masked from capture.

## Verification completed
- Production build, TypeScript, signup-link checks, acquisition checks, and 54 pure artwork render combinations passed.
- Downloaded all six TV bundles through the local browser; independently checked ZIP CRCs and all 18 PNG dimensions (1920×1080).
- Downloaded and checked a three-page Letter PDF and three portrait/social PNGs (1080×1350).
- Scanned the QR from both an exported TV PNG and a rendered PDF page with macOS Vision; both decoded to the entered destination. This caught and fixed a missing SVG namespace before completion.
- Verified local logo upload, 390px mobile layout without horizontal overflow, shared Airbnb guide experience, and correct defaults after client navigation between industries. No browser console errors in these checks.
- Updated the standalone browser regression script for ZIP downloads; this revision was checked through the connected browser rather than running that separate automation script.
- Preview screenshot: /tmp/piads-kit-checks/restaurant-editor.jpg. Local preview: http://localhost:3187/digital-signage-for/restaurants#free-starter.
