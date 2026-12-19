import Link from "next/link";
import { TvGuide } from "../tv-guide";

export const metadata = {
  title: "Set up PiAds on Raspberry Pi",
  description: "Confirm your Raspberry Pi model, request the PiAds player image and pair the display.",
  alternates: { canonical: "/knowledge-base/raspberry-pi-setup" },
};

export default function RaspberryPiSetup() {
  return (
    <TvGuide
      device="raspberry-pi"
      modelNote={
        <>
          <strong>Before buying a board or preparing a card,</strong> ask PiAds to confirm your model and
          provide the matching player image. Preparing a card erases its contents. Use a spare card or back it
          up first.
        </>
      }
      connect={
        <>
          <Link className="font-semibold underline" href="/contact">
            Send PiAds support
          </Link>{" "}
          your Raspberry Pi model, display resolution and network type. Ask for the supported player image and
          installation instructions.
        </>
      }
      install={
        <>
          Follow the supplied instructions to prepare the card and network. With the Pi powered off, insert
          the card, connect HDMI and Ethernet if used, then connect power. Select the matching TV input and
          wait for the pairing code.
        </>
      }
      troubleshooting={
        <div>
          <dt className="font-semibold">I don’t see a pairing code.</dt>
          <dd>
            Check the TV input, power supply and network connection. If you see a desktop instead of PiAds,
            confirm the image and board model with support before rewriting the card.
          </dd>
        </div>
      }
    >
      <section id="sleep" className="border-t border-border pt-12">
        <h2 className="text-4xl sm:text-5xl">Keep the Pi running</h2>
        <p className="mt-5 max-w-3xl leading-relaxed">
          Power the Pi from a supply rated for your board. A TV’s USB port may cut power during standby. If
          the display goes blank while the Pi stays powered, check the screen blanking instructions for your
          player image.
        </p>
      </section>
    </TvGuide>
  );
}
