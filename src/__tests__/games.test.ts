import { describe, expect, it } from 'vitest'
import { ach, chrom, sameColor } from '../color/pccs'
import { seeded } from '../game/random'
import {
  dL,
  judgeCafeSign,
  makeOddOneRound,
  makePickToneRound,
  makeTextColorRound,
  READABLE_DL,
  ROUNDS,
  UNREADABLE_DL,
} from '../game/toneGames'

describe('依頼① ガーランド', () => {
  it('正解だけが旗と同じトーンで、選択肢は重複しない', () => {
    for (let seed = 1; seed < 200; seed++) {
      const r = makePickToneRound(seed % ROUNDS, seeded(seed))
      expect(r.flags.filter((f) => f === null)).toHaveLength(1)
      const ok = r.options.filter((o) => o.kind === 'c' && o.tone === r.tone)
      expect(ok).toHaveLength(1)
      expect(r.options[r.answer]).toBe(ok[0])
      const ids = new Set(r.options.map((o) => JSON.stringify(o)))
      expect(ids.size).toBe(4)
    }
  })
})

describe('依頼② 浮いた1つ', () => {
  it('答えの1つだけトーンが違う', () => {
    for (let seed = 1; seed < 200; seed++) {
      const r = makeOddOneRound(seed % ROUNDS, seeded(seed))
      expect(r.oddTone).not.toBe(r.tone)
      r.items.forEach((c, i) => expect(c.kind === 'c' && c.tone).toBe(i === r.answer ? r.oddTone : r.tone))
    }
  })
})

describe('依頼③ 文字色', () => {
  it('正解は同じ色相で読みやすく、「近い」選択肢は読みにくい', () => {
    for (let seed = 1; seed < 300; seed++) {
      const r = makeTextColorRound(seeded(seed))
      const good = r.options[r.answer]
      expect(good.good).toBe(true)
      expect(r.options.filter((o) => o.good)).toHaveLength(1)
      expect(good.color.kind === 'c' && r.bg.kind === 'c' && good.color.hue === r.bg.hue).toBe(true)
      expect(dL(r.bg, good.color)).toBeGreaterThanOrEqual(READABLE_DL)
      const near = r.options.find((o) => o.reason.includes('読みにくい'))!
      expect(dL(r.bg, near.color)).toBeLessThan(UNREADABLE_DL)
      expect(r.options.some((o) => sameColor(o.color, r.bg))).toBe(false)
    }
  })
})

describe('依頼④ 看板の採点', () => {
  it('同系色の濃淡（トーンオントーン）は高得点', () => {
    const v = judgeCafeSign({ bg: chrom(12, 'ltg'), main: chrom(12, 'dk'), line: chrom(12, 'ltg') })
    expect(v.score).toBeGreaterThanOrEqual(85)
    expect(v.technique).toBe('トーンオントーン配色')
  })
  it('派手な反対色で読めない配色は低得点', () => {
    const v = judgeCafeSign({ bg: chrom(2, 'v'), main: chrom(14, 'v'), line: chrom(2, 'v') })
    expect(v.score).toBeLessThan(60)
  })
  it('無彩色だけは雰囲気が出ない', () => {
    const v = judgeCafeSign({ bg: ach('W'), main: ach('Bk'), line: ach('W') })
    expect(v.items[0][0]).toBe(false)
  })
})
