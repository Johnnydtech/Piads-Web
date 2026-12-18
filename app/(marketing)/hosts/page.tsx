import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { SignupLink } from "@/components/signup-link";
import { Button } from "@/components/ui/button";
import { JsonLd, graph, faqPage, breadcrumbs } from "@/components/seo/json-ld";
import {
  PLAN_ANSWER,
  APPROVAL_ANSWER,
  REVENUE_ANSWER,
  DEVICE_ANSWER,
} from "@/lib/product-answers";

// Campaign landing page for Airbnb hosts and short-term rental managers in the
// DC, Northern Virginia, and suburban Maryland area. Outreach emails link here.
// Keep claims to the shared product answers: no earnings promises.

const BOOKING_URL = "https://meetings-na2.hubspot.com/yohannes-woldegerima";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://app.piads.co";
const img = (name: string) => `/use-cases/short-term-rentals/${name}.jpg`;

export const metadata = {
  title: "Guest Welcome Screens for DC-Area Airbnb Hosts | PiAds",
  description:
    "Turn the TV in your DC, Northern Virginia, or Maryland rental into a guest welcome screen with Wi-Fi, house rules, checkout time, and local picks. Free on the Partner plan; you keep 70% of cleared ad revenue.",
  alternates: { canonical: "/hosts" },
  openGraph: {
    title: "Guest welcome screens for DC-area Airbnb hosts",
    description:
      "Wi-Fi, house rules, checkout, and local picks on the TV your guests already turn on. Built in Arlington, VA.",
    url: "/hosts",
    images: [{ url: img("hero"), width: 1600, height: 900, alt: "Guests greeted by a welcome screen on a rental TV" }],
  },
};

const screens = [
  {
    title: "A welcome by name",
    body: "Guests walk in and the TV greets them, with the Wi-Fi QR code right there. No laminated card and no late-night text asking for the password.",
    image: img("closeup"),
    alt: "Rental welcome screen with the guests' names, a Wi-Fi QR code, and local recommendations",
  },
  {
    title: "House rules and checkout",
    body: "Quiet hours, trash day, parking, and checkout time, answered on screen before anyone has to ask you.",
    image: img("house-rules"),
    alt: "Rental screen with house notes: Wi-Fi QR code, quiet hours, trash day, and checkout",
  },
  {
    title: "Your local picks",
    body: "The coffee spot that opens early, your go-to Ethiopian place, the closest Metro stop. Your recommendations, rotating on the screen.",
    image: img("local-picks"),
    alt: "Rental screen rotating the host's favorite nearby spots",
  },
];

const paths = [
  {
    label: "One or two units",
    title: "A better stay with fewer messages",
    body: "For a single listing, the win is guest experience: fewer repeat questions, a stronger first impression, and a turnover update that takes a minute from your phone. Ad income from one unit is usually small, so we won't pitch it as a revenue line.",
  },
  {
    label: "Property managers",
    title: "One dashboard for every unit",
    body: "Run every property's screen from one account, push a change to all of them at once, and check which screens are online. If you open ad slots, local restaurants, tours, and services can book them across your portfolio. You approve each one and keep 70% of cleared revenue.",
  },
];

const faqs = [
  { question: "What does it cost?", answer: PLAN_ANSWER },
  { question: "Do I have to show ads?", answer: APPROVAL_ANSWER },
  { question: "How much can I earn?", answer: REVENUE_ANSWER },
  { question: "What hardware do I need?", answer: DEVICE_ANSWER },
  {
    question: "Do you work with hosts outside the DC area?",
    answer:
      "Yes. PiAds works anywhere your TV has internet. We're based in Arlington, so DC, Northern Virginia, and Maryland hosts can also get a hand with setup on a quick call.",
  },
];

export default function HostsPage() {
  return (
    <div>
      <JsonLd
        data={graph(
          faqPage(faqs),
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "For hosts", path: "/hosts" },
          ]),
        )}
      />

      <section className="container grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            For Airbnb hosts in DC, Northern Virginia &amp; Maryland
          </p>
          <h1 className="mb-6 font-display text-5xl md:text-6xl">
            Your rental&rsquo;s TV, greeting every guest.
          </h1>
          <p className="text-lg text-muted-foreground">
            PiAds turns the TV already in your unit into a welcome screen: the
            guest&rsquo;s name, the Wi-Fi QR code, house rules, checkout time,
            and your favorite spots nearby. Update it from your phone between
            stays.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <SignupLink href={`${APP_URL}/sign-up?role=venue_owner`}>
                Set up my welcome screen <ArrowRight className="ml-2 h-4 w-4" />
              </SignupLink>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
                <CalendarCheck className="mr-2 h-4 w-4" /> Book a 15-minute call
              </a>
            </Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Free on the Partner plan. 14-day trial with no ads required.
          </p>
        </div>
        <Image
          src={img("hero")}
          alt="Guests arriving at a short-term rental greeted by a welcome screen on the living-room TV"
          width={1600}
          height={900}
          priority
          className="rounded-3xl border object-cover"
        />
      </section>

      <section className="bg-secondary/50 py-16">
        <div className="container">
          <h2 className="mb-8 font-display text-4xl">What your guests see.</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {screens.map((s) => (
              <article key={s.title} className="overflow-hidden rounded-3xl border bg-white">
                <Image src={s.image} alt={s.alt} width={800} height={450} className="w-full object-cover" />
                <div className="p-6">
                  <h3 className="text-xl font-semibold">{s.title}</h3>
                  <p className="mt-3 text-muted-foreground">{s.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-16">
        <h2 className="mb-8 font-display text-4xl">Built for how you host.</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {paths.map((p) => (
            <article key={p.title} className="rounded-3xl border bg-white p-7">
              <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">{p.label}</p>
              <h3 className="mt-3 text-2xl font-semibold">{p.title}</h3>
              <p className="mt-4 text-muted-foreground">{p.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-secondary/50 py-16">
        <div className="container max-w-4xl">
          <h2 className="mb-6 font-display text-4xl">Live in an afternoon.</h2>
          <ol className="space-y-4 text-lg">
            <li><strong>1. Plug in.</strong> Install the PiAds Player on a Fire TV Stick, Android TV, or Google TV, or open it in the TV&rsquo;s browser.</li>
            <li><strong>2. Fill in your welcome.</strong> Wi-Fi, house notes, checkout time, and local picks, with a live preview as you type.</li>
            <li><strong>3. Update per guest.</strong> Change the name and dates from your phone on turnover day.</li>
          </ol>
          <Link className="mt-7 inline-block font-semibold underline" href="/digital-signage-for/short-term-rentals">
            See everything PiAds does for rentals
          </Link>
        </div>
      </section>

      <section className="container max-w-4xl py-16">
        <h2 className="mb-8 font-display text-4xl">Questions hosts ask.</h2>
        <div className="divide-y rounded-3xl border bg-white px-6 md:px-9">
          {faqs.map(({ question, answer }) => (
            <div key={question} className="py-6">
              <h3 className="text-lg font-semibold">{question}</h3>
              <p className="mt-3 text-muted-foreground">{answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container max-w-4xl pb-24 text-center">
        <h2 className="font-display text-4xl">We&rsquo;re local. Let&rsquo;s set yours up.</h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          PiAds is based in Arlington, VA. Book a quick call and we&rsquo;ll walk
          through your first screen together, or start on your own now.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button size="lg" asChild>
            <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
              <CalendarCheck className="mr-2 h-4 w-4" /> Book a 15-minute call
            </a>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <SignupLink href={`${APP_URL}/sign-up?role=venue_owner`}>
              Start free <ArrowRight className="ml-2 h-4 w-4" />
            </SignupLink>
          </Button>
        </div>
      </section>
    </div>
  );
}
