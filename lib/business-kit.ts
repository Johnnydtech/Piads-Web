/** Shared wire contract with PiAds-Web. Older handoffs may contain only the rendered PNGs. */
export const KIT_KEY = 'piads:business-kit:v1'
export const KIT_TTL = 24 * 60 * 60 * 1000
export const KIT_USE_CASES = ['cafe', 'restaurant', 'gym', 'salon', 'retail', 'medical'] as const
export type KitUseCase = typeof KIT_USE_CASES[number]
import type { KitContent } from './experience-kit'
export type KitSource = {
  version: 1; kind: KitUseCase; theme: number; content: KitContent; photo: string; logo: string
}
function validSource(source: KitSource, kind: KitUseCase) {
  const text = (v: unknown, max: number) => typeof v === 'string' && v.length <= max
  const asset = (v: string) => text(v, 1700000) && (!v || /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v))
  const c = source?.content
  const limits = { business: 48, location: 65, heading: 65, footer: 110, featureTitle: 65, featureBody: 175, featureDetail: 65, welcomeTitle: 65, qrLabel: 42, url: 500 }
  return source?.version === 1 && source.kind === kind && [0,1,2].includes(source.theme) &&
    Object.keys(source).length === 6 && asset(source.photo) && asset(source.logo) && c &&
    Object.keys(c).length === 12 && Object.entries(limits).every(([key,max]) => text(c[key as keyof KitContent], max)) &&
    Array.isArray(c.notes) && c.notes.length === 3 && c.notes.every(n => text(n,110)) &&
    Array.isArray(c.rows) && c.rows.length === 6 && c.rows.every(r => r && Object.keys(r).length === 3 && text(r.title,40) && text(r.detail,24) && text(r.note,75))
}
export type BusinessKit = {
  source?: KitSource
  version: 1; id: string; createdAt: number; useCase: KitUseCase; business: string; sampleName?: boolean
  designs: { name: string; image: Blob }[]
}
export const validKitId = (value: unknown): value is string => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
export function validateBusinessKit(value: unknown, now = Date.now()): BusinessKit | null {
  if (!value || typeof value !== 'object') return null
  const v = value as BusinessKit
  if (v.version !== 1 || !validKitId(v.id) || !Number.isFinite(v.createdAt) || v.createdAt > now + 60000 || now - v.createdAt > KIT_TTL || !KIT_USE_CASES.includes(v.useCase) || typeof v.business !== 'string' || !v.business.trim() || v.business.length > 255 || !Array.isArray(v.designs) || v.designs.length !== 3) return null
  if (v.designs.some(d => !d || typeof d.name !== 'string' || !d.name.trim() || d.name.length > 100 || !(d.image instanceof Blob) || d.image.type !== 'image/png' || !d.image.size || d.image.size > 8 * 1024 * 1024)) return null
  if (v.source !== undefined && !validSource(v.source, v.useCase)) return null
  return { ...(v.source ? { source: v.source } : {}), version: 1, id: v.id, createdAt: v.createdAt, useCase: v.useCase, business: v.business.trim(), ...(v.sampleName === true ? { sampleName: true } : {}), designs: v.designs.map(d => ({ name: d.name, image: d.image })) }
}
