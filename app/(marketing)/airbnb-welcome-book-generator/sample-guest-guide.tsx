'use client'

import { useEffect, useId, useState, type ReactNode } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { ArrowUpRight, Check, Copy, Home, MapPin, Wifi, Clock3, Star, Store } from 'lucide-react'
import {
  safeGuestUrl,
  wifiQrValue,
  type GuestGuideData,
} from './sample-guest-data'
import s from './sample-guest.module.css'

function SampleCode({ code }: { code: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      setStatus('copied')
    } catch {
      setStatus('manual')
    }
  }
  return (
    <div className={s.ticket}>
      <div className={s.codeRow}>
        <div><small>Sample code</small><strong>{code}</strong></div>
        <button type="button" onClick={copyCode} aria-label="Copy sample offer code">
          {status === 'copied' ? <Check size={16} /> : <Copy size={16} />}
          {status === 'copied' ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div role="status">
        {status === 'copied' && <span className={s.srOnly}>Code copied.</span>}
        {status === 'manual' && <span>Touch and hold the code to copy it.</span>}
      </div>
      <span>Show before paying.</span>
    </div>
  )
}

export default function GuestGuide({
  guide,
  children,
  preview = false,
  embedded = false,
}: {
  guide: GuestGuideData
  children?: ReactNode
  preview?: boolean
  embedded?: boolean
}) {
  const id = useId().replace(/:/g, '')
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle')
  const [failedArtwork, setFailedArtwork] = useState<string | undefined>()
  const artwork = safeGuestUrl(guide.design?.artwork_url)
  const manual = safeGuestUrl(guide.manual_url)
  const hasHouse = !!(guide.checkout_text || guide.house_notes.length || manual)
  const [expired, setExpired] = useState('')
  const until = guide.sponsor?.until
  const sponsor = guide.sponsor && (until ? expired !== until && Date.parse(until) > Date.now() : true)
    ? guide.sponsor : null
  useEffect(() => {
    if (!until) return
    const timer = window.setTimeout(() => setExpired(until), Math.max(0, Date.parse(until) - Date.now()))
    return () => clearTimeout(timer)
  }, [until])
  const copy = async () => {
    const value =
      guide.wifi.security === 'nopass' ? guide.wifi.ssid : guide.wifi.password
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(value)
      setCopied('ok')
    } catch {
      setCopied('fail')
    }
  }
  return (
    <article
      className={s.guide}
      data-style={guide.design?.style || 'illustrated'}
      aria-label="Your guest guide"
    >
      {preview && (
        <div className={s.previewLabel}>
          Phone preview · your unsaved changes
        </div>
      )}
      <header className={s.header}>
        {artwork && failedArtwork !== artwork && (
          <img
            className={s.artwork}
            src={artwork}
            alt=""
            onError={() => setFailedArtwork(artwork)}
            referrerPolicy="no-referrer"
          />
        )}
        <div className={s.eyebrow}>Your stay</div>
        {embedded ? <strong className={s.embeddedTitle}>{guide.property_name}</strong> :
          <h1>{guide.property_name || 'Make yourself at home'}</h1>}
        <p>
          {guide.welcome_message ||
            (guide.guest_name
              ? `Welcome, ${guide.guest_name}. Settle in and enjoy your stay.`
              : 'Settle in. Everything you need is right here.')}
        </p>
        {guide.credit && <small>Photo by {guide.credit} · Google Maps</small>}
      </header>
      <nav className={s.nav} aria-label="Guide sections">
        <a href={`#${id}-wifi`}>
          <Wifi size={16} /> Wi-Fi
        </a>
        {hasHouse && (
          <a href={`#${id}-house`}>
            <Home size={16} /> Your stay
          </a>
        )}
        {(guide.picks.length > 0 || sponsor) && (
          <a href={`#${id}-explore`}>
            <MapPin size={16} /> Explore
          </a>
        )}
      </nav>
      <div className={s.body}>
        <section id={`${id}-wifi`} className={s.wifi} data-ph-mask>
          <div className={s.sectionTop}>
            <span className={s.eyebrow}>Network details</span>
            <Wifi size={22} />
          </div>
          <h2>Wi-Fi</h2>
          {guide.wifi.ssid ? (
            <>
              <dl>
                <dt>Network</dt>
                <dd>{guide.wifi.ssid}</dd>
                <dt>
                  {guide.wifi.security === 'nopass' ? 'Access' : 'Password'}
                </dt>
                <dd className={s.password}>
                  {guide.wifi.security === 'nopass'
                    ? 'No password needed'
                    : guide.wifi.password || 'Ask your host for the password'}
                </dd>
              </dl>
              {(guide.wifi.password || guide.wifi.security === 'nopass') && (
                <button className={s.primary} type="button" onClick={copy}>
                  {copied === 'ok' ? <Check size={17} /> : <Copy size={17} />}
                  {copied === 'ok'
                    ? 'Copied'
                    : guide.wifi.security === 'nopass'
                      ? 'Copy network name'
                      : 'Copy password'}
                </button>
              )}
              <div role="status" className={s.fine}>
                {copied === 'fail'
                  ? 'Touch and hold the text above to copy it.'
                  : copied === 'ok'
                    ? 'Open your device’s Wi-Fi settings to connect.'
                    : ''}
              </div>
              {(guide.wifi.password || guide.wifi.security === 'nopass') && (
                <details className={s.details}>
                  <summary>Connect another device</summary>
                  <div className={s.qr}>
                    <QRCodeSVG
                      value={wifiQrValue(guide.wifi)}
                      size={128}
                      level="M"
                      marginSize={4}
                    />
                    <p>
                      Scan this code with the other device’s camera to join the
                      Wi-Fi.
                    </p>
                  </div>
                </details>
              )}
            </>
          ) : (
            <p>
              Your host hasn’t added Wi-Fi details yet. Please ask them how to
              connect.
            </p>
          )}
        </section>
        {hasHouse && (
          <section id={`${id}-house`} className={s.section}>
            <span className={s.eyebrow}>Good to know</span>
            <h2>House guide</h2>
            {guide.checkout_text && (
              <div className={s.checkout}>
                <h3><Clock3 size={17} /> Checkout</h3>
                <p>{guide.checkout_text}</p>
              </div>
            )}
            {guide.house_notes.length > 0 && (
              <div>
                <h3>House notes</h3>
                <ul className={s.notes}>
                  {guide.house_notes.map((note, index) => (
                    <li key={index}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
            {manual && (
              <a
                className={s.manual}
                href={manual}
                target="_blank"
                rel="noopener noreferrer"
              >
                {guide.manual_name || 'Open the house manual'}
                <ArrowUpRight size={18} />
                <span className={s.srOnly}> (opens in a new tab)</span>
              </a>
            )}
          </section>
        )}
        {(guide.picks.length > 0 || sponsor) && (
          <section id={`${id}-explore`} className={s.section}>
            <h2>Nearby</h2>
            <div className={s.picks}>
              {sponsor && (
                <article className={s.spotlight} id={embedded ? undefined : 'guest-offer'}>
                  <div className={s.offerPhoto}>
                    {safeGuestUrl(sponsor.photo_url) ? (
                      <img src={safeGuestUrl(sponsor.photo_url)} alt="" referrerPolicy="no-referrer" />
                    ) : <Store size={32} />}
                    <span className={s.badge}>Sponsored</span>
                    <span className={s.business}>{sponsor.business}</span>
                    <h3>{sponsor.caption}</h3>
                  </div>
                  {sponsor.code && <SampleCode code={sponsor.code} />}
                </article>
              )}
              {guide.picks.map((pick, index) => {
                const map = safeGuestUrl(pick.map_url)
                const photo = safeGuestUrl(pick.photo_url)
                return (
                  <div key={pick.place_id} className={s.pick}>
                    {photo ? (
                      <img
                        src={photo}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className={s.pickNumber}>
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    )}
                    <div>
                      <h3>{pick.name}</h3>
                      {pick.blurb && <p>{pick.blurb}</p>}
                      {typeof pick.rating === 'number' && (
                        <p className={s.fine}>
                          <Star size={13} fill="currentColor" /> {pick.rating.toFixed(1)} · Google
                        </p>
                      )}
                      {pick.credit && <p className={s.fine}>Photo by {pick.credit} · Google Maps</p>}
                      {map && (
                        <a href={map} target="_blank" rel="noopener noreferrer">
                          Get directions <ArrowUpRight size={14} />
                          <span className={s.srOnly}>
                            {' '}
                            to {pick.name} (opens in a new tab)
                          </span>
                        </a>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}
        {children && <section className={s.section}>{children}</section>}
        <footer className={s.footer}>
          Made for your stay <span aria-hidden>·</span> Powered by PiAds
        </footer>
      </div>
    </article>
  )
}
