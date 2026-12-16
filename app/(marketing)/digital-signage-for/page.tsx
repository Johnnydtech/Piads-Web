
import { offerForIndustry } from "@/lib/use-case-offers";
import { OfferLink } from "@/components/use-case-offers/tracking";
import { SignupLink } from "@/components/signup-link";
import Image from "next/image";
import { INDUSTRIES } from "@/lib/industries";
import { ArrowUpRight } from "lucide-react";

export const metadata = {
  title: "Free Screen Templates & Digital Signage for Your Business",
  description:
    "Free business kits with matching menus, schedules, welcome signs, TV images, printable PDFs and social designs. Plus the PiAds Airbnb welcome-book and guest-screen experience.",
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
        <h1>Choose a free kit for your space</h1>
        <p>
          Make a guest guide, menu, class schedule or welcome sign. Customize the examples
          and download them without an account. Sign up if you want to play them on a TV.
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
                  sizes={index === 0 ? "(max-width: 640px) 100vw, (max-width: 1280px) 55vw, 680px" : "(max-width: 640px) 100vw, (max-width: 900px) 50vw, (max-width: 1280px) 33vw, 400px"}
                  priority={index === 0}
                />
              </div>
              <div className="case-caption">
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
            <h2>Have your own design?</h2>
            <p>
              Create an account to upload your images or videos and pair a supported TV player.
            </p>
          </div>
          <SignupLink href={`${APP_URL}/sign-up?role=venue_owner`}>
            Set up my screen <ArrowUpRight size={18} />
          </SignupLink>
        </div>
      </section>
    </div>
  );
}
