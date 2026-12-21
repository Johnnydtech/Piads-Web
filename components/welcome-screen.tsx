'use client'

import { useEffect, useMemo, useState } from 'react'
import { GuestGuidePanel } from './GuestGuidePanel'

// The Guest Welcome screen, as the TV renders it. A port of the CMS preview
// (PiAds components/GuestWelcomePreview.tsx), which mirrors the web player's
// GuestWelcomeRenderer - keep the visual language in sync with both, because
// the generator's whole promise is "this is what your guests will see".
//
// Differences from the CMS copy, all because the generator works from a bare
// address rather than a saved venue:
// - the clock takes the place's UTC offset (from Google) instead of a venue
//   timezone, and is empty until mount so SSR and hydration agree;
// - `frozen` lays the first picks out in a still row instead of the marquee,
//   for the PNG export (a frame grabbed mid-scroll looks broken);
// - fonts come from the site's next/font variables instead of loading again;
// - container units scale the artwork for phone previews and PNG export.

// Optical widths keep wide wordmarks and taller symbols balanced as the TV zooms.
const streamingApps = [
  { name: 'Netflix', logo: 'netflix', width: '65%', background: '#121216' },
  { name: 'YouTube', logo: 'youtube', width: '78%', background: '#0f0f0f' },
  { name: 'Prime Video', logo: 'prime-video', width: '73%', background: 'linear-gradient(135deg, #0872d0, #003377)' },
  { name: 'Disney+', logo: 'disney-plus', width: '63%', background: 'linear-gradient(160deg, #116472, #071b31)' },
  { name: 'Hulu', logo: 'hulu', width: '50%', background: '#1ce783' },
  { name: 'Spotify', logo: 'spotify', width: '72%', background: '#151515' },
]

export interface WelcomePick {
  credit?: string
  sponsored?: boolean
  place_id: string
  name: string
  blurb?: string
  rating?: number | null
  closes_at?: string | null
  photo_url?: string | null
  inset_photo_url?: string | null
}

export interface WelcomeScreenData {
  guest_name: string
  welcome_message: string
  property_name: string
  checkout_text: string
  guest_panel_style?: 'glass' | 'modern'
  background_url: string | null
  streaming?: boolean
  picks: WelcomePick[]
  utc_offset_minutes?: number | null
  weather?: { temp_f?: number; condition?: string } | null
}

const SECONDS_PER_PICK = 14
const FROZEN_PICKS = 4

const INK = '#17130F'
const BRASS = '#B08D57'
const WARM_WHITE = '#FFF8F0'
const FALLBACK_BG = 'linear-gradient(150deg, #2A2118 0%, #4A3B2C 55%, #7C6A56 100%)'

const SERIF = 'var(--font-editorial), "Instrument Serif", Georgia, "Times New Roman", serif'
const SANS = 'var(--font-sans), "Instrument Sans", -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'

// On a real screen the code is minted per screen; here it is a stable sample.
const SAMPLE_QR_VALUE = 'https://www.piads.co/airbnb-welcome-book-generator/guest-demo?style=forest'

function formatters(offsetKnown: boolean) {
  const zone = offsetKnown ? 'UTC' : undefined
  return {
    time: new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: zone }),
    date: new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: zone }),
  }
}

/** The property's local day and time, re-read every 20 seconds. With a UTC
 *  offset, shift the instant and format it as UTC, which is exact for the
 *  offset Google reported (including half-hour zones). */
function useLocalNow(utcOffsetMinutes?: number | null): { time: string; date: string } {
  const offsetKnown = typeof utcOffsetMinutes === 'number'
  const format = useMemo(() => formatters(offsetKnown), [offsetKnown])
  const [value, setValue] = useState({ time: '', date: '' })

  useEffect(() => {
    const read = () => {
      const now = new Date()
      const at = offsetKnown ? new Date(now.getTime() + (utcOffsetMinutes as number) * 60_000) : now
      setValue({ time: format.time.format(at), date: format.date.format(at) })
    }
    read()
    const t = setInterval(read, 20_000)
    return () => clearInterval(t)
  }, [format, offsetKnown, utcOffsetMinutes])

  return value
}

/** One short line under the name: the host's own words when they wrote some,
 *  otherwise today's closing time. Never both, so the strip stays scannable. */
function detailFor(p: WelcomePick): string {
  if (p.blurb) return p.blurb
  if (!p.closes_at) return ''
  if (p.closes_at === 'Closed') return 'closed today'
  if (p.closes_at === 'Open 24 hours') return 'open 24 hours'
  return `open till ${p.closes_at}`
}

function PickTile({ pick, preview, open }: { pick: WelcomePick; preview?: boolean; open?: () => void }) {
  const detail = detailFor(pick)
  return (
    <div style={styles.tile}>
      {open && <button type="button" data-open-pick aria-label={`View ${pick.name}`} aria-haspopup="dialog" tabIndex={-1} onClick={open} />}
      <div style={styles.tilePhotoWrap}>
        {pick.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={pick.photo_url} alt="" crossOrigin={preview ? undefined : "anonymous"} referrerPolicy="no-referrer" onError={event=>{event.currentTarget.style.visibility="hidden"}} style={styles.tilePhoto} />
        ) : (
          <div style={{ ...styles.tilePhoto, background: '#3A3129' }} />
        )}
        {pick.credit && <small style={{ position:"absolute", bottom:"0.35cqw", left:"0.65cqw", color:"white", textShadow:"0 1px 3px #000", fontSize:"0.76cqw", maxWidth:"92%", overflow:"hidden", whiteSpace:"nowrap" }}>{pick.credit} · Google Maps</small>}
        {pick.sponsored && (
          <>
            <span style={styles.badge}>Sponsored</span>
            {detail && <span style={styles.offer}>{detail}</span>}
          </>
        )}
        {pick.inset_photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={pick.inset_photo_url} alt="" crossOrigin="anonymous" style={styles.tileInset} />
        ) : null}
      </div>
      <div style={styles.tileCaption}>
        <span style={styles.tileName}>{pick.name}</span>
        {detail && !pick.sponsored ? <span style={styles.tileDetail}> · {detail}</span> : null}
      </div>
    </div>
  )
}

export function WelcomeScreen({ data, willow = false, frozen = false, paused = false, guideUrl, sampleGuideUrl, background, onPick }: {
  onPick?: (index: number) => void
  data: WelcomeScreenData
  willow?: boolean
  frozen?: boolean
  paused?: boolean
  guideUrl?: string | null
  sampleGuideUrl?: string
  background?: React.ReactNode
}) {
  const now = useLocalNow(data.utc_offset_minutes)
  const picks = data.picks || []
  const greeting = data.guest_name ? `Welcome, ${data.guest_name}` : 'Welcome'

  return (
    <div style={styles.root}>
      <style>{`@keyframes gw-roll { from { transform: translate3d(0,0,0) } to { transform: translate3d(-50%,0,0) } } @media (prefers-reduced-motion: reduce) { [data-welcome-marquee] { animation: none !important; } }`}</style>
      {background ?? (data.background_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={data.background_url} key={data.background_url} alt="" referrerPolicy="no-referrer" crossOrigin={guideUrl === undefined ? "anonymous" : undefined} onError={e => { e.currentTarget.style.display = "none" }} style={styles.bg} />
      ) : (
        <div style={{ ...styles.bg, background: FALLBACK_BG }} />
      ))}
      <div style={styles.wash} />
      <div style={styles.vignette} />

      <div style={styles.content}>
        <div className="gw-top" style={styles.top}>
          <div style={styles.greetingBlock}>
            <div style={willow ? {...styles.greeting, ...twoLines, fontSize:greeting.length>24 ? "4.1cqw" : "5.6cqw"} : styles.greeting}>{greeting}</div>
            {data.welcome_message ? <div style={willow ? {...styles.message,...twoLines} : styles.message}>{data.welcome_message}</div> : null}
            {data.property_name ? (
              <div style={styles.propertyRow}>
                <span style={styles.propertyRule} />
                <span style={willow ? {...styles.property,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",maxWidth:"50cqw"} : styles.property}>{data.property_name}</span>
              </div>
            ) : null}

            {!frozen && <div style={{ ...styles.nowBlock, ...(data.streaming && { marginTop: willow && greeting.length < 23 ? '4.5cqh' : '2.4cqh' }) }}>
              <div style={styles.nowLine}>
                <span>{now.time}</span>
                {typeof data.weather?.temp_f === 'number' ? (
                  <>
                    <span style={styles.nowSep} />
                    <span>{data.weather.temp_f}&deg;{willow && "F"}</span>
                  </>
                ) : null}
              </div>
              <div style={styles.nowMeta}>
                {now.date}
                {!willow && data.weather?.condition ? <span style={styles.nowMetaDim}> &middot; {data.weather.condition}</span> : null}
              </div>
            </div>}
            {data.streaming && (
              <div style={willow ? {...styles.apps,position:"absolute",top:"57cqh",left:"4.2cqw",marginTop:0,gap:"1cqw"} : styles.apps} role="group" aria-label="Example streaming shortcuts">
                {streamingApps.map(({ name, logo, width, background }) => (
                  <span key={logo} style={{ ...styles.app, background,...(willow && {width:"9.5cqw",height:"5.65cqw",borderRadius:"1cqw"}) }}>
                    {/* Local vectors scale with the TV and remain sharp in PNG exports. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/streaming/${logo}.svg`} alt={name} style={{ width, height: 'auto' }} />
                  </span>
                ))}
              </div>
            )}
          </div>

          <GuestGuidePanel willow={willow} panelStyle={data.guest_panel_style} sample={guideUrl === undefined} frozen={frozen} url={guideUrl === undefined ? sampleGuideUrl || SAMPLE_QR_VALUE : guideUrl} checkout={data.checkout_text} />
        </div>

        {picks.length > 0 ? (
          <div className="gw-picks" style={styles.picksRow}>
            <div style={styles.picksLabel}>{willow ? 'Explore nearby' : guideUrl !== undefined || picks.some(p => p.sponsored) ? 'Around the neighborhood' : 'Local picks from your host'}</div>
            {frozen ? (
              <div style={styles.frozenRow}>
                {picks.slice(0, FROZEN_PICKS).map((p) => (
                  <PickTile key={p.place_id} pick={{ ...p, closes_at: null }} />
                ))}
              </div>
            ) : (
              <div style={styles.marquee}>
                <div data-welcome-marquee style={{ ...styles.track, animationDuration: `${picks.length * SECONDS_PER_PICK}s`, animationPlayState: paused ? 'paused' : 'running' }}>
                  {/* Rendered twice so the -50% translate loops with no seam. */}
                  {[...picks, ...picks].map((p, i) => (
                    <PickTile key={`${i}-${p.place_id}`} pick={p} preview={guideUrl !== undefined} open={onPick ? () => onPick(i % picks.length) : undefined} />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}

const twoLines: React.CSSProperties = { display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }
const styles: Record<string, React.CSSProperties> = {
  root: {
    position: 'absolute',
    inset: 0,
    ['containerType' as any]: 'size',
    overflow: 'hidden',
    background: INK,
    color: WARM_WHITE,
    fontFamily: SERIF,
    textAlign: 'left',
  },
  bg: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' },
  wash: {
    position: 'absolute',
    inset: 0,
    background:
      'linear-gradient(102deg, rgba(15,11,8,.78) 0%, rgba(15,11,8,.62) 32%, rgba(15,11,8,.24) 58%, rgba(15,11,8,.06) 78%)',
  },
  vignette: {
    position: 'absolute',
    inset: 0,
    background:
      'radial-gradient(120% 90% at 50% 40%, rgba(0,0,0,0) 45%, rgba(12,9,6,.42) 100%), linear-gradient(0deg, rgba(12,9,6,.78) 0%, rgba(12,9,6,0) 44%)',
  },
  content: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: '5.5cqh 4.2cqw',
  },
  top: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '3cqw' },
  greetingBlock: { maxWidth: 'var(--gw-story, 54cqw)', paddingTop: '1.5cqh' },
  greeting: {
    overflowWrap: 'anywhere',
    fontSize: 'var(--gw-greeting, 5.6cqw)',
    fontWeight: 400,
    lineHeight: 0.96,
    letterSpacing: '-0.018em',
    color: WARM_WHITE,
    textShadow: '0 2px 30px rgba(0,0,0,.35)',
  },
  message: {
    fontFamily: SANS,
    fontSize: 'var(--gw-message, 1.65cqw)',
    fontWeight: 400,
    marginTop: 'var(--gw-spacing, 2.4cqh)',
    lineHeight: 1.4,
    color: 'rgba(255,248,240,.84)',
    maxWidth: 'var(--gw-measure, 42cqw)',
    textShadow: '0 1px 16px rgba(0,0,0,.35)',
  },
  nowBlock: { marginTop: 'var(--gw-clock-gap, 4.5cqh)' },
  nowLine: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '1.1cqw',
    fontSize: 'var(--gw-time, 3.1cqw)',
    lineHeight: 1,
    color: WARM_WHITE,
    letterSpacing: '-0.01em',
    textShadow: '0 2px 24px rgba(0,0,0,.4)',
    minHeight: '3.1cqw',
  },
  nowSep: {
    width: '0.42cqw',
    height: '0.42cqw',
    minWidth: 1,
    minHeight: 1,
    borderRadius: '50%',
    background: BRASS,
    alignSelf: 'center',
    opacity: 0.9,
  },
  nowMeta: {
    fontFamily: SANS,
    fontSize: 'var(--gw-meta, 0.95cqw)',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.24em',
    color: 'rgba(255,248,240,.88)',
    marginTop: '1.4cqh',
    textShadow: '0 1px 14px rgba(0,0,0,.4)',
  },
  nowMetaDim: { color: 'rgba(255,248,240,.5)' },
  propertyRow: { display: 'flex', alignItems: 'center', gap: '0.9cqw', marginTop: 'var(--gw-spacing, 3cqh)' },
  propertyRule: { display: 'block', width: '3.2cqw', height: 1, background: 'rgba(255,248,240,.45)' },
  property: {
    fontFamily: SANS,
    fontSize: 'var(--gw-meta, 0.88cqw)',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.28em',
    color: 'rgba(255,248,240,.84)',
  },
  picksRow: { display: 'flex', flexDirection: 'column', gap: '1.6cqh' },
  picksLabel: {
    fontFamily: SANS,
    fontSize: 'var(--gw-meta, 0.8cqw)',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.28em',
    color: 'rgba(255,248,240,.88)',
    textShadow: '0 1px 10px rgba(0,0,0,.5)',
  },
  // No card behind a pick: the photograph sits on the backdrop with its own
  // radius and the caption reads on the scrim.
  marquee: {
    overflow: 'hidden',
    width: '100%',
    maskImage: 'linear-gradient(90deg, transparent 0, #000 3%, #000 97%, transparent 100%)',
    WebkitMaskImage: 'linear-gradient(90deg, transparent 0, #000 3%, #000 97%, transparent 100%)',
  },
  track: {
    display: 'flex',
    gap: '1.6cqw',
    width: 'max-content',
    animationName: 'gw-roll',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
    willChange: 'transform',
  },
  frozenRow: { display: 'flex', gap: '1.6cqw' },
  tile: { width: 'var(--gw-tile, 21cqw)', flex: '0 0 auto' },
  tilePhotoWrap: { position: 'relative', width: '100%', height: 'var(--gw-photo, 15.5cqh)' },
  tilePhoto: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
    borderRadius: '0.833cqw',
    boxShadow: '0 10px 28px -10px rgba(12,9,6,.65)',
  },
  offer: {
    position: 'absolute', inset: 'auto 0 0', borderRadius: '0 0 .833cqw .833cqw',
    background: 'linear-gradient(transparent, rgba(18,11,4,.92))', color: '#fff',
    font: '700 1.31cqw/1.1 ' + SANS, padding: '2cqh .8cqw 1.15cqh', letterSpacing: '-.025em',
  },
  badge: {
    position: 'absolute', left: '0.7cqw', top: '1.15cqh', background: '#e1f78d',
    borderRadius: '2cqw', font: '700 1.32cqw/1.3 ' + SANS, padding: '0.26cqw 0.68cqw', color: INK,
  },
  apps: { display: 'flex', gap: '0.65cqw', marginTop: '3.3cqh' },
  app: {
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    width: '8.25cqw', height: '8.1cqh', borderRadius: '0.7cqw',
    boxShadow: '0 4px 14px #0002',
  },
  tileInset: {
    position: 'absolute',
    left: '1cqw',
    bottom: '-1.6cqh',
    width: '4.4cqw',
    height: '4.4cqw',
    objectFit: 'cover',
    borderRadius: '50%',
    border: 'max(1px, 0.156cqw) solid rgba(255,248,240,.92)',
    boxShadow: '0 6px 16px -4px rgba(12,9,6,.6)',
  },
  tileCaption: {
    fontFamily: SANS,
    marginTop: '2.6cqh',
    fontSize: 'var(--gw-caption, 0.95cqw)',
    lineHeight: 1.35,
    color: 'rgba(255,248,240,.88)',
    textShadow: '0 1px 10px rgba(0,0,0,.55)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  tileName: { fontWeight: 700, color: WARM_WHITE },
  tileDetail: { fontWeight: 400 },
}
