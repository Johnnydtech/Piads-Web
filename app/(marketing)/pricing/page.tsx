import { PLAN_ANSWER, VENUE_PLANS, LISTING_ANSWER, REVENUE_ANSWER, ADVERTISER_PRICE_ANSWER } from "@/lib/product-answers"

import { SignupLink } from "@/components/signup-link";
import { JsonLd, graph, faqPage, breadcrumbs } from "@/components/seo/json-ld"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CircleDollarSign,
  HandCoins,
  ShieldCheck,
  Store,
} from "lucide-react"

import { Button } from "@/components/ui/button"

export const metadata = {
  alternates: { canonical: "/pricing" },
  title: "Venue Pricing | Free With Ads or $10 per Screen per Month",
  description: PLAN_ANSWER,
}

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://app.piads.co"

const advertiserFeatures = [
  "Browse local venue inventory",
  "Book by location and daypart",
  "Upload and reuse creative",
  "Track campaign delivery",
  "See QR engagement",
  "No enterprise minimums",
]

const faqs = [
  { question: "How much does advertising cost?", answer: ADVERTISER_PRICE_ANSWER },
  { question: "What happens if nobody books an ad?", answer: PLAN_ANSWER },
  { question: "How does my screen get listed?", answer: LISTING_ANSWER },
  { question: "Can I pay for just one screen?", answer: VENUE_PLANS[1].body },
  {
    question: "Does this change my existing plan or Guest TV?",
    answer: "Existing subscriptions keep their current terms. Dedicated Guest TVs have separate host and sponsorship arrangements.",
  },
  {
    question: "Can I reject an ad?",
    answer: "Yes. Review bookings yourself and decline those that do not fit your venue, or enable optional Instant Book for automatic approval. You control your ad availability and content guidelines.",
  },
  {
    question: "How does the 70% share work?",
    answer: REVENUE_ANSWER,
  },
  {
    question: "Is ad revenue guaranteed?",
    answer: "No. Earnings depend on advertiser demand, your location, audience, available inventory, and the campaigns you approve.",
  },
  {
    question: "Do I need special hardware?",
    answer: "No proprietary player is required. PiAds supports common options including Fire TV, a web browser, Android, and Raspberry Pi, so you can usually use hardware you already own.",
  },
]

export default function PricingPage() {
  return (
    <div className="bg-background">
      <JsonLd data={graph(faqPage(faqs), breadcrumbs([{ name: "Home", path: "/" }, { name: "Pricing", path: "/pricing" }]))} />
      <section className="relative overflow-hidden pb-10 pt-32 text-center md:pb-14 md:pt-40">
        <div className="absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(circle_at_50%_0%,rgba(215,241,113,0.48),transparent_60%)]" />
        <div className="container relative max-w-4xl">
          <span className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue/20 bg-blue/5 px-4 py-2 text-sm font-semibold text-blue">
            <HandCoins className="h-4 w-4" /> Pricing that works for your venue
          </span>
          <h1 className="font-display text-5xl font-bold leading-[1] tracking-[-0.045em] text-gray-950 md:text-7xl">One plan per screen.</h1>
          <p className="mx-auto mt-7 max-w-2xl text-xl leading-relaxed text-gray-600">{PLAN_ANSWER}</p>
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className="container max-w-6xl">
          <div className="grid gap-5 md:grid-cols-2">
            {VENUE_PLANS.map((plan, index) => (
              <article key={plan.title} className={`flex flex-col rounded-[30px] border p-7 md:p-10 ${index === 0 ? "border-[#153b31] bg-[#153b31] text-white" : "border-gray-200 bg-white text-gray-950"}`}>
                <h2 className="text-2xl font-semibold">{plan.title}</h2>
                <p className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="font-display text-7xl font-bold tracking-tight">{plan.price}</span>
                  <span className="opacity-80">{plan.term}</span>
                </p>
                <p className="mt-6 grow text-lg leading-relaxed">{plan.body}</p>
                <ul className="my-7 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <Check aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />{feature}
                    </li>
                  ))}
                </ul>
                {index === 0 ? (
                  <Button className="h-14 rounded-xl bg-[#d7f171] text-base font-semibold text-gray-950 hover:bg-[#e5fa9a]" asChild>
                    <SignupLink href={`${APP_URL}/sign-up?role=venue_owner`}>Start free <ArrowRight className="ml-2 h-5 w-5" /></SignupLink>
                  </Button>
                ) : (
                  <Button className="h-14 rounded-xl bg-[#153b31] text-base font-semibold text-white hover:bg-[#205342]" asChild>
                    <a href={`${APP_URL}/venue/settings?tab=billing`}>Manage screen plan <ArrowRight className="ml-2 h-5 w-5" /></a>
                  </Button>
                )}
              </article>
            ))}
          </div>
          <div className="mx-auto mt-10 max-w-3xl text-center">
            <h2 className="text-xl font-semibold">How your free screen gets listed</h2>
            <p className="mt-3 leading-relaxed text-gray-600">{LISTING_ANSWER}</p>
          </div>
        </div>
      </section>

      <section className="bg-[#EFEDE7] py-24 md:py-32">
        <div className="container max-w-6xl">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <div>
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-blue">Transparent by design</p>
              <h2 className="font-display text-4xl font-bold tracking-tight text-gray-950 md:text-5xl">You keep the bigger piece.</h2>
              <p className="mt-5 text-lg leading-relaxed text-gray-600">PiAds funds the signage platform through its share of marketplace bookings. Your venue keeps 70% because your location, audience, and screen make the campaign valuable.</p>
              <div className="mt-8 space-y-4">
                {["You manage your own content", "See your available ad windows", "Choose manual or automatic approval", "Track recorded plays and payouts"].map((item) => (
                  <div key={item} className="flex items-center gap-3 font-medium text-gray-800"><BadgeCheck className="h-5 w-5 text-blue" />{item}</div>
                ))}
              </div>
            </div>

            <div className="rounded-[30px] border border-gray-200 bg-white p-8 shadow-sm md:p-10">
              <div className="mb-8 flex items-center justify-between"><div><p className="text-sm font-medium text-gray-500">Example cleared booking</p><p className="mt-1 text-4xl font-bold text-gray-950">$100</p></div><CircleDollarSign className="h-10 w-10 text-blue" /></div>
              <div className="h-4 overflow-hidden rounded-full bg-gray-100"><div className="h-full w-[70%] rounded-full bg-blue" /></div>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-blue/5 p-5"><p className="text-sm text-gray-500">Your venue · 70%</p><p className="mt-1 text-3xl font-bold text-blue">$70</p></div>
                <div className="rounded-2xl bg-gray-100 p-5"><p className="text-sm text-gray-500">PiAds · 30%</p><p className="mt-1 text-3xl font-bold text-gray-700">$30</p></div>
              </div>
              <p className="mt-6 text-sm leading-relaxed text-gray-500">Illustrative only. Ad fill and revenue vary with demand, venue traffic, available slots, and campaign approvals.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 md:py-32">
        <div className="container max-w-6xl">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <span className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal/10 text-teal"><Store className="h-6 w-6" /></span>
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-teal">For advertisers</p>
              <h2 className="font-display text-4xl font-bold tracking-tight text-gray-950 md:text-5xl">Reach real customers in the places they visit.</h2>
              <p className="mt-5 text-lg leading-relaxed text-gray-600">{ADVERTISER_PRICE_ANSWER}</p>
              <Button className="mt-8 h-12 rounded-xl bg-gray-950 px-7 font-semibold hover:bg-gray-800" asChild><Link href={`${APP_URL}/sign-up?role=advertiser`}>Browse venues <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {advertiserFeatures.map((feature) => (
                <div key={feature} className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white p-5"><Check className="mt-0.5 h-5 w-5 shrink-0 text-teal" /><span className="font-medium text-gray-800">{feature}</span></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#EFEDE7] py-24 md:py-32">
        <div className="container max-w-4xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-blue">The details</p>
            <h2 className="font-display text-4xl font-bold tracking-tight text-gray-950 md:text-5xl">Questions, answered plainly.</h2>
          </div>
          <div className="divide-y divide-gray-200 rounded-[28px] border border-gray-200 bg-white px-6 md:px-9">
            {faqs.map((faq) => (
              <div key={faq.question} className="py-7"><h3 className="text-lg font-bold text-gray-950">{faq.question}</h3><p className="mt-3 leading-relaxed text-gray-600">{faq.answer}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-24 md:py-32">
        <div className="container max-w-6xl">
          <div className="rounded-[36px] bg-blue px-7 py-16 text-center text-white shadow-[0_30px_80px_rgba(107,122,63,0.24)] md:px-16 md:py-24">
            <ShieldCheck className="mx-auto mb-7 h-9 w-9 text-white/70" />
            <h2 className="font-display text-4xl font-bold tracking-tight md:text-6xl">Free software. Your screen. Your call.</h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/75 md:text-xl">Launch your first screen, choose your ad availability, and keep 70% when an approved campaign runs.</p>
            <Button size="lg" className="mt-9 h-14 rounded-xl bg-white px-8 text-base font-semibold text-gray-950 hover:bg-white/90" asChild><SignupLink href={`${APP_URL}/sign-up?role=venue_owner`}>Start free <ArrowRight className="ml-2 h-5 w-5" /></SignupLink></Button>
          </div>
        </div>
      </section>
    </div>
  )
}
