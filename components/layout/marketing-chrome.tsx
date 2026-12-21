"use client";
import { usePathname } from "next/navigation";
import { guestOrigin } from "@/lib/room-preview";
import { Header } from "./header";
import { Footer } from "./footer";
import { ConsentBanner } from "@/components/consent-banner";

import { UseCaseTracking } from "@/components/use-case-offers/tracking";

export function MarketingChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <UseCaseTracking />
      <MarketingChromeContent>{children}</MarketingChromeContent>
    </>
  );
}
function MarketingChromeContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/airbnb-welcome-book-generator/guest-demo")
    return <main id="main-content">{children}</main>;
  if (
    pathname === "/airbnb-welcome-book-generator" ||
    pathname === "/airbnb-welcome-book-generator/your-guide"
  )
    return (
      <div style={{ background: "#f8f9f5", minHeight: "100svh" }}>
        <header
          style={{
            maxWidth: 1320,
            width: "93%",
            margin: "auto",
            padding: "16px 0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #183d3220",
          }}
        >
          <a href="/" aria-label="PiAds home">
            <img
              src="/logo/piads-logo-text.png"
              alt="PiAds"
              style={{ width: 88, height: 48, objectFit: "contain" }}
            />
          </a>
          <a
            href={guestOrigin + "/sign-in"}
            style={{ fontSize: 14, fontWeight: 600, color: "#173f33", padding: "12px 8px" }}
          >
            Host sign in ↗
          </a>
        </header>
        <main id="main-content">{children}</main>
        <footer
          style={{ textAlign: "center", padding: "10px 20px 16px", color: "#65786d", fontSize: 11 }}
        >
          Made with PiAds ·{" "}
          <a href="/privacy" target="_blank" rel="noreferrer">
            Privacy
          </a>
        </footer>
        <ConsentBanner />
      </div>
    );
  const floatingHeader =
    pathname === "/get-started" ||
    pathname === "/" ||
    pathname === "/digital-signage-for/short-term-rentals";
  return (
    <>
      <Header room={floatingHeader} />
      <main id="main-content" className={floatingHeader ? "min-h-screen" : "min-h-screen marketing-page"}>
        {children}
      </main>
      <Footer
        hostLanding={floatingHeader && pathname !== "/get-started"}
        walkthrough={pathname === "/get-started"}
      />
      <ConsentBanner />
    </>
  );
}
