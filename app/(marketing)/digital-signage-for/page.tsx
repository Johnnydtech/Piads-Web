
import { offerForIndustry } from "@/lib/use-case-offers";
import { OfferLink } from "@/components/use-case-offers/tracking";
import { SignupLink } from "@/components/signup-link";
import Image from "next/image";
import { INDUSTRIES } from "@/lib/industries";
import { ArrowUpRight } from "lucide-react";

export const metadata = {
  title: "Free Screen Templates & Digital Signage for Your Business",
  description:
    "Free editable menus, class boards, service menus, store promotions, welcome boards, and Airbnb welcome guides. Find the PiAds setup for your business.",
  alternates: { canonical: "/digital-signage-for" },
};
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://app.piads.co";
export default function IndustryIndexPage() {
  const industries = [...INDUSTRIES].sort(
    (a, b) =>
      Number(b.slug === "short-term-rentals") -
      Number(a.slug === "short-term-rentals"),
  );
  return (
    <div>
      <section className="catalog-intro">
        <p className="eyebrow">PIADS / SPACES & PEOPLE</p>
        <h1>
          Your business. Your screen.
          <br />
          <em>A free place to start.</em>
        </h1>
        <p>
          A welcome guide for your rental. A menu for your café. A class board for your studio.
          Choose your space, make something useful for free, and see where PiAds fits.
        </p>
      </section>
      <section className="container">
        <div className="use-case-grid">
          {industries.map((ind, index) => (
            <OfferLink
              industry={ind.slug}
              location="use_case_directory"
              key={ind.slug}
              href={`/digital-signage-for/${ind.slug}`}
              className={`use-case-card ${index === 0 ? "use-case-featured" : ""}`}
            >
              <div className="case-photo">
                <Image
                  src={
                    index === 0 ? "/stays/coastal-retreat.webp" : ind.heroImage
                  }
                  alt={ind.heroAlt}
                  width={1600}
                  height={900}
                  priority={index === 0}
                />
              </div>
              <div className="case-caption">
                <p className="eyebrow">
                  {index === 0
                    ? "FOR HOSTS & PROPERTY MANAGERS"
                    : `SPACE 0${index + 1}`}
                </p>
                <h2>{ind.name}</h2>
                <p>{offerForIndustry(ind.slug)?.description ?? ind.teaser}</p>
                <span>
                  {offerForIndustry(ind.slug)?.title ?? "Explore PiAds"} <ArrowUpRight size={19} />
                </span>
              </div>
            </OfferLink>
          ))}
        </div>
        <div className="catalog-cta">
          <div>
            <h2>Your space belongs here.</h2>
            <p>
              If there’s a TV and people who look at it, PiAds fits. Use the
              hardware you already own, show your own content, and choose the
              local ads you approve.
            </p>
          </div>
          <SignupLink href={`${APP_URL}/sign-up?role=venue_owner`}>
            Find your starting point <ArrowUpRight size={18} />
          </SignupLink>
        </div>
      </section>
    </div>
  );
}
