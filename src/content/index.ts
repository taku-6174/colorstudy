import type { Unit } from './types'
import { attributesUnit } from './units/attributes'
import { contrastUnit } from './units/contrast'
import { introUnit } from './units/intro'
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

export const UNITS: Unit[] = [introUnit, attributesUnit, pccsUnit, toneUnit, contrastUnit, attributes2, pccs2]
export const findUnit = (id: string) => UNITS.find((u) => u.id === id)

/**
 * 単元（章）の中のパート。unit があれば中身あり、なければ「準備中」。
 * パートの名前は仮。たくとさんの参考書の節に合わせて差し替える。【未決: 節の名前】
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
 * 並び順は参考書の章立て（P01〜P10）に合わせているが、画面には P の記号は出さない。
 */
export const GRADES: Record<3 | 2, Chapter[]> = {
  3: [
    {
      no: 1,
      title: '色の表示と表色系',
      parts: [
        { title: '学習のポイント', sub: '色を伝えるには？ 表色系', unit: 'intro' },
        { title: '色の分類・三属性', sub: '有彩色・無彩色、色相・明度・彩度', unit: 'attributes' },
        { title: 'PCCS', sub: '24色相・トーン・色の表し方', unit: 'pccs' },
      ],
    },
    {
      no: 2,
      title: '色の効果と色彩心理',
      parts: [
        { title: '色のはたらき', sub: '目じるし・区別・気分づくり' },
        { title: '色の心理効果', sub: '暖かい・冷たい、軽い・重い、進出・後退 など' },
        { title: '色の連想と象徴', sub: '色から思いうかぶもの・意味' },
        { title: '補色残像', sub: '見つめたあとに残る色' },
        { title: '対比と同化', sub: 'まわりの色で見え方が変わる', unit: 'contrast' },
        { title: '面積効果と主観色', sub: '大きさで変わる見え方、白黒で見える色' },
      ],
    },
    {
      no: 3,
      title: '光と色',
      parts: [
        { title: '色が見えるしくみ', sub: '光・物・眼' },
        { title: '光の性質', sub: 'スペクトル・反射・透過・散乱 など' },
        { title: '照明と色の見え方', sub: '光源で変わる色' },
        { title: '混色', sub: '加法混色・減法混色・身近な例' },
      ],
    },
    {
      no: 4,
      title: '眼のしくみ',
      parts: [
        { title: '眼のつくり', sub: '角膜・水晶体・網膜' },
        { title: '網膜と視細胞', sub: '錐体と杆体、光の受け取り方' },
      ],
    },
    {
      no: 5,
      title: '色彩調和と配色',
      parts: [
        { title: '配色の考え方', sub: '共通性と対照性' },
        { title: '色相でつくる配色', sub: '色相差で見る配色' },
        { title: 'トーンで色をそろえる', sub: 'トーンでつくる配色', unit: 'tone' },
        { title: '色相とトーンの組み合わせ', sub: 'まとまり・変化' },
        { title: '配色の技法', sub: 'アクセント・セパレーション・グラデーション' },
        { title: '配色のイメージ', sub: '三属性と印象' },
      ],
    },
    { no: 6, title: '慣用色名', parts: [{ title: '和の色名', sub: '伝統的な色の名前' }, { title: '外来の色名', sub: 'カタカナの色の名前' }] },
    { no: 7, title: 'ファッション', parts: [{ title: 'ファッションと色', sub: '注意点・トップとボトム' }, { title: 'コーディネートの配色', sub: '色相・トーン・組み合わせ' }] },
    { no: 8, title: 'インテリア', parts: [{ title: 'インテリアと色', sub: '部屋の配色の考え方' }, { title: 'インテリアと色の効果', sub: '心理効果・見え方' }] },
  ],
  2: [
    {
      no: 1,
      title: '色の表示と表色系',
      parts: [
        { title: '色の分類・三属性', sub: '3級と同じ内容', unit: 'attributes2', same3: 'attributes' },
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
