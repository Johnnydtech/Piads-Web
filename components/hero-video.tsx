import Image from "next/image"

/**
 * Full-bleed background film for the homepage hero: a Black-owned salon whose wall
 * screen carries a real PiAds services board. The copy on top is centred, so the
 * scrim is heaviest behind the centre, lighter on the right (where the screen sits)
 * and fades to solid page background at the bottom so it blends into the mockup.
 * Reduced-motion users get the poster frame instead of the loop.
 */
export function HeroVideo() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 hidden h-[680px] overflow-hidden md:block">
      <video
        className="h-full w-full object-cover object-[60%_46%] opacity-[0.62] motion-reduce:hidden"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/hero/salon-poster.jpg"
      >
        <source src="/hero/salon.mp4" type="video/mp4" />
      </video>
      <Image
        src="/hero/salon-poster.jpg"
        alt=""
        fill
        sizes="100vw"
        className="hidden object-cover object-[60%_46%] opacity-[0.62] motion-reduce:block"
      />
      {/* Scrim: heavy behind the centred headline, light over the salon and its screen. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_62%_at_48%_32%,rgba(243,241,236,0.95)_0%,rgba(243,241,236,0.82)_58%,rgba(243,241,236,0.52)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(243,241,236,0.70)_0%,rgba(243,241,236,0.50)_50%,rgba(243,241,236,0.46)_76%,rgba(243,241,236,0.58)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,transparent_42%,rgba(243,241,236,0.72)_74%,#F3F1EC_100%)]" />
    </div>
  )
}
