"use client";

import { ArrowRight, Check, Loader2, MapPin } from "lucide-react";
import { ListingPermission } from "@/components/listing-permission";
import TVPreview from "./TVPreview";
import { guestOrigin } from "@/lib/room-preview";
import { trackCta } from "@/lib/analytics";
import { SAMPLE_STYLES } from "./samples/sample-data";
import { BOOK_THEMES, type BookTheme } from "./kit";
import { TurnstileWidget } from "@/components/turnstile-widget";

import s from "./splash.module.css";

import { LISTING_IMPORT, looksLikeListing } from "@/lib/guest-guide-start";

type Props = {
  listingAuthorized: boolean;
  onListingAuthorized: (value: boolean) => void;
  address: string;
  theme: BookTheme;
  busy: boolean;
  error: string;
  onAddress: (value: string) => void;
  onTheme: (value: BookTheme) => void;
  onSubmit: (event: React.FormEvent) => void;
  onToken: (value: string | null) => void;
  captchaReset: number;
};

export default function GuideSplash(p: Props) {
  const isListing = LISTING_IMPORT && looksLikeListing(p.address);
  return (
    <>
      <section className={s.hero} id="sample-books" aria-labelledby="generator-title">
        <div className={s.copy}>
          <p className={s.eyebrow}>PiAds Guest for vacation rentals</p>
          <h1 id="generator-title">
            Welcome guests
            <br />
            <em>on your TV.</em>
          </h1>
          <p className={s.intro}>
            Greet guests by name. One scan puts Wi-Fi, house notes and your favorite local spots on their
            phone.
          </p>
          <div className={s.actions}>
            <a
              className={s.signup}
              href={guestOrigin + "/sign-in?mode=signup"}
              onClick={() => trackCta("Sign up for PiAds Guest", "welcome_generator")}
            >
              Sign up for PiAds Guest <ArrowRight size={18} />
            </a>
            <a href="#create-guide" className={s.previewLink}>
              Preview my rental ↓
            </a>
          </div>
          <p className={s.plan}>
            Live TV requires a <a href="/pricing">screen plan</a>. The preview and PDF are free.
          </p>
        </div>
        <TVPreview theme={p.theme} />
      </section>
      <section className={s.builder} id="create-guide" aria-labelledby="builder-title">
        <div className={s.splash}>
          <div className={s.copy}>
            <p className={s.eyebrow}>Free Airbnb welcome book generator</p>
            <h2 id="builder-title">
              See your place
              <br />
              <em>on the screen.</em>
            </h2>
            <p className={s.intro}>
              Start with {LISTING_IMPORT ? "your Airbnb listing or address" : "your rental address"}.
              We’ll build your TV welcome with places nearby. Then you can edit the details and download a
              printable guide.
            </p>
          </div>
          <form onSubmit={p.onSubmit} className={s.form}>
            <fieldset disabled={p.busy}>
              <legend className="sr-only">Preview your TV welcome</legend>
              <label className={s.label}>
                {LISTING_IMPORT ? "Airbnb listing link or street address" : "Rental address"}
                <span className={s.input}>
                  <MapPin size={18} aria-hidden />
                  <input
                    data-ph-mask
                    name="address"
                    type="text"
                    inputMode="text"
                    enterKeyHint="next"
                    autoCapitalize={LISTING_IMPORT ? "none" : "words"}
                    spellCheck={false}
                    autoComplete="street-address"
                    required
                    minLength={3}
                    maxLength={LISTING_IMPORT ? 2048 : 200}
                    placeholder={
                      LISTING_IMPORT ? "Airbnb link or full address" : "Street address, city and state"
                    }
                    aria-describedby={LISTING_IMPORT ? "listing-source-help" : undefined}
                    value={p.address}
                    onChange={(e) => p.onAddress(e.target.value)}
                  />
                </span>
              </label>
              {LISTING_IMPORT && (
                <p id="listing-source-help" className={s.sourceHelp}>
                  With permission, we use a listing photo for your TV background. If there’s no photo or
                  you enter an address, we look for a nearby landmark.
                </p>
              )}
              {isListing && (
                <ListingPermission
                  required
                  checked={p.listingAuthorized}
                  onChange={p.onListingAuthorized}
                />
              )}
              <fieldset className={s.styles}>
                <legend>Choose a guide style</legend>
                <div>
                  {BOOK_THEMES.map((theme) => (
                    <label key={theme.key} data-selected={p.theme === theme.key}>
                      <input
                        type="radio"
                        name="guide-style"
                        value={theme.key}
                        checked={p.theme === theme.key}
                        onChange={() => p.onTheme(theme.key)}
                      />
                      <img
                        className={s.swatch}
                        src={SAMPLE_STYLES.find((item) => item.key === theme.key)?.art}
                        alt=""
                      />
                      <span>{theme.name}</span>
                      {p.theme === theme.key && <Check size={13} aria-hidden />}
                    </label>
                  ))}
                </div>
              </fieldset>
              <TurnstileWidget onToken={p.onToken} resetKey={p.captchaReset} />
              <button className={s.submit} type="submit" disabled={p.busy}>
                {p.busy ? (
                  <>
                    <Loader2 size={18} className={s.spin} /> Building your TV preview…
                  </>
                ) : (
                  <>
                    Generate my TV preview <ArrowRight size={18} />
                  </>
                )}
              </button>
            </fieldset>
            {p.error && (
              <p className={s.error} role="alert">
                {p.error}
              </p>
            )}
            {p.busy && (
              <p className={s.note} role="status">
                {isListing
                  ? "Importing your property photos and details, then finding nearby favorites. This can take up to two minutes."
                  : "Finding your location and nearby favorites. Keep this page open."}
              </p>
            )}
            <p className={s.note}>
              No email needed to preview. Verify your email to download the free PDF.
            </p>
          </form>
        </div>
      </section>
    </>
  );
}
