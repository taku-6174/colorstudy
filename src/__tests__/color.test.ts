import { describe, expect, it } from 'vitest'
import { contrastRatio, rgbToLab } from '../color/convert'
import { ach, chrom, hueDistance, hueRelation, lightness, normHue, TONE_IDS, toCss, toneDistance } from '../color/pccs'

describe('convert', () => {
  it('白と黒の L* と コントラスト比', () => {
    expect(rgbToLab([1, 1, 1])[0]).toBeCloseTo(100, 0)
    expect(rgbToLab([0, 0, 0])[0]).toBeCloseTo(0, 5)
    expect(contrastRatio([1, 1, 1], [0, 0, 0])).toBeCloseTo(21, 5)
  })
})

describe('pccs', () => {
  it('色相番号は 1〜24 に回る', () => {
    expect(normHue(25)).toBe(1)
    expect(normHue(0)).toBe(24)
    expect(hueDistance(2, 14)).toBe(12)
    expect(hueDistance(23, 2)).toBe(3)
  })
  it('色相差の呼び方', () => {
    expect(hueRelation(0)).toBe('同一色相配色')
    expect(hueRelation(1)).toBe('隣接色相配色')
    expect(hueRelation(3)).toBe('類似色相配色')
    expect(hueRelation(8)).toBe('対照色相配色')
    expect(hueRelation(12)).toBe('補色色相配色')
  })
  it('トーンの明るさの並びが近似でも崩れていない（p は dk より明るい、など）', () => {
    for (let h = 1; h <= 24; h++) {
      // p と lt は色相によってマンセル明度が同じ（例: 5Y 9）なので、ほぼ同じかそれ以上
      expect(lightness(chrom(h, 'p'))).toBeGreaterThan(lightness(chrom(h, 'lt')) - 1)
      expect(lightness(chrom(h, 'lt'))).toBeGreaterThan(lightness(chrom(h, 'd')))
      expect(lightness(chrom(h, 'd'))).toBeGreaterThan(lightness(chrom(h, 'dk')))
      expect(lightness(chrom(h, 'b'))).toBeGreaterThan(lightness(chrom(h, 'dp')))
    }
    expect(lightness(ach('W'))).toBeGreaterThan(lightness(ach('Bk')))
  })
  it('トーン距離は対称で、同じなら 0', () => {
    for (const a of TONE_IDS) {
      expect(toneDistance(a, a)).toBe(0)
      for (const b of TONE_IDS) expect(toneDistance(a, b)).toBe(toneDistance(b, a))
    }
  })
  it('CSS 色が出せる', () => {
    expect(toCss(ach('W'))).toMatch(/^#[0-9a-f]{6}$/)
  })
})
