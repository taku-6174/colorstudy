import type { Unit } from './types'
import { rolesUnit } from './units/roles'
import { seeingUnit } from './units/seeing'
import { eyeUnit } from './units/eye'
import { lightingUnit } from './units/lighting'
import { mixingUnit } from './units/mixing'
import { psychUnit } from './units/psych'
import { harmonyBasicsUnit, hueSchemeUnit, hueToneUnit, techniquesUnit } from './units/harmony'
import { imageUnit } from './units/image'
import { fashionUnit, interiorUnit, interiorCoordUnit, interiorPsychUnit, colorNamesUnit } from './units/living'
import { attributesUnit } from './units/attributes'
import { contrastUnit } from './units/contrast'
import { pccsUnit } from './units/pccs'
import { toneUnit } from './units/tone'

/**
 * 2級にも3級と同じ内容を置く（本人決定: B案）。
 * 今は3級のデータを写して2級用の別の単元にしている。2級で細かい所を足すときは、
 * この写しをやめて units/ に2級用のファイルを作り、そちらを直す。
 */
function asGrade2(u: Unit): Unit {
  return { ...u, id: `${u.id}2`, grade: 2, games: u.games.map((g) => ({ ...g, id: `${g.id}2` })) }
}
const attributes2 = asGrade2(attributesUnit)
const pccs2 = asGrade2(pccsUnit)

export const UNITS: Unit[] = [rolesUnit, seeingUnit, eyeUnit, lightingUnit, mixingUnit, psychUnit, harmonyBasicsUnit, hueSchemeUnit, hueToneUnit, techniquesUnit, imageUnit, fashionUnit, interiorUnit, interiorCoordUnit, interiorPsychUnit, colorNamesUnit, attributesUnit, pccsUnit, toneUnit, contrastUnit, attributes2, pccs2]
export const findUnit = (id: string) => UNITS.find((u) => u.id === id)

/**
 * 単元（章）の中のパート。unit があれば中身あり、なければ「準備中」。
 * 2級のパート名は仮（2級の公式目次が届いたら差し替える）。
 */
export type PartRef = {
  title: string
  sub: string
  unit?: string
  /** 3級と同じ内容のパート（2級用）。3級のこのパートが済んでいればスキップできる */
  same3?: string
}
export type Chapter = { no: number; title: string; parts: PartRef[] }

/**
 * 級ごとの単元一覧。3級と2級は別々（本人決定）。
 * 3級は本人の決定で公式テキストの目次の名前と順番にそろえている（12-06）。2級は参考書の章立てのまま。
 */
export const GRADES: Record<3 | 2, Chapter[]> = {
  3: [
    { no: 1, title: '色のはたらき', parts: [{ title: '色のはたらき', sub: '見分ける・知らせる・気持ちを伝える、安全色', unit: 'roles' }] },
    {
      no: 2,
      title: '光と色',
      parts: [
        { title: '色はなぜ見えるのか？', sub: '光とは何だろう・光の性質と色', unit: 'seeing' },
        { title: '眼のしくみ', sub: '色を見る眼のしくみ・網膜における光の処理', unit: 'eye' },
        { title: '照明と色の見え方', sub: '光源の違い・演色性・色順応', unit: 'lighting' },
        { title: '混色', sub: '混色とは何か？・加法混色・減法混色・混色を応用した身近な例', unit: 'mixing' },
      ],
    },
    {
      no: 3,
      title: '色の表示（表色系）',
      parts: [
        { title: '色の分類と三属性', sub: '色の分類・色の三属性・等色相面・純色、清色、中間色・色立体・表色系', unit: 'attributes' },
        { title: 'PCCS', sub: '色相・明度・彩度・三属性による色の表示・等色相面・色立体・トーン', unit: 'pccs' },
      ],
    },
    {
      no: 4,
      title: '色彩心理',
      parts: [
        { title: '色の心理効果', sub: '基本的な印象への効果・色の連想と象徴', unit: 'psych' },
        { title: '色の視覚効果', sub: '補色残像・色の対比・色の同化・面積効果・主観色', unit: 'contrast' },
      ],
    },
    {
      no: 5,
      title: '色彩調和',
      parts: [
        { title: '配色の基本的な考え方', sub: '共通性と対照性・色相とトーン', unit: 'harmonyBasics' },
        { title: '色相を手がかりにした配色', sub: '考え方・色相に共通性がある配色・色相にやや違いがある配色・色相に対照性がある配色', unit: 'hueScheme' },
        { title: 'トーンを手がかりにした配色', sub: '考え方・トーン共通の配色・トーン対照の配色', unit: 'tone' },
        { title: '色相とトーンを組みあわせた配色', sub: 'まとまりの感じられる配色・変化の感じられる配色', unit: 'hueTone' },
        { title: '配色の基本的な技法', sub: 'アクセントカラー・セパレーション・グラデーション', unit: 'techniques' },
      ],
    },
    { no: 6, title: '配色イメージ', parts: [{ title: '配色イメージ', sub: '色の三属性と配色イメージ', unit: 'image' }] },
    {
      no: 7,
      title: 'ファッション',
      parts: [
        {
          title: 'ファッションと色彩',
          sub: 'コーディネートにおける色彩・注意点・基本的なカラーコーディネート・トップとボトムの配色効果・色相/トーン/色相とトーンを主体としたコーディネート',
          unit: 'fashion',
        },
      ],
    },
    {
      no: 8,
      title: 'インテリア',
      parts: [
        { title: 'インテリアと色彩', sub: 'インテリアとは・インテリアデザイン', unit: 'interior' },
        { title: 'インテリアのカラーコーディネーション', sub: 'インテリアに使われる色・インテリアの配色形式・配色とイメージ', unit: 'interiorCoord' },
        { title: 'インテリアにおける色の心理効果', sub: '色の心理効果・色の視覚効果', unit: 'interiorPsych' },
      ],
    },
    { no: 9, title: '慣用色名', parts: [{ title: '慣用色名（JISの慣用色名より）', sub: '和色名・外来色名', unit: 'colorNames' }] },
  ],
  2: [
    {
      no: 1,
      title: '色の表示と表色系',
      parts: [
        { title: '色の分類と三属性', sub: '3級と同じ内容', unit: 'attributes2', same3: 'attributes' },
        { title: 'PCCS', sub: '3級と同じ内容', unit: 'pccs2', same3: 'pccs' },
        { title: 'マンセル表色系', sub: '色相・明度・彩度の記号' },
      ],
    },
    { no: 2, title: '色の効果と色彩心理', parts: [{ title: '色の好み', sub: '色嗜好' }, { title: '見え方の性質', sub: '視認性・誘目性 など' }, { title: '錯視', sub: '形や色の見まちがい' }] },
    { no: 3, title: '光と色', parts: [{ title: '光の性質', sub: '波長と分光分布' }, { title: '照明の表し方', sub: '色温度・演色評価数' }] },
    {
      no: 4,
      title: '眼のしくみとユニバーサルデザイン',
      parts: [
        { title: '視覚系', sub: '眼から脳へ' },
        { title: '色覚の理論', sub: '三色説・反対色説' },
        { title: 'カラーユニバーサルデザイン', sub: '色の見え方の多様性' },
      ],
    },
    { no: 5, title: '色彩調和と配色', parts: [{ title: '色彩調和の考え方', sub: '調和論' }, { title: 'イメージ別の配色', sub: '言葉と配色' }] },
    { no: 6, title: '慣用色名', parts: [{ title: '2級の色名', sub: '和名・外来色名' }] },
    { no: 7, title: 'ファッション', parts: [{ title: 'ファッション色彩', sub: '流行色とスタイル' }] },
    { no: 8, title: 'インテリア', parts: [{ title: 'インテリア色彩', sub: '素材と照明' }] },
    { no: 9, title: '景観色彩', parts: [{ title: '景観と色', sub: '街並みの色' }] },
    { no: 10, title: 'ビジュアル・メディアデザイン', parts: [{ title: '画面と印刷の色', sub: 'RGBとCMYK' }] },
  ],
}

/** 2級のパートが、3級のどのパートと同じ内容か */
export function same3Of(unitId: string): string | undefined {
  for (const ch of GRADES[2]) for (const p of ch.parts) if (p.unit === unitId) return p.same3
  return undefined
}

/** あるパート（単元データ）がどの級・どの単元に入っているか */
export function whereIs(unitId: string): { grade: 3 | 2; ch: Chapter } | null {
  for (const g of [3, 2] as const) for (const ch of GRADES[g]) if (ch.parts.some((p) => p.unit === unitId)) return { grade: g, ch }
  return null
}
