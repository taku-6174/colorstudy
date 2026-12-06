import type { Progress } from '../state/progress'
import { findUnit, same3Of, type Chapter } from './index'
import type { Unit } from './types'

export const quizTotal = (u: Unit) => u.quiz.length + (u.quizExtra?.().length ?? 0)

/** パート（単元データ）の進み具合 0〜1: 解説・テスト・依頼の平均 */
export function unitRate(u: Unit, p: Progress): number {
  const lesson = p.lessonDone[u.id] ? 1 : 0
  const quiz = Math.min(1, (p.quizBest[u.id] ?? 0) / Math.max(1, quizTotal(u)))
  if (!u.games.length) return (lesson + quiz) / 2
  const games = u.games.reduce((s, g) => s + (p.stars[g.id] ?? 0), 0) / (u.games.length * 3)
  return (lesson + quiz + games) / 3
}

/** 3級で学習済みとみなすか: 解説を読み終え、確認テストで6割以上 */
export function doneIn3(unitId: string, p: Progress): boolean {
  const u = findUnit(unitId)
  return !!u && !!p.lessonDone[unitId] && (p.quizBest[unitId] ?? 0) >= Math.ceil(quizTotal(u) * 0.6)
}

/** パートの進み具合。2級の「3級と同じ」パートは、3級で済んでいれば済みとして数える */
export function partRate(u: Unit, p: Progress): number {
  const s3 = same3Of(u.id)
  return s3 && doneIn3(s3, p) ? 1 : unitRate(u, p)
}

/** 単元（章）の進み具合。準備中のパートは数えない */
export function chapterRate(ch: Chapter, p: Progress): number | null {
  const units = ch.parts.map((x) => (x.unit ? findUnit(x.unit) : undefined)).filter((u): u is Unit => !!u)
  if (!units.length) return null
  return units.reduce((s, u) => s + partRate(u, p), 0) / units.length
}

export const pct = (r: number) => `${Math.round(r * 100)}%`
