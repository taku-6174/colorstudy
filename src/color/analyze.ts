// 色を「調べる」ための関数: いちばん近い PCCS 記号を探す、色覚のタイプ別の見え方を計算する。

import { deltaE, rgbToLab, deltaE2000, type RGB } from './convert'
import { ACH_IDS, ach, chrom, TONE_IDS, toRgb, type PColor } from './pccs'

const ALL_PCCS: { c: PColor; lab: ReturnType<typeof rgbToLab> }[] = []
function table() {
  if (!ALL_PCCS.length) {
    for (let h = 1; h <= 24; h++) for (const t of TONE_IDS) ALL_PCCS.push({ c: chrom(h, t), lab: rgbToLab(toRgb(chrom(h, t))) })
    for (const id of ACH_IDS) ALL_PCCS.push({ c: ach(id), lab: rgbToLab(toRgb(ach(id))) })
  }
  return ALL_PCCS
}

/** アプリの PCCS 近似表の中で、いちばん近い色（記号）と色差 */
export function nearestPccs(rgb: RGB): { color: PColor; dE: number } {
  const lab = rgbToLab(rgb)
  let best = table()[0]
  let bd = Infinity
  for (const x of table()) {
    const d = deltaE2000(lab, x.lab)
    if (d < bd) {
      bd = d
      best = x
    }
  }
  return { color: best.c, dE: bd }
}

/** 色差を「近さ（0〜100点）」に直す。ΔE 0 で100点、ΔE 30 以上で0点 */
export const closeness = (a: RGB, b: RGB) => Math.max(0, Math.round(100 - (deltaE(a, b) * 100) / 30))

// ---------- 色覚のタイプ別の見え方（近似） ----------
// Machado, Oliveira, Fernandes (2009) の行列（強さ 1.0）。線形 sRGB にかける。
// あくまで見え方の近似で、診断に使えるものではない。

export type CvdType = 'p' | 'd' | 't'
export const CVD_INFO: Record<CvdType, { name: string; note: string }> = {
  p: { name: 'P型（1型）', note: '赤を感じる細胞（L錐体）が働きにくい' },
  d: { name: 'D型（2型）', note: '緑を感じる細胞（M錐体）が働きにくい' },
  t: { name: 'T型（3型）', note: '青を感じる細胞（S錐体）が働きにくい' },
}

const CVD: Record<CvdType, number[][]> = {
  p: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  d: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  t: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
}
const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const gam = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)

export function simulateCvd(rgb: RGB, type: CvdType | null): RGB {
  if (!type) return rgb
  const v = rgb.map(lin)
  return CVD[type].map((r) => gam(Math.max(0, Math.min(1, r[0] * v[0] + r[1] * v[1] + r[2] * v[2])))) as RGB
}

/** 2色が見分けにくいか（変換後の色差が小さい）。目安の値は仮 */
export const HARD_TO_TELL_DE = 10
