import type { Unit } from './types'
import { EXTRA_QUIZ } from './extraQuiz'
import { rolesUnit } from './units/roles'
import { seeingUnit } from './units/seeing'
import { eyeUnit } from './units/eye'
import { lightingUnit } from './units/lighting'
import { mixingUnit } from './units/mixing'
import { psychUnit } from './units/psych'
import { harmonyBasicsUnit, hueSchemeUnit, hueToneUnit, techniquesUnit } from './units/harmony'
import { imageUnit } from './units/image'
import { fashionUnit, interiorUnit, interiorCoordUnit, interiorPsychUnit, colorNamesUnit } from './units/living'
import { g2RolesUnit, g2CudUnit, g2TheoryUnit } from './units/g2ud'
import { g2LightUnit, g2VisualUnit, g2IllumUnit } from './units/g2light'
import { g2MunsellUnit, g2IllusionUnit, g2PrefUnit } from './units/g2munsell'
import { g2HarmonyUnit, g2NaturalUnit, g2NatureUnit, g2TechUnit, g2ImageUnit } from './units/g2harmony'
import { g2VisDesignUnit, g2MediaUnit, g2FashionUnit, g2InteriorUnit, g2IntCoordUnit, g2IntElemUnit, g2IntStyleUnit } from './units/g2apply'
import { g2LandUnit, g2LocalUnit, g2LandBasicsUnit, g2LandDesignUnit, g2NamesUnit } from './units/g2landscape'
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
/** 追加の確認テスト（extraQuiz.ts）を足す */
const withExtra = (u: Unit): Unit => ({ ...u, quiz: [...u.quiz, ...(EXTRA_QUIZ[u.id] ?? [])] })

const UNITS3: Unit[] = [rolesUnit, seeingUnit, eyeUnit, lightingUnit, mixingUnit, attributesUnit, pccsUnit, psychUnit, contrastUnit, harmonyBasicsUnit, hueSchemeUnit, toneUnit, hueToneUnit, techniquesUnit, imageUnit, fashionUnit, interiorUnit, interiorCoordUnit, interiorPsychUnit, colorNamesUnit].map(withExtra)
/** 2級の「3級の範囲」に置く写し */
const COPIES3 = UNITS3.map(asGrade2)
const UNITS2: Unit[] = [g2RolesUnit, g2CudUnit, g2TheoryUnit, g2LightUnit, g2VisualUnit, g2IllumUnit, g2MunsellUnit, g2IllusionUnit, g2PrefUnit, g2HarmonyUnit, g2NaturalUnit, g2NatureUnit, g2TechUnit, g2ImageUnit, g2VisDesignUnit, g2MediaUnit, g2FashionUnit, g2InteriorUnit, g2IntCoordUnit, g2IntElemUnit, g2IntStyleUnit, g2LandUnit, g2LocalUnit, g2LandBasicsUnit, g2LandDesignUnit, g2NamesUnit].map(withExtra)

export const UNITS: Unit[] = [...UNITS3, ...UNITS2, ...COPIES3]
export const findUnit = (id: string) => UNITS.find((u) => u.id === id)

/**
 * 単元（章）の中のパート。unit があれば中身あり、なければ「準備中」。
 * 3級・2級とも、単元名・パート名・順番は公式テキストの目次にそろえている（本人決定 12-06）。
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
      title: '色のユニバーサルデザイン',
      parts: [
        { title: '色のはたらき', sub: '情報を伝える色・ユニバーサルデザイン', unit: 'g2roles' },
        { title: '色のユニバーサルデザイン', sub: '色覚特性の多様性・遺伝による色覚特性のタイプ・加齢による視覚変化・色によるユニバーサルデザイン', unit: 'g2cud' },
        { title: '色覚説', sub: '三色説・反対色説・段階説', unit: 'g2theory' },
      ],
    },
    {
      no: 2,
      title: '光と色',
      parts: [
        { title: '光の性質と色', sub: '光源色と物体色・分光反射率・条件等色', unit: 'g2light' },
        { title: '視覚系の構造と色', sub: '網膜の細胞・視神経から視覚野へ', unit: 'g2visual' },
        { title: '照明', sub: '照明の表し方・ランプの種類・白熱ランプ・蛍光ランプ・HIDランプ・LED', unit: 'g2illum' },
      ],
    },
    { no: 3, title: '色の表示（表色系）', parts: [{ title: 'マンセル表色系', sub: '色相・色相環・明度・彩度・色の表示方法・色立体', unit: 'g2munsell' }] },
    {
      no: 4,
      title: '色彩心理',
      parts: [
        { title: '色の視覚効果', sub: '色の錯視的現象', unit: 'g2illusion' },
        { title: '色の心理効果', sub: '色嗜好', unit: 'g2pref' },
      ],
    },
    {
      no: 5,
      title: '色彩調和',
      parts: [
        { title: '色彩調和', sub: '配色と調和', unit: 'g2harmony' },
        { title: '自然の秩序からの色彩調和', sub: 'ナチュラルハーモニー・コンプレックスハーモニー', unit: 'g2natural' },
        { title: '自然から学ぶ配色', sub: '自然の色の組み合わせと面積', unit: 'g2nature' },
        { title: '配色技法', sub: 'ドミナント・トーンオントーン・トーンイントーン・トーナル・カマイユ&フォカマイユ・ビコロール&トリコロール・色相の分割', unit: 'g2tech' },
      ],
    },
    {
      no: 6,
      title: '配色イメージ',
      parts: [{ title: 'イメージ別配色法', sub: 'エレガント・カジュアル・クラシック・クリア・シック・ダイナミック・ウォームナチュラル・フレッシュナチュラル・モダン・ロマンチック', unit: 'g2image' }],
    },
    {
      no: 7,
      title: 'ビジュアル',
      parts: [
        { title: 'ビジュアルデザインの色彩', sub: 'ビジュアルデザインとは・ビジュアルデザインと色彩', unit: 'g2visdesign' },
        { title: 'メディアデザインの色彩', sub: 'コンピュータ環境の色彩・画面や印刷の色表現・カラーマネジメント・画像の基本', unit: 'g2media' },
      ],
    },
    {
      no: 8,
      title: 'ファッション',
      parts: [{ title: 'ファッションの色彩と配色', sub: 'ファッションカラーの分類・ファッションの分類・ファッションの配色・配色の事例', unit: 'g2fashion' }],
    },
    {
      no: 9,
      title: 'インテリア',
      parts: [
        { title: '住空間のインテリアとは', sub: 'インテリア概念の成立', unit: 'g2interior' },
        { title: '住空間のインテリアカラーコーディネーション', sub: 'インテリア色彩の考え方・空間の分類とゾーニング・空間のカラーコーディネーション', unit: 'g2intcoord' },
        { title: '住空間におけるインテリアの配色構成', sub: 'エレメントの色彩分類と色彩傾向・エレメントの配色の考え方と技法', unit: 'g2intelem' },
        { title: 'インテリアスタイルと色彩', sub: 'インテリアスタイル', unit: 'g2intstyle' },
      ],
    },
    {
      no: 10,
      title: '景観色彩',
      parts: [
        { title: '景観と色彩', sub: '景観とは・近年の動向・景観の公共性・景観をつくる要素・景観色彩の役割', unit: 'g2land' },
        { title: '地域の気候風土がつくりだす景観色彩', sub: '地域には地域の色がある・国内外の事例', unit: 'g2local' },
        { title: '景観色彩における色彩の基礎知識', sub: '人工要素と自然要素の共存・ライフサイクルの長い色彩・大きな面積・太陽光・季節や時間の変化', unit: 'g2landbasics' },
        { title: '生活環境における景観色彩設計', sub: '配慮事項・住宅の色彩設計プロセス・周辺環境の把握・配色計画・色彩管理', unit: 'g2landdesign' },
      ],
    },
    { no: 11, title: '慣用色名', parts: [{ title: '慣用色名（JISの慣用色名より）', sub: '和色名・外来色名', unit: 'g2names' }] },
    {
      no: 12,
      title: '3級の範囲（おさらい）',
      parts: COPIES3.map((u) => ({ title: u.title, sub: '3級と同じ内容', unit: u.id, same3: u.id.slice(0, -1) })),
    },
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
