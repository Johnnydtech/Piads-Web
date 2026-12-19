import { WEB_PLAYER_URL } from "@/lib/app-downloads";
import { TvGuide } from "../tv-guide";

export const metadata = {
  title: "Set up PiAds in your TV browser",
  description: "Pair a compatible smart TV browser with PiAds, start full-screen playback and keep the TV awake.",
  alternates: { canonical: "/knowledge-base/browser-setup" },
};

export default function BrowserSetup() {
  return (
    <TvGuide
      device="browser"
      modelNote={
        <>
          <strong>No download required.</strong> For a quick look, use <strong>Play preview</strong> on your
          screen card. Follow the steps below to pair this browser as the actual display.
        </>
      }
      connect={
        <>
          Connect your smart TV to the internet. Use the remote to open the TV’s browser and choose a
          regular tab. Private tabs can lose their pairing when closed. If the TV has no compatible browser,
          you can also use a computer connected to the TV by HDMI.
        </>
      }
      install={
        <>
          On the display, open{" "}
          <a
            className="font-semibold underline"
            href={WEB_PLAYER_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            p.piads.co
          </a>
          . Leave the pairing code visible. Use your phone or another tab to sign in to the dashboard.
        </>
      }
      troubleshooting={
        <div>
          <dt className="font-semibold">The player asks me to pair again.</dt>
          <dd>
            Use the same browser profile as before. Clearing site data or closing a private window can remove
            the saved connection. Reconnect the existing screen using the current code.
          </dd>
        </div>
      }
    >
      <section id="sleep" className="border-t border-border pt-12">
        <h2 className="text-4xl sm:text-5xl">Keep the browser awake</h2>
        <p className="mt-5 max-w-3xl leading-relaxed">
          Leave the player tab open and choose full screen if your TV browser offers it. Check the TV’s
          sleep timer and automatic power-off settings for the hours you want the screen to run.
          If you use a computer over HDMI, check its display and sleep settings too.
        </p>
      </section>
    </TvGuide>
  );
}
