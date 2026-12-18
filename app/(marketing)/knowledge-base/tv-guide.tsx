import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUpRight, CheckCircle2, Download, Moon, Tv } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { JsonLd, graph, breadcrumbs } from "@/components/seo/json-ld";
import { AMAZON_APPSTORE_URL, GOOGLE_PLAY_URL, APP_STORE_URL } from "@/lib/app-downloads";
import { TvShot } from "./tv-shot";

const app = process.env.NEXT_PUBLIC_APP_URL || "https://app.piads.co";
const link = "font-semibold underline decoration-1 underline-offset-4 hover:decoration-2";
const heading = "text-[2.35rem] sm:text-5xl";

const commonSteps = [
  {
    title: "Pair the TV from your phone",
    text: (
      <>
        Sign in to{" "}
        <a className={link} href={app + "/venue/screens"}>
          PiAds Screens
        </a>
        . Select <strong>Connect to TV</strong> on the screen you prepared. For a new screen, choose{" "}
        <strong>Connect screen</strong> and give it a name. Enter the code shown on your own TV and confirm.
      </>
    ),
  },
  {
    title: "Check your content",
    text: (
      <>
        Confirm the screen is online and look for your playlist on the TV. If it’s empty, choose{" "}
        <strong>Assign media</strong> on the screen card, select an image, video or playlist, and choose{" "}
        <strong>Assign to screen</strong>.
      </>
    ),
  },
];

type Props = {
  device: "fire-tv" | "chromecast";
  modelNote: ReactNode;
  connect: ReactNode;
  install: ReactNode;
  children: ReactNode;
  troubleshooting: ReactNode;
  resources: ReactNode;
};

export function TvGuide({
  device,
  modelNote,
  connect,
  install,
  children,
  troubleshooting,
  resources,
}: Props) {
  const fire = device === "fire-tv";
  const name = fire ? "Fire TV" : "Chromecast with Google TV";
  const setup = [
    { title: fire ? "Connect your Fire TV" : "Connect the Chromecast", text: connect },
    { title: "Install PiAds Player", text: install },
    ...commonSteps,
  ];
  const downloads = [
    {
      title: fire ? "Fire TV player" : "Google TV player",
      store: fire ? "Amazon Appstore" : "Google Play",
      href: fire ? AMAZON_APPSTORE_URL : GOOGLE_PLAY_URL,
    },
    { title: "Manage on iPhone or iPad", store: "Apple App Store", href: APP_STORE_URL },
    { title: "Manage from any browser", store: "Open PiAds Screens", href: app + "/venue/screens" },
  ];
  return (
    <article className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <JsonLd
        data={graph(
          breadcrumbs([
            { name: "PiAds", path: "/" },
            { name: "Knowledge base", path: "/knowledge-base" },
            { name: name + " setup", path: `/knowledge-base/${device}-setup` },
          ]),
        )}
      />
      <Link
        href="/knowledge-base"
        className="inline-flex min-h-11 items-center gap-2 font-medium hover:underline"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Knowledge base
      </Link>
      <header className="grid items-center gap-8 pb-10 pt-5 lg:grid-cols-2 lg:gap-12 lg:pb-14">
        <div>
          <h1 className="text-balance">Set up PiAds on {name}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed">
            Install the player, connect your screen and keep it awake through business hours.
          </p>
          <nav aria-label="Jump to instructions" className="mt-6 flex flex-wrap gap-3">
            <a
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-white hover:opacity-90"
              href="#setup"
            >
              <Tv size={17} aria-hidden="true" />
              Get the apps
            </a>
            <a
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-border bg-white px-5 font-semibold hover:bg-secondary"
              href="#sleep"
            >
              <Moon size={17} aria-hidden="true" />
              Prevent sleep
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </nav>
          <a
            href={`/guides/${device}/piads-${device}-setup.pdf`}
            download
            className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4"
          >
            <Download size={16} aria-hidden="true" />
            Download the two-page guide (PDF)
          </a>
        </div>
        <TvShot
          file="pairing"
          alt="PiAds Player displaying an example pairing code on the right side of the TV."
          caption="Example pairing screen. Use the code on your own TV."
        />
      </header>

      <aside className="rounded-2xl bg-secondary px-6 py-5 leading-relaxed">{modelNote}</aside>

      <section id="setup" className="py-12 sm:py-16">
        <h2 className={heading}>Get the apps</h2>
        <p className="mt-3 leading-relaxed">
          Install the player on the TV. To manage it, use the optional iOS app or sign in from your phone’s
          browser.
        </p>
        <ul className="my-7 grid gap-3 md:grid-cols-3">
          {downloads.map(({ title, store, href }) => (
            <li key={href}>
              <a
                href={href}
                className="flex h-full items-center justify-between gap-2 rounded-2xl border border-border bg-white p-4 hover:border-primary focus-visible:outline focus-visible:outline-primary"
              >
                <span>
                  <span className="block text-sm text-muted-foreground">{title}</span>
                  <span className="mt-1 block font-semibold">
                    {store} <ArrowUpRight className="inline" size={16} aria-hidden="true" />
                  </span>
                </span>
                <QRCodeSVG
                  value={href}
                  marginSize={4}
                  size={100}
                  aria-hidden="true"
                  className="hidden shrink-0 lg:block"
                />
              </a>
            </li>
          ))}
        </ul>
        <p className="mb-10 text-sm text-muted-foreground">
          Use the links above <span className="hidden lg:inline">or scan a code with your phone </span>to open
          the store or dashboard. Pair using the code shown on your TV.
        </p>
        <h2 className={heading}>Connect your screen</h2>
        <ol className="mt-7 grid gap-7 md:grid-cols-2 md:gap-x-14 md:gap-y-9">
          {setup.map(({ title, text }, index) => (
            <li className="flex gap-4" key={title}>
              <span
                aria-hidden="true"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary font-semibold text-white"
              >
                {index + 1}
              </span>
              <div className="min-w-0">
                <h3 className="mb-2 mt-1 text-xl">{title}</h3>
                <p className="leading-relaxed">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {children}

      <section className="my-12 rounded-2xl bg-foreground p-6 text-white sm:my-16 sm:p-10">
        <h2 className="text-3xl sm:text-4xl">Now check the TV itself</h2>
        <p className="mt-4 max-w-3xl leading-relaxed">
          Pick up the television’s own remote. In the TV settings, look under <strong>Power</strong>,{" "}
          <strong>Timers</strong> or <strong>Eco</strong>. Turn off any <strong>Sleep timer</strong> or{" "}
          <strong>Idle TV standby</strong> that would interrupt your opening hours. Keep panel protection
          features enabled.
        </p>
        <p className="mt-5 flex max-w-3xl gap-3 border-t border-white/25 pt-5 leading-relaxed">
          <CheckCircle2 aria-hidden="true" className="mt-1 shrink-0 text-[#d7f171]" size={22} />
          <span>
            <strong>Test it before you leave.</strong> Reopen PiAds on {name}. Leave the remote untouched for
            longer than the previous timeout. Confirm your content is still playing.
          </span>
        </p>
      </section>

      <section className="max-w-3xl">
        <h2 className={heading}>Troubleshooting</h2>
        <dl className="mt-6 space-y-6 leading-relaxed">
          {troubleshooting}
          <div>
            <dt className="font-semibold">The code expired or the player did not reopen after a restart.</dt>
            <dd>
              Open PiAds Player from Apps. If a code has expired, select <strong>New code</strong> and enter
              the latest one on the same screen in PiAds. If playback resumes, no pairing is needed.
            </dd>
          </div>
        </dl>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-6">
          {resources}
          <Link className={link} href="/contact">
            Contact PiAds
          </Link>
        </div>
      </section>
    </article>
  );
}
