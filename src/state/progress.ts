// 進み具合をブラウザ（localStorage）に保存する。サーバーには何も送らない。
import { useCallback, useSyncExternalStore } from 'react'

export type Progress = {
  /** 解説ページを最後まで読んだ単元 */
  lessonDone: Record<string, boolean>
  /** 確認テストの最高点（正解数） */
  quizBest: Record<string, number>
  /** ゲームの星（1〜3） */
  stars: Record<string, number>
  /** 用語ノートに書き込まれた用語（"単元id:用語id"） */
  notes: Record<string, boolean>
}

const KEY = 'colorstudy-progress-v1'
const empty = (): Progress => ({ lessonDone: {}, quizBest: {}, stars: {}, notes: {} })

function load(): Progress {
  const p = empty()
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (!d || typeof d !== 'object') return p
    for (const k of ['lessonDone', 'notes'] as const)
      for (const [id, v] of Object.entries(d[k] ?? {})) if (v === true) p[k][id] = true
    for (const k of ['quizBest', 'stars'] as const)
      for (const [id, v] of Object.entries(d[k] ?? {})) if (typeof v === 'number' && Number.isFinite(v)) p[k][id] = v
  } catch {
    /* 壊れていたら最初から */
  }
  return p
}

let state = load()
const listeners = new Set<() => void>()

function set(next: Progress) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* 保存できない環境でも遊べるようにする */
  }
  listeners.forEach((l) => l())
}

export const progress = {
  get: () => state,
  subscribe: (l: () => void) => {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  finishLesson: (unit: string) => set({ ...state, lessonDone: { ...state.lessonDone, [unit]: true } }),
  recordQuiz: (unit: string, correct: number) =>
    set({ ...state, quizBest: { ...state.quizBest, [unit]: Math.max(state.quizBest[unit] ?? 0, correct) } }),
  recordStars: (stage: string, n: number) =>
    set({ ...state, stars: { ...state.stars, [stage]: Math.max(state.stars[stage] ?? 0, n) } }),
  /** 新しく書き込まれた用語だけを返す */
  addNotes: (unit: string, ids: string[]): string[] => {
    const fresh = ids.filter((id) => !state.notes[`${unit}:${id}`])
    if (fresh.length) set({ ...state, notes: { ...state.notes, ...Object.fromEntries(fresh.map((id) => [`${unit}:${id}`, true])) } })
    return fresh
  },
  reset: () => set(empty()),
}

export function useProgress(): Progress {
  return useSyncExternalStore(progress.subscribe, progress.get, progress.get)
}

export const useAddNotes = (unit: string) => useCallback((ids: string[]) => progress.addNotes(unit, ids), [unit])
