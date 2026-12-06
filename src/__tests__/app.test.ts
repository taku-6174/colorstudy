import { describe, expect, it } from 'vitest'
import { nearestPccs, simulateCvd } from '../color/analyze'
import { cmykToRgb, deltaE2000, hexToRgb, labToRgb, parseColorInput, rgbToCmyk, rgbToHex, rgbToLab } from '../color/convert'
import { munsellToRgb } from '../color/munsell'
import { chrom, toRgb } from '../color/pccs'
import { COLOR_NAMES, similarNames } from '../content/colorNames'
import { GRADES, UNITS, findUnit } from '../content'
import { doneIn3, partRate } from '../content/progressCalc'
import { allocate, chapterPool, EXAM_SIZE, makeExam, makeField } from '../game/exam'
import { makePickRound, nearColor, PICK_DE } from '../game/hex'
import { seeded } from '../game/random'
import { makeRound, ROUND_INFO, type RoundKind } from '../game/rounds'
import { href, parse, type Route } from '../router'
import { GRADUATE, progress } from '../state/progress'

describe('色の変換', () => {
  it('16進とRGBを行き来できる', () => {
    expect(rgbToHex(hexToRgb('#3a7fb8')!)).toBe('#3a7fb8')
    expect(rgbToHex(hexToRgb('#38b')!)).toBe('#3388bb')
    expect(hexToRgb('xyz')).toBeNull()
  })
  it('入力欄の文字を色として読む', () => {
    expect(rgbToHex(parseColorInput('58 127 184')!)).toBe('#3a7fb8')
    expect(rgbToHex(parseColorInput('rgb(58,127,184)')!)).toBe('#3a7fb8')
    expect(rgbToHex(parseColorInput('cmyk 0 0 0 100')!)).toBe('#000000')
    expect(parseColorInput('300 0 0')).toBeNull()
  })
  it('CMYK の換算は往復でほぼ元にもどる', () => {
    const c = hexToRgb('#3a7fb8')!
    const back = cmykToRgb(rgbToCmyk(c))
    expect(deltaE2000(rgbToLab(c), rgbToLab(back))).toBeLessThan(1.5)
  })
  it('CIEDE2000 が論文の検算値と合う（Sharma ら 2005 の1組目）', () => {
    expect(deltaE2000([50, 2.6772, -79.7751], [50, 0, -82.7485])).toBeCloseTo(2.0425, 3)
  })
  it('Lab → RGB は RGB → Lab の逆', () => {
    const c = hexToRgb('#c0504d')!
    const { rgb, inGamut } = labToRgb(rgbToLab(c))
    expect(inGamut).toBe(true)
    expect(rgbToHex(rgb)).toBe('#c0504d')
  })
  it('近い PCCS 記号を探すと、表の色そのものは自分自身になる', () => {
    const c = chrom(14, 'sf')
    expect(nearestPccs(toRgb(c)).color).toEqual(c)
  })
  it('色覚シミュレーションは灰色を変えない', () => {
    const g = hexToRgb('#808080')!
    for (const t of ['p', 'd', 't'] as const) expect(rgbToHex(simulateCvd(g, t))).toBe('#808080')
  })
  it('マンセルの近似: 明度が高いほど明るく、強い彩度は画面の外になる色相がある', () => {
    expect(rgbToLab(munsellToRgb('R', 8, 2).rgb)[0]).toBeGreaterThan(rgbToLab(munsellToRgb('R', 3, 2).rgb)[0])
    expect(munsellToRgb('Y', 2, 14).inGamut).toBe(false)
    expect(munsellToRgb('Y', 8, 10).inGamut).toBe(true)
  })
})

describe('問題の作り方', () => {
  const kinds = Object.keys(ROUND_INFO) as RoundKind[]
  it('同じ seed なら同じ問題になる（復習で作り直せる）', () => {
    for (const k of kinds) expect(JSON.stringify(makeRound(k, 2, 1234))).toBe(JSON.stringify(makeRound(k, 2, 1234)))
  })
  it('どの問題も正解が選択肢の中にある', () => {
    for (const k of kinds)
      for (let seed = 1; seed < 80; seed++) {
        const r = makeRound(k, seed % 5, seed)
        const answer = r.r.answer
        const n = 'options' in r.r ? r.r.options.length : 'items' in r.r ? r.r.items.length : 'choices' in r.r ? r.r.choices.length : r.kind === 'hueScheme' ? 6 : r.kind === 'warmCool' ? 3 : 5
        expect(answer).toBeGreaterThanOrEqual(0)
        expect(answer).toBeLessThan(n)
      }
  })
  it('新しい依頼: 混色・色相配色・暖寒・残像の正解が解説の決まりどおり', () => {
    const ADD: Record<string, string> = { 'G,R': 'Y', 'B,G': 'C', 'B,R': 'M', 'B,G,R': 'W' }
    const SUB: Record<string, string> = { 'C,M': 'B', 'M,Y': 'R', 'C,Y': 'G', 'C,M,Y': 'K' }
    for (let seed = 1; seed < 200; seed++) {
      const m = makeRound('mix', seed % 5, seed)
      if (m.kind !== 'mix') throw new Error()
      const key = [...m.r.inputs].sort().join()
      expect(m.r.choices[m.r.answer]).toBe((m.r.mode === 'add' ? ADD : SUB)[key])
      expect(new Set(m.r.choices).size).toBe(m.r.choices.length)
      const h = makeRound('hueScheme', seed % 5, seed)
      if (h.kind !== 'hueScheme' || h.r.a.kind !== 'c' || h.r.b.kind !== 'c') throw new Error()
      const d = Math.min(Math.abs(h.r.a.hue - h.r.b.hue), 24 - Math.abs(h.r.a.hue - h.r.b.hue))
      expect(d).toBe(h.r.diff)
      expect(h.r.answer).toBe(d === 0 ? 0 : d === 1 ? 1 : d <= 3 ? 2 : d <= 7 ? 3 : d <= 10 ? 4 : 5)
      if (d === 0) expect(h.r.a.tone).not.toBe(h.r.b.tone)
      const w = makeRound('warmCool', seed % 5, seed)
      if (w.kind !== 'warmCool' || w.r.color.kind !== 'c') throw new Error()
      const hue = w.r.color.hue
      expect(w.r.answer).toBe(hue <= 8 ? 0 : hue >= 13 && hue <= 19 ? 1 : 2)
      const a = makeRound('afterimage', seed % 5, seed)
      if (a.kind !== 'afterimage' || a.r.color.kind !== 'c') throw new Error()
      const right = a.r.choices[a.r.answer]
      expect(right.kind === 'c' && Math.abs(right.hue - a.r.color.hue)).toBe(12)
      expect(new Set(a.r.choices.map((c) => (c.kind === 'c' ? c.hue : 0))).size).toBe(4)
    }
  })
  it('差し色: 正解は1つだけで、色相がまわりから大きく離れている', () => {
    for (let seed = 1; seed < 100; seed++) {
      const r = makeRound('accent', seed % 5, seed)
      if (r.kind !== 'accent') throw new Error()
      expect(r.r.options.filter((o) => o.good)).toHaveLength(1)
    }
  })
  it('色あて: 外れの色は正解の近く（ΔEのめやす付近）にある', () => {
    for (let seed = 1; seed < 30; seed++) {
      const n = seed % 5
      const r = makePickRound(n, seeded(seed))
      expect(r.options).toHaveLength(4)
      const t = rgbToLab(r.target)
      for (const [i, o] of r.options.entries()) if (i !== r.answer) expect(deltaE2000(t, rgbToLab(o))).toBeLessThan(PICK_DE[n] * 2)
    }
    const near = nearColor(hexToRgb('#3a7fb8')!, 10, seeded(3))
    expect(deltaE2000(rgbToLab(hexToRgb('#3a7fb8')!), rgbToLab(near))).toBeGreaterThan(5)
  })
  it('色名クイズのまちがいの選択肢は、ほぼ同じ色を含まない', () => {
    for (const x of COLOR_NAMES) {
      const s = similarNames(x, COLOR_NAMES, 3)
      expect(s).toHaveLength(3)
      expect(s.map((y) => y.name)).not.toContain(x.name)
    }
  })
})

describe('教材の目次', () => {
  it('目次から参照している単元データが全部ある', () => {
    for (const g of [3, 2] as const) for (const ch of GRADES[g]) for (const p of ch.parts) if (p.unit) expect(findUnit(p.unit)).toBeTruthy()
  })
  it('確認テストの答えの番号が選択肢の範囲にある', () => {
    for (const u of UNITS)
      for (const q of u.quiz) {
        expect(q.answer).toBeLessThan(q.choices.length)
        if (q.page != null) expect(q.page).toBeLessThan(u.lesson.length)
        for (const n of q.notes ?? []) expect(u.terms[n]).toBeTruthy()
      }
  })
})

describe('3級と同じ内容のパート', () => {
  it('依頼のIDが全体で重ならず、依頼の用語が単元にある', () => {
    const ids = UNITS.flatMap((u) => u.games.map((g) => g.id))
    expect(new Set(ids).size).toBe(ids.length)
    for (const u of UNITS) for (const g of u.games) for (const n of g.notes) expect(u.terms[n]).toBeTruthy()
  })
  it('3級で解説を読みテストで6割以上なら、2級の同じパートは済みになる', () => {
    progress.reset()
    const u2 = findUnit('pccs2')!
    expect(partRate(u2, progress.get())).toBe(0)
    progress.finishLesson('pccs')
    const need = Math.ceil(findUnit('pccs')!.quiz.length * 0.6)
    progress.recordQuiz('pccs', need - 1)
    expect(doneIn3('pccs', progress.get())).toBe(false)
    progress.recordQuiz('pccs', need)
    expect(doneIn3('pccs', progress.get())).toBe(true)
    expect(partRate(u2, progress.get())).toBe(1)
  })
})

describe('確認テストの問題', () => {
  it('案内する解説ページが実在し、選択肢に重複がない', () => {
    for (const u of UNITS)
      for (const q of u.quiz) {
        if (q.page != null) expect(q.page, `${u.id}: ${q.q}`).toBeLessThan(u.lesson.length)
        expect(new Set(q.choices).size, `${u.id}: ${q.q}`).toBe(q.choices.length)
        expect(q.answer).toBeLessThan(q.choices.length)
      }
  })
})

describe('画面の切りかえ', () => {
  it('URL と画面が行き来できる', () => {
    const rs: Route[] = [
      { name: 'learn' },
      { name: 'chapter', grade: 2, ch: 4 },
      { name: 'game', unit: 'tone', stage: 'tone-sign' },
      { name: 'endless', theme: 'eye', kind: 'odd', level: 2 },
      { name: 'endless', theme: 'design', level: 0 },
      { name: 'lab', lab: 'cvd', arg: 'aabbcc,112233' },
      { name: 'notes', tab: 'review' },
      { name: 'zukanQuiz', grade: 2 },
      { name: 'examRun', grade: 2 },
      { name: 'field', grade: 3, ch: 4 },
      { name: 'code', hex: '3a7fb8' },
      { name: 'terms', tab: 'privacy' },
    ]
    for (const r of rs) expect(parse(href(r))).toEqual(r)
  })
})

describe('復習', () => {
  it('間違えると入り、続けて正解すると卒業する', () => {
    progress.reset()
    const ref = { kind: 'quiz' as const, unit: 'tone', q: 0 }
    progress.answer(ref, true, 'x')
    expect(Object.keys(progress.get().review)).toHaveLength(0)
    progress.answer(ref, false, 'x')
    expect(Object.keys(progress.get().review)).toHaveLength(1)
    for (let i = 0; i < GRADUATE - 1; i++) progress.answer(ref, true, 'x')
    expect(Object.values(progress.get().review)[0].streak).toBe(GRADUATE - 1)
    progress.answer(ref, false, 'x')
    expect(Object.values(progress.get().review)[0].streak).toBe(0)
    for (let i = 0; i < GRADUATE; i++) progress.answer(ref, true, 'x')
    expect(Object.keys(progress.get().review)).toHaveLength(0)
  })
})

describe('模擬試験', () => {
  it('配分の合計がちょうど指定数になる', () => {
    expect(allocate(50, [3, 1, 1]).reduce((a, b) => a + b, 0)).toBe(50)
    expect(allocate(7, [0, 0])).toEqual([0, 0])
  })
  it('3級・2級とも50問で、問題の重複がなく、正解が選択肢の中にある', () => {
    for (const g of [3, 2] as const)
      for (let seed = 1; seed < 6; seed++) {
        const ex = makeExam(g, seed)
        expect(ex).toHaveLength(EXAM_SIZE)
        expect(new Set(ex.map((x) => `${x.unit}:${x.q}`)).size).toBe(ex.length)
        for (const x of ex) {
          expect(x.item.choices[x.item.answer]).toBeDefined()
          expect(x.item.choices[x.item.answer]).toBe(findUnitQuizAnswer(x.unit, x.q))
        }
      }
  })
  it('2級の模擬試験は「3級の範囲」から約2割', () => {
    const ex = makeExam(2, 3)
    expect(ex.filter((x) => x.ch === 12)).toHaveLength(10)
  })
  it('分野別は1つの単元から10問', () => {
    const f = makeField(3, 2, 5)
    expect(f).toHaveLength(Math.min(10, chapterPool(3, 2).length))
    expect(f.every((x) => x.ch === 2)).toBe(true)
  })
})
function findUnitQuizAnswer(unit: string, q: number) {
  const u = UNITS.find((x) => x.id === unit)!
  return u.quiz[q].choices[u.quiz[q].answer]
}
