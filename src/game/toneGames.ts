// トーン単元のゲーム問題を作る関数たち（画面とは切り離した純粋な関数）。
// 判定の基準値（L* の差 40 など）は仮の値。【未決: 判定基準 — たくとさんと相談して決める】

import {
  ach,
  chrom,
  hueDistance,
  lightness,
  normHue,
  sameColor,
  TONE_IDS,
  TONES,
  toneDistance,
  type PColor,
  type ToneId,
} from '../color/pccs'
import { pick, randInt, shuffle, type Rng } from './random'

export const ROUNDS = 5

/** 文字が「読みやすい」とみなす L* の差。【仮】 */
export const READABLE_DL = 40
/** 文字が「読みにくい」とみなす L* の差。【仮】 */
export const UNREADABLE_DL = 20

/** difficulty 0（やさしい）〜 ROUNDS-1（むずかしい）に応じて、まぎらわしいトーンを選ぶ */
export function distractorTones(base: ToneId, count: number, difficulty: number, rng: Rng): ToneId[] {
  const others = TONE_IDS.filter((t) => t !== base).sort((a, b) => toneDistance(base, b) - toneDistance(base, a))
  // others は「遠い順」。難しいほど後ろ（近いトーン）から選ぶ
  const span = others.length - count
  const start = Math.round((span * difficulty) / (ROUNDS - 1))
  return shuffle(others.slice(start, start + count), rng)
}

// ---------- 依頼①: 足りない旗を選ぶ（同一トーン） ----------
export type PickToneRound = {
  tone: ToneId
  flags: (PColor | null)[]
  options: PColor[]
  answer: number
}

export function makePickToneRound(difficulty: number, rng: Rng = Math.random): PickToneRound {
  const tone = pick(TONE_IDS, rng)
  const start = randInt(1, 24, rng)
  const hues = [0, 5, 10, 14, 19].map((d) => normHue(start + d))
  const missing = randInt(0, hues.length - 1, rng)
  const flags = hues.map((h, i) => (i === missing ? null : chrom(h, tone)))
  const correct = chrom(hues[missing], tone)
  // まちがいの選択肢も同じ色相にして、「色相ではなくトーンで選ぶ」問題にする
  const wrong = distractorTones(tone, 3, difficulty, rng).map((t) => chrom(hues[missing], t))
  const options = shuffle([correct, ...wrong], rng)
  return { tone, flags, options, answer: options.findIndex((o) => sameColor(o, correct)) }
}

// ---------- 依頼②: 浮いた1つを見つける ----------
export type OddOneRound = { tone: ToneId; oddTone: ToneId; items: PColor[]; answer: number }

export function makeOddOneRound(difficulty: number, rng: Rng = Math.random): OddOneRound {
  const tone = pick(TONE_IDS, rng)
  const oddTone = distractorTones(tone, 1, difficulty, rng)[0]
  const start = randInt(1, 24, rng)
  const hues = shuffle([0, 4, 8, 12, 16, 20].map((d) => normHue(start + d)), rng)
  const answer = randInt(0, hues.length - 1, rng)
  const items = hues.map((h, i) => chrom(h, i === answer ? oddTone : tone))
  return { tone, oddTone, items, answer }
}

// ---------- 依頼③: 文字色を選ぶ（トーンオントーン） ----------
export type TextOption = { color: PColor; good: boolean; reason: string }
export type TextColorRound = { bg: PColor; options: TextOption[]; answer: number }

const LIGHT_TONES: ToneId[] = ['p', 'lt', 'ltg']
const DARK_TONES: ToneId[] = ['dk', 'dkg', 'dp']

export const dL = (a: PColor, b: PColor) => Math.abs(lightness(a) - lightness(b))

export function makeTextColorRound(rng: Rng = Math.random): TextColorRound {
  for (;;) {
    const light = rng() < 0.5
    const hue = randInt(1, 24, rng)
    const bg = chrom(hue, pick(light ? LIGHT_TONES : DARK_TONES, rng))
    const goodTones = (light ? DARK_TONES : LIGHT_TONES).filter((t) => dL(bg, chrom(hue, t)) >= READABLE_DL)
    const nearTones = TONE_IDS.filter((t) => bg.kind === 'c' && t !== bg.tone && dL(bg, chrom(hue, t)) < UNREADABLE_DL)
    if (!goodTones.length || !nearTones.length) continue // まれに条件を満たさないので作り直す

    const good = chrom(hue, pick(goodTones, rng))
    const near = chrom(hue, pick(nearTones, rng))
    const farHue = normHue(hue + randInt(9, 15, rng))
    const far = chrom(farHue, good.kind === 'c' ? good.tone : 'dk')
    const mono = ach(light ? 'Bk' : 'W')
    const options: TextOption[] = shuffle(
      [
        { color: good, good: true, reason: '同じ色相で明るさの差が大きい。まとまりがあって、文字も読みやすい（トーンオントーン）。' },
        { color: near, good: false, reason: '同じ色相だけど、背景と明るさが近くて文字が読みにくい。' },
        { color: far, good: false, reason: '読めるけれど、色相が大きく離れていて「同じ色の仲間」になっていない。' },
        { color: mono, good: false, reason: '読めるけれど、無彩色なので「同じ色の仲間」でまとめる依頼には合わない。' },
      ],
      rng,
    )
    return { bg, options, answer: options.findIndex((o) => o.good) }
  }
}

// ---------- 依頼④: 看板を全部決める ----------
export type Sign = { bg: PColor; main: PColor; line: PColor }
export type Verdict = { score: number; items: [boolean, string][]; technique: string; notes: string[] }

const LOUD: ToneId[] = ['v', 'b', 's']
const MIDDLE: ToneId[] = ['sf', 'd', 'ltg', 'g']

/**
 * 喫茶こもれびの看板の採点。【仮の基準】
 * - 色相のまとまり（40点）: 有彩色どうしの色相差が 3 以内（同一〜類似色相）なら満点
 * - 読みやすさ（35点）: 背景と文字の L* 差が 40 以上、または縁取りで区切れている
 * - 落ち着き（25点）: v・b・s の派手なトーンを使っていない
 */
export function judgeCafeSign(s: Sign): Verdict {
  const items: [boolean, string][] = []
  const notes: string[] = []
  let score = 0
  const lineUsed = !sameColor(s.line, s.bg) && !sameColor(s.line, s.main)
  const used = [s.bg, s.main, ...(lineUsed ? [s.line] : [])]
  const chromatic = used.filter((c): c is Extract<PColor, { kind: 'c' }> => c.kind === 'c')
  let spread = 0
  for (const a of chromatic) for (const b of chromatic) spread = Math.max(spread, hueDistance(a.hue, b.hue))

  if (!chromatic.length) {
    score += 10
    items.push([false, '色みがなく、森の落ち着いた雰囲気が伝わりにくい'])
  } else if (chromatic.length === 1) {
    score += 30
    items.push([false, '色みは1か所だけ。もう1か所、同じ色の仲間を使うとまとまりが出る'])
  } else if (spread <= 3) {
    score += 40
    items.push([true, spread === 0 ? '同じ色相でまとまっている' : '近い色相でまとまっている'])
  } else if (spread <= 5) {
    score += 22
    items.push([false, '色相が少し離れていて、まとまりが弱い'])
  } else {
    score += 5
    items.push([false, '色相がばらばらで、ごちゃっと見える'])
  }

  const d = dL(s.bg, s.main)
  const sepa = lineUsed && dL(s.line, s.bg) >= 25 && dL(s.line, s.main) >= 25
  if (d >= READABLE_DL) {
    score += 35
    items.push([true, '文字と背景の明るさの差が大きく、読みやすい'])
  } else if (sepa) {
    score += 30
    items.push([true, '縁取りが文字と背景を区切っていて読める'])
  } else if (d >= 25) {
    score += 18
    items.push([false, '文字が少し読みにくい。明るさの差をもっとつけよう'])
  } else {
    score += 5
    items.push([false, '文字と背景の明るさが近く、読みにくい'])
  }

  const loud = chromatic.filter((c) => LOUD.includes(c.tone)).length
  if (loud === 0) {
    score += 25
    items.push([true, '落ち着いたトーンでまとまっている'])
  } else if (loud === 1) {
    score += 12
    items.push([false, '鮮やかな色が少し強い'])
  } else {
    score += 3
    items.push([false, '鮮やかすぎて、にぎやかな印象になっている'])
  }

  let technique = ''
  if (chromatic.length >= 2 && spread <= 3 && d >= READABLE_DL) {
    technique = 'トーンオントーン配色'
    notes.push('toneOnTone')
  } else if (chromatic.length >= 2 && chromatic.every((c) => MIDDLE.includes(c.tone))) {
    technique = 'トーナル配色'
    notes.push('tonal')
  }
  return { score, items, technique, notes }
}

export const starsFor = (score: number) => (score >= 85 ? 3 : score >= 60 ? 2 : 1)
export const starsForCorrect = (correct: number, total: number) =>
  correct === total ? 3 : correct >= Math.ceil(total * 0.6) ? 2 : 1

/** 説明用: トーンの名前 */
export const toneName = (t: ToneId) => `${TONES[t].name}（${t}）`
