'use client'
import { useRef, useState } from 'react'
import { ArrowDownToLine, ArrowRight, Check, Monitor } from 'lucide-react'
import { SignupLink } from '@/components/signup-link'
import { trackOffer } from '@/lib/use-case-tracking'
import { starterBoardSvg } from '@/lib/starter-board'
import type { StarterOffer } from '@/lib/use-case-offers'
import styles from './starter.module.css'

export function StarterEditor({ offer, industry }: { offer: StarterOffer; industry: string }) {
  const [content, setContent] = useState({ business: offer.business, heading: offer.heading, footer: offer.footer, rows: offer.rows })
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [downloaded, setDownloaded] = useState(false)
  const started = useRef(false)
  const svg = starterBoardSvg({ ...content, color: offer.color, eyebrow: offer.eyebrow })
  const imageUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  function edit() {
    setMessage(''); setDownloaded(false)
    if (!started.current) { trackOffer('use_case_offer_started', industry); started.current = true }
  }
  async function download() {
    if (busy) return
    setBusy(true); setMessage('')
    try {
      const img = new Image()
      await new Promise<void>((resolve,reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error('render')); img.src = imageUrl })
      const canvas = document.createElement('canvas'); canvas.width = 1920; canvas.height = 1080
      const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('canvas')
      ctx.drawImage(img, 0, 0)
      const blob = await new Promise<Blob>((resolve,reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('export')), 'image/png'))
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a'); a.href = url; a.download = `piads-${offer.id}.png`
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000)
      trackOffer('use_case_offer_download', industry, { format: 'png', width: 1920, height: 1080 })
      setDownloaded(true); setMessage('Your PNG is ready. If it opens in a new tab, save the image to your device.')
    } catch { setMessage('We couldn’t export your board. Your edits are still here—please try again.'); trackOffer('use_case_offer_error', industry, { stage: 'export' }) }
    finally { setBusy(false) }
  }
  return <section id="free-starter" className={styles.section} aria-labelledby="starter-heading">
    <div className={styles.intro}>
      <p className={styles.eyebrow}>A LITTLE HEAD START. ON US.</p>
      <h2 id="starter-heading">{offer.title}</h2>
      <p>{offer.description}</p>
      <div className={styles.perks}><span><Check size={15}/> No account needed</span><span><Check size={15}/> No credit card</span><span><Check size={15}/> Yours to keep</span></div>
    </div>
    <div className={styles.editor}>
      <div className={styles.fields}>
        <div className={styles.step}><span>01</span> Make it yours</div>
        <label>Business name<input className="ph-no-capture" maxLength={48} value={content.business} onChange={e=>{edit();setContent({...content,business:e.target.value})}} /></label>
        <label>Headline<input className="ph-no-capture" maxLength={70} value={content.heading} onChange={e=>{edit();setContent({...content,heading:e.target.value})}} /></label>
        <fieldset><legend>Your three highlights</legend>{content.rows.map((row,i)=><div className={styles.row} key={i}>
          <label>{offer.rowLabel} {i+1}<input className="ph-no-capture" maxLength={40} value={row.title} onChange={e=>{edit();setContent({...content,rows:content.rows.map((r,j)=>j===i?{...r,title:e.target.value}:r)})}} /></label>
          <label>{offer.detailLabel}<input className="ph-no-capture" aria-label={`${offer.detailLabel} ${i+1}`} maxLength={22} value={row.detail} onChange={e=>{edit();setContent({...content,rows:content.rows.map((r,j)=>j===i?{...r,detail:e.target.value}:r)})}} /></label>
        </div>)}</fieldset>
        <label>Small note<input className="ph-no-capture" maxLength={90} value={content.footer} onChange={e=>{edit();setContent({...content,footer:e.target.value})}} /></label>
        <p className={styles.note}>Sample content is for illustration. Replace it with your own details.{industry==='medical-dental-offices' ? ' Use general information only; do not enter patient details.' : ''} Edits stay in this page and reset when you leave.</p>
      </div>
      <div className={styles.preview}>
        <div className={styles.previewTop}><div className={styles.step}><span>02</span> See it on screen</div><span><Monitor size={15}/> 16:9</span></div>
        {/* The same SVG drives the preview and PNG export; no remote image dependencies. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={`Live preview of your ${offer.title.toLowerCase()}`} width={1920} height={1080} className={`${styles.board} ph-no-capture`} />
        <div className={styles.download}><div><strong>Ready for the big screen.</strong><p>1920 × 1080 PNG · Landscape · Free download</p></div><button type="button" disabled={busy} onClick={download}><ArrowDownToLine size={18}/>{busy?'Preparing…':'Download free PNG'}</button></div>
        <p role="status" aria-live="polite" className={styles.status}>{message}</p>
        <div className={styles.next}><p className={styles.eyebrow}>{downloaded ? 'YOUR BOARD IS READY. WHAT’S NEXT?' : 'WHEN YOU’RE READY TO GO LIVE'}</p><h3>Put it on your TV with PiAds.</h3><p>Upload the image to PiAds, connect a supported player, and manage your screen from your phone. TV playback is a separate step.</p><SignupLink href="https://app.piads.co/sign-up?role=venue_owner">Set up my screen <ArrowRight size={17}/></SignupLink><p className={styles.note}>The download is free without ads. The Free Partner plan requires enabled, approved ad slots on participating screens. <a href="/pricing">See plans and conditions</a>.</p></div>
      </div>
    </div>
  </section>
}
