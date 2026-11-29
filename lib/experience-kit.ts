/** Original PiAds starter kits. Sample businesses, prices and offers are illustrative. */
export type KitRow = { title: string; detail: string; note: string };
export type KitContent = {
  business: string;
  location: string;
  heading: string;
  footer: string;
  rows: KitRow[];
  featureTitle: string;
  featureBody: string;
  featureDetail: string;
  welcomeTitle: string;
  notes: string[];
  qrLabel: string;
  url: string;
};
export type KitDefinition = {
  title: string;
  description: string;
  outcome: string;
  photo: string;
  slides: [string, string, string];
  rowLabels: [string, string, string];
  themes: [string, string, string];
  colors: [string, string, string];
  content: KitContent;
};
export const EXPERIENCE_KITS: Record<string, KitDefinition> = {
  "cafes-coffee-shops": {
    title: "The neighborhood café kit",
    description:
      "A considered menu, a daily-special feature, and a counter welcome with your own ordering link. One look, from the TV to the table.",
    outcome:
      "A menu, daily special and QR counter sign, ready for your screen and printer.",
    photo: "/guest-demo/cafe.jpg",
    slides: ["The menu", "Daily special", "At the counter"],
    rowLabels: ["Drink or food", "Price", "Description"],
    themes: ["Espresso", "Matcha", "Oat milk"],
    colors: ["#493b30", "#435a43", "#735b47"],
    content: {
      business: "Sunday Coffee",
      location: "YOUR NEIGHBORHOOD, YOUR DAILY RITUAL",
      heading: "Good mornings,\ngreat coffee.",
      footer: "Please tell our team about any food allergies.",
      rows: [
        {
          title: "Flat white",
          detail: "$4.50",
          note: "Double espresso · silky steamed milk",
        },
        {
          title: "Maple oat latte",
          detail: "$5.50",
          note: "Maple sweetness · oat milk",
        },
        {
          title: "Cold brew",
          detail: "$4.50",
          note: "Slow steeped · served over ice",
        },
        {
          title: "Matcha latte",
          detail: "$5.00",
          note: "Ceremonial matcha · your choice of milk",
        },
        {
          title: "Butter croissant",
          detail: "$3.75",
          note: "Flaky layers · baked this morning",
        },
        {
          title: "Sourdough toast",
          detail: "$7.50",
          note: "Avocado · lemon · chili flakes",
        },
      ],
      featureTitle: "Your new\nmorning ritual.",
      featureBody:
        "A maple oat latte, a warm croissant, and a little time to yourself.",
      featureDetail: "Coffee + pastry · $8",
      welcomeTitle: "Stay a little longer.",
      notes: [
        "Order at the counter. We’ll take care of the rest.",
        "Ask us for the Wi-Fi details.",
        "Bring your own cup? Let our team know.",
      ],
      qrLabel: "Order ahead",
      url: "",
    },
  },
  restaurants: {
    title: "The neighborhood kitchen kit",
    description:
      "A complete six-dish menu, a signature-dish feature, and a table card for reservations or ordering. Designed to feel as good as your food.",
    outcome:
      "A dining menu, signature-dish feature and QR table sign for print and TV.",
    photo: "/guest-demo/restaurant.jpg",
    slides: ["The menu", "House special", "At the table"],
    rowLabels: ["Dish", "Price", "Ingredients or description"],
    themes: ["Terracotta", "Olive", "Midnight"],
    colors: ["#874930", "#4b563d", "#283c45"],
    content: {
      business: "The Sunday Table",
      location: "GOOD FOOD. GOOD COMPANY.",
      heading: "A seat at\nour table.",
      footer: "Please tell your server about any food allergies.",
      rows: [
        {
          title: "Burrata & tomatoes",
          detail: "$12",
          note: "Basil · olive oil · grilled sourdough",
        },
        {
          title: "Margherita pizza",
          detail: "$14",
          note: "Tomato · mozzarella · fresh basil",
        },
        {
          title: "Roasted veggie bowl",
          detail: "$12",
          note: "Seasonal vegetables · grains · tahini",
        },
        {
          title: "House burger",
          detail: "$16",
          note: "Cheddar · house sauce · fries",
        },
        {
          title: "Lemon chicken",
          detail: "$19",
          note: "Roast potatoes · garden greens",
        },
        {
          title: "Chocolate mousse",
          detail: "$8",
          note: "Dark chocolate · whipped cream",
        },
      ],
      featureTitle: "Meet your\nnew favorite.",
      featureBody:
        "Our wood-fired margherita. Simple ingredients, a slow-made dough, and a very warm welcome.",
      featureDetail: "House special · $14",
      welcomeTitle: "Make an evening of it.",
      notes: [
        "Your server can help with dietary questions.",
        "Celebrating something? Let our team know.",
        "Ask about reservations for your next visit.",
      ],
      qrLabel: "Book a table",
      url: "",
    },
  },
  "gyms-fitness-studios": {
    title: "The studio welcome kit",
    description:
      "A weekly class schedule, an introductory-offer screen, and a first-visit guide. Help new members know where to go, what to bring, and how to book.",
    outcome:
      "A weekly schedule, introduction offer and first-visit guide with a booking QR.",
    photo: "/guest-demo/coast.jpg",
    slides: ["This week", "First class", "Your first visit"],
    rowLabels: ["Class", "Day & time", "Instructor or level"],
    themes: ["Sage", "Ink", "Clay"],
    colors: ["#3f5146", "#303f50", "#765947"],
    content: {
      business: "FORM Movement Studio",
      location: "MOVE WELL. FEEL AT HOME.",
      heading: "Your week,\nin motion.",
      footer: "Book ahead to reserve your place. Schedule subject to change.",
      rows: [
        {
          title: "Strength foundations",
          detail: "Mon · 7 AM",
          note: "Jamie · all levels",
        },
        {
          title: "Pilates flow",
          detail: "Tue · 12 PM",
          note: "Alex · beginner friendly",
        },
        {
          title: "Slow flow yoga",
          detail: "Wed · 6 PM",
          note: "Sam · all levels",
        },
        {
          title: "Reformer essentials",
          detail: "Thu · 9 AM",
          note: "Alex · introduction",
        },
        {
          title: "Full-body strength",
          detail: "Fri · 7 AM",
          note: "Jamie · all levels",
        },
        {
          title: "Weekend reset",
          detail: "Sat · 10 AM",
          note: "Sam · stretch & mobility",
        },
      ],
      featureTitle: "Your first step.\nA fresh start.",
      featureBody:
        "Try a class, meet your instructor, and find the movement that feels right for you.",
      featureDetail: "New member introduction · $15",
      welcomeTitle: "Your first visit, made easy.",
      notes: [
        "Arrive 10 minutes early to meet your instructor.",
        "Bring water and comfortable clothes.",
        "Check in at reception. We’ll show you around.",
      ],
      qrLabel: "Book your class",
      url: "",
    },
  },
  "salons-barbershops": {
    title: "The salon service kit",
    description:
      "A service menu with appointment lengths, a signature-treatment feature, and a booking card. Give your reception and mirrors the same thoughtful finish.",
    outcome:
      "A service menu, treatment feature and booking sign with visit information.",
    photo: "/use-cases/salons-barbershops/wide.jpg",
    slides: ["Services", "The signature", "Your next visit"],
    rowLabels: ["Service", "Starting price", "Duration or description"],
    themes: ["Rosewood", "Linen", "Forest"],
    colors: ["#705159", "#75634f", "#354c40"],
    content: {
      business: "Studio Sunday",
      location: "A LITTLE TIME, JUST FOR YOU.",
      heading: "The service\nedit.",
      footer: "Starting prices shown. Your stylist will confirm your quote.",
      rows: [
        {
          title: "Cut & finish",
          detail: "From $45",
          note: "45 min · a fresh shape & style",
        },
        {
          title: "Signature blowout",
          detail: "From $35",
          note: "30 min · wash, dry & finish",
        },
        {
          title: "Color refresh",
          detail: "From $80",
          note: "90 min · consultation included",
        },
        {
          title: "Gloss & shine",
          detail: "From $40",
          note: "30 min · a polished finish",
        },
        {
          title: "Conditioning ritual",
          detail: "From $25",
          note: "20 min · add to your appointment",
        },
        {
          title: "Barber cut",
          detail: "From $30",
          note: "30 min · precision cut & style",
        },
      ],
      featureTitle: "A little\nextra care.",
      featureBody:
        "Make room for our conditioning ritual at your next appointment. Ask your stylist what suits your hair.",
      featureDetail: "The conditioning ritual · from $25",
      welcomeTitle: "See you again soon.",
      notes: [
        "Book ahead for your preferred stylist and time.",
        "Bring an inspiration photo to your consultation.",
        "Need to change a visit? Contact the salon directly.",
      ],
      qrLabel: "Book your next visit",
      url: "",
    },
  },
  "retail-stores": {
    title: "The shop launch kit",
    description:
      "A new-arrivals edit, a collection spotlight, and a shop-and-follow counter sign. Create a consistent window display, printed lookbook, and social post.",
    outcome: "A product edit, collection spotlight and shop/follow QR sign.",
    photo: "/use-cases/retail-stores/wide.jpg",
    slides: ["The collection", "In the spotlight", "Shop & connect"],
    rowLabels: ["Product", "Price", "Material or short detail"],
    themes: ["Gallery", "Sand", "Indigo"],
    colors: ["#34453e", "#73624f", "#3f4b69"],
    content: {
      business: "The Local Edit",
      location: "CONSIDERED FINDS. EVERYDAY FAVORITES.",
      heading: "Good things,\nfound here.",
      footer: "Ask our team about availability and gift options.",
      rows: [
        {
          title: "Everyday tote",
          detail: "$24",
          note: "Natural cotton · made for daily life",
        },
        {
          title: "Ceramic mug",
          detail: "$18",
          note: "Soft glaze · your morning companion",
        },
        {
          title: "Linen notebook",
          detail: "$16",
          note: "Blank pages · big ideas",
        },
        {
          title: "Amber candle",
          detail: "$28",
          note: "Warm notes · a quiet evening",
        },
        {
          title: "Woven throw",
          detail: "$48",
          note: "Soft texture · an easy layer",
        },
        {
          title: "Little gift set",
          detail: "$32",
          note: "Thoughtful favorites · ready to give",
        },
      ],
      featureTitle: "Small finds.\nBig feelings.",
      featureBody:
        "Meet our weekend collection: thoughtful gifts and everyday pieces you’ll reach for again and again.",
      featureDetail: "The weekend collection · now in store",
      welcomeTitle: "Keep in touch.",
      notes: [
        "Ask us for help finding a thoughtful gift.",
        "Check with our team for our returns policy.",
        "Discover new arrivals online between visits.",
      ],
      qrLabel: "Explore our shop",
      url: "",
    },
  },
  "medical-dental-offices": {
    title: "The calm reception kit",
    description:
      "A visitor information board, a practice welcome, and a take-home appointment card. Clear directions and a reassuring first impression, without patient details.",
    outcome:
      "A reception board, practice welcome and printable visit-information sign.",
    photo: "/use-cases/medical-dental-offices/wide.jpg",
    slides: ["At reception", "Our welcome", "Plan your visit"],
    rowLabels: ["Visitor information", "Short label", "Helpful detail"],
    themes: ["Eucalyptus", "Coastal", "Warm white"],
    colors: ["#395c54", "#3c596c", "#746650"],
    content: {
      business: "Willow Family Practice",
      location: "WELCOME TO YOUR NEIGHBORHOOD PRACTICE",
      heading: "A calmer\nstart to your visit.",
      footer:
        "General visitor information only. Please speak to our team for help.",
      rows: [
        {
          title: "Check in",
          detail: "Reception",
          note: "Please let our team know you’ve arrived.",
        },
        {
          title: "Your details",
          detail: "Keep current",
          note: "Tell reception if your contact details changed.",
        },
        {
          title: "Forms",
          detail: "Need a hand?",
          note: "Our team can help with paperwork.",
        },
        {
          title: "Accessibility",
          detail: "Ask us",
          note: "Let us know how we can help with your visit.",
        },
        {
          title: "Next appointment",
          detail: "Before you go",
          note: "Speak with reception to arrange your next visit.",
        },
        {
          title: "Questions",
          detail: "We’re here",
          note: "Please ask our front-desk team.",
        },
      ],
      featureTitle: "You’re in\na welcoming place.",
      featureBody:
        "Take a seat and make yourself comfortable. Our front-desk team is here to help you find your way.",
      featureDetail: "A thoughtful welcome, every visit.",
      welcomeTitle: "Before your next visit.",
      notes: [
        "Confirm your appointment date and time with reception.",
        "Ask which documents to bring to your appointment.",
        "Contact the practice directly if your plans change.",
      ],
      qrLabel: "Visit our website",
      url: "",
    },
  },
};
export function experienceKit(slug: string) {
  return Object.prototype.hasOwnProperty.call(EXPERIENCE_KITS, slug)
    ? EXPERIENCE_KITS[slug]
    : undefined;
}
export function safeKitUrl(value: string) {
  try {
    const url = new URL(value.trim());
    return ["https:", "http:"].includes(url.protocol) &&
      !!url.hostname &&
      !url.username &&
      !url.password
      ? url.href
      : "";
  } catch {
    return "";
  }
}
