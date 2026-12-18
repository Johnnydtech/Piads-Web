import Link from "next/link";
import { ArrowDown, ArrowLeft, CheckCircle2, Download, Moon, Tv } from "lucide-react";
import { JsonLd, graph, breadcrumbs } from "@/components/seo/json-ld";
import { TvShot } from "./tv-shot";

const path = "/knowledge-base/chromecast-setup";
const app = process.env.NEXT_PUBLIC_APP_URL || "https://app.piads.co";
const play = "https://play.google.com/store/apps/details?id=co.piads.kiosk";
const link = "font-semibold underline decoration-1 underline-offset-4 hover:decoration-2";
const heading = "text-[2.35rem] sm:text-5xl";

export const metadata = {
  title: "Chromecast with Google TV setup and sleep settings",
  description: "Install PiAds Player, pair a Chromecast with Google TV and stop the display from sleeping. Follow the Google TV settings screenshots on your phone.",
  alternates: { canonical: path },
};

const powerSteps = [
  {
    file: "system",
    title: "Open System",
    text: <>Press <strong>Home</strong> on your Chromecast remote. Move to the gear in the upper right and open <strong>Settings</strong>. Choose <strong>All settings</strong> if a quick menu appears. Scroll down to <strong>System</strong> and press the center button.</>,
    alt: "Google TV Settings with System highlighted below Apps.",
    caption: "Settings → System",
  },
  {
    file: "power",
    title: "Choose Power & Energy",
    text: <>Scroll down past <strong>Ambient mode</strong> and open <strong>Power & Energy</strong>. Some versions call this <strong>Energy saver</strong>.</>,
    alt: "Google TV System menu with Power & Energy highlighted between Ambient mode and Cast.",
    caption: "System → Power & Energy",
  },
  {
    file: "display",
    title: "Find the inactivity timer",
    text: <>Select <strong>Turn off display</strong>. If you see <strong>Automatically turn off</strong>, choose <strong>When inactive</strong>. The time shown here is how long the device waits before turning off the display.</>,
    alt: "Turn off display is selected. The current timeout is 15 minutes.",
    caption: "Power & Energy → Turn off display",
  },
  {
    file: "never-selected",
    title: "Select Never",
    text: <>Scroll to <strong>Never</strong> and press the center button to confirm. Press <strong>Back</strong> if needed. Check that the timer now reads <strong>Never</strong>. If that option is missing, choose the longest interval and test it before leaving the TV unattended.</>,
    alt: "The radio button next to Never is selected at the bottom of the Google TV timer list.",
    caption: "Turn off display after → Never",
  },
];

const setup = [
  {
    title: "Connect the Chromecast",
    text: <>Plug the Chromecast into an HDMI port and use its power adapter in a wall outlet. Select that HDMI input with the TV remote. Follow the prompts to connect to Wi-Fi and sign in to Google. Already on the Google TV home screen? Go straight to step 2.</>,
  },
  {
    title: "Install PiAds Player",
    text: <>On Google TV, open <strong>Apps</strong>, select search and type <strong>PiAds Player</strong>. Choose the <a className={link} href={play}>Google Play listing</a>, then <strong>Install</strong> and <strong>Open</strong>. Leave the pairing code on the TV.</>,
  },
  {
    title: "Pair the TV from your phone",
    text: <>Sign in to <a className={link} href={app + "/venue/screens"}>PiAds Screens</a>. Select <strong>Connect to TV</strong> on the screen you prepared. For a new screen, choose <strong>Connect screen</strong> and give it a name. Enter the code shown on your own TV and confirm.</>,
  },
  {
    title: "Check your content",
    text: <>Confirm the screen is online and look for your playlist on the TV. If it’s empty, choose <strong>Assign media</strong> on the screen card, select an image, video or playlist, and choose <strong>Assign to screen</strong>.</>,
  },
];

export default function ChromecastSetup() {
  return (
    <article className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <JsonLd data={graph(breadcrumbs([
        { name: "PiAds", path: "/" },
        { name: "Knowledge base", path: "/knowledge-base" },
        { name: "Chromecast setup", path },
      ]))} />
      <Link href="/knowledge-base" className="inline-flex min-h-11 items-center gap-2 font-medium hover:underline">
        <ArrowLeft size={17} aria-hidden="true" />Knowledge base
      </Link>
      <header className="grid items-center gap-8 pb-10 pt-5 lg:grid-cols-2 lg:gap-12 lg:pb-14">
        <div>
          <h1>Set up PiAds on Chromecast with Google TV</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed">Install the player, connect your screen and keep it awake through business hours.</p>
          <nav aria-label="Jump to instructions" className="mt-6 flex flex-wrap gap-3">
            <a className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-white hover:opacity-90" href="#setup"><Tv size={17} aria-hidden="true" />Set up the TV</a>
            <a className="inline-flex min-h-12 items-center gap-2 rounded-full border border-border bg-white px-5 font-semibold hover:bg-secondary" href="#sleep"><Moon size={17} aria-hidden="true" />Prevent sleep<ArrowDown size={16} aria-hidden="true" /></a>
          </nav>
          <a href="/guides/chromecast/piads-chromecast-setup.pdf" download className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4">
            <Download size={16} aria-hidden="true" />Download the two-page guide (PDF)
          </a>
        </div>
        <TvShot file="pairing" alt="PiAds Player displaying an example pairing code on the right side of the TV." caption="Example pairing screen. Use the code on your own TV." />
      </header>

      <aside className="rounded-2xl bg-secondary px-6 py-5 leading-relaxed">
        <strong>Check your model first.</strong> This guide is for Chromecast with Google TV (HD or 4K) with a remote and an Apps tab. Older cast-only Chromecasts and Chromecast Ultra can’t install PiAds Player. <Link className={link} href="/devices">Check other players</Link>
      </aside>

      <section id="setup" className="py-12 sm:py-16">
        <h2 className={heading}>Connect your screen</h2>
        <ol className="mt-7 grid gap-7 md:grid-cols-2 md:gap-x-14 md:gap-y-9">
          {setup.map(({ title, text }, index) => (
            <li className="flex gap-4" key={title}>
              <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary font-semibold text-white">{index + 1}</span>
              <div>
                <h3 className="mb-2 mt-1 text-xl">{title}</h3>
                <p className="leading-relaxed">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="sleep" className="border-t border-border pt-12 sm:pt-16">
        <h2 className={heading}>Keep Google TV awake</h2>
        <p className="mt-4 max-w-2xl leading-relaxed">Use the Chromecast remote for these steps. These screenshots come from the Google TV emulator. Menu names can vary by version. Select any image to enlarge it.</p>
        <ol className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-2">
          {powerSteps.map(({ file, title, text, alt, caption }, index) => (
            <li className="flex min-w-0 flex-col" key={file}>
              <h3 className="flex items-center gap-3 text-xl sm:text-2xl">
                <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#d7f171] text-base font-semibold">{index + 1}</span>{title}
              </h3>
              <p className="mb-5 mt-3 flex-1 leading-relaxed">{text}</p>
              <TvShot file={file} caption={caption} alt={alt} />
            </li>
          ))}
        </ol>
      </section>

      <section className="my-12 rounded-2xl bg-foreground p-6 text-white sm:my-16 sm:p-10">
        <h2 className="text-3xl sm:text-4xl">Now check the TV itself</h2>
        <p className="mt-4 max-w-3xl leading-relaxed">Pick up the television’s own remote. In the TV settings, look under <strong>Power</strong>, <strong>Timers</strong> or <strong>Eco</strong>. Turn off any <strong>Sleep timer</strong> or <strong>Idle TV standby</strong> that would interrupt your opening hours. Keep panel protection features enabled.</p>
        <p className="mt-5 flex max-w-3xl gap-3 border-t border-white/25 pt-5 leading-relaxed"><CheckCircle2 aria-hidden="true" className="mt-1 shrink-0 text-[#d7f171]" size={22} /><span><strong>Test it before you leave.</strong> Return to the Chromecast HDMI input and reopen PiAds Player. Leave the remote untouched for longer than the previous timeout. Confirm your content is still playing.</span></p>
      </section>

      <section className="max-w-3xl">
        <h2 className={heading}>Troubleshooting</h2>
        <dl className="mt-6 space-y-6 leading-relaxed">
          <div><dt className="font-semibold">The screen shows photos instead of PiAds.</dt><dd>That’s usually Ambient mode. Press Home, reopen PiAds Player and leave it in the foreground. If the slideshow returns, check that the player is still open and the display timer still reads Never.</dd></div>
          <div><dt className="font-semibold">The TV shuts down or says “No signal.”</dt><dd>Check the TV’s power timer, HDMI input and Chromecast power adapter. A TV’s USB port can cut power when the TV enters standby. Restart the Chromecast and reopen PiAds Player.</dd></div>
          <div><dt className="font-semibold">The code expired or the player did not reopen after a restart.</dt><dd>Open PiAds Player from Apps. If a code has expired, select <strong>New code</strong> and enter the latest one on the same screen in PiAds. If playback resumes, no pairing is needed.</dd></div>
        </dl>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-6">
          <a className={link} href="https://support.google.com/chromecast/answer/10109990?hl=en">Google’s Chromecast setup guide</a>
          <a className={link} href="https://support.google.com/googletv/answer/10050570?hl=en">Installing apps on Google TV</a>
          <Link className={link} href="/contact">Contact PiAds</Link>
        </div>
      </section>
    </article>
  );
}
