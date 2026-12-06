// URL の # 以降で画面を切りかえる小さなルーター。
// スマホの「戻る」ボタンがそのまま使える。
import { useEffect, useState } from 'react'

export type Tab = 'learn' | 'practice' | 'zukan' | 'notes' | 'settings'
export type NotesTab = 'terms' | 'review' | 'palette'
export type LabId = 'hue' | 'tone' | 'mix' | 'light' | 'munsell' | 'cvd'

export type Route =
  | { name: 'learn' }
  | { name: 'chapter'; grade: 3 | 2; ch: number }
  | { name: 'unit'; unit: string }
  | { name: 'lesson'; unit: string; page: number }
  | { name: 'quiz'; unit: string }
  | { name: 'game'; unit: string; stage: string }
  | { name: 'practice' }
  | { name: 'theme'; theme: string }
  | { name: 'endless'; theme: string; kind?: string; level: number }
  | { name: 'hex' }
  | { name: 'labs' }
  | { name: 'lab'; lab: LabId; arg?: string }
  | { name: 'zukan' }
  | { name: 'zukanQuiz'; grade: 3 | 2 }
  | { name: 'pick' }
  | { name: 'code'; hex?: string }
  | { name: 'notes'; tab: NotesTab }
  | { name: 'reviewPlay' }
  | { name: 'settings' }
  | { name: 'terms'; tab: 'terms' | 'privacy' | 'color' }
  | { name: 'account' }
  | { name: 'shop' }
  | { name: 'exam'; grade: 3 | 2 }
  | { name: 'examRun'; grade: 3 | 2 }
  | { name: 'field'; grade: 3 | 2; ch: number }

const LABS: LabId[] = ['hue', 'tone', 'mix', 'light', 'munsell', 'cvd']
const grade = (s?: string): 3 | 2 => (s === '2' ? 2 : 3)

export function parse(hash: string): Route {
  const p = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  switch (p[0]) {
    case 'c':
      return { name: 'chapter', grade: grade(p[1]), ch: Math.max(1, Number(p[2]) || 1) }
    case 'u':
      if (!p[1]) break
      if (p[2] === 'lesson') return { name: 'lesson', unit: p[1], page: Math.max(0, Number(p[3]) || 0) }
      if (p[2] === 'quiz') return { name: 'quiz', unit: p[1] }
      if (p[2] === 'game' && p[3]) return { name: 'game', unit: p[1], stage: p[3] }
      return { name: 'unit', unit: p[1] }
    case 'practice':
      return p[1] ? { name: 'theme', theme: p[1] } : { name: 'practice' }
    case 'endless':
      return { name: 'endless', theme: p[1] ?? 'design', kind: p[2] && p[2] !== 'mix' ? p[2] : undefined, level: Math.min(2, Math.max(0, Number(p[3] ?? 1) || 0)) }
    case 'hex':
      return { name: 'hex' }
    case 'labs':
      return { name: 'labs' }
    case 'lab':
      return LABS.includes(p[1] as LabId) ? { name: 'lab', lab: p[1] as LabId, arg: p[2] } : { name: 'labs' }
    case 'zukan':
      return p[1] === 'quiz' ? { name: 'zukanQuiz', grade: grade(p[2]) } : { name: 'zukan' }
    case 'pick':
      return { name: 'pick' }
    case 'code':
      return { name: 'code', hex: p[1] }
    case 'notes':
      return { name: 'notes', tab: p[1] === 'review' || p[1] === 'palette' ? p[1] : 'terms' }
    case 'review':
      return { name: 'reviewPlay' }
    case 'settings':
      return { name: 'settings' }
    case 'terms':
      return { name: 'terms', tab: p[1] === 'privacy' || p[1] === 'color' ? p[1] : 'terms' }
    case 'account':
      return { name: 'account' }
    case 'shop':
      return { name: 'shop' }
    case 'exam':
      if (p[2] === 'run') return { name: 'examRun', grade: grade(p[1]) }
      if (p[2] === 'field') return { name: 'field', grade: grade(p[1]), ch: Math.max(1, Number(p[3]) || 1) }
      return { name: 'exam', grade: grade(p[1]) }
  }
  return { name: 'learn' }
}

export function href(r: Route): string {
  switch (r.name) {
    case 'learn':
      return '#/'
    case 'chapter':
      return `#/c/${r.grade}/${r.ch}`
    case 'unit':
      return `#/u/${r.unit}`
    case 'lesson':
      return `#/u/${r.unit}/lesson/${r.page}`
    case 'quiz':
      return `#/u/${r.unit}/quiz`
    case 'game':
      return `#/u/${r.unit}/game/${r.stage}`
    case 'practice':
      return '#/practice'
    case 'theme':
      return `#/practice/${r.theme}`
    case 'endless':
      return `#/endless/${r.theme}/${r.kind ?? 'mix'}/${r.level}`
    case 'hex':
      return '#/hex'
    case 'labs':
      return '#/labs'
    case 'lab':
      return `#/lab/${r.lab}${r.arg ? `/${encodeURIComponent(r.arg)}` : ''}`
    case 'zukan':
      return '#/zukan'
    case 'zukanQuiz':
      return `#/zukan/quiz/${r.grade}`
    case 'pick':
      return '#/pick'
    case 'code':
      return `#/code${r.hex ? `/${r.hex.replace('#', '')}` : ''}`
    case 'notes':
      return r.tab === 'terms' ? '#/notes' : `#/notes/${r.tab}`
    case 'reviewPlay':
      return '#/review'
    case 'settings':
      return '#/settings'
    case 'terms':
      return `#/terms/${r.tab}`
    case 'account':
      return '#/account'
    case 'shop':
      return '#/shop'
    case 'exam':
      return `#/exam/${r.grade}`
    case 'examRun':
      return `#/exam/${r.grade}/run`
    case 'field':
      return `#/exam/${r.grade}/field/${r.ch}`
  }
}

/** 下のタブのどれに属する画面か */
export function tabOf(r: Route): Tab {
  switch (r.name) {
    case 'practice':
    case 'theme':
    case 'endless':
    case 'hex':
    case 'labs':
    case 'lab':
      return 'practice'
    case 'zukan':
    case 'zukanQuiz':
    case 'pick':
    case 'code':
      return 'zukan'
    case 'notes':
    case 'reviewPlay':
      return 'notes'
    case 'settings':
    case 'terms':
    case 'account':
      return 'settings'
    default:
      return 'learn'
  }
}

/** 下のタブを出す画面（各タブのいちばん上の画面だけ） */
export const showsTabBar = (r: Route) =>
  r.name === 'learn' || r.name === 'practice' || r.name === 'zukan' || r.name === 'notes' || r.name === 'settings'

export const navigate = (r: Route) => {
  location.hash = href(r)
}

/** 履歴を積まずに画面を切りかえる（解説のページ送りやタブの切りかえ用） */
export const replaceRoute = (r: Route) => {
  replacing = true
  location.replace(href(r))
}

// ---- 「←」で直前の画面にもどるための履歴の番号 ----
// アプリの中で移動するたびに history.state に通し番号を入れておく。
// 番号が 0 より大きければ、アプリの中に「前の画面」がある。
let index = 0
let replacing = false
/** 履歴の番号ごとに、その画面の URL（# 以降）を覚えておく */
const trail: string[] = []
function stamp() {
  try {
    const st = history.state as { colorIdx?: number } | null
    if (st && typeof st.colorIdx === 'number') index = st.colorIdx
    else {
      // replaceRoute で置きかえたときは、同じ番号のまま
      if (!replacing) index += 1
      history.replaceState({ ...st, colorIdx: index }, '')
    }
    trail[index] = location.hash
    trail.length = index + 1
  } catch {
    /* 履歴が使えない環境では、いつも決まった画面へもどる */
  }
}
try {
  const st = history.state as { colorIdx?: number } | null
  if (st && typeof st.colorIdx === 'number') index = st.colorIdx
  else history.replaceState({ ...st, colorIdx: 0 }, '')
  trail[index] = location.hash
} catch {
  /* 同上 */
}
if (typeof window !== 'undefined')
  window.addEventListener('hashchange', () => {
    stamp()
    replacing = false
  })

/**
 * 上の階層の画面（例: 確認テストの結果 → パート）にもどる。
 * 履歴の中にその画面があれば、そこまで履歴をさかのぼる（あとで「←」を押すと、その画面の前にもどれる）。
 * なければ、今の画面をその画面に置きかえる。
 */
export function backTo(r: Route) {
  const target = href(r)
  for (let i = index - 1; i >= 0; i--)
    if (trail[i] === target) {
      history.go(i - index)
      return
    }
  replaceRoute(r)
}

/** アプリの中に、もどれる前の画面があるか */
export const canGoBack = () => index > 0

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash))
  useEffect(() => {
    const on = () => {
      setRoute(parse(location.hash))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}
