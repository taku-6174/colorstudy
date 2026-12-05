// マンセル表色系の「画面用の近似」。
//
// ⚠️ 近似について
// 本来は Munsell Renotation Data（測色データ）から sRGB に変換した表を使う。
// ここでは仮に、CIE L*a*b* の上で次のように置きかえている【推測】:
//   明度 V  → L* ≈ V × 10
//   彩度 C  → 色の強さ C*ab ≈ C × 5
//   色相    → 5R・5YR … の代表色相を、L*a*b* の色相角に当てはめる（下の表）
// 画面で出せない色（sRGB の外）はマスを出さない。その結果、色相ごとに
// 「彩度をどこまで出せるか」が変わり、色立体のでこぼこが見える。
// 将来、正確な表に差し替えるときは toRgb だけを書きかえればよい。

import { labToRgb, type RGB } from './convert'

export const M_HUES = ['R', 'YR', 'Y', 'GY', 'G', 'BG', 'B', 'PB', 'P', 'RP'] as const
export type MHue = (typeof M_HUES)[number]

export const M_HUE_NAMES: Record<MHue, string> = {
  R: '赤',
  YR: '黄赤',
  Y: '黄',
  GY: '黄緑',
  G: '緑',
  BG: '青緑',
  B: '青',
  PB: '青紫',
  P: '紫',
  RP: '赤紫',
}

/** 5R, 5YR … を L*a*b* の色相角（度）に当てはめた値【推測】 */
const ANGLE: Record<MHue, number> = { R: 25, YR: 62, Y: 92, GY: 118, G: 158, BG: 196, B: 236, PB: 278, P: 318, RP: 350 }

export const M_VALUES = [9, 8, 7, 6, 5, 4, 3, 2]
export const M_CHROMAS = [2, 4, 6, 8, 10, 12, 14]

export function munsellToRgb(hue: MHue, value: number, chroma: number): { rgb: RGB; inGamut: boolean } {
  const a = (ANGLE[hue] * Math.PI) / 180
  const C = chroma * 5
  return labToRgb([value * 10, C * Math.cos(a), C * Math.sin(a)])
}

export const munsellNotation = (hue: MHue, value: number, chroma: number) =>
  chroma === 0 ? `N${value}` : `5${hue} ${value}/${chroma}`
