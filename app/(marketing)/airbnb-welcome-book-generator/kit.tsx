'use client'

import type { CSSProperties, ReactNode } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import {
  BOOK_THEMES,
  bookArtwork,
  isLocationEdition,
  locationCoverTitle,
  customLines,
  guestMessages,
  mapsUrl,
  listingParagraphs,
  wifiQrValue,
  type KitData,
  type PaperSize,
} from './kit-text'
export * from './kit-text'

export const PAGE_W = 816
export const PAGE_H = 1056
const SERIF = 'var(--font-editorial), "Instrument Serif", Georgia, serif'
const SANS = 'var(--font-sans), "Instrument Sans", Arial, sans-serif'
const INK = 'var(--book-ink)'
const ACCENT = 'var(--book-accent)'
const PAPER = 'var(--book-paper)'
const MUTED = '#5e6660'
const LINE = '#dce2d9'
const eyebrow: CSSProperties = {
  fontFamily: SANS,
  fontSize: 12,
  letterSpacing: '.2em',
  textTransform: 'uppercase',
  fontWeight: 600,
  color: ACCENT,
}
const copy: CSSProperties = {
  fontSize: 19,
  lineHeight: 1.55,
  color: MUTED,
  whiteSpace: 'pre-line',
  overflowWrap: 'anywhere',
}
const box: CSSProperties = {
  background: PAPER,
  padding: '24px 28px',
  borderRadius: 14,
  border: `1px solid ${LINE}`,
}

function Sheet({
  data,
  section,
  title,
  intro,
  children,
  titleSize = 60,
}: {
  data: KitData
  section: string
  title: string
  intro?: string
  children: ReactNode
  titleSize?: number
}) {
  const theme = BOOK_THEMES.find((t) => t.key === data.theme) || BOOK_THEMES[0]
  const postcard = theme.key === 'coast'
  const journal = theme.key === 'clay'
  const illustration = { forest: 'illustrated-stay', coast: 'weekend-postcard', clay: 'retreat-journal' }[theme.key]
  const decor = section !== 'Wi-Fi' && !section.startsWith('Host copy')
  const gallery = data.listing?.photos || []
  const scenes: Record<string, number> = {
    'Start here': 1,
    'At your stay': 2,
    Arriving: 3,
    'At home': 4,
    'House notes': 5,
    'Until next time': 0,
  }
  const scene = gallery.length ? gallery[scenes[section] % gallery.length] : undefined
  const nearby = data.picks.filter((p) => p.photo_url)
  const feature =
    section === 'The neighborhood' ? nearby[0] : !data.photo && section === 'Start here' ? nearby[1] : undefined
  const photo = feature?.photo_url || scene?.url || data.artwork || data.photo
  const backdrop = photo || '/guest-demo/art/' + illustration + '.jpg'
  return (
    <div
      data-book-page={section}
      style={
        {
          '--book-ink': theme.ink,
          '--book-accent': theme.accent,
          '--book-paper': theme.paper,
          position: 'relative',
          width: PAGE_W,
          height: PAGE_H,
          boxSizing: 'border-box',
          padding: '52px 64px 34px',
          background: journal ? '#f9f8f5' : theme.paper,
          borderLeft: postcard ? '10px solid #233f89' : undefined,
          borderRight: postcard ? '10px solid #233f89' : undefined,
          color: INK,
          fontFamily: SANS,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        } as CSSProperties
      }
    >
      {theme.key === 'forest' && !decor && (
        <img
          src="/guest-demo/botanical-frame.png"
          alt=""
          style={{
            position: 'absolute',
            inset: 16,
            width: 'calc(100% - 32px)',
            height: 'calc(100% - 32px)',
            opacity: 0.24,
            pointerEvents: 'none',
          }}
        />
      )}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          paddingBottom: 20,
          borderBottom: `1px solid ${LINE}`,
          ...eyebrow,
        }}
      >
        <span style={{ flex: 1, overflowWrap: 'anywhere' }}>{data.propertyName || 'Your stay'}</span>
        <span style={{ color: MUTED, letterSpacing: '.08em', flexShrink: 0 }}>{section}</span>
      </div>
      <div data-book-content style={{ flex: decor ? '0 1 auto' : 1, minHeight: 0, paddingTop: 30, position: 'relative' }}>
        <h1
          style={{
            fontFamily: SERIF,
            fontSize: titleSize,
            fontWeight: postcard ? 700 : 400,
            color: INK,
            fontStyle: theme.key === 'forest' ? 'italic' : 'normal',
            lineHeight: 1.05,
            letterSpacing: '-.02em',
            margin: '0 0 18px',
            overflowWrap: 'anywhere',
          }}
        >
          {title}
        </h1>
        {intro && <p style={{ ...copy, margin: '0 0 28px', fontSize: 17 }}>{intro}</p>}
        {children}
      </div>
      {decor && (
        <div style={{ position: 'relative', flex: '1 0 0', minHeight: 0, overflow: 'hidden', margin: '0 -64px -34px' }}>
          <img src={backdrop} alt="" style={{ ...fullPhoto, objectPosition: 'center 56%' }} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(180deg,${theme.paper},${theme.paper}00 42%,transparent 64%,#0c211e9e)`,
            }}
          />
        </div>
      )}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          justifyContent: 'space-between',
          gap: 20,
          borderTop: `1px solid ${LINE}`,
          padding: '14px 64px 0',
          margin: decor ? '34px -64px 0' : '20px -64px 0',
          background: theme.paper,
          fontSize: 11,
          color: MUTED,
        }}
      >
        <span style={{ maxWidth: 405, overflowWrap: 'anywhere' }}>
          {!decor || data.sample
            ? data.city
            : feature
              ? feature.name + ' · Google Maps'
              : !photo
                ? 'Guide illustration'
                : photo === data.artwork
                  ? 'AI artwork'
                  : data.city}
        </span>
        <span>{data.sample ? 'Sample guide · Fictional property · ' : ''}Made with PiAds · piads.co</span>
      </div>
    </div>
  )
}
function Detail({ title, children }: { title: string; children?: string }) {
  if (!children?.trim()) return null
  return (
    <section style={{ marginTop: 22 }}>
      <h2 style={{ ...eyebrow, margin: '0 0 8px' }}>{title}</h2>
      <p style={{ ...copy, margin: 0 }}>{children}</p>
    </section>
  )
}
function Checklist({ items, numbered = false }: { items: string[]; numbered?: boolean }) {
  return (
    <ul
      style={{
        margin: '24px 0',
        padding: 0,
        listStyle: 'none',
        display: 'grid',
        gap: 18,
      }}
    >
      {items.map((item, i) => (
        <li
          key={`${i}-${item}`}
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 16,
            fontSize: 20,
            lineHeight: 1.45,
            overflowWrap: 'anywhere',
          }}
        >
          <span
            style={{
              border: `1px solid ${LINE}`,
              color: ACCENT,
              width: 30,
              height: 30,
              borderRadius: numbered ? '50%' : 7,
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
              fontSize: 14,
            }}
          >
            {numbered ? String(i + 1).padStart(2, '0') : '✓'}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}
// Photographic spreads extend to the paper edges. Keep the title, captions,
// directions and codes inside the printable area even on a non-borderless printer.
function photoTheme(data: KitData) {
  return BOOK_THEMES.find((t) => t.key === data.theme) || BOOK_THEMES[0]
}

const spread: CSSProperties = {
  position: 'relative',
  width: PAGE_W,
  height: PAGE_H,
  overflow: 'hidden',
  color: '#fffdf6',
  fontFamily: SANS,
  background: '#172a24',
  isolation: 'isolate',
}
const fullPhoto: CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  objectPosition: 'center',
  display: 'block',
}
const lightLabel: CSSProperties = { ...eyebrow, color: '#fffdf6', margin: 0, fontSize: 13 }
const photoShade: CSSProperties = {
  position: 'absolute',
  inset: 0,
  background: 'linear-gradient(180deg,rgba(6,17,15,.62),transparent 25%,rgba(6,17,15,.05) 37%,rgba(6,17,15,.89) 100%)',
}
const spreadTitle: CSSProperties = {
  fontFamily: SERIF,
  fontWeight: 400,
  lineHeight: 1,
  letterSpacing: '-.025em',
  overflowWrap: 'anywhere',
  margin: 0,
}
const inset: CSSProperties = { position: 'absolute', left: 58, right: 58 }
function PhotoHeader({ label, detail }: { label: string; detail: string }) {
  return (
    <div
      style={{
        ...inset,
        top: 54,
        display: 'flex',
        gap: 30,
        justifyContent: 'space-between',
        alignItems: 'baseline',
        borderBottom: '1px solid #ffffff85',
        paddingBottom: 18,
      }}
    >
      <span style={{ ...lightLabel, maxWidth: '70%', overflowWrap: 'anywhere' }}>{label}</span>
      <span style={{ ...lightLabel, letterSpacing: '.12em', textAlign: 'right' }}>{detail}</span>
    </div>
  )
}

export function CoverPage({ data }: { data: KitData }) {
  const art = bookArtwork(data)
  const theme = photoTheme(data)
  const title = locationCoverTitle(data)
  const local = isLocationEdition(data)
  return (
    <div data-book-page="Your guest guide" style={spread}>
      <img src={art.src} alt="" style={fullPhoto} />
      <div
        style={{
          ...photoShade,
          background: `linear-gradient(180deg,rgba(10,18,15,.65),transparent 26%,transparent 34%,${theme.ink}a3 62%,${theme.ink} 100%)`,
        }}
      />
      <PhotoHeader
        label={data.sample ? 'Sample guest guide' : 'Your guest guide'}
        detail={data.city && title !== data.city ? data.city : 'PiAds Guest'}
      />
      <div style={{ ...inset, bottom: 54 }}>
        <p style={{ ...lightLabel, marginBottom: 20 }}>{local ? 'Welcome to' : 'Welcome to your stay'}</p>
        <h1
          style={{
            ...spreadTitle,
            fontStyle: theme.key === 'coast' ? 'italic' : 'normal',
            fontSize: title.length > 65 ? 59 : title.length > 32 ? 76 : title.length > 16 ? 94 : 112,
          }}
        >
          {title}
        </h1>
        <div style={{ width: 72, height: 2, background: theme.paper, margin: '30px 0 24px' }} />
        <p style={{ fontSize: 24, lineHeight: 1.38, maxWidth: 625, margin: 0, overflowWrap: 'anywhere' }}>
          {data.message || 'Make yourself at home.'}
        </p>
        <div
          style={{
            marginTop: 62,
            borderTop: '1px solid #ffffff70',
            paddingTop: 18,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 28,
            fontSize: 12,
          }}
        >
          <span style={{ maxWidth: 510, overflowWrap: 'anywhere' }}>
            {art.caption || data.details.hostName || 'Guest welcome book'}
          </span>
          <span>Made with PiAds</span>
        </div>
      </div>
    </div>
  )
}

export function OpeningPage({ data }: { data: KitData }) {
  const sections = [
    ...(data.listing ? [['property', 'Get to know your stay', 'Your property’s story, amenities and photos.']] : []),
    ['arrival', 'Arrive & settle in', 'Your address, arrival notes and a way to reach your host.'],
    ...(data.details.wifiName
      ? [['home', 'Make yourself at home', 'Your Wi-Fi connection and the details your host has shared.']]
      : []),
    ...(data.picks.length
      ? [['local', 'Explore the neighborhood', `${data.picks.length} local places, with individual pages and map links.`]]
      : []),
    ['checkout', 'Until next time', 'Your checkout notes and one last goodbye.'],
  ]
  return (
    <Sheet
      data={data}
      section="Start here"
      title="Inside your guide."
      intro={data.message || 'Settle in, find your bearings, and make a few new memories.'}
    >
      <div style={{ display: 'grid', gap: 17, marginTop: 28 }}>
        {sections.map(([key, title, text], index) => (
          <div key={key} style={{ display: 'flex', gap: 22, borderBottom: `1px solid ${LINE}`, paddingBottom: 17 }}>
            <span style={{ fontFamily: SERIF, fontSize: 32, color: ACCENT }}>{String(index + 1).padStart(2, '0')}</span>
            <div>
              <div style={{ fontFamily: SERIF, fontSize: 28 }}>{title}</div>
              <p style={{ ...copy, fontSize: 15, margin: '5px 0 0' }}>{text}</p>
            </div>
          </div>
        ))}
      </div>
      <p style={{ ...copy, fontSize: 13, marginTop: 22 }}>
        Tap a map link on your phone or scan a printed code with your camera for directions.
      </p>
    </Sheet>
  )
}

export function ArrivalPage({ data }: { data: KitData }) {
  const d = data.details
  return (
    <Sheet
      data={data}
      section="Arriving"
      title="A smooth arrival."
      intro="The details you need to find your way and settle in."
    >
      <div style={box}>
        <Detail
          title={data.listing && !data.address ? 'Area · confirm the exact address with your host' : 'Property address'}
        >
          {data.address || data.listing?.location}
        </Detail>
        <Detail title="Check-in">{d.checkIn}</Detail>
      </div>
      {data.address && !data.sample && (
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.address)}`}
          style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 20, textDecoration: 'none', color: INK }}
        >
          <QRCodeSVG
            value={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.address)}`}
            size={76}
            bgColor="#fff"
            fgColor="#173f33"
            marginSize={3}
          />
          <span style={{ fontSize: 15 }}>
            Find your way here ↗<br />
            <span style={{ fontSize: 12, color: MUTED }}>
              Tap or scan for Google Maps. Confirm entry details with your host.
            </span>
          </span>
        </a>
      )}
      <Detail title="Finding your way in">{d.arrival}</Detail>
      <Detail title="Parking & getting around">{d.parking}</Detail>
      {d.hostContact && (
        <div style={{ ...box, marginTop: 30 }}>
          <div style={eyebrow}>Your host is here to help</div>
          <p style={{ ...copy, margin: '10px 0 0', color: INK }}>{[d.hostName, d.hostContact].filter(Boolean).join('\n')}</p>
        </div>
      )}
    </Sheet>
  )
}
export function WelcomeSignPage({ data }: { data: KitData }) {
  const { wifiName, wifiPassword } = data.details
  const blank = (
    <span
      style={{
        display: 'block',
        borderBottom: `1px solid ${LINE}`,
        height: 28,
        width: '100%',
      }}
    />
  )
  return (
    <Sheet data={data} section="Wi-Fi" title="Stay connected." intro="Your Wi-Fi details, all in one place.">
      <div style={{ ...box, padding: 34 }}>
        <div style={eyebrow}>Network</div>
        <div
          style={{
            fontSize: 30,
            margin: '12px 0 30px',
            fontWeight: 600,
            overflowWrap: 'anywhere',
          }}
        >
          {wifiName || blank}
        </div>
        <div style={eyebrow}>Password</div>
        <div
          style={{
            fontFamily: 'ui-monospace, monospace',
            fontSize: 22,
            lineHeight: 1.4,
            marginTop: 12,
            overflowWrap: 'anywhere',
            whiteSpace: 'pre-wrap',
          }}
        >
          {wifiName ? wifiPassword || 'No password needed' : blank}
        </div>
      </div>
      {wifiName ? (
        <div style={{ textAlign: 'center', marginTop: 38 }}>
          <div
            style={{
              display: 'inline-block',
              padding: 18,
              border: `1px solid ${LINE}`,
              borderRadius: 18,
            }}
          >
            <QRCodeSVG value={wifiQrValue(wifiName, wifiPassword)} size={220} level="M" fgColor="#183d32" bgColor="#fff" />
          </div>
          <p style={{ ...copy, fontSize: 16 }}>Open your camera and scan to join.</p>
        </div>
      ) : (
        <p style={{ ...copy, marginTop: 36 }}>Ask your host for the Wi-Fi details.</p>
      )}
    </Sheet>
  )
}
export function HomePage({ data }: { data: KitData }) {
  return (
    <Sheet data={data} section="At home" title="The little things." intro="A few helpful details for a comfortable stay.">
      <Detail title="Around the house">{data.details.homeTips}</Detail>
      <Detail title="Safety & useful locations">{data.details.safety}</Detail>
      <Detail title="Need a hand?">{data.details.hostContact}</Detail>
    </Sheet>
  )
}
export function RulesPage({ data }: { data: KitData }) {
  return (
    <Sheet
      data={data}
      section="House notes"
      title="House rules"
      intro="Thank you for looking after our home and being considerate of our neighbors."
    >
      <Checklist items={[...data.details.rules, ...customLines(data.details.customRules)]} />
    </Sheet>
  )
}
export function LocalGuidePage({ data }: { data: KitData }) {
  const compact = data.picks.length > 8
  const photoGrid = data.picks.some((p) => p.photo_url) && !data.picks.some((p) => p.name.length > 60)
  return (
    <Sheet
      data={data}
      section="The neighborhood"
      title="Explore nearby."
      intro={
        data.sample
          ? 'Illustrative recommendations for this sample.'
          : `Places to explore around ${data.city || 'your stay'}. Each has its own page, with a map to take you there.`
      }
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: photoGrid ? '1fr 1fr' : '1fr',
          columnGap: 24,
          rowGap: 0,
          marginTop: 24,
        }}
      >
        {data.picks.map((pick, i) => (
          <a
            key={pick.place_id}
            href={data.sample ? undefined : mapsUrl(pick)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: photoGrid ? '14px 0' : compact ? '6px 0' : '8px 0',
              borderBottom: `1px solid ${LINE}`,
              textDecoration: 'none',
              color: INK,
            }}
          >
            {photoGrid && pick.photo_url && (
              <img
                src={pick.photo_url}
                alt=""
                style={{
                  width: compact ? 64 : 88,
                  height: compact ? 54 : 84,
                  objectFit: 'cover',
                  borderRadius: data.theme === 'forest' ? '36px 36px 3px 3px' : 2,
                  flexShrink: 0,
                }}
              />
            )}
            <span style={{ ...eyebrow, width: 20, flexShrink: 0 }}>{String(i + 1).padStart(2, '0')}</span>
            <span
              style={{
                fontFamily: SERIF,
                fontSize: photoGrid ? 22 : compact ? 17 : 22,
                lineHeight: 1.1,
                overflowWrap: 'anywhere',
              }}
            >
              {pick.name}
            </span>
            <span style={{ marginLeft: 'auto' }}>↗</span>
          </a>
        ))}
      </div>
      <p style={{ ...copy, fontSize: 12, marginTop: 22 }}>
        {data.sample
          ? 'Sample names and photographs.'
          : 'Places from Google Maps. Check current hours and availability before visiting.'}
      </p>
    </Sheet>
  )
}

function PlacePage({ data, index }: { data: KitData; index: number }) {
  const pick = data.picks[index]
  if (!pick) return null
  const art = bookArtwork(data)
  const theme = photoTheme(data)
  return (
    <div data-book-page={pick.name} style={spread}>
      <img src={pick.photo_url || art.src} alt="" style={fullPhoto} />
      <div style={photoShade} />
      <PhotoHeader label={data.propertyName || data.city} detail={`Explore  /  ${String(index + 1).padStart(2, '0')}`} />
      <div style={{ ...inset, bottom: 54 }}>
        <div
          style={{
            background: theme.paper,
            color: theme.ink,
            padding: '35px 40px 30px',
            borderRadius: data.theme === 'forest' ? 18 : 0,
          }}
        >
          <p style={{ ...eyebrow, color: theme.ink, margin: '0 0 16px' }}>Around the neighborhood</p>
          <h2 style={{ ...spreadTitle, fontSize: pick.name.length > 90 ? 40 : pick.name.length > 40 ? 54 : 72 }}>
            {pick.name}
          </h2>
          {pick.blurb && (
            <p style={{ fontSize: 20, lineHeight: 1.42, margin: '18px 0 0', overflowWrap: 'anywhere' }}>{pick.blurb}</p>
          )}
          {!data.sample && (
            <a
              href={mapsUrl(pick)}
              style={{
                display: 'flex',
                gap: 24,
                alignItems: 'center',
                borderTop: '1px solid ' + theme.ink + '44',
                marginTop: 25,
                paddingTop: 22,
                textDecoration: 'none',
                color: theme.ink,
              }}
            >
              <QRCodeSVG
                value={mapsUrl(pick)}
                size={126}
                level="M"
                fgColor="#102d24"
                bgColor="#fff"
                marginSize={4}
                style={{ flexShrink: 0 }}
              />
              <div>
                <div style={{ fontFamily: SERIF, fontSize: 33 }}>Open in Google Maps ↗</div>
                <p style={{ fontSize: 16, margin: '6px 0 0' }}>Tap or scan for directions and current hours.</p>
              </div>
            </a>
          )}
          <p style={{ fontSize: 12, margin: '20px 0 0' }}>
            {pick.photo_url
              ? data.sample
                ? 'Sample photograph'
                : 'Place photo via Google Maps'
              : art.caption || 'Cover image · Place photo unavailable'}
          </p>
        </div>
      </div>
    </div>
  )
}

export function CheckoutPage({ data }: { data: KitData }) {
  return (
    <Sheet
      data={data}
      section="Until next time"
      title="Before you go."
      intro={data.checkout || 'Please check your booking for your checkout time.'}
    >
      <Checklist numbered items={[...data.details.checkoutSteps, ...customLines(data.details.customCheckout)]} />
      <div style={{ ...box, marginTop: 24 }}>
        <div style={{ fontFamily: SERIF, fontSize: 40, lineHeight: 1.1 }}>Thank you for staying.</div>
        <p style={copy}>We hope you’re taking home a few good memories. Safe travels, and you’re welcome back anytime.</p>
        {data.details.hostContact && <Detail title="Left something behind?">{data.details.hostContact}</Detail>}
      </div>
    </Sheet>
  )
}
export function MessagesPage({ data }: { data: KitData }) {
  return (
    <Sheet
      data={data}
      section="Host copy / keep separate"
      title="A thoughtful message goes a long way."
      intro="For you, the host. Replace [guest name] and review each message before sending."
    >
      <div style={{ display: 'grid', gap: 20 }}>
        {guestMessages(data).map((m) => (
          <div key={m.title} style={box}>
            <div style={eyebrow}>{m.when}</div>
            <h2 style={{ fontSize: 20, margin: '8px 0' }}>{m.title}</h2>
            <p style={{ ...copy, fontSize: 16, margin: 0 }}>{m.text}</p>
          </div>
        ))}
      </div>
    </Sheet>
  )
}
function PropertyStoryPage({ data, index }: { data: KitData; index: number }) {
  const text = listingParagraphs(data.listing?.description || '')[index]
  const photo = data.listing?.photos[index % (data.listing?.photos.length || 1)]
  const theme = photoTheme(data)
  const art = bookArtwork(data)
  return (
    <div data-book-page="Your property" style={spread}>
      <img src={photo?.url || art.src} alt={photo?.caption || ''} style={fullPhoto} />
      <div style={photoShade} />
      <PhotoHeader label={data.propertyName} detail="Your stay" />
      <div style={{ ...inset, bottom: 52 }}>
        <div
          style={{
            padding: '33px 38px',
            background: theme.paper,
            color: theme.ink,
            borderRadius: theme.key === 'forest' ? 16 : 0,
          }}
        >
          <h2 style={{ ...spreadTitle, fontSize: 48 }}>{index === 0 ? 'Make yourself at home.' : 'About your stay.'}</h2>
          <p style={{ fontSize: 18, lineHeight: 1.5, margin: '20px 0 0', overflowWrap: 'anywhere' }}>{text}</p>
          <p style={{ fontSize: 12, margin: '21px 0 0' }}>{photo ? 'From the property listing' : art.caption}</p>
        </div>
      </div>
    </div>
  )
}
function PropertyAmenitiesPage({ data, index }: { data: KitData; index: number }) {
  const amenities = data.listing?.amenities.slice(index * 16, (index + 1) * 16) || []
  return (
    <Sheet data={data} section="At your stay" title="What’s here" intro="Amenities listed for this property." titleSize={48}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 22px', marginTop: 14 }}>
        {amenities.map((item) => (
          <div
            key={item}
            style={{
              fontSize: 16,
              lineHeight: 1.4,
              paddingBottom: 12,
              borderBottom: `1px solid ${LINE}`,
              overflowWrap: 'anywhere',
            }}
          >
            {item}
          </div>
        ))}
      </div>
    </Sheet>
  )
}
function PropertyGalleryPage({ data, index }: { data: KitData; index: number }) {
  const photos = data.listing?.photos.slice(index * 2, (index + 1) * 2) || []
  return (
    <div
      data-book-page="A look around"
      style={{ ...spread, display: 'grid', gridAutoRows: '1fr', gap: 4, background: photoTheme(data).paper }}
    >
      {photos.map((photo, i) => (
        <figure key={photo.url} style={{ margin: 0, position: 'relative', minHeight: 0, background: '#192a22' }}>
          <img src={photo.url} alt={photo.caption} style={fullPhoto} />
          <figcaption
            style={{
              position: 'absolute',
              inset: 'auto 0 0',
              background: 'linear-gradient(transparent,rgba(6,17,15,.85))',
              padding: '108px 54px 46px',
              display: 'flex',
              gap: 20,
              alignItems: 'baseline',
            }}
          >
            <span style={lightLabel}>{String(2 * index + i + 1).padStart(2, '0')}</span>
            <span
              style={{
                fontFamily: SERIF,
                fontSize: photo.caption.length > 95 ? 24 : 33,
                lineHeight: 1.12,
                overflowWrap: 'anywhere',
              }}
            >
              {photo.caption || data.propertyName}
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

export const KIT_PAGES = [
  { key: 'cover', label: 'Welcome cover', Page: CoverPage },
  { key: 'opening', label: 'Inside your guide', Page: OpeningPage },
  ...Array.from({ length: 27 }, (_, index) => ({
    key: `property-story-${index + 1}`,
    label: `About your property ${index + 1}`,
    Page: ({ data }: { data: KitData }) => <PropertyStoryPage data={data} index={index} />,
  })),
  ...Array.from({ length: 4 }, (_, index) => ({
    key: `property-amenities-${index + 1}`,
    label: `Property amenities ${index + 1}`,
    Page: ({ data }: { data: KitData }) => <PropertyAmenitiesPage data={data} index={index} />,
  })),
  ...Array.from({ length: 3 }, (_, index) => ({
    key: `property-gallery-${index + 1}`,
    label: `Property photos ${index + 1}`,
    Page: ({ data }: { data: KitData }) => <PropertyGalleryPage data={data} index={index} />,
  })),
  { key: 'arrival', label: 'Arrival & host contact', Page: ArrivalPage },
  { key: 'welcome', label: 'Wi-Fi sign', Page: WelcomeSignPage },
  { key: 'home', label: 'House essentials', Page: HomePage },
  { key: 'rules', label: 'House rules', Page: RulesPage },
  { key: 'guide', label: 'Local guide', Page: LocalGuidePage },
  ...Array.from({ length: 12 }, (_, index) => ({
    key: `place-${index + 1}`,
    label: `Local place ${index + 1}`,
    Page: ({ data }: { data: KitData }) => <PlacePage data={data} index={index} />,
  })),
  { key: 'checkout', label: 'Checkout card', Page: CheckoutPage },
] as const
export function availableKitPages(data: KitData) {
  return KIT_PAGES.filter((p) => {
    if (p.key.startsWith('property-story-'))
      return Number(p.key.split('-').pop()) <= listingParagraphs(data.listing?.description || '').length
    if (p.key.startsWith('property-amenities-'))
      return Number(p.key.split('-').pop()) <= Math.ceil((data.listing?.amenities.length || 0) / 16)
    if (p.key.startsWith('property-gallery-'))
      return Number(p.key.split('-').pop()) <= Math.ceil((data.listing?.photos.length || 0) / 2)
    if (p.key === 'welcome') return !!data.details.wifiName.trim()
    if (p.key === 'home') return !!(data.details.homeTips.trim() || data.details.safety.trim())
    if (p.key === 'rules') return data.details.rules.length > 0 || customLines(data.details.customRules).length > 0
    if (p.key === 'guide') return data.picks.length > 0
    if (p.key.startsWith('place-')) return Number(p.key.slice(6)) <= data.picks.length
    return true
  }).map((p) => (p.key.startsWith('place-') ? { ...p, label: data.picks[Number(p.key.slice(6)) - 1].name } : p))
}

/** Raster pages retain link annotations, so the same PDF works in print and on a phone. */
export async function buildKitPdf(pages: HTMLElement[], options: { paper?: PaperSize; title?: string } = {}): Promise<Blob> {
  if (!pages.length) throw new Error('Choose at least one page to download.')
  const [{ toJpeg }, { PDFDocument, PDFName, PDFString }] = await Promise.all([import('html-to-image'), import('pdf-lib')])
  await document.fonts.ready
  const pdf = await PDFDocument.create()
  pdf.setTitle(options.title || 'Guest welcome book')
  pdf.setCreator('PiAds (piads.co)')
  const [width, height] = options.paper === 'a4' ? [595.28, 841.89] : [612, 792]
  // Longer guides can include many high-resolution full-page photos.
  const scale = width / PAGE_W
  const pageHeight = Math.round(height / scale)
  for (const node of pages) {
    // Lay out the actual paper ratio before rasterizing and measuring map links.
    const oldHeight = node.style.height
    node.style.height = pageHeight + 'px'
    try {
      await Promise.all(Array.from(node.querySelectorAll('img')).map((img) => img.decode()))
      const content = node.querySelector<HTMLElement>('[data-book-content]')
      if (content && content.scrollHeight > content.clientHeight + 2)
        throw new Error('One page has too much text. Shorten your notes and try again.')
      const dataUrl = await toJpeg(node, {
        // Places photos share an endpoint; their query strings identify different images.
        includeQueryParams: true,
        width: PAGE_W,
        height: pageHeight,
        pixelRatio: pages.length > 24 ? 1.5 : 2,
        quality: pages.length > 24 ? 0.78 : 0.9,
        backgroundColor: node.style?.backgroundColor || '#fff',
      })
      const pageImage = await pdf.embedJpg(dataUrl)
      const sheet = pdf.addPage([width, height])
      sheet.drawImage(pageImage, { x: 0, y: 0, width, height })
      const bounds = node.getBoundingClientRect()
      const links = Array.from(node.querySelectorAll<HTMLAnchorElement>('a[href]')).flatMap((link) => {
        const href = link.href
        if (!href.startsWith('https://www.google.com/maps/')) return []
        const r = link.getBoundingClientRect()
        const rect = [
          (r.left - bounds.left) * scale,
          height - ((r.bottom - bounds.top) * height) / pageHeight,
          (r.right - bounds.left) * scale,
          height - ((r.top - bounds.top) * height) / pageHeight,
        ]
        return [
          pdf.context.register(
            pdf.context.obj({
              Type: 'Annot',
              Subtype: 'Link',
              Rect: rect,
              Border: [0, 0, 0],
              A: { Type: 'Action', S: 'URI', URI: PDFString.of(href) },
            }),
          ),
        ]
      })
      if (links.length) sheet.node.set(PDFName.of('Annots'), pdf.context.obj(links))
    } finally {
      node.style.height = oldHeight
    }
  }
  const bytes = await pdf.save()
  if (bytes.length > 20 * 1024 * 1024)
    throw new Error('Your book exceeds 20 MB. Choose fewer pages in Download options and try again.')
  return new Blob([bytes as Uint8Array<ArrayBuffer>], {
    type: 'application/pdf',
  })
}
