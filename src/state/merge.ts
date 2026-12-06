// 端末の進み具合と、サーバーの進み具合を合わせる。
// 「やったことは消さない」が決まり: 済んだものは両方を足し、最高記録は大きいほうを残す。
import type { Progress, ReviewItem, SavedPalette, Settings } from './progress'

const union = (a: Record<string, boolean>, b: Record<string, boolean>) => ({ ...a, ...b })
const maxOf = (a: Record<string, number>, b: Record<string, number>) => {
  const out = { ...a }
  for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? -Infinity, v)
  return out
}

export function mergeProgress(local: Progress, remote: Progress): Progress {
  // 復習: 両方にある問題は、正解の続いた回数が少ないほう（まだ覚えきれていないほう）を残す
  const review: Record<string, ReviewItem> = { ...remote.review }
  for (const [k, v] of Object.entries(local.review)) if (!review[k] || v.streak < review[k].streak) review[k] = v
  // 配色ノート: id で重ねて、新しい順
  const pal = new Map<string, SavedPalette>()
  for (const p of [...remote.palettes, ...local.palettes]) pal.set(p.id, p)
  return {
    lessonDone: union(local.lessonDone, remote.lessonDone),
    quizBest: maxOf(local.quizBest, remote.quizBest),
    stars: maxOf(local.stars, remote.stars),
    notes: union(local.notes, remote.notes),
    review,
    palettes: [...pal.values()].sort((a, b) => b.at - a.at),
    learnedColors: union(local.learnedColors, remote.learnedColors),
    best: maxOf(local.best, remote.best),
    lastUnit: local.lastUnit ?? remote.lastUnit,
  }
}

/** 設定: 音や級はこの端末のものを使う。購入済みと同意は両方を合わせる */
export function mergeSettings(local: Settings, remote: Settings): Settings {
  return { ...local, agreedTerms: Math.max(local.agreedTerms, remote.agreedTerms), owned: { ...remote.owned, ...local.owned } }
}
