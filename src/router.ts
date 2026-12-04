// URL の # 以降で画面を切りかえる小さなルーター。
// スマホの「戻る」ボタンがそのまま使える。
import { useEffect, useState } from 'react'

export type Route =
  | { name: 'home' }
  | { name: 'unit'; unit: string }
  | { name: 'lesson'; unit: string; page: number }
  | { name: 'quiz'; unit: string }
  | { name: 'game'; unit: string; stage: string }
  | { name: 'notes' }

export function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  if (parts[0] === 'notes') return { name: 'notes' }
  if (parts[0] === 'u' && parts[1]) {
    const unit = parts[1]
    if (parts[2] === 'lesson') return { name: 'lesson', unit, page: Math.max(0, Number(parts[3]) || 0) }
    if (parts[2] === 'quiz') return { name: 'quiz', unit }
    if (parts[2] === 'game' && parts[3]) return { name: 'game', unit, stage: parts[3] }
    return { name: 'unit', unit }
  }
  return { name: 'home' }
}

export function href(r: Route): string {
  switch (r.name) {
    case 'home':
      return '#/'
    case 'notes':
      return '#/notes'
    case 'unit':
      return `#/u/${r.unit}`
    case 'lesson':
      return `#/u/${r.unit}/lesson/${r.page}`
    case 'quiz':
      return `#/u/${r.unit}/quiz`
    case 'game':
      return `#/u/${r.unit}/game/${r.stage}`
  }
}

export const navigate = (r: Route) => {
  location.hash = href(r)
}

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
