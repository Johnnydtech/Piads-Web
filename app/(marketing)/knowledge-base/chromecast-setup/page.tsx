import Link from "next/link";
import { GOOGLE_PLAY_URL } from "@/lib/app-downloads";
import { TvGuide } from "../tv-guide";
import { TvShot } from "../tv-shot";

const path = "/knowledge-base/chromecast-setup";
const link = "font-semibold underline decoration-1 underline-offset-4 hover:decoration-2";
const heading = "text-[2.35rem] sm:text-5xl";

export const metadata = {
  title: "Chromecast with Google TV setup and sleep settings",
  description:
    "Install PiAds Player, pair a Chromecast with Google TV and stop the display from sleeping. Follow the Google TV settings screenshots on your phone.",
  alternates: { canonical: path },
};

const powerSteps = [
  {
    file: "chromecast/system",
    title: "Open System",
    text: (
      <>
        Press <strong>Home</strong> on your Chromecast remote. Move to the gear in the upper right and open{" "}
        <strong>Settings</strong>. Choose <strong>All settings</strong> if a quick menu appears. Scroll down
        to <strong>System</strong> and press the center button.
      </>
    ),
    alt: "Google TV Settings with System highlighted below Apps.",
    caption: "Settings → System",
  },
  {
    file: "chromecast/power",
    title: "Choose Power & Energy",
    text: (
      <>
        Scroll down past <strong>Ambient mode</strong> and open <strong>Power & Energy</strong>. Some versions
        call this <strong>Energy saver</strong>.
      </>
    ),
    alt: "Google TV System menu with Power & Energy highlighted between Ambient mode and Cast.",
    caption: "System → Power & Energy",
  },
  {
    file: "chromecast/display",
    title: "Find the inactivity timer",
    text: (
      <>
        Select <strong>Turn off display</strong>. If you see <strong>Automatically turn off</strong>, choose{" "}
        <strong>When inactive</strong>. The time shown here is how long the device waits before turning off
        the display.
      </>
    ),
    alt: "Turn off display is selected. The current timeout is 15 minutes.",
    caption: "Power & Energy → Turn off display",
  },
  {
    file: "chromecast/never-selected",
    title: "Select Never",
    text: (
      <>
        Scroll to <strong>Never</strong> and press the center button to confirm. Press <strong>Back</strong>{" "}
        if needed. Check that the timer now reads <strong>Never</strong>. If that option is missing, choose
        the longest interval and test it before leaving the TV unattended.
      </>
    ),
    alt: "The radio button next to Never is selected at the bottom of the Google TV timer list.",
    caption: "Turn off display after → Never",
  },
];

export default function ChromecastSetup() {
  return (
    <TvGuide
      device="chromecast"
      modelNote={
        <>
          <strong>Check your model first.</strong> Use a TV with Google TV built in or a Chromecast with
          Google TV (HD or 4K). Older cast-only Chromecasts and Chromecast Ultra can’t install PiAds Player.{" "}
          <Link className={link} href="/devices">
            Check other players
          </Link>
        </>
      }
      connect={
        <>
          If Google TV is built in, press Home on your remote. For a Chromecast, plug it into an HDMI port and
          use its wall adapter, then select that HDMI input. Follow the prompts to connect to Wi-Fi and sign
          in to Google. Already on the Google TV home screen? Go straight to step 2.
        </>
      }
      install={
        <>
          On Google TV, open <strong>Apps</strong>, select search and type <strong>PiAds Player</strong>.
          Choose the{" "}
          <a className={link} href={GOOGLE_PLAY_URL}>
            Google Play listing
          </a>
          , then <strong>Install</strong> and <strong>Open</strong>. Leave the pairing code on the TV.
        </>
      }
      troubleshooting={
        <>
          <div>
            <dt className="font-semibold">The screen shows photos instead of PiAds.</dt>
            <dd>
              That’s usually Ambient mode. Press Home, reopen PiAds Player and leave it in the foreground. If
              the slideshow returns, check that the player is still open and the display timer still reads
              Never.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">The TV shuts down or says “No signal.”</dt>
            <dd>
              Check the TV’s power timer, HDMI input and Chromecast power adapter. A TV’s USB port can cut
              power when the TV enters standby. Restart the Chromecast and reopen PiAds Player.
            </dd>
          </div>
        </>
      }
      resources={
        <>
          <a className={link} href="https://support.google.com/chromecast/answer/10109990?hl=en">
            Google’s Chromecast setup guide
          </a>
          <a className={link} href="https://support.google.com/googletv/answer/10050570?hl=en">
            Installing apps on Google TV
          </a>
        </>
      }
    >
      <section id="sleep" className="border-t border-border pt-12 sm:pt-16">
        <h2 className={heading}>Keep Google TV awake</h2>
        <p className="mt-4 max-w-2xl leading-relaxed">
          Use the Chromecast remote for these steps. These screenshots come from the Google TV emulator. Menu
          names can vary by version. Select any image to enlarge it.
        </p>
        <ol className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-2">
          {powerSteps.map(({ file, title, text, alt, caption }, index) => (
            <li className="flex min-w-0 flex-col" key={file}>
              <h3 className="flex items-center gap-3 text-xl sm:text-2xl">
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#d7f171] text-base font-semibold"
                >
                  {index + 1}
                </span>
                {title}
              </h3>
              <p className="mb-5 mt-3 flex-1 leading-relaxed">{text}</p>
              <TvShot file={file} caption={caption} alt={alt} />
            </li>
          ))}
        </ol>
      </section>
    </TvGuide>
  );
}
