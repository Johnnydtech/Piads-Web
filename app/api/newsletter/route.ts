import { NextResponse } from "next/server"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function escapeText(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
}

export async function POST(request: Request) {
  try {
    const { email, page } = await request.json()

    if (!email || typeof email !== "string" || !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 })
    }

    // Notify via Resend when configured; otherwise log (same pattern as the
    // contact form until a proper list provider is wired up).
    if (process.env.RESEND_API_KEY) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "PiAds <noreply@piads.co>",
          to: ["hello@piads.co"],
          subject: "New newsletter signup",
          text: `${email} subscribed to the PiAds newsletter from ${page || "unknown"}.`,
          html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
            <body style="margin:0;background:#f6f8f3">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 10px">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;table-layout:fixed;overflow-wrap:anywhere;font:16px/1.55 Arial,sans-serif;color:#365748">
                  <tr><td bgcolor="#14382f" style="padding:17px 22px;border-radius:18px 18px 0 0;border-bottom:4px solid #d8ed82;color:white;font:bold italic 32px Georgia,serif">PiAds</td></tr>
                  <tr><td bgcolor="#ffffff" style="padding:26px 22px;border:1px solid #dbe6d9;border-radius:0 0 18px 18px">
                    <h1 style="margin:0 0 16px;font:30px/1.16 Georgia,serif;color:#173e32">New newsletter signup</h1>
                    <p><strong>${escapeText(email)}</strong> subscribed to the newsletter.</p>
                    <p>Signup page<br>${escapeText(String(page || "unknown"))}</p>
                  </td></tr>
                </table>
              </td></tr></table>
            </body></html>`,
        }),
      })
      if (!res.ok) {
        console.error("Newsletter Resend error:", await res.text())
      }
    } else {
      console.log("Newsletter signup:", { email, page, timestamp: new Date().toISOString() })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Newsletter error:", error)
    return NextResponse.json({ error: "Failed to subscribe" }, { status: 500 })
  }
}
