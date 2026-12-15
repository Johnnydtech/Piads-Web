/** Shared wire contract with PiAds-Web. Only rendered PNGs cross the handoff. */
export const KIT_KEY = 'piads:business-kit:v1'
export const KIT_TTL = 24 * 60 * 60 * 1000
export const KIT_USE_CASES = ['cafe', 'restaurant', 'gym', 'salon', 'retail', 'medical'] as const
export type KitUseCase = typeof KIT_USE_CASES[number]
export type BusinessKit = {
  version: 1; id: string; createdAt: number; useCase: KitUseCase; business: string; sampleName?: boolean
  designs: { name: string; image: Blob }[]
}
export const validKitId = (value: unknown): value is string => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
export function validateBusinessKit(value: unknown, now = Date.now()): BusinessKit | null {
  if (!value || typeof value !== 'object') return null
  const v = value as BusinessKit
  if (v.version !== 1 || !validKitId(v.id) || !Number.isFinite(v.createdAt) || v.createdAt > now + 60000 || now - v.createdAt > KIT_TTL || !KIT_USE_CASES.includes(v.useCase) || typeof v.business !== 'string' || !v.business.trim() || v.business.length > 255 || !Array.isArray(v.designs) || v.designs.length !== 3) return null
  if (v.designs.some(d => !d || typeof d.name !== 'string' || !d.name.trim() || d.name.length > 100 || !(d.image instanceof Blob) || d.image.type !== 'image/png' || !d.image.size || d.image.size > 8 * 1024 * 1024)) return null
  return { version: 1, id: v.id, createdAt: v.createdAt, useCase: v.useCase, business: v.business.trim(), ...(v.sampleName === true ? { sampleName: true } : {}), designs: v.designs.map(d => ({ name: d.name, image: d.image })) }
}
