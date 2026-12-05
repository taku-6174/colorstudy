// 色あて（難易度MAX）の問題づくり。画面とは切り離した関数。
import { deltaE2000, labToRgb, rgbToHex, rgbToLab, type RGB } from '../color/convert'
import { randInt, shuffle, type Rng } from './random'

export const HEX_ROUNDS = 5
/** 「答え → 色」で、外れの色を正解からどれくらい離すか（ΔE2000）。問題が進むほど近くなる */
export const PICK_DE = [22, 15, 10, 7, 5]

export const randomColor = (rng: Rng = Math.random): RGB => [randInt(20, 235, rng) / 255, randInt(20, 235, rng) / 255, randInt(20, 235, rng) / 255]

/** 正解から ΔE がだいたい target だけ離れた、画面で出せる色を作る */
export function nearColor(base: RGB, target: number, rng: Rng = Math.random): RGB {
  const lab = rgbToLab(base)
  for (let tries = 0; tries < 200; tries++) {
    const dir = [rng() - 0.5, rng() - 0.5, rng() - 0.5]
    const len = Math.hypot(...dir) || 1
    // まず CIE76 で target ぶん動かし、ΔE2000 で測って合わせる
    let step = target
    for (let k = 0; k < 8; k++) {
      const cand: [number, number, number] = [lab[0] + (dir[0] / len) * step, lab[1] + (dir[1] / len) * step * 1.4, lab[2] + (dir[2] / len) * step * 1.4]
      const { rgb, inGamut } = labToRgb(cand)
      if (!inGamut) break
      const d = deltaE2000(lab, rgbToLab(rgb))
      if (Math.abs(d - target) < target * 0.15) return rgb
      step *= target / Math.max(0.5, d)
    }
  }
  // どうしても作れないときは明るさだけ変える
  const { rgb } = labToRgb([Math.min(95, Math.max(5, lab[0] + (lab[0] > 50 ? -target : target))), lab[1], lab[2]])
  return rgb
}

export type PickRound = { target: RGB; options: RGB[]; answer: number }

export function makePickRound(n: number, rng: Rng = Math.random): PickRound {
  const target = randomColor(rng)
  const de = PICK_DE[Math.min(PICK_DE.length - 1, n)]
  const others: RGB[] = []
  while (others.length < 3) {
    const c = nearColor(target, de * (0.85 + rng() * 0.3), rng)
    if (others.every((o) => deltaE2000(rgbToLab(o), rgbToLab(c)) > de * 0.5)) others.push(c)
    else if (others.length && rng() < 0.05) others.push(c)
  }
  const options = shuffle([target, ...others], rng)
  return { target, options, answer: options.indexOf(target) }
}

/** 答えのあとのひとこと: どの光（インク）が多すぎた・足りないか */
export function adviceRgb(target: RGB, mine: RGB): string {
  const names = ['赤（R）', '緑（G）', '青（B）']
  const d = mine.map((v, i) => Math.round((v - target[i]) * 255))
  const i = d.reduce((bi, v, k) => (Math.abs(v) > Math.abs(d[bi]) ? k : bi), 0)
  if (Math.abs(d[i]) < 12) return 'ほとんどぴったり！'
  return `${names[i]}が${d[i] > 0 ? '多すぎた' : '足りなかった'}（${d[i] > 0 ? '+' : ''}${d[i]}）。`
}

export const hexOf = (c: RGB) => rgbToHex(c).toUpperCase()
