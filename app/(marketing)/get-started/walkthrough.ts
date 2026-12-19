import { GUEST_URL } from "@/lib/app-downloads";
import { PLAN_ANSWER, REVENUE_ANSWER } from "@/lib/product-answers";

export type Audience = "guest" | "venues" | "advertisers";
type Step = {
  title: string;
  text: string;
  image: string;
  size: [width: number, height: number];
  alt: string;
  action?: [string, string];
};
type Topic = [id: string, title: string, answer: string];
type Guide = {
  label: string;
  title: string;
  steps: Step[];
  help: Record<string, Topic[]>;
};

const app = process.env.NEXT_PUBLIC_APP_URL || "https://app.piads.co";
const market = "https://market.piads.co";
const start = "/guides/start/";

export const guides: Record<Audience, Guide> = {
  guest: {
    label: "Rental hosts",
    title: "Welcome guests on your TV",
    steps: [
      {
        title: "Open PiAds Guest",
        text: "On your phone or laptop, continue with Apple, Google or your email. If you’re new, create an account, verify your email and name your organization if prompted.",
        image: start + "guest-login.jpg",
        size: [1280, 720],
        alt: "PiAds Guest sign-in with Apple, Google and email options",
        action: ["Open PiAds Guest", GUEST_URL],
      },
      {
        title: "Add your rental",
        text: "Choose “My own rental” for one home or “A portfolio” for multiple properties. Enter the first property’s name and bedroom count, then select Continue.",
        image: start + "guest-property.jpg",
        size: [1199, 985],
        alt: "Welcome to Guest with rental type, property name and bedrooms",
      },
      {
        title: "Set your stay hours",
        text: "Check the time zone for your workspace. Set your usual check-in and checkout times, then choose Create workspace.",
        image: start + "guest-hours.jpg",
        size: [1199, 985],
        alt: "Time zone and default check-in and checkout times for The Willow House",
      },
      {
        title: "Add a stay",
        text: "From Overview, choose Add stay. Select the property, enter the guest’s name and confirm the dates and times. The name stays private unless you set a TV greeting.",
        image: start + "guest-stay.jpg",
        size: [1199, 985],
        alt: "Add stay form for a sample reservation at The Willow House",
      },
      {
        title: "Pair your TV",
        text: "Open PiAds Player on the TV. On your phone, go to TV screens → Pair a TV in Guest. Check the property and room. If you imported an Airbnb listing, “Your rental” is selected. Select “Choose another design” to switch. Without a listing, pick one of four designs. If you previewed an address, you can also select “Use your rental”. Enter the eight characters shown on the TV and select Pair TV.",
        image: start + "guest-pair.jpg",
        size: [1199, 985],
        alt: "Pair a TV in Guest with four welcome designs and a pairing code field",
        action: ["Find the player for my TV", "#devices"],
      },
    ],
    help: {
      "guest-setup": [
        ["guest-sign-in", "Where do I go after verifying my email?", "If the sign-in page stays blank, reopen PiAds Guest in the same browser. Continue setup there with the account you just verified."],
        ["guest-name", "Will my guest’s name appear on the TV?", "Adding a stay records the name in Guest. Set the TV greeting separately if you’d like a personal welcome. Check the display before arrival."],
        ["guest-code", "Where do I enter the pairing code?", "Leave the player open on the TV. In PiAds Guest on a second device, choose TV screens → Pair a TV. Use the code on your own TV, even if the player mentions the main PiAds dashboard."],
        ["guest-guide", "How can I change the guide after pairing?", "Open Guest guides in PiAds Guest. Check that you’re editing the right property, then verify your updates on the paired TV."],
        ["guest-print", "Can I make a guide without a TV?", "Yes. The free welcome book builder lets you make a printable guide separately. You don’t need a paired screen."],
      ],
    },
  },
  venues: {
    label: "Venues",
    title: "Set up your first screen",
    steps: [
      {
        title: "Create a venue account",
        text: "Sign up for PiAds, verify your email and enter your business name, type and address. PiAds prepares your first screen and a starter playlist.",
        image: start + "venue-signup.jpg",
        size: [1265, 712],
        alt: "PiAds business account signup",
        action: ["Create a venue account", app + "/sign-up?role=venue_owner"],
      },
      {
        title: "Choose what plays",
        text: "Open Screens and select Play preview on your first screen. To replace the starter content, choose Assign media, pick an image, video or playlist, then select Assign to screen.",
        image: "/use-cases/restaurants/closeup.jpg",
        size: [1920, 1072],
        alt: "Example of a restaurant menu shown on a TV",
        action: ["Open Screens", app + "/venue/screens"],
      },
      {
        title: "Connect the display",
        text: "Open PiAds Player on the TV. In Screens, choose Connect to TV on the screen you prepared. Enter the code shown by your player, then check the display for your content.",
        image: "/guides/pairing.png",
        size: [1280, 720],
        alt: "Example of the pairing code shown by PiAds Player",
        action: ["Find the player for my TV", "#devices"],
      },
    ],
    help: {
      "venue-getting-started": [
        ["create-venue-account", "What do I need to create a venue?", "Use your work email and have your business name, category and street address ready. Check the address before you finish setup."],
        ["add-first-screen", "How do I connect another screen?", "In Screens, select Connect screen, give the display a recognizable name and enter its pairing code. For an existing screen, use Connect to TV."],
        ["device-setup", "Which players can I use?", "Choose your TV or browser in the player guides above. The iPhone and iPad app manages venue screens and playlists."],
      ],
      "venue-content": [
        ["upload-media", "How do I upload media?", "Open Media Library, choose Upload and select your files. Wait for processing to finish, then open Screens → Assign media."],
        ["create-playlists", "How do I build a playlist?", "Open Playlists, create a playlist and name it for the screen or occasion. Add media, arrange the order and preview it. Save, then assign it from Screens."],
        ["schedule-content", "How do I schedule content?", "In Schedules, choose the screens and playlist. Set the days and time range, check for overlaps on each display and save."],
        ["content-types", "What can I put on a screen?", "Assign an image, video or playlist. Open the playlist editor to browse other content types, including PDFs and live feeds."],
      ],
      "venue-earning": [
        ["enable-ads", "Where can I check my screen’s ad settings?", "Open Ads for your venue and check each screen’s plan and eligibility. Review the cost shown before changing your plan."],
        ["approve-advertisers", "Where can I check ad approvals?", "Open Ads and review the booking status for your venue. If a request needs your approval, open it to review the creative and dates."],
        ["how-payouts-work", "How do payouts work?", REVENUE_ANSWER],
        ["plans-and-billing", "What does each screen cost?", PLAN_ANSWER],
      ],
      "venue-advanced": [
        ["screen-zones", "How do I show multiple zones?", "Choose Layout on the screen, pick a layout and assign content to each zone. Preview the whole display before saving."],
        ["screen-overlays", "Can I add a clock, weather or QR code?", "Check the screen editor for available overlays. Preview the placement and check that it leaves key information visible."],
      ],
      "venue-troubleshooting": [
        ["screen-offline", "Why does my screen show as offline?", "Check power and internet on the TV, reopen the player and refresh Screens. Check Last seen before pairing again."],
        ["content-not-updating", "Why is my previous playlist still playing?", "Check the screen name, assigned media and current schedule. A scheduled playlist or active ad can temporarily take priority."],
        ["video-not-playing", "Why is my video buffering?", "Check whether processing has finished in Media Library. Preview the video, check the player’s network and test a shorter clip on the same device."],
      ],
    },
  },
  advertisers: {
    label: "Advertisers",
    title: "Book your first ad",
    steps: [
      {
        title: "Find a venue",
        text: "Search the map by business or location. Filter by Ready to book and open a listing to see the screens. Select Choose a week to check availability.",
        image: start + "venue-map.jpg",
        size: [1280, 720],
        alt: "Discover Ads map with venue listings and booking filters",
        action: ["Explore the map", market + "/discover"],
      },
      {
        title: "Check the price and airtime",
        text: "Choose your week, screens and time windows. Compare the weekly total, estimated plays and estimated airtime. Prices and availability in this example may change.",
        image: start + "market-week.jpg",
        size: [1199, 985],
        alt: "Week and screens showing time windows, weekly total, estimated plays and airtime",
      },
      {
        title: "Add your ad and check out",
        text: "Choose Book now and sign in when prompted. Upload an image or video or pick one from your library. Preview it, then choose Review & add. Add more venues or pay once for the cart. Follow each placement in Campaigns.",
        image: "/use-cases/retail-stores/partner-ad.jpg",
        size: [1920, 1072],
        alt: "Example of a finished ad in a retail store",
        action: ["Open Campaigns", market + "/dashboard?view=campaigns"],
      },
    ],
    help: {
      "advertiser-getting-started": [
        ["create-advertiser-account", "When do I need an account?", "You can browse the map and estimate a booking before signing up. When prompted, sign in or create an advertiser account to add your ad."],
        ["browse-venues", "Why can’t I book every venue?", "Some locations are listed before they accept ads. Use Ready to book to show venues with bookable screens."],
        ["understand-dayparts", "What is a time window or daypart?", "It’s a block of time, such as morning or evening, when your ad can rotate. Check the exact hours in the venue’s local time."],
      ],
      "advertiser-campaigns": [
        ["upload-creative", "How do I upload my ad?", "In Your ad, choose a supported image or video. Check the size and duration limits shown by the uploader and preview the file on each screen shape."],
        ["book-ad-slots", "How do I book more than one venue?", "Add the first placement to your cart, return to the map and repeat for the next venue. Check the dates and total for each placement before paying."],
        ["set-budget", "What does a spot cost?", "A spot buys a place in the rotation for a screen and time window. It can play many times. Change the screens or windows to compare the total and estimated plays."],
        ["creative-best-practices", "How do I design for a TV?", "Use large lettering, strong contrast and one clear offer. Check that the entire message fits each display and test any QR code from viewing distance."],
      ],
      "advertiser-managing": [
        ["track-campaigns", "Where can I track approvals?", "Open Campaigns and check each placement. Playback needs approval and an active booked time window."],
        ["view-reports", "Where can I see actual plays?", "Open Reports, choose the campaign and check your date range. Compare recorded plays with the estimate from checkout."],
        ["manage-creatives", "Can I reuse an ad?", "Find the image or video in Ad library. Choose it when adding your next placement and preview it for the new screens."],
        ["how-billing-works", "How does payment work?", "One payment covers the placements in your cart. Each placement has its own review status. If checkout is interrupted, check your bookings and receipt before trying again."],
      ],
      "advertiser-tips": [
        ["choose-venues", "Which venues should I choose?", "Start with where your customers spend time. Check the venue photos, location and screen placement before booking."],
        ["daypart-strategy", "Which time window should I try?", "Match the window to when customers can act. For a lunch special, try the hours just before lunch."],
        ["measure-roi", "How can I measure results?", "Use a unique offer code or landing page for each campaign. Compare redemptions and sales with your spend."],
        ["common-mistakes", "What should I check before paying?", "Confirm each location, local time, date and screen orientation. Test your links and check the total for the whole cart."],
      ],
    },
  },
};
