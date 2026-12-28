# PiAds Web

## Guest TV billing

Read `docs/guest-billing-isolation.md` in `Johnnydtech/Piads-api` before changing pairing, billing, ads or playback. Dedicated Guest TVs have a server-owned `guest_rental_playlist_id`. Keep them out of venue trials, selected seats, Stripe renewals, ad minimums and payment holds, even in shared accounts. A CMS screen showing a welcome guide keeps its venue plan. Review older unbound Guest registrations individually.

Keep venue pricing, signup copy and trial eligibility scoped to venue screens. Guest sponsorships and host terms are managed separately. Verify mixed accounts before publishing billing changes.

## Dropdowns

When building or revising an interface, always replace browser-default select menus with styled, accessible dropdowns that match the product. Check keyboard navigation, visible selection, narrow screens and menu placement.
