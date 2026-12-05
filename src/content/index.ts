import type { Unit } from './types'
import { contrastUnit } from './units/contrast'
import { toneUnit } from './units/tone'

export const UNITS: Unit[] = [toneUnit, contrastUnit]
export const findUnit = (id: string) => UNITS.find((u) => u.id === id)

/**
 * 単元（章）の中のパート。unit があれば中身あり、なければ「準備中」。
 * パートの名前は仮。たくとさんの参考書の節に合わせて差し替える。【未決: 節の名前】
 */
export type PartRef = { title: string; sub: string; unit?: string }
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
        { title: '色の三属性', sub: '色相・明度・彩度' },
        { title: '色相環とPCCSの記号', sub: '24色相と記号の読み方' },
        { title: 'トーンで色をそろえる', sub: 'トーンとトーンでつくる配色', unit: 'tone' },
        { title: '無彩色と明度', sub: '白・灰・黒の段階' },
      ],
    },
    {
      no: 2,
      title: '色の効果と色彩心理',
      parts: [
        { title: '色の心理効果', sub: '暖かい・冷たい、進出・後退 など' },
        { title: '対比と同化', sub: 'まわりの色で見え方が変わる', unit: 'contrast' },
        { title: '見え方の性質', sub: '視認性・誘目性 など' },
      ],
    },
    {
      no: 3,
      title: '光と色',
      parts: [
        { title: '色が見えるしくみ', sub: '光・物・眼' },
        { title: '光の現象', sub: '反射・屈折・散乱 など' },
        { title: '混色', sub: '加法混色・減法混色・中間混色' },
        { title: '照明と見え方', sub: '演色性・色温度' },
      ],
    },
    {
      no: 4,
      title: '眼のしくみ',
      parts: [
        { title: '眼のつくり', sub: '角膜・水晶体・網膜' },
        { title: '視細胞のはたらき', sub: '錐体と杆体' },
      ],
    },
    {
      no: 5,
      title: '色彩調和と配色',
      parts: [
        { title: '色相を基準にした配色', sub: '同一・類似・対照・補色' },
        { title: 'トーンを基準にした配色', sub: '同一・類似・対照トーン' },
        { title: '配色のテクニック', sub: 'アクセント・セパレーション など' },
      ],
    },
    { no: 6, title: '慣用色名', parts: [{ title: '和の色名', sub: '伝統的な色の名前' }, { title: '外来の色名', sub: 'カタカナの色の名前' }] },
    { no: 7, title: 'ファッション', parts: [{ title: 'ファッションと色', sub: 'コーディネートの配色' }] },
    { no: 8, title: 'インテリア', parts: [{ title: 'インテリアと色', sub: '部屋の配色の考え方' }] },
  ],
  2: [
    {
      no: 1,
      title: '色の表示と表色系',
      parts: [
        { title: 'PCCSをくわしく', sub: '3級のふりかえりと発展' },
        { title: 'マンセル表色系', sub: '色相・明度・彩度の記号' },
      ],
    },
    { no: 2, title: '色の効果と色彩心理', parts: [{ title: '色の好み', sub: '色嗜好' }, { title: '錯視', sub: '形や色の見まちがい' }] },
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

/** あるパート（単元データ）がどの級・どの単元に入っているか */
export function whereIs(unitId: string): { grade: 3 | 2; ch: Chapter } | null {
  for (const g of [3, 2] as const) for (const ch of GRADES[g]) if (ch.parts.some((p) => p.unit === unitId)) return { grade: g, ch }
  return null
}
