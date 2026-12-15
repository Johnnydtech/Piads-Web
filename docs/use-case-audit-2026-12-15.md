# PiAds offer audit · December 15, 2026

**Release status** — The public site serves the offers. New business kit transfer, recovery and usability work is local. The live app sent an unauthenticated request for the new import route to sign-in. Release the API first, then the CMS, then the marketing site. Verify one new account per path before calling the rollout complete.

## What customers receive

| Page | What to expect | Local result |
| --- | --- | --- |
| [Rentals](https://www.piads.co/digital-signage-for/short-term-rentals) | Welcome book, phone guide and TV greeting | Landing page, guide link, form and theme selection worked. PDF and handoff tests passed. Live email delivery and pairing remain unverified. |
| [Cafés](https://www.piads.co/digital-signage-for/cafes-coffee-shops) | Menu, daily special, counter sign | Three formats and three-image setup passed after fixing an early signup click |
| [Restaurants](https://www.piads.co/digital-signage-for/restaurants) | Menu, house special, table sign | All formats and setup passed. Invalid QR link blocked. Interrupted second upload resumed. |
| [Gyms](https://www.piads.co/digital-signage-for/gyms-fitness-studios) | Weekly classes, introductory offer, first visit | All formats and setup passed. Class schedule is a static image. |
| [Salons](https://www.piads.co/digital-signage-for/salons-barbershops) | Services, signature treatment, next visit | All formats and setup passed. Header signup preserved the edited name. |
| [Retail](https://www.piads.co/digital-signage-for/retail-stores) | Collection, featured product, shopping link | All formats and setup passed. Sample business name stayed out of the venue field. |
| [Medical and dental](https://www.piads.co/digital-signage-for/medical-dental-offices) | Reception instructions, welcome, visit information | All formats and setup passed. Use public visitor instructions only. |

## Scope and evidence

- All 163 production sitemap URLs responded successfully. The static internal link check also found a 404 in the OptiSigns article. The local article now links to the existing browser player guide. This crawl checked availability, not every interaction on every article.
- Checked all seven pages at 390 and 1366 pixels. The local directory, offers and generator each had a canonical URL, local image assets and matching anchor targets. The built pages passed 34 signup link checks. Guest preview canvases include extra heading tags inside decorative content that is hidden from assistive technology.
- Opened 18 browser downloads. ZIP integrity, 36 PNG dimensions and six three-page Letter PDFs passed. Separate tests covered 54 design and format combinations, links, A4, PDF overflow and failed images.
- Tested the real browser transfer, draft storage, setup form and previews against simulated authentication, uploads and screen creation. Confirmed three assigned designs per kit. One interrupted transfer finished with four upload attempts. Verified missing draft retry and skip. The 28 API setup tests, 14 signup context checks and signup continuation tests passed separately.
- Marketing and CMS builds passed. The CMS build skips type checking. Standalone checking returned 139 errors outside the touched files. Targeted CMS lint passed. The updated standalone browser regression script was syntax checked. Browser interactions were exercised separately.
- No real accounts, verification emails, connected TVs or production records were changed. PostHog required reauthentication. No conversion ranking is justified by these tests.

## Design review

**Product** — Make a useful sign or guide on the first visit.
**Audience** — A host or local business owner working between other tasks, often on a phone.
**Character** — Warm, practical and direct.
**Visual direction** — Keep PiAds green, cream, editorial type and venue photography.
**Signature detail** — Show the same three designs in the editor and again before the first screen is created.

| Pass | What changed |
| --- | --- |
| Spacing | Shorter introductions, balanced workspace gaps and larger touch targets |
| Color | Darker helper text and clearer errors |
| Icons | Kept familiar format and download icons. Removed the decorative sales icon. |
| Copy | Named concrete deliverables, clarified verification and plans, removed speculative earnings claims |
| Typography | Larger form labels and notes, fewer uppercase headings and promotional taglines |
| Layout | Preview, editing, downloads and signup in reading order. Mobile shortcuts let visitors skip to downloads or check the preview. |
| Details | Invalid links focus the field. Setup shows sample names and a way around unavailable drafts. |
| Visuals | Reused actual rendered designs. No new imagery was generated. |
| Motion | Manual play works even when reduced motion is requested. Slides stay still until someone presses Play. |

Review method adapted from Unslop by [Damir Sokolovsky](https://x.com/heydamir), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Next improvements

1. **Keep an editable draft after signup.** Today's transfer saves the artwork as PNGs. Store the source fields and images with an explicit retention policy so customers can update one price or class time without rebuilding a kit.
2. **Pilot optional assisted setup with menus.** Let a café paste a menu, suggest six entries, highlight uncertain prices and ask the owner to confirm the preview. Keep editing and downloads available without the assistant. Never publish, replace a screen, enable ads or invent prices automatically.
3. **Measure successful setup.** With analytics consent, compare landing views, edits, downloads, signup clicks and the new `use_case_kit_transferred` acknowledgement by industry and acquisition channel. Acknowledgement means the receiving browser saved the draft. Count account completion and first screen connection separately. Track `use_case_offer_error` with stage `kit_transfer` for failures. Compare assisted and manual completion rates before expanding to schedules, services and product lists.
