import { APPLE_TV_URL } from "@/lib/app-downloads";
import { TvGuide } from "../tv-guide";

export const metadata = {
  title: "Set up PiAds Player on Apple TV",
  description:
    "Install PiAds Player on Apple TV, pair your screen and adjust tvOS sleep and screen saver settings.",
  alternates: { canonical: "/knowledge-base/apple-tv-setup" },
};

export default function AppleTvSetup() {
  return (
    <TvGuide
      device="apple-tv"
      modelNote={
        <>
          <strong>Use an Apple TV HD or Apple TV 4K running tvOS 17 or later.</strong> You’ll need the App
          Store on the Apple TV box. The Apple TV streaming app built into some smart TVs can’t install PiAds
          Player.
        </>
      }
      connect={
        <>
          Connect the Apple TV to power and HDMI. Select that input on your TV, then use the Apple TV remote
          to connect to the internet and sign in to your Apple Account.
        </>
      }
      install={
        <>
          Open <strong>App Store</strong> on Apple TV. Search for{" "}
          <a className="font-semibold underline" href={APPLE_TV_URL}>
            PiAds Player
          </a>
          . Choose <strong>Get</strong> or the download icon. Open the player and leave the pairing code
          visible.
        </>
      }
      troubleshooting={
        <div>
          <dt className="font-semibold">I can only find the iPhone app.</dt>
          <dd>
            Search for the full name <strong>PiAds Player</strong> on Apple TV. Check the tvOS version in{" "}
            <strong>Settings → General → About</strong>. The PiAds app on your phone manages the display.
          </dd>
        </div>
      }
      resources={
        <>
          <a className="font-semibold underline" href="https://support.apple.com/en-us/102348">
            Apple’s app installation guide
          </a>
          <a
            className="font-semibold underline"
            href="https://support.apple.com/guide/tv/turn-apple-tv-4k-on-or-off-atvb7a7550e3/tvos"
          >
            Apple TV sleep settings
          </a>
        </>
      }
    >
      <section id="sleep" className="border-t border-border pt-12">
        <h2 className="text-4xl sm:text-5xl">Keep Apple TV awake</h2>
        <ol className="mt-5 max-w-3xl list-decimal space-y-3 pl-5 leading-relaxed">
          <li>
            Open <strong>Settings → General → Sleep After</strong>. Choose <strong>Never</strong> if available
            or a delay that covers your display hours.
          </li>
          <li>
            If the screen saver interrupts playback, go to{" "}
            <strong>Settings → Screen Saver → Start After</strong>. Choose a longer delay or{" "}
            <strong>Never</strong> if offered.
          </li>
          <li>
            Return to the Home Screen and reopen <strong>PiAds Player</strong>. Keep it in the foreground.
          </li>
        </ol>
      </section>
    </TvGuide>
  );
}
