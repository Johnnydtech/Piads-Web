import Link from "next/link";
import { TvGuide } from "../tv-guide";

export const metadata = {
  title: "Set up PiAds Player on Android TV",
  description: "Install PiAds Player from Google Play, pair an Android TV and check power settings.",
  alternates: { canonical: "/knowledge-base/android-tv-setup" },
};

export default function AndroidTvSetup() {
  return (
    <TvGuide
      device="android-tv"
      modelNote={
        <>
          Use a compatible Android TV with the Google Play Store. If your home screen says Google TV, follow
          the{" "}
          <Link className="font-semibold underline" href="/knowledge-base/chromecast-setup">
            Google TV guide with screenshots
          </Link>
          .
        </>
      }
      connect={
        <>
          Press <strong>Home</strong> on the Android TV remote. For an external box, plug it into power and
          HDMI and choose that input first. Connect to Wi-Fi or Ethernet and sign in to Google.
        </>
      }
      install={
        <>
          Go to <strong>Apps → Google Play Store</strong>. Search for <strong>PiAds Player</strong>, choose{" "}
          <strong>Install</strong>, then <strong>Open</strong>. Leave the pairing code on screen.
        </>
      }
      troubleshooting={
        <div>
          <dt className="font-semibold">PiAds Player is missing from the store.</dt>
          <dd>
            Check Google Play on the TV itself. Availability depends on your model and region. If the TV has
            no Google Play Store,{" "}
            <Link className="font-semibold underline" href="/devices">
              check other players
            </Link>
            .
          </dd>
        </div>
      }
      resources={
        <a
          className="font-semibold underline"
          href="https://support.google.com/androidtv/answer/6121463?hl=en"
        >
          Google’s Android TV installation guide
        </a>
      }
    >
      <section id="sleep" className="border-t border-border pt-12">
        <h2 className="text-4xl sm:text-5xl">Keep Android TV awake</h2>
        <p className="mt-5 max-w-3xl leading-relaxed">
          Use the Android TV remote to open <strong>Settings</strong>. Look under{" "}
          <strong>Device Preferences</strong> or <strong>System</strong> for power or energy settings. Find
          the inactivity timer and choose <strong>Never</strong> if offered, or the longest available
          interval. Menu labels vary by manufacturer. Reopen PiAds Player.
        </p>
      </section>
    </TvGuide>
  );
}
