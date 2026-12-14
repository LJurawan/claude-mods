// The faerie dragon backdrop: six stages drawn from the 5-hour usage window.
//
// 0  egg (under 5%)        an egg wobbles, eyes peek through the crack
// 1  hatchling (5-24%)     tiny dragon beside its shell, a bunny and a bird
// 2  young (25-49%)        hovering, bigger wings, a hedgehog joins
// 3  grand (50-74%)        glowing wings, sparkles, a fox joins
// 4  fabulous (75-98%)     huge wings, a crown, a cloud of sparkles
// 5  rampage (99%+)        breathes fire on the village, then flies away

export type Stage = 0 | 1 | 2 | 3 | 4 | 5

export const STAGE_NAMES = ['egg', 'hatchling', 'young', 'grand', 'fabulous', 'rampage'] as const

export function stageFor(percentUsed: number | undefined): Stage {
  const p = percentUsed ?? 0

  if (p >= 99) return 5
  if (p >= 75) return 4
  if (p >= 50) return 3
  if (p >= 25) return 2
  if (p >= 5) return 1
  return 0
}

// The season follows the weekly (7-day) usage window and gets colder near the limit.
//
// 0  summer (0-50%)        sunny green forest
// 1  autumn (over 50%)     orange and red trees, golden hills, leaves drifting down
// 2  snow (75-87%)         white hills, snow-capped pines and roofs, gentle snowfall
// 3  flurry (88-94%)       thicker, faster snow blown sideways
// 4  blizzard (95%+)       dense wind-driven snow and a white haze

export type Season = 0 | 1 | 2 | 3 | 4

export const SEASON_NAMES = ['summer', 'autumn', 'snow', 'flurry', 'blizzard'] as const

export function seasonFor(percentUsed: number | undefined): Season {
  const p = percentUsed ?? 0

  if (p >= 95) return 4
  if (p >= 88) return 3
  if (p >= 75) return 2
  if (p > 50) return 1
  return 0
}

// A small seeded random, so each stage draws the same every time.
function rand(seed: number): () => number {
  let s = seed

  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const SPARK = 'M0 -6L1.5 -1.5L6 0L1.5 1.5L0 6L-1.5 1.5L-6 0L-1.5 -1.5Z'

function sparkles(count: number, spreadX: number, spreadY: number, seed: number): string {
  const r = rand(seed)
  let out = ''

  for (let i = 0; i < count; i++) {
    const x = (r() * 2 - 1) * spreadX
    const y = (r() * 2 - 1) * spreadY
    const size = 0.6 + r() * 0.9
    const delay = (r() * 4).toFixed(1)

    out += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${size.toFixed(2)})"><path class="spark" style="animation-delay:${delay}s" d="${SPARK}"/></g>`
  }

  return out
}

// Upper and lower butterfly wing, drawn from the shoulder at 0,0 toward the upper right.
const WING_UP = 'M0 0C18 -88 108 -132 150 -84C178 -50 122 -10 0 0Z'
const WING_LO = 'M0 0C50 -8 120 12 116 50C106 82 40 52 0 0Z'

function wing(cls: string, spots: number): string {
  let s = ''
  const pts = [
    [70, -70, 9],
    [110, -78, 6],
    [48, -40, 5],
    [80, 30, 6],
    [130, -58, 4],
    [100, 18, 4],
  ]

  for (let i = 0; i < Math.min(spots, pts.length); i++) {
    const [x, y, r] = pts[i]!
    s += `<circle cx="${x}" cy="${y}" r="${r}" class="wingspot"/>`
  }

  return `<g class="${cls}"><path d="${WING_UP}" fill="url(#wingGrad)" class="wingskin"/><path d="${WING_LO}" fill="url(#wingGrad)" class="wingskin"/><path d="${WING_UP}" class="wingedge"/><path d="${WING_LO}" class="wingedge"/>${s}</g>`
}

type DragonOpts = {
  wing: number
  spots: number
  crown: boolean
  glow: boolean
  sparkleCount: number
  seed: number
  fire?: boolean
}

// The dragon faces left, its body centered on 0,0, feet near y 50.
function dragon(o: DragonOpts): string {
  const glow = o.glow
    ? `<ellipse cx="20" cy="-20" rx="${(170 * o.wing).toFixed(0)}" ry="${(130 * o.wing).toFixed(0)}" fill="url(#aura)"/>`
    : ''
  const crown = o.crown
    ? `<g transform="translate(-64 -78)"><path d="M-18 6L-20 -14L-9 -4L0 -20L9 -4L20 -14L18 6Z" fill="#ffd36e" stroke="#c9902a" stroke-width="1.5"/><circle cx="0" cy="-4" r="3.5" fill="#ff6fb1"/><circle cx="-12" cy="0" r="2" fill="#8ee8ff"/><circle cx="12" cy="0" r="2" fill="#8ee8ff"/></g>`
    : ''
  const mouth = o.fire
    ? `<path d="M-108 -20Q-98 -8 -84 -14" fill="none" stroke="#3a1f33" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="-110" cy="-22" rx="6" ry="5" fill="#ffb347"/>`
    : `<path d="M-104 -18Q-96 -11 -86 -16" fill="none" stroke="#3a1f33" stroke-width="2.2" stroke-linecap="round"/>`

  return `<g>
${glow}
<g transform="translate(14 -26) scale(${o.wing}) rotate(-8)">${wing('wing back', o.spots)}</g>
<path d="M42 22C96 40 126 0 104 -30C94 -46 72 -40 77 -24" fill="none" stroke="url(#bodyGrad)" stroke-width="15" stroke-linecap="round" class="tail"/>
<path d="M77 -24l-10 -12l16 2z" fill="#ff9ad5"/>
<ellipse cx="30" cy="44" rx="13" ry="10" fill="#7fc1c9"/>
<ellipse cx="0" cy="10" rx="56" ry="42" fill="url(#bodyGrad)"/>
<ellipse cx="-12" cy="22" rx="32" ry="24" fill="#fff1c9"/>
<path d="M-30 14q12 -4 24 0M-32 26q14 -4 28 0" fill="none" stroke="#eed59a" stroke-width="2"/>
<ellipse cx="-26" cy="46" rx="13" ry="10" fill="#8fd3cf"/>
<path d="M8 -30l8 -12l6 12M24 -26l9 -10l4 13" fill="#ff9ad5"/>
<g class="head">
<path d="M-74 -72q-6 -20 6 -30q-2 16 8 24z" fill="#ffd27a"/>
<path d="M-50 -74q2 -22 16 -28q-8 16 -4 28z" fill="#ffd27a"/>
<circle cx="-62" cy="-38" r="38" fill="url(#bodyGrad)"/>
<ellipse cx="-94" cy="-26" rx="21" ry="15" fill="#b6e6da"/>
<circle cx="-104" cy="-30" r="2" fill="#3a1f33"/>
<ellipse cx="-58" cy="-46" rx="11" ry="13" fill="#ffffff"/>
<ellipse cx="-61" cy="-44" rx="7" ry="9" fill="#2b1b33" class="pupil"/>
<circle cx="-64" cy="-48" r="2.8" fill="#ffffff"/>
<ellipse cx="-38" cy="-30" rx="8" ry="5" fill="#ff9ab8" opacity="0.7"/>
${mouth}
${crown}
</g>
<g transform="translate(6 -30) scale(${o.wing}) rotate(-2)">${wing('wing front', o.spots)}</g>
<g class="sparkfield">${sparkles(o.sparkleCount, 150 * o.wing + 60, 110 * o.wing + 40, o.seed)}</g>
</g>`
}

// Friends, each standing on 0,0.
const BUNNY = `<g><ellipse cx="14" cy="-12" rx="6" ry="6" fill="#ffffff"/><ellipse cx="0" cy="-13" rx="16" ry="13" fill="#f6efe6"/><circle cx="-12" cy="-26" r="10" fill="#f6efe6"/><ellipse cx="-16" cy="-44" rx="3.5" ry="11" fill="#f6efe6" transform="rotate(-12 -16 -44)"/><ellipse cx="-8" cy="-44" rx="3.5" ry="11" fill="#f6efe6" transform="rotate(10 -8 -44)"/><ellipse cx="-16" cy="-44" rx="1.6" ry="7" fill="#f7b6c8" transform="rotate(-12 -16 -44)"/><circle cx="-15" cy="-28" r="1.8" fill="#2b1b33"/><circle cx="-21" cy="-24" r="1.4" fill="#f58aa8"/></g>`
const HEDGEHOG = `<g><path d="M-22 0C-24 -24 18 -30 24 0Z" fill="#8a6448"/><path d="M-18 -12l-4 -8l6 4M-8 -20l-2 -9l6 6M4 -22l2 -9l3 8M14 -16l6 -7l-1 9" fill="#6e4d36"/><path d="M-22 0C-28 -4 -30 -12 -20 -14C-14 -10 -14 -4 -12 0Z" fill="#e8cfae"/><circle cx="-29" cy="-8" r="2" fill="#2b1b33"/><circle cx="-20" cy="-9" r="1.5" fill="#2b1b33"/></g>`
const FOX = `<g><path d="M18 -14C40 -18 46 -40 30 -44C34 -30 26 -24 14 -22Z" fill="#e8823a"/><path d="M30 -44C38 -40 38 -32 34 -30C34 -36 32 -40 30 -44Z" fill="#ffffff"/><ellipse cx="2" cy="-14" rx="20" ry="12" fill="#e8823a"/><path d="M-12 -24L-26 -18L-14 -10Z" fill="#e8823a"/><circle cx="-14" cy="-26" r="11" fill="#e8823a"/><path d="M-20 -34l-2 -12l8 8zM-10 -36l4 -11l3 11z" fill="#e8823a"/><path d="M-26 -22L-20 -20L-14 -16L-18 -18Z" fill="#ffffff"/><ellipse cx="-12" cy="-12" rx="7" ry="5" fill="#fff3e6"/><circle cx="-17" cy="-28" r="1.8" fill="#2b1b33"/><circle cx="-26" cy="-21" r="1.8" fill="#2b1b33"/><rect x="-10" y="-4" width="4" height="4" fill="#5a2f1a"/><rect x="8" y="-4" width="4" height="4" fill="#5a2f1a"/></g>`
const BIRD = `<g><circle cx="0" cy="-10" r="9" fill="#ffcf5a"/><path d="M2 -12C10 -20 16 -14 12 -8Z" fill="#f5a623" class="birdwing"/><path d="M-9 -11l-6 2l6 2z" fill="#f08a24"/><circle cx="-4" cy="-13" r="1.5" fill="#2b1b33"/></g>`

type Friend = { art: string; x: number; cls: string; delay: number }

function friends(list: Friend[]): string {
  return list
    .map(f => `<g transform="translate(${f.x} 888) scale(1.35)"><g class="${f.cls}" style="animation-delay:${f.delay}s">${f.art}</g></g>`)
    .join('')
}

const ALL_FRIENDS: Friend[] = [
  { art: BUNNY, x: 470, cls: 'hop', delay: 0 },
  { art: BIRD, x: 528, cls: 'flutter', delay: 0.6 },
  { art: HEDGEHOG, x: 592, cls: 'waddle', delay: 0.3 },
  { art: FOX, x: 650, cls: 'hop slow', delay: 1.1 },
]

// The village on the left hill, peaceful or burning.
function village(burning: boolean): string {
  const houses = [
    { x: 80, w: 70, h: 52 },
    { x: 180, w: 60, h: 44 },
    { x: 270, w: 80, h: 60 },
    { x: 380, w: 58, h: 42 },
  ]
  let out = ''

  // A wooden fence running between the cabins.
  if (!burning) {
    let fence = `<rect x="60" y="866" width="400" height="3" fill="#8a5d34"/><rect x="60" y="874" width="400" height="3" fill="#8a5d34"/>`
    for (let x = 64; x <= 456; x += 16) fence += `<rect x="${x}" y="860" width="4" height="22" rx="1" fill="#7a5030"/>`
    out += fence
  }

  houses.forEach((hs, i) => {
    const base = 880
    const top = base - hs.h
    const wall = burning ? '#4a3226' : '#a8743f'
    const log = burning ? '#2e1e16' : '#7d522b'
    const roof = burning ? '#2a1a14' : '#6b4226'
    const shingle = burning ? '#1c110c' : '#55331c'
    const glass = burning ? '#ff9a3c' : '#ffd98a'
    const peak = top - 38

    // Log walls: a log line every 8 points, round log ends at the corners.
    out += `<rect x="${hs.x}" y="${top}" width="${hs.w}" height="${hs.h}" fill="${wall}"/>`
    for (let y = top + 8; y < base; y += 8) {
      out += `<rect x="${hs.x}" y="${y}" width="${hs.w}" height="1.6" fill="${log}"/>`
      out += `<circle cx="${hs.x}" cy="${y - 4}" r="3.6" fill="${log}"/><circle cx="${hs.x + hs.w}" cy="${y - 4}" r="3.6" fill="${log}"/>`
    }

    // A stone chimney on every other cabin.
    if (i % 2 === 0) {
      out += `<rect x="${hs.x + hs.w - 20}" y="${peak + 10}" width="12" height="26" fill="${burning ? '#3e3a36' : '#8f8a7e'}"/><rect x="${hs.x + hs.w - 22}" y="${peak + 8}" width="16" height="4" fill="${burning ? '#2e2a26' : '#77726a'}"/>`
    }

    // Steep wooden roof with an overhang and shingle rows.
    out += `<path d="M${hs.x - 10} ${top + 2}L${hs.x + hs.w / 2} ${peak}L${hs.x + hs.w + 10} ${top + 2}Z" fill="${roof}"/>`
    out += `<path d="M${hs.x - 2} ${top - 6}L${hs.x + hs.w + 2} ${top - 6}M${hs.x + 8} ${top - 16}L${hs.x + hs.w - 8} ${top - 16}M${hs.x + hs.w / 2 - 12} ${top - 26}L${hs.x + hs.w / 2 + 12} ${top - 26}" stroke="${shingle}" stroke-width="2"/>`

    // Snow along the roof, shown only in winter (fire melts it).
    if (!burning) {
      out += `<path class="roofsnow" d="M${hs.x - 12} ${top + 1}L${hs.x + hs.w / 2} ${peak - 3}L${hs.x + hs.w + 12} ${top + 1}" fill="none" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`
    }

    // Plank door and a cross-framed window.
    out += `<rect x="${hs.x + hs.w / 2 - 8}" y="${base - 22}" width="16" height="22" rx="2" fill="#4e3020"/><path d="M${hs.x + hs.w / 2} ${base - 22}V${base}" stroke="#3a2216" stroke-width="1.2"/>`
    out += `<rect x="${hs.x + 7}" y="${top + 12}" width="13" height="13" fill="${glass}" stroke="#4e3020" stroke-width="2"/><path d="M${hs.x + 13.5} ${top + 12}V${top + 25}M${hs.x + 7} ${top + 18.5}H${hs.x + 20}" stroke="#4e3020" stroke-width="1.5"/>`

    if (burning) {
      const fx = hs.x + hs.w / 2
      const fy = top - 26
      out += `<g transform="translate(${fx} ${fy})"><g class="flame" style="animation-delay:${(i * 0.37).toFixed(2)}s"><path d="M0 18C-22 10 -18 -14 -6 -30C-6 -16 2 -14 4 -24C14 -12 22 8 0 18Z" fill="url(#flameGrad)"/><path d="M0 14C-10 8 -8 -4 -2 -12C0 -4 6 -4 6 -10C10 -2 10 8 0 14Z" fill="#fff0a8"/></g></g>`
      out += `<g transform="translate(${fx} ${fy - 30})"><circle class="smoke" style="animation-delay:${(i * 1.3).toFixed(1)}s" r="16" fill="#6a5a66"/></g>`
    }
  })

  const embers = burning
    ? rangeEmbers()
    : ''

  return `<g>${out}${embers}</g>`
}

function rangeEmbers(): string {
  const r = rand(77)
  let out = ''

  for (let i = 0; i < 14; i++) {
    const x = 70 + r() * 380
    const y = 790 + r() * 60
    out += `<circle class="ember" style="animation-delay:${(r() * 6).toFixed(1)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.5 + r() * 1.5).toFixed(1)}" fill="#ffb347"/>`
  }

  return out
}

function egg(): string {
  return `<g transform="translate(420 886) scale(1.3)">
<ellipse cx="0" cy="4" rx="70" ry="10" fill="#000000" opacity="0.12"/>
<g class="wobble">
<path d="M-54 -60C-54 -2 54 -2 54 -60L54 -62L36 -54L18 -70L0 -56L-18 -72L-36 -56L-54 -64Z" fill="url(#eggGrad)"/>
<circle cx="-24" cy="-30" r="8" fill="#c7a4ff" opacity="0.7"/>
<circle cx="22" cy="-22" r="6" fill="#8ee8ff" opacity="0.7"/>
<circle cx="6" cy="-44" r="5" fill="#ff9ad5" opacity="0.7"/>
<g class="peek">
<ellipse cx="-14" cy="-78" rx="9" ry="10" fill="#ffffff"/><ellipse cx="14" cy="-78" rx="9" ry="10" fill="#ffffff"/>
<ellipse cx="-15" cy="-76" rx="5" ry="7" fill="#2b1b33" class="pupil"/><ellipse cx="13" cy="-76" rx="5" ry="7" fill="#2b1b33" class="pupil"/>
<circle cx="-17" cy="-80" r="2" fill="#ffffff"/><circle cx="11" cy="-80" r="2" fill="#ffffff"/>
</g>
<g class="lid">
<path d="M-54 -64L-36 -56L-18 -72L0 -56L18 -70L36 -54L54 -62C54 -150 -54 -150 -54 -64Z" fill="url(#eggGrad)"/>
<circle cx="-10" cy="-112" r="7" fill="#c7a4ff" opacity="0.7"/>
<circle cx="24" cy="-96" r="5" fill="#ff9ad5" opacity="0.7"/>
</g>
</g>
<g transform="translate(0 -70)">${sparkles(6, 110, 70, 11)}</g>
</g>`
}

function shellHalves(): string {
  return `<g transform="translate(290 886)"><path d="M-30 0C-30 -30 30 -30 30 0Z" fill="url(#eggGrad)"/><path d="M-30 -2L-18 -16L-6 -6L6 -18L18 -6L30 -14" fill="none" stroke="#e7d3b8" stroke-width="2"/></g><g transform="translate(230 890) rotate(160)"><path d="M-26 0C-26 -26 26 -26 26 0Z" fill="url(#eggGrad)"/></g>`
}

const DEFS = `<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" class="sky0"/><stop offset="0.45" class="sky1"/><stop offset="0.75" class="sky2"/><stop offset="1" class="sky3"/>
</linearGradient>
<radialGradient id="halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" class="glow" stop-opacity="0.75"/><stop offset="1" class="glow" stop-opacity="0"/></radialGradient>
<linearGradient id="bodyGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8f0dc"/><stop offset="0.55" stop-color="#8fd3cf"/><stop offset="1" stop-color="#8fb6ea"/></linearGradient>
<linearGradient id="wingGrad" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ff9ad5" stop-opacity="0.85"/><stop offset="0.5" stop-color="#c7a4ff" stop-opacity="0.8"/><stop offset="1" stop-color="#8ee8ff" stop-opacity="0.75"/></linearGradient>
<radialGradient id="aura" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff2b8" stop-opacity="0.45"/><stop offset="0.6" stop-color="#ff9ad5" stop-opacity="0.15"/><stop offset="1" stop-color="#c7a4ff" stop-opacity="0"/></radialGradient>
<linearGradient id="eggGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f1dcc0"/></linearGradient>
<linearGradient id="flameGrad" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff5a2a"/><stop offset="0.6" stop-color="#ff9a3c"/><stop offset="1" stop-color="#ffd36e"/></linearGradient>
<linearGradient id="breathGrad" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8" stop-opacity="0.95"/><stop offset="0.4" stop-color="#ffb347" stop-opacity="0.85"/><stop offset="1" stop-color="#ff5a2a" stop-opacity="0.55"/></linearGradient>
</defs>`

const STYLE = `<style>
.sky0 { stop-color: #4fa8ec; } .sky1 { stop-color: #86cbf6; } .sky2 { stop-color: #bfe6fb; } .sky3 { stop-color: #e6f7fd; }
.sun { fill: #fff1a0; } .glow { stop-color: #fff6c4; }
.cloud { fill: #ffffff; opacity: 0.92; }
.hill-far { fill: #8cc68a; } .hill-mid { fill: #5fa864; } .hill-near { fill: #3f8a4c; }
.pine-a { fill: #2f7a45; } .pine-b { fill: #3d8f50; } .leafy { fill: #4fa35a; } .leafy-hi { fill: #6dbb6a; } .trunk { fill: #7a5232; }
.star { fill: #fff6e8; opacity: 0; }
.wingedge { fill: none; stroke: #ffffff; stroke-opacity: 0.6; stroke-width: 2; }
.wingspot { fill: #ffffff; opacity: 0.55; }
.spark { fill: #fff7c2; opacity: 0.85; animation: twinkle 3.2s ease-in-out infinite; }
@media (prefers-color-scheme: dark) {
.sky0 { stop-color: #0b1630; } .sky1 { stop-color: #142a52; } .sky2 { stop-color: #24406e; } .sky3 { stop-color: #3d5d86; }
.sun { fill: #f3f1e0; } .glow { stop-color: #c8d8ff; }
.cloud { fill: #3a5378; opacity: 0.6; }
.hill-far { fill: #1d3b30; } .hill-mid { fill: #163026; } .hill-near { fill: #0f241c; }
.pine-a { fill: #12301f; } .pine-b { fill: #173a26; } .leafy { fill: #1c4429; } .leafy-hi { fill: #24522f; } .trunk { fill: #2b2018; }
.star { opacity: 0.7; animation: twinkle 7s ease-in-out infinite; }
}
.drift-a { animation: drift 140s linear infinite alternate; }
.drift-b { animation: drift 200s linear infinite alternate-reverse; }
.bob { animation: bob 4.5s ease-in-out infinite; }
.wing.front { transform-origin: 0 0; animation: flap 2.6s ease-in-out infinite; }
.wing.back { transform-origin: 0 0; animation: flap 2.6s ease-in-out infinite; animation-delay: 0.15s; opacity: 0.8; }
.wobble { transform-origin: 0 0; animation: wobble 3.6s ease-in-out infinite; }
.lid { animation: lift 3.6s ease-in-out infinite; }
.hop { animation: hop 1.8s ease-in-out infinite; }
.hop.slow { animation-duration: 2.6s; }
.flutter { animation: flutter 2.2s ease-in-out infinite; }
.waddle { transform-origin: 0 0; animation: waddle 2s ease-in-out infinite; }
.flame { transform-origin: 0 18px; animation: flicker 1.4s ease-in-out infinite; }
.smoke { opacity: 0; animation: smoke 6s ease-out infinite; }
.ember { opacity: 0; animation: ember 6s ease-out infinite; }
.breath { animation: breath 16s ease-in forwards; }
.flyaway { animation: flyaway 16s ease-in-out forwards; }
@keyframes drift { from { transform: translateX(-60px); } to { transform: translateX(60px); } }
@keyframes twinkle { 0%, 100% { opacity: 0.85; } 50% { opacity: 0.3; } }
@keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
@keyframes flap { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-14deg) scaleY(0.92); } }
@keyframes wobble { 0%, 60%, 100% { transform: rotate(0deg); } 68% { transform: rotate(-5deg); } 76% { transform: rotate(5deg); } 84% { transform: rotate(-3deg); } 92% { transform: rotate(2deg); } }
@keyframes lift { 0%, 55%, 100% { transform: translateY(0); } 70%, 88% { transform: translateY(-14px); } }
@keyframes hop { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-16px); } }
@keyframes flutter { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(6px, -22px); } }
@keyframes waddle { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
@keyframes flicker { 0%, 100% { transform: scale(1, 1); } 50% { transform: scale(0.94, 1.08); } }
@keyframes smoke { 0% { opacity: 0; transform: translate(0, 0) scale(0.6); } 20% { opacity: 0.45; } 100% { opacity: 0; transform: translate(30px, -140px) scale(2.2); } }
@keyframes ember { 0% { opacity: 0; transform: translate(0, 0); } 15% { opacity: 0.9; } 100% { opacity: 0; transform: translate(18px, -160px); } }
@keyframes breath { 0%, 45% { opacity: 1; } 55%, 100% { opacity: 0; } }
@keyframes flyaway { 0%, 52% { transform: translate(0, 0) scale(1); } 100% { transform: translate(1100px, -1100px) scale(0.4); } }
.snowcap, .roofsnow, .haze { display: none; }
.flake { fill: #ffffff; animation: fall linear infinite; }
.leaf { transform-box: fill-box; transform-origin: center; animation: leaffall linear infinite; }
@keyframes fall { from { transform: translate(0, var(--a)); } to { transform: translate(var(--dx), var(--b)); } }
@keyframes leaffall { from { transform: translate(0, var(--a)) rotate(0deg); } 50% { transform: translate(var(--dx), calc((var(--a) + var(--b)) / 2)) rotate(200deg); } to { transform: translate(0, var(--b)) rotate(400deg); } }
</style>`

// Colors for each season, laid over the summer ones above (later rules win).
const WINTER = `.sun { fill: #fdfbf0; } .glow { stop-color: #ffffff; }
.cloud { fill: #f4f7fa; opacity: 0.95; }
.hill-far { fill: #e3ebf1; } .hill-mid { fill: #d3dfe8; } .hill-near { fill: #f2f6f9; }
.pine-a { fill: #2e5a48; } .pine-b { fill: #36654f; } .leafy, .leafy.alt { fill: #dde6ec; } .leafy-hi { fill: #ffffff; } .trunk { fill: #5d4636; }
.snowcap { display: inline; fill: #ffffff; } .roofsnow { display: inline; stroke: #ffffff; }
@media (prefers-color-scheme: dark) {
.sky0 { stop-color: #0e1726; } .sky1 { stop-color: #1b2a40; } .sky2 { stop-color: #2b3d57; } .sky3 { stop-color: #42566f; }
.cloud { fill: #4a5b70; opacity: 0.7; }
.hill-far { fill: #5d6d7e; } .hill-mid { fill: #4f5f70; } .hill-near { fill: #6c7c8c; }
.pine-a { fill: #16302a; } .pine-b { fill: #1b3a31; } .leafy, .leafy.alt { fill: #8696a6; } .leafy-hi { fill: #a9b7c4; } .trunk { fill: #2b2018; }
.snowcap { fill: #c8d4de; } .roofsnow { stroke: #c8d4de; } .flake { fill: #dfe8f0; }
}`

const SEASON_STYLE: Record<Season, string> = {
  0: '',
  1: `.sky0 { stop-color: #6aaee0; } .sky1 { stop-color: #9ccbea; } .sky2 { stop-color: #cfe5ef; } .sky3 { stop-color: #f1ead8; }
.sun { fill: #ffe08a; } .glow { stop-color: #ffe3a8; }
.hill-far { fill: #c9b46a; } .hill-mid { fill: #b0913f; } .hill-near { fill: #8f7432; }
.pine-a { fill: #3f6b3a; } .pine-b { fill: #4d7a42; } .leafy { fill: #e08a2c; } .leafy.alt { fill: #c9472f; } .leafy-hi { fill: #f2b84b; }
@media (prefers-color-scheme: dark) {
.hill-far { fill: #3a3320; } .hill-mid { fill: #30291a; } .hill-near { fill: #241e12; }
.pine-a { fill: #1a2d1c; } .pine-b { fill: #20341f; } .leafy { fill: #6e3d16; } .leafy.alt { fill: #5e2418; } .leafy-hi { fill: #8a5620; }
}`,
  2: `.sky0 { stop-color: #8fb6d6; } .sky1 { stop-color: #b5cfe2; } .sky2 { stop-color: #d6e4ee; } .sky3 { stop-color: #eef4f8; }
${WINTER}`,
  3: `.sky0 { stop-color: #9fb3c4; } .sky1 { stop-color: #bccbd7; } .sky2 { stop-color: #d6e0e8; } .sky3 { stop-color: #eaeff3; }
${WINTER}
.haze { display: inline; fill: #ffffff; opacity: 0.14; }
@media (prefers-color-scheme: dark) { .haze { fill: #9aa8b6; opacity: 0.1; } }`,
  4: `.sky0 { stop-color: #aeb8c1; } .sky1 { stop-color: #c4ccd3; } .sky2 { stop-color: #d9dee3; } .sky3 { stop-color: #e9ecef; }
.sun { opacity: 0.35; } .halo { opacity: 0; }
${WINTER}
.haze { display: inline; fill: #ffffff; opacity: 0.32; }
@media (prefers-color-scheme: dark) { .sky0 { stop-color: #1a2230; } .sky1 { stop-color: #263142; } .sky2 { stop-color: #344256; } .sky3 { stop-color: #47566b; } .haze { fill: #9aa8b6; opacity: 0.2; } }`,
}

// Falling snow or leaves across the whole screen, in front of everything.
// Each flake rests at a scattered spot (so a still scene still shows snow), and
// its animation carries it from above the screen to below it, past that spot.
const LEAF_COLORS = ['#e08a2c', '#c9472f', '#f2b84b', '#d9662a']

function weather(season: Season): string {
  if (season === 0) return ''

  const r = rand(300 + season)
  let out = ''

  if (season === 1) {
    for (let i = 0; i < 16; i++) {
      const x = r() * 1600
      const y = r() * 900
      const dur = 14 + r() * 10
      const color = LEAF_COLORS[i % LEAF_COLORS.length]!
      out += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><path class="leaf" style="--a:${(-y - 30).toFixed(0)}px;--b:${(1030 - y).toFixed(0)}px;--dx:${(40 + r() * 60).toFixed(0)}px;animation-duration:${dur.toFixed(1)}s;animation-delay:-${(r() * dur).toFixed(1)}s" d="M0 -7C6 -4 6 4 0 7C-6 4 -6 -4 0 -7Z" fill="${color}"/></g>`
    }
  } else {
    // snow, flurry, blizzard: more flakes, faster, blown further sideways.
    const count = [0, 0, 50, 110, 190][season]!
    const [minDur, maxDur] = ([[0, 0], [0, 0], [11, 18], [7, 11], [3.5, 6]] as const)[season]!
    const [minDx, maxDx] = ([[0, 0], [0, 0], [-30, 40], [60, 160], [320, 520]] as const)[season]!
    const maxR = season === 4 ? 3.4 : 3

    for (let i = 0; i < count; i++) {
      const x = r() * 1700 - (season === 4 ? 300 : 50)
      const y = r() * 1000
      const dur = minDur + r() * (maxDur - minDur)
      const rad = 1.2 + r() * (maxR - 1.2)
      out += `<circle class="flake" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad.toFixed(1)}" opacity="${(0.6 + r() * 0.35).toFixed(2)}" style="--a:${(-y - 20).toFixed(0)}px;--b:${(1020 - y).toFixed(0)}px;--dx:${(minDx + r() * (maxDx - minDx)).toFixed(0)}px;animation-duration:${dur.toFixed(1)}s;animation-delay:-${(r() * dur).toFixed(1)}s"/>`
    }
  }

  return `<svg width="100%" height="100%" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">${out}</svg>`
}

// A pine, or a round leafy tree, standing on 0,0.
// Snow on the tip and the ledges of a pine, shown only in winter.
const PINE_SNOW = 'M0 -78L13 -55L6 -58L0 -53L-6 -58L-13 -55ZM-18 -46L-9 -46L-12 -42ZM18 -46L9 -46L12 -42ZM-26 -18L-12 -18L-17 -14ZM26 -18L12 -18L17 -14Z'

function pine(x: number, y: number, s: number, cls: string): string {
  return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})"><rect class="trunk" x="-3" y="-8" width="6" height="10"/><path class="${cls}" d="M0 -78L18 -46L9 -46L26 -18L12 -18L30 -6L-30 -6L-12 -18L-26 -18L-9 -46L-18 -46Z"/><path class="snowcap" d="${PINE_SNOW}"/></g>`
}

// `alt` trees turn red in autumn while the rest turn orange.
function leafy(x: number, y: number, s: number, alt = false): string {
  const c = alt ? 'leafy alt' : 'leafy'

  return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})"><rect class="trunk" x="-4" y="-22" width="8" height="24"/><circle class="${c}" cx="0" cy="-40" r="24"/><circle class="${c}" cx="-16" cy="-28" r="16"/><circle class="${c}" cx="16" cy="-28" r="16"/><circle class="leafy-hi" cx="-6" cy="-48" r="10"/></g>`
}

// Two rows of forest: a dense treeline on the far hill, a looser row in front.
function forest(): string {
  const r = rand(101)
  let back = ''
  let front = ''

  for (let x = -10; x < 1620; x += 26 + r() * 22) {
    const y = 770 + r() * 26
    back += r() < 0.7 ? pine(x, y, 0.7 + r() * 0.45, r() < 0.5 ? 'pine-a' : 'pine-b') : leafy(x, y, 0.7 + r() * 0.3, r() < 0.4)
  }

  for (let x = 20; x < 1600; x += 70 + r() * 90) {
    const y = 858 + r() * 22
    front += r() < 0.55 ? pine(x, y, 1.0 + r() * 0.5, 'pine-a') : leafy(x, y, 1.0 + r() * 0.4, r() < 0.4)
  }

  return `${back}<path class="hill-mid" d="M0 830C260 780 500 820 760 840C1000 858 1240 800 1600 830L1600 1000L0 1000Z"/>${front}`
}

// A puffy cloud of overlapping circles.
function cloud(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><circle class="cloud" cx="0" cy="0" r="34"/><circle class="cloud" cx="38" cy="-14" r="42"/><circle class="cloud" cx="82" cy="0" r="32"/><rect class="cloud" x="0" y="0" width="82" height="32" rx="16"/></g>`
}

// Sky, stars, sun (a moon by night), clouds, hills and forest, shared by every stage.
const LANDSCAPE = `<rect width="1600" height="1000" fill="url(#sky)"/>
<g><circle class="star" cx="140" cy="90" r="2"/><circle class="star" style="animation-delay:2.3s" cx="380" cy="160" r="1.6"/><circle class="star" style="animation-delay:4.1s" cx="620" cy="70" r="1.8"/><circle class="star" style="animation-delay:5.6s" cx="900" cy="130" r="1.5"/><circle class="star" cx="1180" cy="60" r="2"/><circle class="star" style="animation-delay:2.3s" cx="1420" cy="150" r="1.7"/><circle class="star" style="animation-delay:4.1s" cx="760" cy="260" r="1.4"/><circle class="star" style="animation-delay:5.6s" cx="1040" cy="240" r="1.4"/></g>
<circle class="halo" cx="250" cy="170" r="200" fill="url(#halo)"/><circle class="sun" cx="250" cy="170" r="64"/>
<g class="drift-a">${cloud(520, 200, 1.1)}${cloud(1180, 140, 0.9)}</g>
<g class="drift-b">${cloud(860, 330, 0.75)}${cloud(1380, 400, 0.6)}${cloud(120, 420, 0.6)}</g>
<path class="hill-far" d="M0 770C220 720 420 740 640 760C880 780 1100 720 1320 740C1460 752 1540 770 1600 762L1600 1000L0 1000Z"/>
${forest()}
<path class="hill-near" d="M0 900C300 870 600 890 900 900C1200 910 1400 885 1600 895L1600 1000L0 1000Z"/>`

// A knoll under each column, so its ground meets its feet on any screen.
// Each knoll slopes down on the side facing the middle, so it blends into the hills.
const KNOLL_LEFT = `<path class="hill-near" d="M0 1000V900C200 874 420 872 540 886C620 896 680 940 720 1000Z"/>`
const KNOLL_RIGHT = `<path class="hill-near" d="M0 1000C40 940 100 896 180 886C300 872 520 874 720 900V1000Z"/>`

// Columns pinned to each side, so the dragon and village stay clear of the middle.
const RIGHT = (inner: string) => `<svg width="100%" height="100%" viewBox="0 0 720 1000" preserveAspectRatio="xMaxYMax meet">${KNOLL_RIGHT}${inner}</svg>`
const LEFT = (inner: string) => `<svg width="100%" height="100%" viewBox="0 0 720 1000" preserveAspectRatio="xMinYMax meet">${KNOLL_LEFT}${inner}</svg>`

function placed(x: number, y: number, scale: number, inner: string, cls = 'bob'): string {
  return `<g transform="translate(${x} ${y}) scale(${scale})"><g class="${cls}">${inner}</g></g>`
}

export function sceneFor(stage: Stage, season: Season = 0): string {
  let right = ''
  let left = village(stage === 5)

  switch (stage) {
    case 0:
      right = egg()
      break
    case 1:
      right =
        shellHalves() +
        placed(410, 850, 0.72, dragon({ wing: 0.4, spots: 1, crown: false, glow: false, sparkleCount: 3, seed: 21 }), 'hop slow') +
        friends(ALL_FRIENDS.slice(0, 2))
      break
    case 2:
      right =
        placed(410, 740, 0.8, dragon({ wing: 0.7, spots: 3, crown: false, glow: false, sparkleCount: 7, seed: 31 })) +
        friends(ALL_FRIENDS.slice(0, 3))
      break
    case 3:
      right =
        placed(390, 620, 1.05, dragon({ wing: 1.0, spots: 4, crown: false, glow: true, sparkleCount: 13, seed: 41 })) +
        friends(ALL_FRIENDS)
      break
    case 4:
      right =
        placed(370, 520, 1.3, dragon({ wing: 1.35, spots: 6, crown: true, glow: true, sparkleCount: 24, seed: 51 })) +
        friends(ALL_FRIENDS)
      break
    case 5: {
      // A billowing tongue of fire from the snout down onto the roofs, with a hot core.
      const breath = `<g class="breath"><g class="flame" style="transform-origin:300px 510px">
<path d="M302 512C278 548 268 580 236 610C250 640 196 668 196 700C160 720 150 770 104 790C126 820 90 850 110 872L460 872C470 840 440 820 452 790C420 770 430 730 396 712C404 680 360 660 368 628C336 606 334 560 302 512Z" fill="url(#breathGrad)"/>
<path d="M302 520C290 560 280 600 262 640C270 680 236 720 240 760C222 800 230 840 250 868L360 868C372 836 360 800 366 760C350 720 356 680 336 640C326 600 312 560 302 520Z" fill="#fff0a8" opacity="0.75"/>
</g></g>`
      left +=
        breath +
        `<g class="flyaway">${placed(480, 560, 1.45, dragon({ wing: 1.4, spots: 6, crown: true, glow: true, sparkleCount: 18, seed: 61, fire: true }))}</g>`
      break
    }
  }

  // The root takes the screen's own size: the landscape fills it (slice), and
  // each column is pinned to its edge (meet), so neither is cropped away.
  const style = SEASON_STYLE[season] ? `${STYLE}<style>${SEASON_STYLE[season]}</style>` : STYLE

  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">${style}${DEFS}<svg width="100%" height="100%" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">${LANDSCAPE}<rect class="haze" width="1600" height="1000"/></svg>${LEFT(left)}${RIGHT(right)}${weather(season)}</svg>`
}

const SEASON_ALT: Record<Season, string> = {
  0: 'on a sunny summer day',
  1: 'in autumn, with orange and red trees and leaves drifting down',
  2: 'in winter, with snow-covered hills and gentle snowfall',
  3: 'in winter, during a snow flurry',
  4: 'in winter, during a blizzard',
}

export function altFor(stage: Stage, season: Season): string {
  return `${ALT[stage]}, ${SEASON_ALT[season]}`
}

export const ALT: Record<Stage, string> = {
  0: 'A faerie dragon egg wobbling on a forest hill under a blue sky, little eyes peeking through the crack',
  1: 'A tiny faerie dragon hatchling beside its eggshell, playing with a bunny and a bird',
  2: 'A young faerie dragon hovering over the hill with a bunny, a bird and a hedgehog',
  3: 'A glowing faerie dragon with shimmering wings, surrounded by sparkles and forest friends',
  4: 'A huge, fabulous crowned faerie dragon with vast iridescent wings and a cloud of sparkles',
  5: 'The faerie dragon breathes fire on the village, which burns, and then it flies away',
}
