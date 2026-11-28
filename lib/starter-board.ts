import type { BoardRow } from './use-case-offers'
export type BoardContent = { business: string; heading: string; eyebrow: string; footer: string; rows: BoardRow[]; color: string }
const escapeXml = (s: string) => s.replace(/[<>&"']/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]!))
function wrap(text: string, max: number) {
  const lines: string[] = []
  let current = ''
  for (const word of text.trim().split(/\s+/)) {
    if (current && (current + ' ' + word).length > max) { lines.push(current); current = '' }
    // Split unbroken long words rather than letting them leave the canvas.
    let rest = word
    while (rest.length > max) { if (current) { lines.push(current); current = '' }; lines.push(rest.slice(0,max)); rest = rest.slice(max) }
    current += (current ? ' ' : '') + rest
  }
  if (current) lines.push(current)
  return lines.slice(0,5)
}
// Conservative glyph widths keep long names (including wide capitals) inside the board.
const size = (text: string, max: number, width: number) => Math.min(max, width / Math.max(1, Array.from(text).reduce((sum, c) => sum + (/[^\x00-\x7F]|[MW@%]/.test(c) ? 1.05 : /[A-Z]/.test(c) ? .8 : /\s/.test(c) ? .35 : .65), 0)))
export function starterBoardSvg(board: BoardContent) {
  const color = /^#[0-9a-f]{6}$/i.test(board.color) ? board.color : '#183e32'
  const heading = wrap(board.heading, 20)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <rect width="1920" height="1080" fill="#f7f5ee"/>
  <rect x="28" y="28" width="730" height="1024" rx="36" fill="${color}"/>
  <circle cx="650" cy="940" r="180" fill="none" stroke="#ffffff" stroke-opacity=".1" stroke-width="2"/>
  <circle cx="650" cy="940" r="130" fill="none" stroke="#ffffff" stroke-opacity=".1" stroke-width="2"/>
  <text x="88" y="130" fill="#ffffff" font-family="Arial,sans-serif" font-size="${size(board.business,32,610)}">${escapeXml(board.business)}</text>
  <path d="M88 178H695" stroke="#ffffff" stroke-opacity=".3"/>
  <text x="88" y="280" fill="#dfeba7" font-family="Arial,sans-serif" font-size="22" letter-spacing="3">${escapeXml(board.eyebrow)}</text>
  <text x="88" y="398" fill="#fffdf5" font-family="Georgia,serif" font-size="${Math.min(64, ...heading.map(line => size(line,64,607)))}">${heading.map((line,i)=>`<tspan x="88" dy="${i ? 82 : 0}">${escapeXml(line)}</tspan>`).join('')}</text>
  <text x="88" y="975" fill="#ffffff" fill-opacity=".75" font-family="Arial,sans-serif" font-size="22">Made with PiAds</text>
  ${board.rows.slice(0,3).map((row,i)=>`<text x="835" y="${200+i*250}" fill="${color}" font-family="Arial,sans-serif" font-size="20" letter-spacing="2">0${i+1}</text>
  <text x="835" y="${272+i*250}" fill="#183e32" font-family="Georgia,serif" font-size="${size(row.title,53,990)}">${escapeXml(row.title)}</text>
  <text x="835" y="${330+i*250}" fill="${color}" font-family="Arial,sans-serif" font-size="${size(row.detail,32,990)}">${escapeXml(row.detail)}</text>
  <path d="M835 ${383+i*250}H1828" stroke="#d8dfd1"/>`).join('')}
  <text x="835" y="978" fill="#56675d" font-family="Arial,sans-serif" font-size="${size(board.footer,25,990)}">${escapeXml(board.footer)}</text>
  </svg>`
}
