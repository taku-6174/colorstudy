import { useState } from 'react'
import { AnswerButton, Mark, Review, SelCtx, Swatches, Talk, TopBar, useMark, useSel, Verdict, UpLink } from '../components/ui'
import type { QuizItem, Unit } from '../content/types'
import { shuffle } from '../game/random'
import { href } from '../router'
import { progress } from '../state/progress'
import { sfx } from '../state/sound'

/** 元の問題の番号（固定の問題だけ。毎回変わる問題は null） */
type SetItem = QuizItem & { src: number | null }

/** 選択肢の並びをシャッフルした問題を作る */
export function shuffled(q: QuizItem): QuizItem {
  const order = shuffle(q.choices.map((_, i) => i))
  return { ...q, choices: order.map((i) => q.choices[i]), answer: order.indexOf(q.answer) }
}

function makeSet(unit: Unit): SetItem[] {
  return [
    ...unit.quiz.map((q, i) => ({ ...shuffled(q), src: i })),
    ...(unit.quizExtra?.() ?? []).map((q) => ({ ...shuffled(q), src: null })),
  ]
}

/** 1問ぶんの表示（確認テストと復習で共通） */
export function QuizCard({
  q,
  picked,
  onPick,
  who = 'towa',
}: {
  q: QuizItem
  picked: number | null
  onPick: (i: number) => void
  who?: 'towa'
}) {
  const answered = picked != null
  const [sel, setSel] = useSel(q)
  return (
    <SelCtx.Provider value={sel}>
      <div className="card">
        <p className="q" style={{ margin: 0 }}>
          {q.q}
        </p>
        {q.colors && <Swatches colors={q.colors} />}
      </div>
      <Choices q={q} picked={picked} onSel={setSel} />
      {!answered && <AnswerButton sel={sel} onAnswer={onPick} />}
      {answered && (
        <>
          <Verdict ok={picked === q.answer} />
          <Talk who={who}>{q.explain}</Talk>
          <Review note={q.review} />
        </>
      )}
    </SelCtx.Provider>
  )
}

function Choices({ q, picked, onSel }: { q: QuizItem; picked: number | null; onSel: (i: number) => void }) {
  const answered = picked != null
  const mc = useMark()
  return (
    <div className="choices">
      {q.choices.map((c, i) => (
        <button key={c} className={mc(answered, i, q.answer, picked)} disabled={answered} onClick={() => onSel(i)}>
          <span>{c}</span>
          <Mark answered={answered} i={i} answer={q.answer} picked={picked} />
        </button>
      ))}
    </div>
  )
}

export function Quiz({ unit }: { unit: Unit }) {
  const [set, setSet] = useState(() => makeSet(unit))
  const [n, setN] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [correct, setCorrect] = useState(0)
  const [missed, setMissed] = useState<SetItem[]>([])
  const [fresh, setFresh] = useState<string[]>([])
  const [allFresh, setAllFresh] = useState<string[]>([])
  const done = n >= set.length

  if (done) {
    return (
      <>
        <TopBar title="確認テスト" back={{ name: 'unit', unit: unit.id }} />
        <div className="card center">
          <div className="score">
            {correct}
            <small> / {set.length}</small>
          </div>
          <p className="sub small" style={{ margin: 0 }}>
            最高点 {Math.max(correct, progress.get().quizBest[unit.id] ?? 0)}
          </p>
        </div>
        <Talk who="towa">
          {correct === set.length
            ? '全問正解！ じゃあ、実際に色を選ぶ依頼に挑戦してみよう。'
            : correct >= set.length * 0.6
              ? 'いい調子。まちがえたところは解説をもう一度見ておこう。'
              : 'まだ慣れていないだけさ。解説を見直してから、もう一回やってみよう。'}
        </Talk>
        {allFresh.length > 0 && (
          <>
            <h3>今回ノートに書き込んだ用語</h3>
            <NewNotes unit={unit} ids={allFresh} />
          </>
        )}
        {missed.length > 0 && (
          <>
            <h3>間違えた問題</h3>
            {missed.map((q, i) => (
              <div key={i} className="card">
                <b className="small">× {q.q}</b>
                <p className="sub small" style={{ margin: '4px 0 8px' }}>
                  正解: {q.choices[q.answer]}
                </p>
                {q.page != null && (
                  <a className="tag" href={href({ name: 'lesson', unit: unit.id, page: q.page })}>
                    解説へ →
                  </a>
                )}
                {q.lab && (
                  <a className="tag" href={href({ name: 'lab', lab: q.lab })}>
                    ラボで見る →
                  </a>
                )}
              </div>
            ))}
            <p className="sub small">間違えた問題は「ノート → 復習」に入りました。</p>
          </>
        )}
        <div className="row">
          <button
            onClick={() => {
              setSet(makeSet(unit))
              setN(0)
              setPicked(null)
              setCorrect(0)
              setMissed([])
              setAllFresh([])
            }}
          >
            もう一度
          </button>
          <UpLink className="btn main" to={{ name: 'unit', unit: unit.id }}>
            パートにもどる
          </UpLink>
        </div>
      </>
    )
  }

  const q = set[n]
  const choose = (i: number) => {
    if (picked != null) return
    const ok = i === q.answer
    setPicked(i)
    sfx.result(ok)
    if (ok) setCorrect((c) => c + 1)
    else setMissed((m) => [...m, q])
    if (q.src != null) progress.answer({ kind: 'quiz', unit: unit.id, q: q.src }, ok, q.q)
    const f = progress.addNotes(unit.id, q.notes ?? [])
    setFresh(f)
    setAllFresh((a) => [...a, ...f])
  }
  const next = () => {
    if (n + 1 >= set.length) {
      progress.recordQuiz(unit.id, correct)
      sfx.done()
    }
    setN(n + 1)
    setPicked(null)
    setFresh([])
    window.scrollTo(0, 0)
  }

  return (
    <>
      <TopBar title="確認テスト" back={{ name: 'unit', unit: unit.id }} />
      <div className="progressbar" aria-hidden>
        <div style={{ width: `${(n / set.length) * 100}%` }} />
      </div>
      <p className="sub small">
        {n + 1} / {set.length}
      </p>
      <QuizCard q={q} picked={picked} onPick={choose} />
      {picked != null && (
        <>
          <NewNotes unit={unit} ids={fresh} />
          <button className="main go" onClick={next}>
            {n + 1 < set.length ? '次の問題' : '結果を見る'}
          </button>
        </>
      )}
    </>
  )
}

export function NewNotes({ unit, ids }: { unit: Unit; ids: string[] }) {
  if (!ids.length) return null
  return (
    <div>
      {ids.map((id) => (
        <a key={id} className="tag new" href={href({ name: 'notes', tab: 'terms' })}>
          ＋ {unit.terms[id]?.title ?? id}
        </a>
      ))}
      <span className="sub small">用語ノートに書き込んだ</span>
    </div>
  )
}
