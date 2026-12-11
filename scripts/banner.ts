/**
 * The utopia-rs org banner: the docs site's cover (apps/crates/public/og.png)
 * set wide for a GitHub profile README. Same paper, ink, lockup, circuitry and
 * tagline; catalogue labels in the corners. Rendered at 2x with resvg in the
 * site's fonts.
 *
 *   bun scripts/banner.ts <appwrite checkout>/apps/crates profile/banner.png
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [site, out] = process.argv.slice(2)
const { Resvg } = await import(join(site, 'node_modules/@resvg/resvg-js/index.js'))
const { TILE, TRACES } = await import(join(site, 'src/components/Circuit.tsx'))

const W = 1280
const H = 480
const PAPER = '#11100D'
const INK = '#ECE8DE'
const MUTE = '#8A857A'
const RULE = '#2A2822'
const TRACE = '#46433A'
const DOT = '#FF1650'

// The lockup (crate + wordmark), 831 × 175 from y = -35, centred.
const lockup = readFileSync(join(site, 'scripts/og/lockup.svg'), 'utf8')
const inner = lockup.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
const LOCKUP_W = 400
const scale = LOCKUP_W / 831
const lockupX = (W - LOCKUP_W) / 2
const lockupY = 112

const tile = TRACES.map((t: { d: string; via?: [number, number] }) =>
  `<path d="${t.d}"/>${t.via ? `<circle cx="${t.via[0]}" cy="${t.via[1]}" r="3.5"/>` : ''}`,
).join('')

// A few traces carry current in the accent, out at the edges, clear of the copy.
const hot = [
  { x: 0, y: 0, t: 4 },
  { x: TILE * 4, y: TILE, t: 0 },
].map(({ x, y, t }) => {
  const trace = TRACES[t]
  return `<g transform="translate(${x - 40} ${y - 60})"><path d="${trace.d}" stroke="${DOT}" stroke-width="1.5" fill="none" opacity="0.85"/>${
    trace.via ? `<circle cx="${trace.via[0]}" cy="${trace.via[1]}" r="9" fill="${DOT}" opacity="0.18"/><circle cx="${trace.via[0]}" cy="${trace.via[1]}" r="3.5" fill="${DOT}"/>` : ''
  }</g>`
}).join('')

const label = (x: number, y: number, text: string, anchor = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Geist Mono" font-weight="500" font-size="12" letter-spacing="2.2" fill="${MUTE}">${text}</text>`

const M = 28

// The labels' ground: the circuitry clears around them.
const quiet = [
  [M + 8, M + 10, 190, 36], [W - M - 150, M + 10, 142, 36],
  [M + 8, H - M - 46, 170, 36], [W - M - 245, H - M - 46, 237, 36],
].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')

// Hairline frame with corner ticks, as the catalogue's rules.
const tick = 10
const corners = [
  [M, M, 1, 1], [W - M, M, -1, 1], [M, H - M, 1, -1], [W - M, H - M, -1, -1],
].map(([x, y, dx, dy]) => `<path d="M${x} ${y + dy * tick}V${y}H${x + dx * tick}" stroke="${MUTE}" stroke-width="1.5" fill="none"/>`).join('')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <pattern id="t" width="${TILE}" height="${TILE}" patternUnits="userSpaceOnUse" x="-40" y="-60" fill="none" stroke="${TRACE}" stroke-width="1.5">${tile}</pattern>
  <radialGradient id="fade" cx="0.5" cy="0.5" r="0.62" gradientTransform="translate(0.5 0.5) scale(1 2.2) translate(-0.5 -0.5)">
    <stop offset="0.28" stop-color="#000"/>
    <stop offset="0.75" stop-color="#fff"/>
  </radialGradient>
  <filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
  <mask id="m"><rect width="${W}" height="${H}" fill="url(#fade)"/><g fill="#000" filter="url(#soft)">${quiet}</g></mask>
  <clipPath id="frame"><rect x="${M}" y="${M}" width="${W - 2 * M}" height="${H - 2 * M}"/></clipPath>
</defs>
<rect width="${W}" height="${H}" fill="${PAPER}"/>
<g clip-path="url(#frame)" mask="url(#m)">
  <rect width="${W}" height="${H}" fill="url(#t)" opacity="0.75"/>
  ${hot}
</g>
<rect x="${M}" y="${M}" width="${W - 2 * M}" height="${H - 2 * M}" fill="none" stroke="${RULE}" stroke-width="1"/>
${corners}
${label(M + 22, M + 30, 'UTOPIA FOR RUST')}
${label(W - M - 22, M + 30, 'OPEN SOURCE', 'end')}
${label(M + 22, H - M - 20, 'UTOPIA-RS.DEV')}
${label(W - M - 22, H - M - 20, 'MAINTAINED BY APPWRITE', 'end')}
<g transform="translate(${lockupX} ${lockupY + 35 * scale}) scale(${scale})">${inner}</g>
<text x="${W / 2}" y="${lockupY + 175 * scale + 86}" text-anchor="middle" font-family="Archivo SemiExpanded" font-weight="600" font-size="50" letter-spacing="-0.5" fill="${INK}">Run at speed of Rust,</text>
<text x="${W / 2}" y="${lockupY + 175 * scale + 146}" text-anchor="middle" font-family="Archivo SemiExpanded" font-weight="600" font-size="50" letter-spacing="-0.5" fill="${MUTE}">one crate at a time<tspan fill="${DOT}">.</tspan></text>
</svg>`

writeFileSync(out.replace(/\.png$/, '.svg'), svg)
const fonts = join(site, 'scripts/og/fonts')
const png = new Resvg(svg, {
  fitTo: { mode: 'width', value: W * 2 },
  font: {
    loadSystemFonts: false,
    fontFiles: ['Archivo-SemiBold-112.ttf', 'Geist-Regular.ttf', 'GeistMono-Medium.ttf'].map((f) => join(fonts, f)),
    defaultFontFamily: 'Geist',
  },
}).render().asPng()
writeFileSync(out, png)
console.log(`${out}: ${png.length} bytes`)
