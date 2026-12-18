import { TvShot } from "../tv-shot";
import Link from "next/link";
import { Check, ChevronDown, Images, MoonStar, Settings, Tv } from "lucide-react";
import { AMAZON_APPSTORE_URL } from "@/lib/app-downloads";
import { TvGuide } from "../tv-guide";

const link = "font-semibold underline decoration-1 underline-offset-4 hover:decoration-2";

export const metadata = {
  title: "Fire TV Stick setup, PiAds download and sleep settings",
  description:
    "Find PiAds in the Amazon Appstore, pair your Fire TV and keep your content playing. Check the screensaver, Ambient Experience, Still Watching and TV sleep timer.",
  alternates: { canonical: "/knowledge-base/fire-tv-setup" },
};

const paths = [
  {
    icon: Images,
    title: "Photos take over",
    steps: ["Display & Sounds", "Screen Saver", "Start Time"],
    choice: "Never",
    help: (
      <>
        Choose <strong>Never</strong> if available. This stops the slideshow. Your TV can still have a
        separate sleep timer.
      </>
    ),
    reference: "https://www.solveyourtech.com/how-to-turn-off-the-screensaver-on-an-amazon-fire-tv-stick/",
    label: "See screensaver photos",
  },
  {
    icon: MoonStar,
    title: "Art or widgets appear",
    steps: ["Display & Sounds", "Ambient Experience"],
    choice: "Off",
    help: (
      <>
        Turn off <strong>Ambient Experience</strong> if offered. To delay it, open{" "}
        <strong>Ambient Preferences → Advanced Settings → Ambient Experience Start</strong> and choose a
        longer delay.
      </>
    ),
    reference: "https://www.amazon.com/gp/help/customer/display.html?nodeId=G2XGAC3JW2FRVLRF",
    label: "Amazon’s Ambient Experience guide",
  },
  {
    icon: Tv,
    title: "Fire TV asks if you’re watching",
    steps: ["Preferences", "Data Usage Monitoring", "Still Watching"],
    choice: "Off",
    help: (
      <>
        Switch <strong>Still Watching</strong> off if it appears. Leave the other data settings as they are.
        If the prompt comes from another app, reopen PiAds.
      </>
    ),
    reference:
      "https://help.untappd.com/hc/en-us/articles/16886718903188-How-to-Disable-Still-Watching-on-Fire-Stick",
    label: "See Still Watching screenshots",
  },
];

export default function FireTvSetup() {
  return (
    <TvGuide
      device="fire-tv"
      modelNote={
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8">
          <div>
            <h2 className="mb-2 text-xl">Before you start</h2>
            <p>
              Have your Fire TV remote, Wi-Fi password and Amazon account ready. On a Stick, Cube or TV with
              Fire TV built in, check that PiAds is available for your model and region.{" "}
              <Link href="/devices" className={link}>
                Check other players
              </Link>
            </p>
          </div>
          <div className="w-48 shrink-0">
            <TvShot
              file="fire-tv/app"
              alt="PiAds wordmark on the purple Amazon Appstore tile"
              caption="PiAds app artwork for Fire TV"
            />
          </div>
        </div>
      }
      connect={
        <>
          Plug your Stick or Cube into HDMI and connect the supplied power adapter to a wall outlet. Select
          that HDMI input. For a TV with Fire TV built in, press <strong>Home</strong>. Follow the prompts to
          join Wi-Fi and sign in to Amazon.
        </>
      }
      install={
        <>
          From <strong>Home</strong>, open <strong>Find</strong> or the magnifying glass. Search for{" "}
          <strong>PiAds</strong>, choose the{" "}
          <a className={link} href={AMAZON_APPSTORE_URL}>
            PiAds app
          </a>{" "}
          and select <strong>Get</strong>, the cart icon or <strong>Download</strong>. Choose{" "}
          <strong>Open</strong> and leave the pairing code visible.
        </>
      }
      troubleshooting={
        <>
          <div>
            <dt className="font-semibold">PiAds doesn’t appear in search.</dt>
            <dd>
              Search for PiAds on the Fire TV itself. Check the{" "}
              <a className={link} href={AMAZON_APPSTORE_URL}>
                Amazon Appstore listing
              </a>{" "}
              with the same Amazon account. If your device is incompatible,{" "}
              <Link className={link} href="/devices">
                check other player options
              </Link>
              .
            </dd>
          </div>
          <div>
            <dt className="font-semibold">The screen goes black or says “No signal.”</dt>
            <dd>
              Check the selected HDMI input and the wall power adapter. A TV USB port can lose power in
              standby. If Fire TV Home appears when you wake the device, reopen PiAds and note how long it
              runs before the interruption.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">I can’t find a switch for sleep.</dt>
            <dd>
              Some models have no option to disable standby. If playback still stops, send PiAds support the
              Fire TV model, the time until it stops and what appears on screen.
            </dd>
          </div>
        </>
      }
      resources={
        <>
          <a
            className={link}
            href="https://www.amazon.com/gp/help/customer/display.html?nodeId=GRDR6KJPL2FT6YHS"
          >
            Amazon’s app installation guide
          </a>
          <Link className={link} href="/knowledge-base/chromecast-setup">
            Chromecast setup
          </Link>
        </>
      }
    >
      <section id="sleep" className="border-t border-border pt-12 sm:pt-16">
        <h2 className="text-[2.35rem] sm:text-5xl">Keep Fire TV awake</h2>
        <p className="mt-4 max-w-3xl leading-relaxed">
          Press <strong>Home</strong> on the Fire TV remote and open <strong>Settings</strong> (the gear).
          Follow the menu path that matches your screen. Some models have Ambient Experience in place of
          Screen Saver. Skip any option you don’t see.
        </p>
        <ul className="mt-8 grid gap-6 lg:grid-cols-3">
          {paths.map(({ icon: Icon, title, steps, choice, help, reference, label }) => (
            <li key={title} className="flex min-w-0 flex-col">
              <h3 className="mb-4 text-xl lg:min-h-14">{title}</h3>
              <div className="flex min-h-[19rem] flex-col rounded-2xl bg-gradient-to-br from-[#203d4c] to-[#101720] p-5 text-white">
                <div className="flex items-center justify-between border-b border-white/20 pb-3 text-sm font-medium">
                  <span className="flex items-center gap-2">
                    <Settings size={18} aria-hidden="true" />
                    Settings
                  </span>
                  <Icon size={22} aria-hidden="true" className="text-[#d7f171]" />
                </div>
                <ol className="flex flex-1 flex-col justify-evenly py-3">
                  {steps.map((step) => (
                    <li key={step} className="flex items-center gap-3 py-1 font-medium">
                      <ChevronDown aria-hidden="true" className="shrink-0 text-white/50" size={18} />
                      {step}
                    </li>
                  ))}
                </ol>
                <div className="flex items-center justify-between rounded-lg bg-white px-4 py-3 text-lg font-bold text-primary">
                  {choice}
                  <Check size={20} aria-hidden="true" />
                </div>
              </div>
              <p className="mt-4 flex-1 leading-relaxed">{help}</p>
              <a className={link + " mt-3 inline-flex min-h-11 items-center text-sm"} href={reference}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </TvGuide>
  );
}
