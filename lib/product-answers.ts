// Shared public facts: keep visible answers, structured data, and llms.txt aligned.
// Reviewed against CMS signup/setup and billing components on this date.
export const PRODUCT_REVIEWED_AT = "2026-12-28";

export const PRODUCT_SUMMARY =
  "PiAds is cloud digital signage software for guest welcome screens and business displays. Hosts, property managers, and local businesses use one dashboard to manage welcome messages, house guides, images, videos, playlists, and schedules. An optional marketplace lets advertisers book available venue screens.";

export const VENUE_PLANS = [
  {
    title: "Ad-supported",
    price: "$0",
    term: "per screen per month",
    body: "Make your screen available for local ads and keep 70% of cleared ad revenue. Your screen stays free even in months with no bookings.",
    features: ["Your content plays between ads", "No minimum ad revenue or monthly fee"],
  },
  {
    title: "Ad-free",
    price: "$10",
    term: "per screen per month",
    body: "Show only your own content. Choose the screens you want to pay for in Screen plan and confirm the monthly total at checkout.",
    features: ["No marketplace ads on selected screens", "Keep other eligible screens free"],
  },
];

export const PLAN_ANSWER =
  "Eligible venue screens are free with marketplace ads, even if no one books an ad. You keep 70% of cleared ad revenue. Prefer your own content only? Choose ad-free for $10 per screen per month.";

export const LISTING_ANSWER =
  "For a new venue, confirm your public address, business hours and time zone. Confirm that customers can see the screen and accept the marketplace terms. Once you pair the screen and playback starts, PiAds automatically lists eligible screens at its standard rates.";

export const APPROVAL_ANSWER =
  "Marketplace ads run during scheduled windows alongside your own programming. Review requests yourself or turn on Instant Book for automatic approval.";

export const REVENUE_ANSWER =
  "Venues keep 70% of cleared ad revenue and PiAds retains 30%. A cleared $100 booking means $70 for the venue and $30 for PiAds. Earnings depend on advertiser demand and campaign delivery. Bookings and income are not guaranteed.";

export const ADVERTISER_PRICE_ANSWER =
  "Your booking total depends on the screens, dates, time windows, and number of ad spots you select. There is no fixed weekly PiAds advertising package. Review the exact total before paying. Availability and venue approval apply.";

export const SETUP_ANSWER =
  "Create your account, then enter your space name, type, and address. PiAds prepares your first screen and starter playlist. On the Screens page, customize your content, use Play preview to check it in the dashboard, and choose Connect to TV to pair the prepared screen using the code on your player.";

export const DEVICE_ANSWER =
  "PiAds has player options for compatible Apple TV, Fire TV, Android TV and Google TV devices, Raspberry Pi, and web browsers. The iPhone and iPad app manages your screens and content. Check the device guide and app-store compatibility before buying hardware; playback depends on the device and content.";

export const PRODUCT_FAQS = [
  {
    question: "What is PiAds?",
    answer: PRODUCT_SUMMARY,
    href: "/about",
    linkLabel: "Meet PiAds",
  },
  {
    question: "Can I use PiAds for my Airbnb or vacation rental?",
    answer:
      "Yes. Use guest welcome screens to share Wi-Fi details, house notes, checkout instructions, and local recommendations on a compatible TV. You manage the content in PiAds; having a guest welcome screen does not require an Airbnb account connection.",
    href: "/digital-signage-for/short-term-rentals",
    linkLabel: "Explore guest welcome screens",
  },
  {
    question: "Is PiAds free, and do I have to show ads?",
    answer: PLAN_ANSWER,
    href: "/pricing",
    linkLabel: "See plans and pricing",
  },
  {
    question: "How do I set up my first screen?",
    answer: SETUP_ANSWER,
    href: "/get-started",
    linkLabel: "Read the setup guide",
  },
  {
    question: "Will PiAds work with the TV I already have?",
    answer: DEVICE_ANSWER,
    href: "/devices",
    linkLabel: "Check supported devices",
  },
  {
    question: "Can guests still watch their usual shows?",
    answer:
      "Yes. On supported TV devices, guests can exit the PiAds player and use their usual streaming apps. Their streaming subscriptions and device controls still apply. PiAds content returns when the player is reopened.",
  },
  {
    question: "Can I manage several properties or venues?",
    answer:
      "Yes. Manage screens across your venues from one account. Give each property or business its own content and schedules, and check screen status from the dashboard. Screen charges and Partner eligibility apply per screen.",
  },
  {
    question: "Who decides which ads appear?",
    answer: APPROVAL_ANSWER,
    href: "/digital-signage-ad-revenue",
    linkLabel: "Understand ad controls",
  },
  {
    question: "How much does advertising on PiAds cost?",
    answer: ADVERTISER_PRICE_ANSWER,
    href: "/pricing",
    linkLabel: "Understand advertising prices",
  },
  {
    question: "How much can I earn from ads?",
    answer: REVENUE_ANSWER,
    href: "/pricing",
    linkLabel: "See the revenue split",
  },
  {
    question: "What happens if the internet drops?",
    answer:
      "Players with offline caching can continue showing content already downloaded. New content, live websites, and remote updates need an internet connection. Browser playback and individual devices have different limits; test your chosen setup before relying on it.",
  },
];
