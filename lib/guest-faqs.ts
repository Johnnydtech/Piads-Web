// Keep the rental landing pages and their structured data in sync.
import { DEVICE_ANSWER } from "./product-answers";

export const GUEST_FAQS = [
  {
    question: "How can my properties earn from local businesses?",
    answer: "The sponsorship pilot lets a business pay for a labeled recommendation in an eligible rental’s guide. You review the placement for that property. Earnings depend on approved bookings and verified TV delivery. A phone scan doesn’t count as another paid TV play.",
    href: "/contact",
    linkLabel: "Ask about pilot availability",
  },
  {
    question: "How do I describe local perks in my listing?",
    answer: "Name the benefit and any purchase required. For example, “Stay with us and get a free coffee with breakfast at the neighborhood bakery.” Confirm the offer covers the guest’s dates before promising it. If offers change, try “Check the TV guide when you arrive for current guest discounts at nearby businesses.” Keep the code in the guest guide.",
    href: "/airbnb-welcome-book-generator/guest-demo?style=forest#guest-offer",
    linkLabel: "See the sample bakery offer",
  },
  {
    question: "Can I use the guest guide without sponsors?",
    answer: "Yes. Local sponsorships are optional and off by default. Guests can still open the guide, find Wi-Fi and see your own recommendations. Guest Welcome screens are excluded from programmatic ads.",
    href: "/pricing",
    linkLabel: "Explore screen plans",
  },
  {
    question: "Can I manage multiple rentals?",
    answer: "Choose A portfolio when setting up PiAds Guest. Add each property, then pair each TV with its property and room. Property managers can review arrivals, reservations and screen status in one workspace.",
    href: "/get-started#guest",
    linkLabel: "See the Guest walkthrough",
  },
  {
    question: "What happens when guests scan the TV code?",
    answer: "One scan opens the remote in your phone’s browser. In this demo, tap Home, Guides, Wi-Fi or Nearby to change the TV preview. The Wi-Fi details and bakery offer are examples. Guests confirm joining a network in their phone settings.",
    href: "/airbnb-welcome-book-generator/guest-demo?style=clay",
    linkLabel: "Try the guest experience",
  },
  {
    question: "Do I need an Airbnb connection?",
    answer: "No. Add stays in PiAds Guest or import unavailable nights from an iCalendar file. Set a TV greeting separately if you want to welcome a guest by name.",
  },
  {
    question: "Can guests use Netflix and other streaming apps?",
    answer: "You can choose streaming shortcuts for your welcome screen. Guests use their own accounts. Services and playback depend on the device, browser and subscription.",
  },
  {
    question: "Will PiAds work with the TVs I have?",
    answer: DEVICE_ANSWER,
    href: "/get-started#devices",
    linkLabel: "Find your player",
  },
  {
    question: "Can I try the guide before pairing a TV?",
    answer: "Yes. Enter your rental address or a supported Airbnb link to preview the TV and phone guide with nearby recommendations. You only need an account when you’re ready to connect a TV.",
    href: "/#start-guide",
    linkLabel: "Preview my TV",
  },
];
