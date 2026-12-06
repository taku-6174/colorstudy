// 進み具合と設定をブラウザ（localStorage）に保存する。ログインしているときは cloud.ts がサーバーにも保存する。
import { useCallback, useSyncExternalStore } from 'react'

/** 復習にためる問題。ランダムな問題は「種（seed）」を保存して同じ問題を作り直す */
export type ReviewRef =
  | { kind: 'quiz'; unit: string; q: number }
  | { kind: 'round'; game: string; seed: number; difficulty: number; unit?: string }
  | { kind: 'colorName'; name: string; grade: 3 | 2 }

export type ReviewItem = { ref: ReviewRef; streak: number; added: number; label: string }

/** 配色ノートに保存した配色 */
export type SavedPalette = { id: string; name: string; colors: string[]; tag?: string; memo?: string; at: number }

export type Progress = {
  /** 解説ページを最後まで読んだ単元（パート） */
  lessonDone: Record<string, boolean>
  /** 確認テストの最高点（正解数） */
  quizBest: Record<string, number>
  /** ゲームの星（1〜3） */
  stars: Record<string, number>
  /** 用語ノートに書き込まれた用語（"単元id:用語id"） */
  notes: Record<string, boolean>
  /** 間違えた問題（キー → 中身） */
  review: Record<string, ReviewItem>
  /** 配色ノート */
  palettes: SavedPalette[]
  /** 色図鑑で「覚えた」色名 */
  learnedColors: Record<string, boolean>
  /** エンドレスや色あての最高記録 */
  best: Record<string, number>
  /** 最後に開いたパート（「続きから」用） */
  lastUnit?: string
}

export type Settings = {
  /** 規約に同意した版（未同意なら 0） */
  agreedTerms: number
  sound: boolean
  grade: 3 | 2
  /** 購入済みの級（今はお試し用の仮。本番はストアの購入記録が正） */
  owned: Record<string, boolean>
}

export const TERMS_VERSION = 1
const KEY = 'colorstudy-progress-v1'
const SKEY = 'colorstudy-settings-v1'
export const empty = (): Progress => ({
  lessonDone: {},
  quizBest: {},
  stars: {},
  notes: {},
  review: {},
  palettes: [],
  learnedColors: {},
  best: {},
})
const defaultSettings = (): Settings => ({ agreedTerms: 0, sound: true, grade: 3, owned: {} })

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)

function load(): Progress {
  try {
    return sanitizeProgress(JSON.parse(localStorage.getItem(KEY) ?? 'null'))
  } catch {
    return empty()
  }
}

/** 外から来たデータ（localStorage・サーバー）を、正しい形の進み具合にする。おかしな値は捨てる */
export function sanitizeProgress(d: unknown): Progress {
  const p = empty()
  try {
    if (!isObj(d)) return p
    for (const k of ['lessonDone', 'notes', 'learnedColors'] as const)
      for (const [id, v] of Object.entries(isObj(d[k]) ? d[k] : {})) if (v === true) p[k][id] = true
    for (const k of ['quizBest', 'stars', 'best'] as const)
      for (const [id, v] of Object.entries(isObj(d[k]) ? d[k] : {})) if (typeof v === 'number' && Number.isFinite(v)) p[k][id] = v
    if (isObj(d.review))
      for (const [id, v] of Object.entries(d.review)) if (isObj(v) && isObj(v.ref) && typeof v.streak === 'number') p.review[id] = v as ReviewItem
    if (Array.isArray(d.palettes)) p.palettes = d.palettes.filter((x: unknown) => isObj(x) && Array.isArray(x.colors)) as SavedPalette[]
    if (typeof d.lastUnit === 'string') p.lastUnit = d.lastUnit
  } catch {
    /* 壊れていたら最初から */
  }
  return p
}

function loadSettings(): Settings {
  try {
    return sanitizeSettings(JSON.parse(localStorage.getItem(SKEY) ?? 'null'))
  } catch {
    return defaultSettings()
  }
}

export function sanitizeSettings(d: unknown): Settings {
  const s = defaultSettings()
  try {
    if (!isObj(d)) return s
    if (typeof d.agreedTerms === 'number') s.agreedTerms = d.agreedTerms
    if (typeof d.sound === 'boolean') s.sound = d.sound
    if (d.grade === 2 || d.grade === 3) s.grade = d.grade
    if (isObj(d.owned)) for (const [k, v] of Object.entries(d.owned)) if (v === true) s.owned[k] = true
  } catch {
    /* 既定値で動く */
  }
  return s
}

let state = load()
let settingsState = loadSettings()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const save = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* 保存できない環境でも遊べるようにする */
  }
}

function set(next: Progress) {
  state = next
  save(KEY, state)
  emit()
}

/** 復習の卒業に必要な、続けて正解する回数 */
export const GRADUATE = 3

export const reviewKey = (r: ReviewRef) =>
  r.kind === 'quiz' ? `q:${r.unit}:${r.q}` : r.kind === 'round' ? `r:${r.game}:${r.seed}` : `c:${r.grade}:${r.name}`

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
  /** 最高記録を更新したら true */
  recordBest: (key: string, n: number) => {
    const up = n > (state.best[key] ?? 0)
    if (up) set({ ...state, best: { ...state.best, [key]: n } })
    return up
  },
  visitUnit: (unit: string) => {
    if (state.lastUnit !== unit) set({ ...state, lastUnit: unit })
  },
  /** 新しく書き込まれた用語だけを返す */
  addNotes: (unit: string, ids: string[]): string[] => {
    const fresh = ids.filter((id) => !state.notes[`${unit}:${id}`])
    if (fresh.length) set({ ...state, notes: { ...state.notes, ...Object.fromEntries(fresh.map((id) => [`${unit}:${id}`, true])) } })
    return fresh
  },
  /** 問題に答えた結果を復習リストに反映する。間違えたら入れる、復習中の問題に正解したら回数を数え、規定回数で卒業 */
  answer: (ref: ReviewRef, ok: boolean, label: string) => {
    const key = reviewKey(ref)
    const cur = state.review[key]
    if (!ok) {
      set({ ...state, review: { ...state.review, [key]: { ref, streak: 0, added: cur?.added ?? Date.now(), label } } })
    } else if (cur) {
      const streak = cur.streak + 1
      const review = { ...state.review }
      if (streak >= GRADUATE) delete review[key]
      else review[key] = { ...cur, streak }
      set({ ...state, review })
    }
  },
  learnColor: (name: string) => {
    if (!state.learnedColors[name]) set({ ...state, learnedColors: { ...state.learnedColors, [name]: true } })
  },
  savePalette: (p: Omit<SavedPalette, 'id' | 'at'>) =>
    set({ ...state, palettes: [{ ...p, id: Math.random().toString(36).slice(2, 10), at: Date.now() }, ...state.palettes] }),
  removePalette: (id: string) => set({ ...state, palettes: state.palettes.filter((p) => p.id !== id) }),
  reset: () => set(empty()),
  /** まるごと置きかえる（サーバーの進み具合と合わせたあとなど） */
  replace: (p: Progress) => set(p),
}

export const settings = {
  get: () => settingsState,
  update: (patch: Partial<Settings>) => {
    settingsState = { ...settingsState, ...patch }
    save(SKEY, settingsState)
    emit()
  },
  replace: (s: Settings) => {
    settingsState = s
    save(SKEY, settingsState)
    emit()
  },
}

export function useProgress(): Progress {
  return useSyncExternalStore(progress.subscribe, progress.get, progress.get)
}
export function useSettings(): Settings {
  return useSyncExternalStore(progress.subscribe, settings.get, settings.get)
}

export const useAddNotes = (unit: string) => useCallback((ids: string[]) => progress.addNotes(unit, ids), [unit])
