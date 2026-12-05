// 教材データの型。単元を増やすときは src/content/units/ に1ファイル足して、index.ts に登録する。

import type { PColor } from '../color/pccs'
import type { RoundKind } from '../game/rounds'
import type { LabId } from '../router'

/** 将来の課金で使う区分。今は全部 'free' として動く（課金処理はまだない） */
export type Access = 'free' | 'grade3' | 'grade2'

/**
 * 解説ページの部品。
 * text の中の **太字** は太字で表示される。
 * review: true の部品には「要確認」の印がつく（たくとさんの内容チェック用。リリース前に外す）
 */
export type Block =
  | { kind: 'p'; text: string; review?: string }
  | { kind: 'point'; text: string; review?: string }
  | { kind: 'swatches'; colors: PColor[]; caption?: string; showNotation?: boolean }
  | { kind: 'toneMap'; caption?: string }
  | { kind: 'table'; head: string[]; rows: string[][]; review?: string }
  /** 左右に同じ色を置き、背景だけ変えて見せる図。「背景を消す」で同じ色だと確かめられる */
  | { kind: 'contrastDemo'; bg: [PColor, PColor]; center: PColor; caption?: string }
  /** 同じ地色に、細い線を2種類重ねて見せる図（同化） */
  | { kind: 'assimDemo'; base: PColor; lines: [PColor, PColor]; caption?: string }
  /** 関係するラボへのボタン */
  | { kind: 'lab'; lab: LabId; title: string; text: string }

export type LessonPage = { title: string; blocks: Block[]; access?: Access }

export type QuizItem = {
  q: string
  /** 問題文の下に色見本を出したいとき */
  colors?: PColor[]
  choices: string[]
  /** 正解の choices の番号（0始まり） */
  answer: number
  explain: string
  /** この問題で用語ノートに書き込まれる用語 */
  notes?: string[]
  review?: string
  /** 間違えたときに案内する解説ページ（0始まり）とラボ */
  page?: number
  lab?: LabId
}

export type GameStage = {
  id: string
  title: string
  summary: string
  /** src/game/ にあるゲームの種類 */
  type: RoundKind | 'freeDesign'
  client: PersonId
  ask: string
  hint: string
  notes: string[]
}

export type PersonId = 'towa' | 'shop' | 'cafe' | 'school'

export type Term = { title: string; body: string; review?: string }

export type Unit = {
  id: string
  /** 参考書の章立てとの対応（例: ['P01', 'P05']） */
  chapters: string[]
  grade: 3 | 2
  title: string
  summary: string
  access: Access
  lesson: LessonPage[]
  /** 章末の確認テスト（固定の問題）。ランダム問題は quizExtra で足す */
  quiz: QuizItem[]
  quizExtra?: () => QuizItem[]
  games: GameStage[]
  terms: Record<string, Term>
}
