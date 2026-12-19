import type { Metadata } from "next"

// get-started/page.tsx is a client component; metadata must come from a
// server file. This layout only wraps /get-started, so nothing inherits it.
export const metadata: Metadata = {
  title: "Get Started with PiAds",
  description: "Follow screenshots to set up PiAds Guest for a rental, connect a venue TV or book your first ad. Find the player for your device.",
  alternates: { canonical: "/get-started" },
}

export default function GetStartedLayout({ children }: { children: React.ReactNode }) {
  return children
}
