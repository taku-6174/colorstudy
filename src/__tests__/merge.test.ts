import { describe, expect, it } from 'vitest'
import { mergeProgress, mergeSettings } from '../state/merge'
import { empty, sanitizeProgress, sanitizeSettings } from '../state/progress'

describe('進み具合を合わせる', () => {
  it('済んだものは両方を足し、最高記録は大きいほう', () => {
    const a = { ...empty(), lessonDone: { x: true }, quizBest: { x: 3, y: 5 }, best: { e: 10 } }
    const b = { ...empty(), lessonDone: { y: true }, quizBest: { x: 4 }, best: { e: 7 } }
    const m = mergeProgress(a, b)
    expect(m.lessonDone).toEqual({ x: true, y: true })
    expect(m.quizBest).toEqual({ x: 4, y: 5 })
    expect(m.best).toEqual({ e: 10 })
  })
  it('復習は、正解の続いた回数が少ないほうを残す', () => {
    const ref = { kind: 'quiz' as const, unit: 'u', q: 1 }
    const a = { ...empty(), review: { k: { ref, streak: 2, added: 1, label: 'a' } } }
    const b = { ...empty(), review: { k: { ref, streak: 0, added: 2, label: 'b' }, j: { ref, streak: 1, added: 3, label: 'j' } } }
    const m = mergeProgress(a, b)
    expect(m.review.k.streak).toBe(0)
    expect(Object.keys(m.review).sort()).toEqual(['j', 'k'])
  })
  it('配色ノートは id で重ねて新しい順', () => {
    const p = (id: string, at: number) => ({ id, name: id, colors: ['#fff'], at })
    const m = mergeProgress({ ...empty(), palettes: [p('a', 1), p('b', 3)] }, { ...empty(), palettes: [p('a', 1), p('c', 2)] })
    expect(m.palettes.map((x) => x.id)).toEqual(['b', 'c', 'a'])
  })
  it('サーバーからのおかしなデータは捨てる', () => {
    const p = sanitizeProgress({ lessonDone: { a: true, b: 'yes' }, quizBest: { a: 'x', b: 2 }, palettes: 'no' })
    expect(p.lessonDone).toEqual({ a: true })
    expect(p.quizBest).toEqual({ b: 2 })
    expect(p.palettes).toEqual([])
    expect(sanitizeProgress(null)).toEqual(empty())
  })
  it('設定: 音と級はこの端末、購入済みは両方', () => {
    const l = { ...sanitizeSettings({}), sound: false, grade: 2 as const, owned: { grade3: true } }
    const r = { ...sanitizeSettings({}), sound: true, grade: 3 as const, owned: { grade2: true }, agreedTerms: 1 }
    const m = mergeSettings(l, r)
    expect(m.sound).toBe(false)
    expect(m.grade).toBe(2)
    expect(m.owned).toEqual({ grade2: true, grade3: true })
    expect(m.agreedTerms).toBe(1)
  })
})
