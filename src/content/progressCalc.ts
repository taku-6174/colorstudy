import type { Progress } from '../state/progress'
import { findUnit, type Chapter } from './index'
import type { Unit } from './types'

export const quizTotal = (u: Unit) => u.quiz.length + (u.quizExtra?.().length ?? 0)

/** パート（単元データ）の進み具合 0〜1: 解説・テスト・依頼の平均 */
export function unitRate(u: Unit, p: Progress): number {
  const lesson = p.lessonDone[u.id] ? 1 : 0
  const quiz = Math.min(1, (p.quizBest[u.id] ?? 0) / Math.max(1, quizTotal(u)))
  const games = u.games.length ? u.games.reduce((s, g) => s + (p.stars[g.id] ?? 0), 0) / (u.games.length * 3) : 1
  return (lesson + quiz + games) / 3
}

/** 単元（章）の進み具合。準備中のパートは数えない */
export function chapterRate(ch: Chapter, p: Progress): number | null {
  const units = ch.parts.map((x) => (x.unit ? findUnit(x.unit) : undefined)).filter((u): u is Unit => !!u)
  if (!units.length) return null
  return units.reduce((s, u) => s + unitRate(u, p), 0) / units.length
}

export const pct = (r: number) => `${Math.round(r * 100)}%`
