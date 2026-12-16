import { HomeContent } from "../../home-content";
import { PRODUCT_FAQS } from "@/lib/product-answers";

import { StarterEditor } from "@/components/use-case-offers/starter-editor";
import { OfferLink } from "@/components/use-case-offers/tracking";
import { starterOffer, offerForIndustry } from "@/lib/use-case-offers";
import { SITE_URL } from "@/lib/site";
import { SignupLink } from "@/components/signup-link";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { industrySignup } from "@/lib/signup-links";
import { INDUSTRIES, industryBySlug } from "@/lib/industries";
import {
  ArrowRight,
  Check,
  Clock,
  Wrench,
  Palette,
  Wallet,
} from "lucide-react";

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ industry: i.slug }));
}

export function generateMetadata({ params }: { params: { industry: string } }) {
  const ind = industryBySlug(params.industry);
  if (!ind) return {};
  return {
    title: `${ind.metaTitle} | ${offerForIndustry(ind.slug)?.title ?? "PiAds"}`,
    description: offerForIndustry(ind.slug)?.description ?? ind.metaDescription,
    alternates: { canonical: `/digital-signage-for/${ind.slug}` },
    openGraph: { title: ind.metaTitle, description: offerForIndustry(ind.slug)?.description ?? ind.metaDescription, url: `/digital-signage-for/${ind.slug}`, images: [{url: ind.heroImage, width:1600, height:900, alt:ind.heroAlt}] },
  };
}

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://app.piads.co";

const reassurance = [
  { icon: Clock, text: "Schedule a playlist" },
  { icon: Wrench, text: "Pair a supported TV player" },
  { icon: Palette, text: "Customize the sample designs" },
  { icon: Wallet, text: "Choose a screen plan" },
];

export default function IndustryPage({
  params,
}: {
  params: { industry: string };
}) {
  const ind = industryBySlug(params.industry);
  if (!ind) notFound();

  if (ind.slug === "short-term-rentals") return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({"@context":"https://schema.org","@type":"FAQPage",mainEntity:PRODUCT_FAQS.map(f=>({"@type":"Question",name:f.question,acceptedAnswer:{"@type":"Answer",text:f.answer}}))}).replace(/</g,"\\u003c")}}/><HomeContent useCaseLanding /></>;

  const offer = offerForIndustry(ind.slug);
  const starter = starterOffer(ind.slug);
  const faqs = offer ? [{q: `What is included in the ${offer.title.toLowerCase()}?`, a: starter ? `${starter.outcome} Customize your details, brand, photos and optional QR link. Download three matching TV images, a three-page printable PDF, and portrait images for social posts. No account, credit card, or advertising enrollment is required for the download. Connecting a TV is a separate step. See PiAds pricing for screen plans.` : 'Create a welcome guide with house details and local recommendations in the Airbnb welcome-book generator. No PiAds account is required. Follow the generator’s email verification steps for delivery.'}, {
    q: "Can I edit the designs after signup?",
    a: "PiAds saves three finished images to your media library. Keep the original editor tab open to make changes. Once your first screen is set up, download the revised images and replace the ones in your playlist."
  }, ...ind.faqs] : ind.faqs;

  // FAQ rich-result schema. Static, first-party data only (lib/industries.ts),
  // serialized with JSON.stringify — no user or remote input reaches this.
  const faqJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  });

  return (
    <div className="pt-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: faqJsonLd }}
      />

      {starter && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
        '@context':'https://schema.org', '@type':'WebApplication', name:starter.title,
        url:`${SITE_URL}/digital-signage-for/${ind.slug}#free-starter`, applicationCategory:'DesignApplication', operatingSystem:'Web',
        description:starter.description, isAccessibleForFree:true, offers:{'@type':'Offer',price:'0',priceCurrency:'USD'},
        publisher:{'@type':'Organization',name:'PiAds',url:SITE_URL}
      }).replace(/</g,'\\u003c')}}/>}
      {/* Hero */}
      <section className="container py-16 md:py-20 detail-hero">
        <nav className="detail-crumbs" aria-label="Breadcrumb">
          <Link href="/digital-signage-for">All use cases</Link>
          <span>/</span>
          <span>{ind.shortName}</span>
        </nav>
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-14 items-center">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold font-display mb-6 leading-tight">
              {ind.h1}
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl">
              {starter?.description ?? ind.subhead}
            </p>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-xl h-14 px-7" asChild>
                <OfferLink href={offer?.href ?? '#free-starter'} industry={ind.slug} location="hero">
                  {offer?.cta ?? 'Explore PiAds'}<ArrowRight className="ml-2 h-5 w-5" />
                </OfferLink>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-xl h-14 px-7"
                asChild
              >
                <SignupLink href={`${APP_URL}/sign-up?role=venue_owner`}>Set up my screen</SignupLink>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{starter ? 'Download TV images, a printable PDF and social images without an account.' : 'Free guest welcome guide · No PiAds account needed'}</p>
          </div>
          <div className="rounded-2xl overflow-hidden border bg-secondary">
            <Image
              src={ind.heroImage}
              alt={ind.heroAlt}
              width={1600}
              height={900}
              sizes="(max-width: 1023px) 100vw, (max-width: 1280px) 50vw, 608px"
              priority
              className="w-full h-auto"
            />
          </div>
        </div>
      </section>

      {starter && <StarterEditor key={ind.slug} offer={starter} industry={ind.slug} />}

      {/* Setup steps — only for industries with a documented end-to-end flow */}
      {ind.setupSteps && (
        <section className="container pb-16 md:pb-20">
          <h2 className="text-2xl md:text-3xl font-bold font-display mb-8 text-center">
            How it works
          </h2>
          <div className="grid md:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {ind.setupSteps.map((step, i) => (
              <div
                key={step.title}
                className="bg-white rounded-2xl border p-6 shadow-sm"
              >
                <span className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-accent/10 text-accent font-bold font-display mb-4">
                  {i + 1}
                </span>
                <h3 className="font-semibold font-display mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground">{step.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}


      {/* Use-case blocks */}
      <section className="bg-secondary/50 py-16 md:py-20">
        <div className="container space-y-16 md:space-y-24">
          {ind.useCases.map((uc, i) => (
            <div
              key={uc.name}
              className={`grid md:grid-cols-2 gap-8 md:gap-14 items-center ${
                i % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""
              }`}
            >
              <div>
                <h2 className="text-2xl md:text-3xl font-bold font-display mb-3">
                  {uc.name}
                </h2>
                <p className="text-muted-foreground text-lg">{uc.body}</p>
              </div>
              <div className="rounded-2xl overflow-hidden border bg-white">
                <Image
                  src={uc.screenshot}
                  sizes="(max-width: 1023px) 100vw, (max-width: 1280px) 50vw, 608px"
                  alt={uc.alt}
                  width={1600}
                  height={900}
                  className="w-full h-auto"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Earning angle */}
      <section className="container py-16 md:py-20">
        <div className="bg-accent text-white rounded-3xl p-10 md:p-14 max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-2xl md:text-3xl font-bold font-display">
              How optional ads work
            </h2>
          </div>
          <p className="text-white/85 text-lg">{ind.earnAngle}</p>
        </div>
      </section>

      {/* Reassurance band */}
      <section className="container pb-16 md:pb-20">
        <h2 className="text-2xl md:text-3xl font-bold font-display mb-8 text-center">
          What you need to get started
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-5xl mx-auto">
          {reassurance.map((r) => (
            <div
              key={r.text}
              className="bg-white rounded-2xl border p-5 flex items-start gap-3 shadow-sm"
            >
              <r.icon className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
              <span className="text-sm font-medium">{r.text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-secondary/50 py-16 md:py-20">
        <div className="container max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold font-display mb-10">
            Digital signage for {ind.shortName}, answered
          </h2>
          <div className="space-y-5">
            {faqs.map((f) => (
              <div key={f.q} className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="font-semibold font-display mb-2">{f.q}</h3>
                <p className="text-sm text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related reading */}
      <section className="container py-16">
        <h2 className="text-2xl font-bold font-display mb-6">Keep reading</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {ind.relatedPosts.map((p) => (
            <Link
              key={p.slug}
              href={`/blog/${p.slug}`}
              className="bg-white rounded-2xl border p-6 shadow-sm hover:shadow-md transition-shadow group"
            >
              <span className="font-semibold font-display group-hover:text-accent transition-colors">
                {p.title}
              </span>
              <span className="block text-sm text-muted-foreground mt-2">
                Read article <ArrowRight className="inline h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container pb-16 md:pb-24">
        <div className="bg-foreground text-background rounded-3xl p-10 md:p-16 text-center">
          <h2 className="text-3xl md:text-5xl font-bold font-display mb-4">
            Ready to connect your TV?
          </h2>
          <p className="text-background/70 text-lg mb-8 max-w-xl mx-auto">
            Sign up to bring your three designs into PiAds. Check <Link href="/devices" className="underline">supported devices</Link> and <Link href="/pricing" className="underline">screen pricing</Link> before connecting.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button
              size="lg"
              variant="secondary"
              className="rounded-xl h-14 px-7"
              asChild
            >
              <SignupLink href={`${APP_URL}/sign-up?role=venue_owner`}>
                {industrySignup(ind.slug)?.label ?? "Start free"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </SignupLink>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-xl h-14 px-7 border-background/30 text-background hover:bg-background/10"
              asChild
            >
              <Link href="/players/fire-tv">
                <Check className="mr-2 h-5 w-5" />
                Runs on Fire TV
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
