// The Shikii mark (docs/BRAND.md §2), as numbers. Every drawing of the mark
// is made from this file: BrandMark.vue draws it in the app header, and
// scripts/build-brand.js writes the SVG sources from it (tests/brand.test.js
// checks that they are up to date).
//
// A doorway seen from the front: the lintel (kamoi) and two posts in ink, a
// shoji panel slid half open, and across the floor the sill itself (shikii)
// in the accent colour. The open half of the doorway is left empty: the pause
// (ma) before stepping through. Straight edges only, no circles.

// The palette (docs/BRAND.md §3). tests/brand.test.js checks that
// src/styles/sanctuary.css and the manifest use the same values.
export const PALETTE = {
  washi: '#f7f4eb',
  kinari: '#ece6d6',
  sumi: '#1a1b1e',
  sabiAsagi: '#2f5f62', // 錆浅葱: day accent
  mizuAsagi: '#93c4c1', // 水浅葱: night accent
  tetsu: '#1f3634', // 鉄色: the icon tile
  usuAsagi: '#b9d3d0', // muted text on Tetsu (social card)
  bengara: '#8a3324',
}

// The full mark, for 24 px and up.
export const FULL = {
  lintel: { x: 6, y: 7, w: 52, h: 6, r: 1.5 },
  posts: { y: 13, h: 37, w: 6, left: 10, right: 48 },
  panel: { x: 31, y: 16, w: 14, h: 31, stroke: 2.5, bars: 1 }, // one horizontal kumiko bar
  sill: { x: 4, y: 50, w: 56, h: 7, r: 1.5 },
}

// The small-size mark, for 16 to 23 px: thicker posts and sill, and the panel
// drawn as a solid block, so the doorway still reads.
export const SMALL = {
  lintel: { x: 4, y: 5, w: 56, h: 8, r: 2 },
  posts: { y: 13, h: 36, w: 9, left: 8, right: 47 },
  panel: { x: 31, y: 17, w: 12, h: 30, stroke: 0, bars: 0 },
  sill: { x: 2, y: 49, w: 60, h: 10, r: 2 },
}

// The shapes of the mark: [{ part, rect, stroke? }] with part 'frame' | 'panel' | 'sill'.
export function shapes(g = FULL) {
  const { lintel, posts, panel, sill } = g
  const list = [
    { part: 'frame', rect: { x: lintel.x, y: lintel.y, width: lintel.w, height: lintel.h, rx: lintel.r } },
    { part: 'frame', rect: { x: posts.left, y: posts.y, width: posts.w, height: posts.h, rx: 0 } },
    { part: 'frame', rect: { x: posts.right, y: posts.y, width: posts.w, height: posts.h, rx: 0 } },
  ]
  if (panel.stroke) {
    // An outlined panel, inset by half the stroke so it stays inside its box.
    const s = panel.stroke
    list.push({ part: 'panel', stroke: s, rect: { x: panel.x + s / 2, y: panel.y + s / 2, width: panel.w - s, height: panel.h - s, rx: 0 } })
    for (let i = 1; i <= panel.bars; i++) {
      const y = panel.y + (panel.h * i) / (panel.bars + 1) - s / 2
      list.push({ part: 'panel', rect: { x: panel.x, y, width: panel.w, height: s, rx: 0 } })
    }
  } else {
    list.push({ part: 'panel', rect: { x: panel.x, y: panel.y, width: panel.w, height: panel.h, rx: 0 } })
  }
  list.push({ part: 'sill', rect: { x: sill.x, y: sill.y, width: sill.w, height: sill.h, rx: sill.r } })
  return list
}

// SVG markup for the mark in the given colours: { ink, accent }.
export function markup(colours, g = FULL) {
  return shapes(g)
    .map(({ part, rect, stroke }) => {
      const colour = part === 'sill' ? colours.accent : colours.ink
      const { x, y, width, height, rx } = rect
      const paint = stroke ? `fill="none" stroke="${colour}" stroke-width="${stroke}"` : `fill="${colour}"`
      return `<rect x="${x}" y="${y}" width="${width}" height="${height}"${rx ? ` rx="${rx}"` : ''} ${paint}/>`
    })
    .join('')
}
