// The Shikii mark (docs/BRAND.md §2), as numbers. Every drawing of the mark
// is made from this file: BrandMark.vue draws it in the app header, and
// scripts/build-brand.js writes the SVG sources from it (tests/brand.test.js
// checks that they are up to date).
//
// A doorway seen from the front: a frame of lintel (kamoi) and two posts, flush
// at the corners like a real doorframe, so it never reads as a gate; one solid
// sliding panel drawn half across, standing on the sill, with the recess of
// its pull (hikite) at its leading edge; and the sill itself (shikii), wider
// than the doorway, in the accent colour. The open half is left empty: the
// pause (ma) before stepping through. Rectangles only, no circles or curves.

// The palette (docs/BRAND.md §3). tests/brand.test.js checks that
// src/styles/sanctuary.css and the manifest use the same values.
export const PALETTE = {
  washi: '#f7f4eb',
  kinari: '#ece6d6',
  sumi: '#1a1b1e',
  sabiAsagi: '#2f5f62', // 錆浅葱: day accent
  mizuAsagi: '#93c4c1', // 水浅葱: night accent
  tetsu: '#103a3c', // 鉄色: the icon tile, the deep of Sabi-asagi
  usuAsagi: '#b9d3d0', // muted text on Tetsu (social card)
  bengara: '#8a3324',
}

// The full mark, for 24 px and up.
export const FULL = {
  lintel: { x: 8, y: 6, w: 48, h: 6, r: 1 },
  posts: { y: 10, h: 40, w: 6, left: 8, right: 50 },
  panel: { x: 31, y: 14, w: 17, h: 36 }, // 2 units clear of the lintel and the right post
  hikite: { x: 34, y: 28, w: 3, h: 9 }, // the recessed pull, near the panel's leading edge
  sill: { x: 4, y: 50, w: 56, h: 7, r: 1.5 },
}

// The small-size mark, for 16 to 23 px: a heavier frame and sill, the panel
// closed up against the frame (hairline gaps would blur), and a wider pull, so
// the doorway still reads.
export const SMALL = {
  lintel: { x: 6, y: 4, w: 52, h: 8, r: 1.5 },
  posts: { y: 8, h: 41, w: 9, left: 6, right: 49 },
  panel: { x: 31, y: 12, w: 18, h: 37 },
  hikite: { x: 34, y: 26, w: 4, h: 11 },
  sill: { x: 2, y: 49, w: 60, h: 10, r: 2 },
}

const box = (x, y, width, height, rx = 0) => ({ x, y, width, height, rx })

// The shapes of the mark: [{ part, rect }] with part 'frame' | 'panel' | 'sill'.
// The panel is drawn as four overlapping rectangles around its pull, so the
// pull shows the ground behind it on any background and no seam shows where
// they meet.
export function shapes(g = FULL) {
  const { lintel, posts, panel, hikite: h, sill } = g
  const right = panel.x + panel.w
  const bottom = panel.y + panel.h
  return [
    { part: 'frame', rect: box(lintel.x, lintel.y, lintel.w, lintel.h, lintel.r) },
    { part: 'frame', rect: box(posts.left, posts.y, posts.w, posts.h) },
    { part: 'frame', rect: box(posts.right, posts.y, posts.w, posts.h) },
    { part: 'panel', rect: box(panel.x, panel.y, h.x - panel.x, panel.h) },
    { part: 'panel', rect: box(h.x + h.w, panel.y, right - h.x - h.w, panel.h) },
    { part: 'panel', rect: box(panel.x, panel.y, panel.w, h.y - panel.y) },
    { part: 'panel', rect: box(panel.x, h.y + h.h, panel.w, bottom - h.y - h.h) },
    { part: 'sill', rect: box(sill.x, sill.y, sill.w, sill.h, sill.r) },
  ]
}

// SVG markup for the mark in the given colours: { ink, accent }.
export function markup(colours, g = FULL) {
  return shapes(g)
    .map(({ part, rect }) => {
      const colour = part === 'sill' ? colours.accent : colours.ink
      const { x, y, width, height, rx } = rect
      return `<rect x="${x}" y="${y}" width="${width}" height="${height}"${rx ? ` rx="${rx}"` : ''} fill="${colour}"/>`
    })
    .join('')
}
