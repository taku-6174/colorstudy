// マンセル表色系の画面用の色。
// Munsell Renotation Data から計算した表（munsellData.ts）を引く。
// 画面で出せない色（sRGB の外）はマスを出さない。そのため色相ごとに
// 「彩度をどこまで出せるか」が変わり、色立体のでこぼこが見える。

import { hexToRgb, type RGB } from './convert'
import { M_REP, M_TABLE } from './munsellData'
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

export const M_VALUES = [9, 8, 7, 6, 5, 4, 3, 2, 1]
export const M_CHROMAS = [2, 4, 6, 8, 10, 12, 14, 16]

export function munsellToRgb(hue: MHue, value: number, chroma: number): { rgb: RGB; inGamut: boolean } {
  const hex = M_TABLE[hue]?.[value - 1]?.[chroma / 2]
  return hex ? { rgb: hexToRgb(hex)!, inGamut: true } : { rgb: [0, 0, 0], inGamut: false }
}

/** 色相環に出す代表色 */
export const munsellRep = (hue: MHue) => {
  const [v, c] = M_REP[hue]
  return { v, c, rgb: munsellToRgb(hue, v, c).rgb }
}

export const munsellNotation = (hue: MHue, value: number, chroma: number) =>
  chroma === 0 ? `N${value}` : `5${hue} ${value}/${chroma}`
