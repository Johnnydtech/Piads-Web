export type Acquisition = { acquisition_source: string; acquisition_channel: string; acquisition_landing_page: string }
const aiHosts = ['chatgpt.com', 'chat.openai.com', 'perplexity.ai', 'claude.ai', 'gemini.google.com', 'copilot.microsoft.com', 'grok.com', 'chat.mistral.ai']
const matches = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`)
function hostOf(value: string) { try { return new URL(value).hostname.toLowerCase() } catch { return '' } }
export function classifyAcquisition(url: string, referrer: string): Acquisition {
  const u = new URL(url)
  const source = (u.searchParams.get('utm_source') || '').toLowerCase().trim().replace(/[^a-z0-9._-]/g, '').slice(0,80)
  const medium = (u.searchParams.get('utm_medium') || '').toLowerCase()
  const host = hostOf(referrer)
  const landing = u.pathname
  const result = (s: string, c: string): Acquisition => ({ acquisition_source: s, acquisition_channel: c, acquisition_landing_page: landing })
  if (u.searchParams.has('gclid') || u.searchParams.has('msclkid') || /^(cpc|ppc|paid|paid_search|paid_social)$/.test(medium)) return result(source || (u.searchParams.has('msclkid') ? 'bing' : u.searchParams.has('gclid') ? 'google' : 'paid_unknown'), 'paid')
  const evidence = source || host
  const ai = aiHosts.find(h => matches(evidence, h))
  if (ai) return result(ai, 'ai_referral')
  if (source === 'chatgpt' || source === 'perplexity' || source === 'claude') return result(source, 'ai_referral')
  if (source) return result(source.replace(/[^a-z0-9._-]/g, '').slice(0,80) || 'tagged', medium === 'organic' ? 'organic_search' : 'campaign')
  if (/^(www\.)?google\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host)) return result('google', 'organic_search')
  if (matches(host, 'bing.com') || matches(host, 'duckduckgo.com') || matches(host, 'search.yahoo.com')) return result(host, 'organic_search')
  if (host && !matches(host, 'piads.co') && host !== u.hostname) return result(host, 'referral')
  return result('direct_unknown', 'direct_unknown')
}
