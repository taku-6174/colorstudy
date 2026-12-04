import type { Unit } from './types'
import { toneUnit } from './units/tone'

export const UNITS: Unit[] = [toneUnit]
export const findUnit = (id: string) => UNITS.find((u) => u.id === id)

/** 参考書の章立てに沿った目次（文章は独自の要約）。units が空の章は「準備中」 */
export const CHAPTERS: { id: string; title: string; units: string[]; note?: string }[] = [
  { id: 'P01', title: '色の表示と表色系', units: ['tone'] },
  { id: 'P02', title: '色の効果と色彩心理', units: [] },
  { id: 'P03', title: '光と色', units: [] },
  { id: 'P04', title: '眼のしくみとユニバーサルデザイン', units: [] },
  { id: 'P05', title: '色彩調和と配色', units: [], note: 'トーンでつくる配色は「トーンで色をそろえる」（P01）で扱っています' },
  { id: 'P06', title: '慣用色名', units: [] },
  { id: 'P07', title: 'ファッション', units: [] },
  { id: 'P08', title: 'インテリア', units: [] },
  { id: 'P09', title: '景観色彩', units: [] },
  { id: 'P10', title: 'ビジュアル・メディアデザイン', units: [] },
]
