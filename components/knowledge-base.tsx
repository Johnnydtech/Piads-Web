"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ChevronDown } from "lucide-react";

const articles = [
  { id: "book-an-ad", category: "Booking", title: "How do I book my first ad?", paragraphs: ["Open the venue map and search for a location or business. Choose a venue marked Ready to book, then review its screens and available dates. A business shown on the map is not necessarily accepting bookings yet.", "Choose your week, screens, and available time windows. Review the price and estimated plays, then sign in or create an advertiser account when prompted. Upload your ad or choose one from your ad library.", "Add the placement to your cart. You can continue exploring and add placements at other venues before checkout. Review every placement and the combined total before paying. Track each venue’s approval in Campaigns."], link: { href: "https://market.piads.co/discover", label: "Explore the venue map" } },
  { id: "spots-and-prices", category: "Booking", title: "What does the price per spot include?", paragraphs: ["An ad spot is a place in a screen’s advertising rotation during a selected time window on one day. It is not a single ad play, and it does not mean your ad occupies the screen continuously.", "The starting price on a listing is a reference. Your dates, screens, selected time windows, and creative duration determine the booking total. Check the full price and play estimate in the booking review before paying.", "A weekly booking combines the available placements across your chosen week. Closed and sold-out periods are excluded; check the actual dates and times in your review."] },
  { id: "schedule", category: "Booking", title: "When will my ad play?", paragraphs: ["Your booking shows the dates, time windows, and venue time zone. Review these for each venue, especially when booking locations in different time zones.", "Payment alone does not start playback. Your ad must be approved and the booked time must have arrived. During the booked window, your ad rotates with other content; a scheduled campaign is not evidence that an ad is playing at that instant."] },
  { id: "upload", category: "Your ad", title: "Which files can I upload?", paragraphs: ["Upload one image or video—there is no need to build a playlist. Supported images are JPG, PNG, and WebP up to 10 MB. Supported videos are MP4, MOV, and WebM up to 100 MB.", "Videos must be at least 5 seconds and no longer than the limit shown in the uploader, up to 30 seconds. The chosen screens can have a shorter limit. Wait for video optimization and file checks to finish before continuing.", "Use content you own or have permission to advertise. File checks do not replace venue approval or the content requirements in our Terms."], link: { href: "/terms#content", label: "Read the content requirements" } },
  { id: "preview-and-qr", category: "Your ad", title: "How do I check the size and add a QR code?", paragraphs: ["Preview the ad for the screens you selected. Check landscape and portrait placements separately, including any borders, text, and logos. Keep important information away from the edges and use text large enough to read on a TV.", "The QR link is optional. If you add one, use a working destination you want viewers to visit, then check the preview and scan the code before booking. You can leave it blank.", "A preview helps you check the creative; it is not a live camera feed from the venue or a guarantee of audience views."] },
  { id: "protected-ads", category: "Your ad", title: "Why is an ad protected from editing?", paragraphs: ["An ad attached to a campaign can be protected so changes do not alter booked content or campaign history. Use Make an editable copy when offered, then choose that copy for a new booking or an eligible draft.", "Removing an ad from your library does not cancel a paid campaign. Manage the booking from Campaigns and check the actions available for its current status."] },
  { id: "cart-and-payment", category: "Payments & approval", title: "Can I pay for several venues together?", paragraphs: ["Yes. Add placements to your cart and review them together before making one payment for the cart. Check the combined total and each venue’s dates, screens, and time windows.", "Each venue still has its own approval decision. Approval at one venue does not approve another. Follow the individual booking statuses in Campaigns."] },
  { id: "approval", category: "Payments & approval", title: "What happens after payment?", paragraphs: ["Your ad goes through the approval process for the booked venue. Some venues use Instant Book; others review requests. Follow the status shown on your campaign rather than assuming payment means the ad is live.", "An approved ad runs only during its booked dates and times. If a request is declined or needs attention, open the campaign for details and available next steps."] },
  { id: "refunds", category: "Payments & approval", title: "Where are receipts, refunds, and payment details?", paragraphs: ["Open advertiser Settings → Payments to view your bookings and payments. Expand a payment to see the available payment details and receipt links. Use Export CSV to download your records.", "Refund history is a separate section. Check the amount and status there; venue approval status and refund processing are different. For cancellation eligibility and applicable conditions, read the Terms or contact PiAds with your booking reference.", "If you believe delivery fell short, include the campaign name, booking reference, and affected dates when contacting support. Do not submit another payment just to resolve a reporting question."], link: { href: "/terms", label: "Read the Terms of Service" } },
  { id: "results", category: "Reporting", title: "What do plays, QR scans, and screen status mean?", paragraphs: ["Recorded plays count playback reported by screens. They are not a count of people, unique viewers, or verified attention. Estimates shown before booking are planning figures; use the campaign report to see recorded delivery.", "QR scans record interactions with your ad’s QR link. A scan does not confirm a purchase or sale.", "Online status describes a screen’s connection. It does not prove your ad played. Compare the report’s date range and campaign filters when checking results."] },
  {
    id: "apple-tv",
    category: "TV setup",
    title: "How do I install PiAds Player on Apple TV?",
    paragraphs: ["On Apple TV HD or 4K with tvOS 17 or later, download PiAds Player from the TV’s App Store. Use the code on the TV to pair it. The iPhone and iPad app manages your screens.", "For sleep settings, open Settings → General → Sleep After on Apple TV."],
    link: { href: "/knowledge-base/apple-tv-setup", label: "Open Apple TV setup and app downloads" },
  },
  {
    id: "android-tv",
    category: "TV setup",
    title: "How do I set up Android TV?",
    paragraphs: ["Open Google Play on Android TV, download PiAds Player and pair with the code on screen. Check the device’s power settings to prevent sleep."],
    link: { href: "/knowledge-base/android-tv-setup", label: "Open Android TV setup" },
  },
  {
    id: "raspberry-pi",
    category: "TV setup",
    title: "How do I connect a Raspberry Pi?",
    paragraphs: ["Confirm your board model with PiAds and request the matching player image and installation instructions before preparing a card."],
    link: { href: "/knowledge-base/raspberry-pi-setup", label: "Open Raspberry Pi setup" },
  },
  {
    id: "browser",
    category: "TV setup",
    title: "How do I pair the web player in a browser?",
    paragraphs: ["Open p.piads.co on the display, enter the pairing code in PiAds Screens and keep the player tab open in full screen."],
    link: { href: "/knowledge-base/browser-setup", label: "Open browser setup" },
  },
  {
    id: "fire-tv",
    category: "TV setup",
    title: "How do I download PiAds on Fire TV and keep it awake?",
    paragraphs: [
      "On a compatible Fire TV Stick (Firestick), Cube or TV, search for PiAds in the Amazon Appstore. Choose Get, open the app and pair your screen.",
      "For sleep mode, check Screen Saver or Ambient Experience, the Still Watching prompt and the TV’s own sleep timer. Available settings vary by model.",
    ],
    link: { href: "/knowledge-base/fire-tv-setup", label: "Open Fire TV setup and app downloads" },
  },
  {
    id: "chromecast",
    category: "TV setup",
    title: "How do I set up Chromecast with Google TV and keep PiAds awake?",
    paragraphs: [
      "On Chromecast with Google TV (HD or 4K), download and install PiAds Player from Google Play. Use the pairing code on the TV to connect your screen.",
      "To prevent sleep mode, open Power & Energy and set Turn off display to Never. If a screensaver appears, reopen PiAds Player. Check the TV’s own sleep timer too.",
    ],
    link: { href: "/knowledge-base/chromecast-setup", label: "Follow the step-by-step guide with screenshots" },
  },
  { id: "support", category: "Reporting", title: "Something is not loading. How do I get help?", paragraphs: ["Try the page’s Retry or Refresh action and confirm you are signed in to the correct organization. If payment was interrupted, check your payment records before trying to pay again.", "Use Feedback in the marketplace or contact PiAds. Include your campaign or venue name, booking reference if available, the page you were on, and what happened. A screenshot can help. Never include a card number, password, or API key."], link: { href: "/contact", label: "Contact support" } },
];
const categories = ["All topics", ...Array.from(new Set(articles.map(article => article.category)))];

export function KnowledgeBase() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All topics");
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtered = articles.filter(article => (category === "All topics" || category === article.category) && words.every(word => `${article.title} ${article.category} ${article.paragraphs.join(" ")}`.toLowerCase().includes(word)));
  return (
    <section className="mt-10" aria-label="Find help articles">
      <label htmlFor="help-search" className="mb-2 block text-sm font-medium">What can we help with?</label>
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3"><Search className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" /><input id="help-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search bookings, TV setup, payments…" className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring" /></div>
      <div className="my-6 flex flex-wrap gap-2" role="group" aria-label="Help topics">{categories.map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} className={`min-h-11 rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${category === item ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-secondary"}`}>{item}</button>)}</div>
      <p className="mb-4 text-sm text-muted-foreground" role="status">{filtered.length} {filtered.length === 1 ? "answer" : "answers"}{query.trim() ? ` for “${query.trim()}”` : " to help you get started"}</p>
      <div className="space-y-3">{filtered.map(article => <details key={article.id} id={article.id} className="group scroll-mt-28 rounded-2xl border border-border bg-card p-5 sm:p-6"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden"><span><span className="mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground">{article.category}</span><span className="text-lg font-semibold">{article.title}</span></span><ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" /></summary><div className="mt-5 max-w-3xl space-y-4 text-base leading-relaxed text-muted-foreground">{article.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}{article.link && <Link href={article.link.href} className="inline-block font-medium text-primary underline underline-offset-4">{article.link.label}</Link>}</div></details>)}</div>
      {filtered.length === 0 && <div className="rounded-2xl border border-dashed border-border p-8 text-center"><h2 className="text-2xl">Let’s try another search.</h2><p className="mt-3 text-muted-foreground">Try “upload”, “dates”, or “refund”. You can also contact us for help.</p><button type="button" className="mt-4 min-h-11 px-4 font-medium text-primary underline underline-offset-4" onClick={() => { setQuery(""); setCategory("All topics"); }}>Show all answers</button></div>}
    </section>
  );
}
