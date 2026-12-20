"use client";
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Loader2, X } from "lucide-react";
import { TurnstileWidget } from "@/components/turnstile-widget";
import MarketingOptIn from "./MarketingOptIn";
import styles from "./generator.module.css";
import access from "./access.module.css";
import { SAMPLE_STYLES, type SampleStyle } from "./samples/sample-data";
const API = (process.env.NEXT_PUBLIC_API_URL || "https://api.piads.co").replace(/\/$/, "");
export async function generatorRequest(path: string, init: RequestInit) {
  const response = await fetch(`${API}/api/v1/guests/generator/${path}`, init);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(body?.detail?.message || "We couldn’t complete that request. Please try again."); Object.assign(error, { status: response.status }); throw error; }
  return body.data;
}
export default function GeneratorAccess({ guestImport, tvSetup, open, onClose, onVerified, sampleStyle, initialEmail = "", initialMarketingOptIn = false, autoRequest = false, requirePhone = false, verificationLabel = "Verify & continue" }: {
  initialMarketingOptIn?: boolean; initialEmail?: string; autoRequest?: boolean; requirePhone?: boolean; verificationLabel?: string;
  guestImport?: boolean;
  tvSetup?: boolean;
  sampleStyle?: SampleStyle;
  open: boolean; onClose: () => void; onVerified: (token: string, email: string, hasPhone: boolean) => void;
}) {
  const [marketingOptIn, setMarketingOptIn] = useState(initialMarketingOptIn);
  const [email, setEmail] = useState(initialEmail);
  const started = useRef(false);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [session, setSession] = useState("");
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [reset, setReset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!open || !autoRequest || requirePhone || session || busy || started.current || !initialEmail ||
      (!!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !captcha)) return;
    started.current = true;
    void submit();
    // Only the explicit landing-page request starts delivery automatically.
    // A failed request stays visible and must be retried by the user.
  }, [open, autoRequest, requirePhone, session, busy, initialEmail, captcha]);
  async function submit(event?: React.FormEvent) {
    event?.preventDefault(); if (busy) return;
    setBusy(true); setError("");
    try {
      if (!session) {
        const data = await generatorRequest("contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), phone: phone.trim() || null, turnstile_token: captcha, marketing_opt_in: marketingOptIn }) });
        setSession(data.token);
      } else {
        await generatorRequest("verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: session, code, sample_style: sampleStyle }) });
        onVerified(session, email.trim(), !!phone.trim());
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Please try again."); }
    finally { setBusy(false); setCaptcha(null); setReset(n => n + 1); }
  }
  return <Dialog.Root open={open} onOpenChange={value => !value && !busy && onClose()}><Dialog.Portal>
    <Dialog.Overlay className={access.overlay} />
    <Dialog.Content className={access.dialog}>
      <Dialog.Close className={access.close} aria-label="Close" disabled={busy}><X size={20} /></Dialog.Close>
      <span className={access.eyebrow}>{guestImport ? "IMPORT RENTAL" : tvSetup ? "CONNECT YOUR TV" : sampleStyle ? "YOUR SAMPLE, DELIVERED" : requirePhone ? "YOUR CUSTOM ARTWORK" : "YOUR GUIDE, DELIVERED"}</span>
      <Dialog.Title>{session ? "Check your inbox" : guestImport ? "Verify your Guest email" : tvSetup ? "Save your welcome screen" : sampleStyle ? "Where should we send your sample?" : requirePhone ? "Create your free artwork" : "Where should we send your guide?"}</Dialog.Title>
      <Dialog.Description>{session ? `Enter the six-digit code we sent to ${email}. It expires in 15 minutes.` : guestImport ? "Verify the email you’re signed in with so only your Guest account can use this import." : tvSetup ? "Enter the email you’ll use for PiAds Guest. After verification, create an account or sign in with that email to pair your TV." : sampleStyle ? `We’ll email the complete ${SAMPLE_STYLES.find(s => s.key === sampleStyle)?.title} sample PDF with an example Wi-Fi QR code—free. Verify your email to get the download. No PiAds account needed.` : requirePhone ? "Add your phone to use your free custom artwork. We’ll verify your email to protect your artwork allowance. Your PDF does not require a phone number." : "Verify your email and we’ll send your finished PDF. No PiAds account or phone number needed."}</Dialog.Description>
      <form onSubmit={submit}>
        {session ? <label>Verification code<input autoFocus inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ""))} required /></label> : <>
          <label>Email<input autoFocus type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required maxLength={254} /></label>
          {requirePhone && <label>Phone<input type="tel" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} required maxLength={32} placeholder="+1 (555) 123-4567" /></label>}
          <p className={access.note}>{tvSetup ? "We’ll use your email to link this preview to your Guest account." : requirePhone ? "Your phone helps us limit free artwork to one per person. It does not subscribe you to calls or texts." : "We’ll save your email with your guide request and send a private download link. The optional checkbox below lets you choose whether to receive tips and setup emails."} <a href="/privacy" target="_blank" rel="noreferrer">Privacy policy</a></p>
          <MarketingOptIn checked={marketingOptIn} onChange={setMarketingOptIn} />
          <TurnstileWidget key={reset} onToken={setCaptcha} />
        </>}
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <button type="submit" className={styles.primary} disabled={busy || (!session && !!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !captcha)}>{busy && <Loader2 size={18} className={styles.spin} />}{session ? requirePhone ? "Verify & create artwork" : sampleStyle ? "Verify & email my sample" : verificationLabel : "Send verification code"}</button>
        {session && <button className={styles.textButton} type="button" disabled={busy} onClick={() => { setSession(""); setCode(""); setError(""); }}>Change details or request a new code</button>}
      </form>
    </Dialog.Content>
  </Dialog.Portal></Dialog.Root>;
}
