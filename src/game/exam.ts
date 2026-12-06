// 模擬試験と分野別の練習の問題選び。
// 今は確認テストの問題から選ぶ「試作」。本番用の新しい問題ができたら、pool を差しかえる。

import { findUnit, GRADES } from '../content'
import type { QuizItem } from '../content/types'
import { seeded, shuffle } from './random'

export type ExamItem = { unit: string; q: number; ch: number; chTitle: string; item: QuizItem }

/** 本番の試験時間（分）。公開されている情報: 3級60分・2級70分 */
export const EXAM_MINUTES: Record<3 | 2, number> = { 3: 60, 2: 70 }
/** 合格のめやす（満点の70%前後といわれる） */
export const PASS_RATE = 0.7
export const EXAM_SIZE = 50
/** 2級の模擬試験で「3級の範囲」から出す割合 */
const GRADE3_SHARE_IN_2 = 0.2

function shuffledItem(q: QuizItem, rng: () => number): QuizItem {
  const order = shuffle(
    q.choices.map((_, i) => i),
    rng,
  )
  return { ...q, choices: order.map((i) => q.choices[i]), answer: order.indexOf(q.answer) }
}

/** 単元（章）ごとの問題の集まり。same3 のパート（3級の写し）は「おさらい」章にだけ入る */
export function chapterPool(grade: 3 | 2, chNo: number): ExamItem[] {
  const ch = GRADES[grade].find((c) => c.no === chNo)
  if (!ch) return []
  const out: ExamItem[] = []
  for (const p of ch.parts) {
    const u = p.unit ? findUnit(p.unit) : undefined
    if (!u) continue
    u.quiz.forEach((item, q) => out.push({ unit: u.id, q, ch: ch.no, chTitle: ch.title, item }))
  }
  return out
}

/** 3級の写しだけでできた章（2級の「3級の範囲（おさらい）」）か */
export const isReviewChapter = (grade: 3 | 2, chNo: number) => {
  const ch = GRADES[grade].find((c) => c.no === chNo)
  return !!ch && ch.parts.length > 0 && ch.parts.every((p) => p.same3)
}

/** 数 n を、重み w に比例して整数に分ける（合計がちょうど n になるように） */
export function allocate(n: number, w: number[]): number[] {
  const sum = w.reduce((a, b) => a + b, 0)
  if (!sum) return w.map(() => 0)
  const raw = w.map((x) => (n * x) / sum)
  const base = raw.map(Math.floor)
  let rest = n - base.reduce((a, b) => a + b, 0)
  const order = raw.map((x, i) => [x - Math.floor(x), i] as const).sort((a, b) => b[0] - a[0])
  for (const [, i] of order) {
    if (rest <= 0) break
    base[i]++
    rest--
  }
  return base
}

/** 模擬試験: 各章から、問題数に比例した数を選ぶ。2級は「3級の範囲」から約2割 */
export function makeExam(grade: 3 | 2, seed: number, size = EXAM_SIZE): ExamItem[] {
  const rng = seeded(seed)
  const chs = GRADES[grade].map((c) => ({ no: c.no, pool: chapterPool(grade, c.no), review: isReviewChapter(grade, c.no) }))
  const main = chs.filter((c) => !c.review && c.pool.length)
  const rev = chs.filter((c) => c.review && c.pool.length)
  const nRev = grade === 2 && rev.length ? Math.round(size * GRADE3_SHARE_IN_2) : 0
  const counts = [
    ...allocate(
      size - nRev,
      main.map((c) => c.pool.length),
    ),
    ...allocate(
      nRev,
      rev.map((c) => c.pool.length),
    ),
  ]
  const picked: ExamItem[] = []
  ;[...main, ...rev].forEach((c, i) => {
    picked.push(...shuffle(c.pool, rng).slice(0, Math.min(counts[i], c.pool.length)))
  })
  // 章の順に並べる（本番も分野ごとに大問が分かれている）
  return picked.sort((a, b) => a.ch - b.ch).map((x) => ({ ...x, item: shuffledItem(x.item, rng) }))
}

/** 分野別の練習: 1つの章からランダムに n 問 */
export function makeField(grade: 3 | 2, chNo: number, seed: number, n = 10): ExamItem[] {
  const rng = seeded(seed)
  return shuffle(chapterPool(grade, chNo), rng)
    .slice(0, n)
    .map((x) => ({ ...x, item: shuffledItem(x.item, rng) }))
}
