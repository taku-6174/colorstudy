// 「1か所だけ選ぶ」型の問題をまとめて扱うための登録表。
// 単元の依頼・実践のエンドレス・復習で、同じ問題の作り方を使い回す。
// 問題は seed（種）から作るので、間違えた問題を復習で同じ形に作り直せる。

import { ach, ACH_IDS, chrom, HUES, hueDistance, normHue, TONE_IDS, TONES, type PColor, type ToneId } from '../color/pccs'
import { pick, randInt, seeded, shuffle, type Rng } from './random'
import {
  distractorTones,
  makeOddOneRound,
  makePickToneRound,
  makeTextColorRound,
  type OddOneRound,
  type PickToneRound,
  type TextColorRound,
} from './toneGames'

export type RoundKind = 'garland' | 'odd' | 'text' | 'accent' | 'contrast' | 'toneName' | 'classify' | 'hueName' | 'mix' | 'hueScheme' | 'warmCool' | 'afterimage'

export type Theme = 'design' | 'eye'

export const ROUND_INFO: Record<RoundKind, { title: string; sub: string; theme: Theme; unit?: string }> = {
  garland: { title: '足りない旗の色', sub: 'トーンをそろえる（同一トーン配色）', theme: 'design', unit: 'tone' },
  text: { title: '文字の色を選ぶ', sub: '読みやすさとトーンオントーン', theme: 'design', unit: 'tone' },
  accent: { title: '差し色を1つ選ぶ', sub: 'アクセントカラー・補色', theme: 'design' },
  odd: { title: '浮いた1色をさがす', sub: '間違い探し（トーン）', theme: 'eye', unit: 'tone' },
  toneName: { title: 'トーンを当てる', sub: '色を見て、トーンの名前', theme: 'eye', unit: 'tone' },
  contrast: { title: '対比で見え方が変わる', sub: '明度対比・彩度対比・色相対比', theme: 'eye', unit: 'contrast' },
  classify: { title: '色の仲間分け', sub: '純色・明清色・暗清色・中間色・無彩色', theme: 'eye', unit: 'attributes' },
  hueName: { title: '色相を当てる', sub: 'PCCSの24色相の番号と記号', theme: 'eye', unit: 'pccs' },
  mix: { title: '混ぜると何色？', sub: '加法混色・減法混色', theme: 'eye', unit: 'mixing' },
  hueScheme: { title: '色相差で配色の名前', sub: '同一・隣接・類似・中差・対照・補色', theme: 'design', unit: 'hueScheme' },
  warmCool: { title: '暖色・寒色・中性色', sub: '色相で温度感を分ける', theme: 'eye', unit: 'psych' },
  afterimage: { title: '補色残像を当てる', sub: '見つめたあとに見える色', theme: 'eye', unit: 'contrast' },
}

// ---------- 差し色 ----------
export type Choice = { color: PColor; good: boolean; reason: string }
export type AccentRound = { base: PColor[]; options: Choice[]; answer: number }

export function makeAccentRound(difficulty: number, rng: Rng = Math.random): AccentRound {
  const H = randInt(1, 24, rng)
  const base = [chrom(H, 'ltg'), chrom(H, 'dk'), chrom(normHue(H + 2), 'g'), chrom(H, 'p')]
  const opp = normHue(H + pick([10, 11, 12, 13, 14], rng))
  const dull: ToneId = (['g', 'ltg', 'd', 'd', 'sf'] as ToneId[])[Math.min(4, difficulty)]
  const options = shuffle<Choice>(
    [
      { color: chrom(opp, pick(['v', 'b'], rng)), good: true, reason: '色相が反対側（補色・対照色相）で、トーンも鮮やか。小さな面積でもよく目立つ。これが差し色（アクセントカラー）。' },
      { color: chrom(H, difficulty >= 3 ? 's' : 'v'), good: false, reason: 'まわりと同じ色相なので、なじんでしまう。差し色は色相を大きく離すと効く。' },
      { color: chrom(opp, dull), good: false, reason: '色相は反対側だけど、くすんだトーンで目を引く力が弱い。' },
      { color: chrom(normHue(H + (difficulty >= 2 ? 3 : 1)), 'sf'), good: false, reason: '近い色相でおだやかなトーン。まとまるけれど、アクセントにはならない。' },
    ],
    rng,
  )
  return { base, options, answer: options.findIndex((o) => o.good) }
}

// ---------- 対比（見え方） ----------
export type ContrastType = 'lightness' | 'chroma' | 'hue'
export const CONTRAST_NAMES: Record<ContrastType | 'assim', string> = {
  lightness: '明度対比',
  chroma: '彩度対比',
  hue: '色相対比',
  assim: '同化',
}
export type ContrastRound = {
  type: ContrastType
  /** 左右の背景と、真ん中の（同じ）色 */
  bg: [PColor, PColor]
  center: PColor
  /** 'side' = どちらが〜に見えるか / 'name' = 効果の名前 */
  ask: 'side' | 'name'
  question: string
  choices: string[]
  answer: number
  explain: string
}

export function makeContrastRound(difficulty: number, rng: Rng = Math.random): ContrastRound {
  const type = pick<ContrastType>(['lightness', 'chroma', 'hue'], rng)
  let bg: [PColor, PColor]
  let center: PColor
  let effectSide: 0 | 1 // 0=左 1=右 が「〜に見える」側
  let question: string
  let explain: string
  const flip = rng() < 0.5
  if (type === 'lightness') {
    center = rng() < 0.5 ? ach('mGy') : chrom(randInt(1, 24, rng), 'd')
    bg = flip ? [ach('W'), ach('Bk')] : [ach('Bk'), ach('W')]
    effectSide = flip ? 1 : 0
    question = 'どちらの中の四角が明るく見える？'
    explain = '中の四角は同じ色。暗い背景の上では明るく、明るい背景の上では暗く見える。これが明度対比。'
  } else if (type === 'chroma') {
    const H = randInt(1, 24, rng)
    center = chrom(H, 'sf')
    bg = flip ? [chrom(H, 'v'), ach('mGy')] : [ach('mGy'), chrom(H, 'v')]
    effectSide = flip ? 1 : 0
    question = 'どちらの中の四角が鮮やかに見える？'
    explain = '中の四角は同じ色。灰色の上では鮮やかに、鮮やかな背景の上ではくすんで見える。これが彩度対比。'
  } else {
    center = chrom(5, 'v')
    bg = flip ? [chrom(8, 'v'), chrom(2, 'v')] : [chrom(2, 'v'), chrom(8, 'v')]
    effectSide = flip ? 1 : 0
    question = 'どちらの中の四角が黄みよりに見える？'
    explain = '中のだいだいは同じ色。赤の上では背景から離れて黄みに、黄の上では赤みに寄って見える。これが色相対比。'
  }
  const ask: 'side' | 'name' = rng() < 0.25 + difficulty * 0.12 ? 'name' : 'side'
  if (ask === 'name') {
    const names = shuffle([CONTRAST_NAMES.lightness, CONTRAST_NAMES.chroma, CONTRAST_NAMES.hue, CONTRAST_NAMES.assim], rng)
    return {
      type,
      bg,
      center,
      ask,
      question: '左右の中の四角は同じ色。この見え方の名前は？',
      choices: names,
      answer: names.indexOf(CONTRAST_NAMES[type]),
      explain,
    }
  }
  return { type, bg, center, ask, question, choices: ['左', '右', '同じに見える'], answer: effectSide, explain }
}

// ---------- トーンを当てる ----------
export type ToneNameRound = { color: PColor; tone: ToneId; choices: ToneId[]; answer: number }

export function makeToneNameRound(difficulty: number, rng: Rng = Math.random): ToneNameRound {
  const tone = pick(TONE_IDS, rng)
  const choices = shuffle([tone, ...distractorTones(tone, 3, difficulty, rng)], rng)
  return { color: chrom(pick([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24], rng), tone), tone, choices, answer: choices.indexOf(tone) }
}
export const toneLabel = (t: ToneId) => `${TONES[t].name}（${t}）`

// ---------- 色の仲間分け ----------
export const CLASSES = ['純色', '明清色', '暗清色', '中間色', '無彩色'] as const
export type ClassName = (typeof CLASSES)[number]
export const classOf = (c: PColor): ClassName => (c.kind === 'a' ? '無彩色' : TONES[c.tone].group)
export type ClassifyRound = { color: PColor; answer: number }

/** むずかしいほど、まぎらわしいトーン（s・dkg・ltg など境目の色）が出やすい */
export function makeClassifyRound(difficulty: number, rng: Rng = Math.random): ClassifyRound {
  const easy: ToneId[] = ['v', 'p', 'lt', 'dk', 'd', 'g']
  const hard: ToneId[] = ['s', 'dkg', 'ltg', 'b', 'dp', 'sf']
  const r = rng()
  let color: PColor
  if (r < 0.15) color = ach(pick(ACH_IDS, rng))
  else color = chrom(randInt(1, 24, rng), pick(rng() < 0.2 + difficulty * 0.15 ? hard : easy, rng))
  return { color, answer: CLASSES.indexOf(classOf(color)) }
}

// ---------- 色相を当てる ----------
export type HueNameRound = { color: PColor; hue: number; choices: number[]; answer: number }

export function makeHueNameRound(difficulty: number, rng: Rng = Math.random): HueNameRound {
  const hue = randInt(1, 24, rng)
  // やさしいほど離れた色相、むずかしいほど近い色相がまちがいの選択肢に出る
  const minD = [5, 4, 3, 2, 1][Math.max(0, Math.min(4, difficulty))]
  const pool = shuffle(
    HUES.map((h) => h.no).filter((n) => n !== hue && hueDistance(n, hue) >= minD && hueDistance(n, hue) <= minD + 4),
    rng,
  )
  const choices = shuffle([hue, ...pool.slice(0, 3)], rng)
  return { color: chrom(hue, 'v'), hue, choices, answer: choices.indexOf(hue) }
}
export const hueLabel = (n: number) => `${n}: ${HUES[n - 1].sym}（${HUES[n - 1].name}）`

// ---------- 混色 ----------
// 解説（mixing）の記述どおり: 加法 R+G=Y, G+B=C, B+R=M, 3色で白 / 減法 C+M=B, M+Y=R, Y+C=G, 3色で黒に近い色
export const MIX_COLORS = {
  R: { name: '赤（R）', hex: '#ff2a1f' },
  G: { name: '緑（G）', hex: '#1fbf3a' },
  B: { name: '青（B）', hex: '#2a3cff' },
  C: { name: 'シアン（C）', hex: '#00a8e8' },
  M: { name: 'マゼンタ（M）', hex: '#e4007f' },
  Y: { name: 'イエロー（Y）', hex: '#ffe100' },
  W: { name: '白', hex: '#ffffff' },
  K: { name: '黒', hex: '#1b1b1d' },
} as const
export type MixId = keyof typeof MIX_COLORS
const ADD: [MixId[], MixId][] = [
  [['R', 'G'], 'Y'],
  [['G', 'B'], 'C'],
  [['B', 'R'], 'M'],
  [['R', 'G', 'B'], 'W'],
]
const SUB: [MixId[], MixId][] = [
  [['C', 'M'], 'B'],
  [['M', 'Y'], 'R'],
  [['Y', 'C'], 'G'],
  [['C', 'M', 'Y'], 'K'],
]
export type MixRound = { mode: 'add' | 'sub'; inputs: MixId[]; choices: MixId[]; answer: number }

export function makeMixRound(difficulty: number, rng: Rng = Math.random): MixRound {
  const mode = rng() < 0.5 ? 'add' : 'sub'
  const table = mode === 'add' ? ADD : SUB
  // やさしいうちは2色だけ。むずかしくなると3色も出る
  const [inputs, out] = pick(difficulty >= 1 ? table : table.slice(0, 3), rng)
  const others = (Object.keys(MIX_COLORS) as MixId[]).filter((k) => k !== out && !inputs.includes(k))
  // まちがいの選択肢: 反対の混色で出る答え（加法なら黒、減法なら白）を入れやすくする
  const trap: MixId = mode === 'add' ? 'K' : 'W'
  const rest = shuffle(others.filter((k) => k !== trap), rng).slice(0, difficulty >= 2 ? 2 : 3)
  const choices = shuffle([out, ...(difficulty >= 2 ? [trap] : []), ...rest], rng)
  return { mode, inputs, choices, answer: choices.indexOf(out) }
}

// ---------- 色相差で配色の名前 ----------
// 解説（hueScheme）の表: 0 同一 / 1 隣接 / 2〜3 類似 / 4〜7 中差 / 8〜10 対照 / 11〜12 補色
export const HUE_SCHEMES = ['同一色相配色', '隣接色相配色', '類似色相配色', '中差色相配色', '対照色相配色', '補色色相配色'] as const
export const schemeOf = (d: number) => (d === 0 ? 0 : d === 1 ? 1 : d <= 3 ? 2 : d <= 7 ? 3 : d <= 10 ? 4 : 5)
export type HueSchemeRound = { a: PColor; b: PColor; diff: number; answer: number }

export function makeHueSchemeRound(difficulty: number, rng: Rng = Math.random): HueSchemeRound {
  // むずかしいほど、区切りの境目（3と4、7と8、10と11）が出やすい
  const edges = [0, 1, 2, 3, 4, 7, 8, 10, 11, 12]
  const d = rng() < 0.2 + difficulty * 0.2 ? pick(edges, rng) : randInt(0, 12, rng)
  const h = randInt(1, 24, rng)
  const h2 = normHue(h + (rng() < 0.5 ? d : -d))
  const tones: ToneId[] = ['v', 'b', 'lt', 'dp', 's']
  // 同一色相のときはトーンを変えて2色にする
  const t1 = pick(tones, rng)
  const t2 = d === 0 ? pick(tones.filter((t) => t !== t1), rng) : pick(tones, rng)
  return { a: chrom(h, t1), b: chrom(h2, t2), diff: d, answer: schemeOf(d) }
}

// ---------- 暖色・寒色・中性色 ----------
// PCCSの色相番号で 1〜8 が暖色、13〜19 が寒色、それ以外（9〜12・20〜24）が中性色（本人の参考書に合わせた）
export const WARM_COOL = ['暖色', '寒色', '中性色'] as const
const WARM = [1, 2, 3, 4, 5, 6, 7, 8]
const COOL = [13, 14, 15, 16, 17, 18, 19]
const NEUTRAL = [9, 10, 11, 12, 20, 21, 22, 23, 24]
export type WarmCoolRound = { color: PColor; answer: number }

export function makeWarmCoolRound(difficulty: number, rng: Rng = Math.random): WarmCoolRound {
  const answer = randInt(0, 2, rng)
  const hue = pick([WARM, COOL, NEUTRAL][answer], rng)
  // むずかしいほど、くすんだトーンでも見分ける
  const tone: ToneId = pick((difficulty >= 2 ? ['v', 's', 'd', 'lt', 'dp'] : difficulty >= 1 ? ['v', 's', 'b', 'dp'] : ['v', 'b']) as ToneId[], rng)
  return { color: chrom(hue, tone), answer }
}

// ---------- 補色残像 ----------
// 解説（contrast・pccs）: 見つめた色の心理補色の色みが残る。PCCSでは心理補色を色相環の向かい側（12離れた位置）に置く
export type AfterimageRound = { color: PColor; choices: PColor[]; answer: number }

export function makeAfterimageRound(difficulty: number, rng: Rng = Math.random): AfterimageRound {
  const h = pick([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24], rng)
  const right = normHue(h + 12)
  // まちがいの選択肢: 同じ色、90度ずれた色。むずかしいほど向かい側に近い色も混ぜる
  const side = [normHue(h + 6), normHue(h + 18)]
  const near = [normHue(h + 9), normHue(h + 15)]
  const uniq = difficulty >= 2 ? [h, pick(near, rng), pick(side, rng)] : [h, ...side]
  const choices = shuffle([right, ...uniq], rng).map((x) => chrom(x, 'lt'))
  return { color: chrom(h, 'v'), choices, answer: choices.findIndex((c) => c.kind === 'c' && c.hue === right) }
}

// ---------- まとめ ----------
export type AnyRound =
  | { kind: 'garland'; r: PickToneRound }
  | { kind: 'odd'; r: OddOneRound }
  | { kind: 'text'; r: TextColorRound }
  | { kind: 'accent'; r: AccentRound }
  | { kind: 'contrast'; r: ContrastRound }
  | { kind: 'toneName'; r: ToneNameRound }
  | { kind: 'classify'; r: ClassifyRound }
  | { kind: 'hueName'; r: HueNameRound }
  | { kind: 'mix'; r: MixRound }
  | { kind: 'hueScheme'; r: HueSchemeRound }
  | { kind: 'warmCool'; r: WarmCoolRound }
  | { kind: 'afterimage'; r: AfterimageRound }

/** seed から問題を作る（同じ seed なら同じ問題） */
export function makeRound(kind: RoundKind, difficulty: number, seed: number): AnyRound {
  const rng = seeded(seed)
  const d = Math.max(0, Math.min(4, difficulty))
  switch (kind) {
    case 'garland':
      return { kind, r: makePickToneRound(d, rng) }
    case 'odd':
      return { kind, r: makeOddOneRound(d, rng) }
    case 'text':
      return { kind, r: makeTextColorRound(rng) }
    case 'accent':
      return { kind, r: makeAccentRound(d, rng) }
    case 'contrast':
      return { kind, r: makeContrastRound(d, rng) }
    case 'toneName':
      return { kind, r: makeToneNameRound(d, rng) }
    case 'classify':
      return { kind, r: makeClassifyRound(d, rng) }
    case 'hueName':
      return { kind, r: makeHueNameRound(d, rng) }
    case 'mix':
      return { kind, r: makeMixRound(d, rng) }
    case 'hueScheme':
      return { kind, r: makeHueSchemeRound(d, rng) }
    case 'warmCool':
      return { kind, r: makeWarmCoolRound(d, rng) }
    case 'afterimage':
      return { kind, r: makeAfterimageRound(d, rng) }
  }
}

export const newSeed = () => Math.floor(Math.random() * 2 ** 31)
