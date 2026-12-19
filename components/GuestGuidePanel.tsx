import { Clock, Scan, Wifi } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'

interface GuestGuidePanelProps {
  panelStyle?: string
  url?: string | null
  checkout?: string
  remote?: boolean
  sample?: boolean
  frozen?: boolean
}

// Shared by the CMS, TV web player and landing page. A missing live URL
// must never send guests to a sample property.
export function GuestGuidePanel({ panelStyle, url, checkout, sample, remote, frozen }: GuestGuidePanelProps) {
  const modern = panelStyle === 'modern'
  const ready = url && new TextEncoder().encode(url).length <= 2331
  return (
    <div className="gw-guide" data-panel-style={modern ? 'modern' : 'glass'}>
      {/* Static CSS only. React 18 escapes CSS selectors in server-rendered text children. */}
      <style dangerouslySetInnerHTML={{ __html: panelStyles }} />
      {!frozen && (
        <div className="gw-panel gw-invite">
          <div className="gw-heading"><Wifi aria-hidden="true" />{remote ? "TV remote" : "Wi-Fi & house guide"}</div>
          {ready ? (
            <>
              <QRCodeSVG
                title={remote ? 'Open the TV remote' : sample ? 'Open the sample guest guide' : 'Open the guest guide'}
                value={url}
                size={256}
                level="M"
                marginSize={4}
                fgColor={modern ? '#061d19' : '#101116'}
                bgColor={modern ? '#e1f2ea' : '#f1f2f4'}
              />
              <div className="gw-hint">
                <Scan aria-hidden="true" />
                {remote ? 'Scan once to pair' : sample ? 'Scan for a sample guide' : 'Scan with your phone'}
              </div>
            </>
          ) : <div className="gw-hint">{remote ? "Try the remote below" : "Guide not ready"}</div>}
        </div>
      )}
      {checkout && (
        <div className="gw-panel gw-checkout">
          <div className="gw-heading"><Clock aria-hidden="true" />Checkout</div>
          <div className="gw-instructions">{checkout}</div>
        </div>
      )}
    </div>
  )
}

// Use the dimensions of the screen itself, including in a scaled editor or
// rotated player. Older TV browsers can fall back to viewport sizing.
const panelStyles = `
.gw-guide {
  --u: 1vw;
  flex: none;
  width: calc(22.5 * var(--u));
  color: #fff;
  font-family: ui-rounded, "SF Pro Rounded", system-ui, sans-serif;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: normal;
  text-align: left;
}
@supports (width: 1cqw) {
  .gw-guide { --u: min(1cqw, 1.8cqh); }
}
.gw-panel {
  box-sizing: border-box;
  -webkit-backdrop-filter: blur(calc(.8 * var(--u)));
  backdrop-filter: blur(calc(.8 * var(--u)));
  background: linear-gradient(135deg, rgba(38,75,67,.87), rgba(10,21,23,.95));
  border-radius: calc(1.75 * var(--u));
  box-shadow: inset 0 0 0 calc(.08 * var(--u)) rgba(255,255,255,.24),
              0 calc(.55 * var(--u)) calc(1.8 * var(--u)) rgba(0,0,0,.24);
  padding: calc(1.35 * var(--u));
}
.gw-invite { text-align: center; }
.gw-heading, .gw-hint {
  display: flex;
  align-items: center;
  font-size: calc(1.44 * var(--u));
  font-weight: 600;
}
.gw-invite .gw-heading, .gw-hint { justify-content: center; }
.gw-heading svg, .gw-hint svg {
  width: 1.07em;
  height: 1.07em;
  margin-right: .48em;
  color: #bfefd3;
  stroke-width: 2.25;
}
.gw-invite > svg {
  display: block;
  width: calc(13.4 * var(--u));
  height: auto;
  margin: calc(.93 * var(--u)) auto 0;
  border-radius: 13%;
}
.gw-hint {
  margin-top: calc(.85 * var(--u));
  color: #e1f2ea;
  font-size: calc(1.08 * var(--u));
  font-weight: 500;
}
.gw-panel + .gw-panel { margin-top: calc(.94 * var(--u)); }
.gw-checkout {
  background: linear-gradient(135deg, rgba(28,56,51,.88), rgba(10,21,23,.92));
  padding: calc(1.2 * var(--u)) calc(1.4 * var(--u));
  border-radius: calc(1.5 * var(--u));
}
.gw-checkout .gw-heading { font-size: calc(1.18 * var(--u)); }
.gw-instructions {
  margin-top: calc(.56 * var(--u));
  font-size: calc(1.08 * var(--u));
  line-height: 1.3;
  font-weight: 400;
  color: #e1f2ea;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
/* Keep the code opaque. Blur only the host's photo behind the panels. */
.gw-guide[data-panel-style="glass"] .gw-panel {
  color: white;
  background: rgba(24, 27, 33, .76);
  text-shadow: 0 .06em .26em rgba(0,0,0,.55);
  box-shadow: inset 0 0 0 max(.6px, .075 * var(--u)) rgba(255,255,255,.34),
              inset 0 calc(.085 * var(--u)) 0 rgba(255,255,255,.32),
              0 calc(.55 * var(--u)) calc(1.9 * var(--u)) rgba(0,0,0,.22);
}
@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .gw-guide[data-panel-style="glass"] .gw-panel {
    -webkit-backdrop-filter: blur(calc(1.18 * var(--u))) saturate(145%) brightness(.68);
    backdrop-filter: blur(calc(1.18 * var(--u))) saturate(145%) brightness(.68);
    background: linear-gradient(140deg, rgba(255,255,255,.13), transparent 42%, rgba(0,0,0,.14)),
                rgba(16,18,24,.32);
  }
}
.gw-guide[data-panel-style="glass"] .gw-heading svg,
.gw-guide[data-panel-style="glass"] .gw-hint svg,
.gw-guide[data-panel-style="glass"] .gw-hint,
.gw-guide[data-panel-style="glass"] .gw-instructions { color: #fff; }
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  .gw-guide[data-panel-style] .gw-panel {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    background: #132d28;
  }
  .gw-guide[data-panel-style="glass"] .gw-panel { background: #282b30; }
}
@container (orientation: portrait) {
  .gw-top {
    flex-direction: column;
    --gw-spacing: 1.5cqh;
    --gw-clock-gap: 2.4cqh;
    --gw-story: 100%;
    --gw-greeting: 8.2cqw;
    --gw-message: 2.6cqw;
    --gw-measure: 85cqw;
    --gw-time: 5.6cqw;
    --gw-meta: 1.65cqw;
  }
  .gw-guide { --u: min(2.18cqw, 1.22cqh); }
  .gw-picks { --gw-meta: 1.65cqw; --gw-tile: 42cqw; --gw-photo: 10cqh; --gw-caption: 1.8cqw; }
}
`
