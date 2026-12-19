import { WEB_PLAYER_URL } from "@/lib/app-downloads";
import { TvGuide } from "../tv-guide";

export const metadata = {
  title: "Set up the PiAds web player in a browser",
  description: "Connect a browser to your PiAds screen, start full-screen playback and prevent sleep.",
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
          Connect the computer to your display, choose the correct HDMI input and check the internet
          connection. Open a regular browser window on the display. Private windows can lose their pairing
          when closed.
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
          Return to the player tab and choose full screen from your browser’s menu. Plug in the computer, keep
          the tab in front and adjust the computer’s display and sleep timers for the hours the screen should
          run.
        </p>
      </section>
    </TvGuide>
  );
}
