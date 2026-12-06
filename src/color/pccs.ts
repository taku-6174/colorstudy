// PCCS（日本色研配色体系）の色を、画面で表示するための近似データ。
//
// ⚠️ 近似について（いちばん大事な注意）
// PCCS の正式な色票値（マンセル値・測色値）はここには入れていない。
// 色相は HSL の色相角、トーンは HSL の彩度・明度で「それらしく見える」ように手で合わせた値。
// - 色相角（HUES の angle）: 目で見た当たりをつけた値。【推測】
// - トーンの S/L（TONES）: いろどり工房 試作の値を引き継いだもの。【推測】
// - 無彩色の L（ACHROMATIC）: 同上。【推測】
// 正確な色票に近づけるには、将来ここを「PCCS記号 → sRGB」の対応表に差し替える。
// 呼び出し側は toRgb / toCss だけを使っているので、差し替えはこのファイルの中で完結する。

import { hexToRgb, rgbToHex, rgbToLab, type RGB } from './convert'
import { PCCS_ACH_HEX, PCCS_ACH_MUNSELL, PCCS_HEX, PCCS_MUNSELL } from './pccsData'

export type ToneId = 'v' | 'b' | 's' | 'dp' | 'lt' | 'sf' | 'd' | 'dk' | 'p' | 'ltg' | 'g' | 'dkg'
export type AchId = 'W' | 'ltGy' | 'mGy' | 'dkGy' | 'Bk'

/** 有彩色: PCCS色相番号(1〜24) × トーン。無彩色: W〜Bk */
export type PColor = { kind: 'c'; hue: number; tone: ToneId } | { kind: 'a'; id: AchId }

export const chrom = (hue: number, tone: ToneId): PColor => ({ kind: 'c', hue: normHue(hue), tone })
export const ach = (id: AchId): PColor => ({ kind: 'a', id })

/** 1〜24 に丸める（25 → 1, 0 → 24） */
export const normHue = (h: number) => ((((h - 1) % 24) + 24) % 24) + 1

// 色相番号・記号・日本語名は一般に知られているPCCSの24色相の並び。【要確認: たくと】
// angle は HSL での近似色相角【推測】
export const HUES: { no: number; sym: string; name: string; angle: number }[] = [
  { no: 1, sym: 'pR', name: '紫みの赤', angle: 338 },
  { no: 2, sym: 'R', name: '赤', angle: 350 },
  { no: 3, sym: 'yR', name: '黄みの赤', angle: 3 },
  { no: 4, sym: 'rO', name: '赤みのだいだい', angle: 14 },
  { no: 5, sym: 'O', name: 'だいだい', angle: 23 },
  { no: 6, sym: 'yO', name: '黄みのだいだい', angle: 31 },
  { no: 7, sym: 'rY', name: '赤みの黄', angle: 40 },
  { no: 8, sym: 'Y', name: '黄', angle: 50 },
  { no: 9, sym: 'gY', name: '緑みの黄', angle: 62 },
  { no: 10, sym: 'YG', name: '黄緑', angle: 78 },
  { no: 11, sym: 'yG', name: '黄みの緑', angle: 105 },
  { no: 12, sym: 'G', name: '緑', angle: 140 },
  { no: 13, sym: 'bG', name: '青みの緑', angle: 158 },
  { no: 14, sym: 'BG', name: '青緑', angle: 172 },
  { no: 15, sym: 'BG', name: '青緑', angle: 182 },
  { no: 16, sym: 'gB', name: '緑みの青', angle: 192 },
  { no: 17, sym: 'B', name: '青', angle: 203 },
  { no: 18, sym: 'B', name: '青', angle: 215 },
  { no: 19, sym: 'pB', name: '紫みの青', angle: 236 },
  { no: 20, sym: 'V', name: '青紫', angle: 258 },
  { no: 21, sym: 'bP', name: '青みの紫', angle: 271 },
  { no: 22, sym: 'P', name: '紫', angle: 284 },
  { no: 23, sym: 'rP', name: '赤みの紫', angle: 302 },
  { no: 24, sym: 'RP', name: '赤紫', angle: 322 },
]

export type ToneGroup = '純色' | '明清色' | '暗清色' | '中間色'

// トーンの日本語名・イメージ語はアプリ独自の言い回し。
// group（純色/明清色/暗清色/中間色）の割り振りは一般的な説明に沿ったつもり。【要確認: たくと】
// s / l は以前の HSL 近似の名残（画面の色は pccsData.ts の表を使う）
// col / row はトーン図上の位置（col: 左=彩度低い→右=彩度高い, row: 上=明るい→下=暗い）
export const TONES: Record<
  ToneId,
  { name: string; image: string; group: ToneGroup; s: number; l: number; col: number; row: number }
> = {
  p: { name: 'ペール', image: 'うすい・軽い・やさしい', group: '明清色', s: 60, l: 89, col: 1, row: 1 },
  ltg: { name: 'ライトグレイッシュ', image: '明るい灰み・落ち着いた・上品', group: '中間色', s: 14, l: 74, col: 1, row: 3 },
  g: { name: 'グレイッシュ', image: '灰み・地味・渋い', group: '中間色', s: 12, l: 48, col: 1, row: 5 },
  dkg: { name: 'ダークグレイッシュ', image: '暗い灰み・重い・かたい', group: '暗清色', s: 15, l: 22, col: 1, row: 7 },
  lt: { name: 'ライト', image: '浅い・さわやか・子どもらしい', group: '明清色', s: 62, l: 76, col: 2, row: 1 },
  sf: { name: 'ソフト', image: 'やわらかい・おだやか', group: '中間色', s: 35, l: 62, col: 2, row: 3 },
  d: { name: 'ダル', image: 'にぶい・くすんだ', group: '中間色', s: 30, l: 44, col: 2, row: 5 },
  dk: { name: 'ダーク', image: '暗い・大人っぽい・丈夫', group: '暗清色', s: 40, l: 24, col: 2, row: 7 },
  b: { name: 'ブライト', image: '明るい・健康的・陽気', group: '明清色', s: 75, l: 62, col: 3, row: 2 },
  s: { name: 'ストロング', image: '強い・くっきり・情熱的', group: '中間色', s: 70, l: 44, col: 3, row: 4 },
  dp: { name: 'ディープ', image: '濃い・深い・伝統的', group: '暗清色', s: 75, l: 28, col: 3, row: 6 },
  v: { name: 'ビビッド', image: '鮮やか・派手・目立つ', group: '純色', s: 90, l: 50, col: 4, row: 4 },
}
export const TONE_IDS = Object.keys(TONES) as ToneId[]

export const ACHROMATIC: Record<AchId, { name: string; l: number }> = {
  W: { name: '白', l: 96 },
  ltGy: { name: '明るい灰色', l: 76 },
  mGy: { name: '中くらいの灰色', l: 54 },
  dkGy: { name: '暗い灰色', l: 32 },
  Bk: { name: '黒', l: 12 },
}
export const ACH_IDS = Object.keys(ACHROMATIC) as AchId[]

const hueInfo = (no: number) => HUES[normHue(no) - 1]

/** 画面用の色。公開されているPCCSとマンセルの対応から計算した表（pccsData.ts）を引く */
export function toRgb(c: PColor): RGB {
  if (c.kind === 'a') return hexToRgb(PCCS_ACH_HEX[c.id])!
  return hexToRgb(PCCS_HEX[c.tone][normHue(c.hue) - 1])!
}
/** 対応するマンセル値（近似）。例: "4R 4.5/14" */
export const munsellOf = (c: PColor) => (c.kind === 'a' ? PCCS_ACH_MUNSELL[c.id] : PCCS_MUNSELL[c.tone][normHue(c.hue) - 1])
export const toCss = (c: PColor) => rgbToHex(toRgb(c))
/** CIE L*（0〜100）。「明るさ」の判定に使う */
export const lightness = (c: PColor) => rgbToLab(toRgb(c))[0]

/** 例: "v8"、"ltg12"、"Bk" */
export function notation(c: PColor): string {
  return c.kind === 'a' ? c.id : `${c.tone}${c.hue}`
}
/** 例: "ビビッド（v）・黄（8:Y）" */
export function label(c: PColor): string {
  if (c.kind === 'a') return `${ACHROMATIC[c.id].name}（${c.id}）`
  const h = hueInfo(c.hue)
  return `${TONES[c.tone].name}（${c.tone}）・${h.name}（${h.no}:${h.sym}）`
}

export const sameColor = (a: PColor, b: PColor) =>
  a.kind === 'a' ? b.kind === 'a' && a.id === b.id : b.kind === 'c' && a.hue === b.hue && a.tone === b.tone

/** 色相環の上での差（0〜12） */
export function hueDistance(a: number, b: number): number {
  const d = Math.abs(normHue(a) - normHue(b))
  return Math.min(d, 24 - d)
}

/** トーン図の上での「離れ具合」。0 = 同じトーン。数字が大きいほど対照的 */
export function toneDistance(a: ToneId, b: ToneId): number {
  const A = TONES[a]
  const B = TONES[b]
  return Math.abs(A.col - B.col) + Math.abs(A.row - B.row) / 2
}

/** 色相差による配色の呼び方（PCCS 24色相環での差）【要確認: 区切りの数字】 */
export function hueRelation(d: number): string {
  if (d === 0) return '同一色相配色'
  if (d === 1) return '隣接色相配色'
  if (d <= 3) return '類似色相配色'
  if (d <= 7) return '中差色相配色'
  if (d <= 10) return '対照色相配色'
  return '補色色相配色'
}
