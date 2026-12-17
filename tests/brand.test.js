// The brand (docs/BRAND.md): every drawing of the mark comes from
// src/brand/mark.js, and every colour from its PALETTE.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { FULL, SMALL, PALETTE, markup, shapes } from '../src/brand/mark.js'
import BrandMark from '../src/components/BrandMark.vue'

const read = (path) => readFileSync(path, 'utf8')
const day = { ink: PALETTE.sumi, accent: PALETTE.sabiAsagi }
const night = { ink: PALETTE.kinari, accent: PALETTE.mizuAsagi }

describe('the mark', () => {
  it('is a lintel and two posts, a sliding panel, and one sill', () => {
    for (const g of [FULL, SMALL]) {
      const parts = shapes(g).map((s) => s.part)
      expect(parts.filter((p) => p === 'frame')).toHaveLength(3)
      expect(parts.filter((p) => p === 'sill')).toHaveLength(1)
      expect(parts.filter((p) => p === 'panel')).toHaveLength(4)
      expect(parts.at(-1)).toBe('sill')
    }
  })

  it('is a doorframe, not a gate: the lintel never reaches past the posts', () => {
    for (const g of [FULL, SMALL]) {
      expect(g.lintel.x).toBe(g.posts.left)
      expect(g.lintel.x + g.lintel.w).toBe(g.posts.right + g.posts.w)
      expect(g.posts.y).toBeLessThan(g.lintel.y + g.lintel.h) // the posts tuck under the lintel
    }
  })

  it('draws the panel standing on the sill, with its pull inside it', () => {
    for (const g of [FULL, SMALL]) {
      const { panel, hikite } = g
      expect(panel.y + panel.h).toBe(g.sill.y)
      expect(hikite.x).toBeGreaterThan(panel.x)
      expect(hikite.x + hikite.w).toBeLessThan(panel.x + panel.w)
      expect(hikite.y).toBeGreaterThan(panel.y)
      expect(hikite.y + hikite.h).toBeLessThan(panel.y + panel.h)
      // the pull sits at the panel's leading edge, the side the doorway opens on
      expect(hikite.x - panel.x).toBeLessThan(panel.x + panel.w - hikite.x - hikite.w)
    }
  })

  it('stays inside the 64-unit grid, with the sill wider than the doorway', () => {
    for (const g of [FULL, SMALL]) {
      for (const { rect } of shapes(g)) {
        expect(rect.width).toBeGreaterThan(0)
        expect(rect.height).toBeGreaterThan(0)
        expect(rect.x).toBeGreaterThanOrEqual(0)
        expect(rect.y).toBeGreaterThanOrEqual(0)
        expect(rect.x + rect.width).toBeLessThanOrEqual(64)
        expect(rect.y + rect.height).toBeLessThanOrEqual(64)
      }
      expect(g.sill.x).toBeLessThan(g.posts.left)
      expect(g.sill.x + g.sill.w).toBeGreaterThan(g.posts.right + g.posts.w)
    }
  })

  it('leaves half the doorway open: the panel stays between the posts, on one side', () => {
    for (const g of [FULL, SMALL]) {
      const inside = g.posts.left + g.posts.w
      const middle = (inside + g.posts.right) / 2
      expect(g.panel.x).toBeGreaterThanOrEqual(middle - 2)
      expect(g.panel.x + g.panel.w).toBeLessThanOrEqual(g.posts.right)
    }
  })

  it('has no circles or curves anywhere (docs/BRAND.md §2)', () => {
    for (const file of ['public/icon.svg', 'public/favicon.svg', 'docs/brand/mark.svg', 'docs/brand/mark-reversed.svg']) {
      const svg = read(file)
      expect(svg).not.toMatch(/<circle|<ellipse|<path/)
    }
  })

  it('is drawn in the header from the same shapes', () => {
    const rects = mount(BrandMark).find('svg').findAll('rect')
    const expected = shapes()
    expect(rects).toHaveLength(expected.length)
    rects.forEach((r, i) => {
      expect(r.classes()).toContain(expected[i].part)
      expect(Number(r.attributes('x'))).toBe(expected[i].rect.x)
      expect(Number(r.attributes('width'))).toBe(expected[i].rect.width)
    })
    expect(mount(BrandMark).findAll('.sill')).toHaveLength(1)
  })
})

describe('the generated sources are up to date (npm run brand)', () => {
  it.each([
    ['public/icon.svg', markup(night)],
    ['public/favicon.svg', markup(night, SMALL)],
    ['docs/brand/mark.svg', markup(day)],
    ['docs/brand/mark-reversed.svg', markup(night)],
    ['docs/brand/social-preview.svg', markup(night)],
    ['docs/brand/lockup.svg', markup(day)],
    ['docs/brand/lockup-reversed.svg', markup(night)],
  ])('%s', (file, shapesMarkup) => {
    expect(read(file)).toContain(shapesMarkup)
  })

  it('sets the icon tile in Tetsu', () => {
    expect(read('public/icon.svg')).toContain(`fill="${PALETTE.tetsu}"`)
    expect(read('public/favicon.svg')).toContain(`fill="${PALETTE.tetsu}"`)
  })
})

describe('the palette', () => {
  const css = read('src/styles/sanctuary.css')
  const token = (name) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))[1]

  it('matches the theme tokens', () => {
    expect(token('washi')).toBe(PALETTE.washi)
    expect(token('kinari')).toBe(PALETTE.kinari)
    expect(token('sumi')).toBe(PALETTE.sumi)
    expect(token('bengara')).toBe(PALETTE.bengara)
    expect(token('sabi-asagi')).toBe(PALETTE.sabiAsagi)
    expect(token('mizu-asagi')).toBe(PALETTE.mizuAsagi)
    expect(token('tetsu')).toBe(PALETTE.tetsu)
  })

  it('gives the installed app a Tetsu title bar', () => {
    expect(read('vite.config.js')).toContain(`theme_color: '${PALETTE.tetsu}'`)
  })

  // WCAG 2.2 relative luminance and contrast.
  const luminance = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
    return (hi + 0.05) / (lo + 0.05)
  }

  it.each([
    ['sabi-asagi on washi', PALETTE.sabiAsagi, PALETTE.washi, 4.5],
    ['sabi-asagi on kinari', PALETTE.sabiAsagi, PALETTE.kinari, 4.5],
    ['mizu-asagi on sumi', PALETTE.mizuAsagi, PALETTE.sumi, 4.5],
    ['mizu-asagi on the raised night surface', PALETTE.mizuAsagi, '#2d3035', 4.5],
    ['kinari on tetsu', PALETTE.kinari, PALETTE.tetsu, 7],
    ['mizu-asagi on tetsu', PALETTE.mizuAsagi, PALETTE.tetsu, 4.5],
    ['usu-asagi on tetsu', PALETTE.usuAsagi, PALETTE.tetsu, 4.5],
  ])('%s meets its contrast', (_, a, b, min) => {
    expect(contrast(a, b)).toBeGreaterThanOrEqual(min)
  })
})
