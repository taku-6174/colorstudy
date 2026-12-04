import { useState } from 'react'
import { Review, Swatches, Talk, TopBar } from '../components/ui'
import type { QuizItem, Unit } from '../content/types'
import { shuffle } from '../game/random'
import { href } from '../router'
import { progress } from '../state/progress'

/** 選択肢の並びをシャッフルした問題セットを作る */
function makeSet(unit: Unit): QuizItem[] {
  const items = [...unit.quiz, ...(unit.quizExtra?.() ?? [])]
  return items.map((q) => {
    const order = shuffle(q.choices.map((_, i) => i))
    return { ...q, choices: order.map((i) => q.choices[i]), answer: order.indexOf(q.answer) }
  })
}

export function Quiz({ unit }: { unit: Unit }) {
  const [set, setSet] = useState(() => makeSet(unit))
  const [n, setN] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [correct, setCorrect] = useState(0)
  const [fresh, setFresh] = useState<string[]>([])
  const done = n >= set.length

  if (done) {
    return (
      <>
        <TopBar title="確認テスト" back={{ name: 'unit', unit: unit.id }} />
        <div className="card center">
          <div className="score">
            {correct}/{set.length}
          </div>
        </div>
        <Talk who="towa">
          {correct === set.length
            ? '全問正解！ じゃあ、実際に色を選ぶ依頼に挑戦してみよう。'
            : correct >= set.length * 0.6
              ? 'いい調子。まちがえたところは解説をもう一度見ておこう。'
              : 'まだ慣れていないだけさ。解説を見直してから、もう一回やってみよう。'}
        </Talk>
        <div className="row">
          <button
            onClick={() => {
              setSet(makeSet(unit))
              setN(0)
              setPicked(null)
              setCorrect(0)
            }}
          >
            もう一度
          </button>
          <a className="btn main" href={href({ name: 'unit', unit: unit.id })}>
            単元にもどる
          </a>
        </div>
      </>
    )
  }

  const q = set[n]
  const answered = picked != null
  const choose = (i: number) => {
    if (answered) return
    setPicked(i)
    if (i === q.answer) setCorrect((c) => c + 1)
    setFresh(progress.addNotes(unit.id, q.notes ?? []))
  }
  const next = () => {
    const last = n + 1 >= set.length
    if (last) progress.recordQuiz(unit.id, correct)
    setN(n + 1)
    setPicked(null)
    setFresh([])
    window.scrollTo(0, 0)
  }

  return (
    <>
      <TopBar title={`確認テスト ${n + 1}/${set.length}`} back={{ name: 'unit', unit: unit.id }} />
      <div className="card">
        <p className="q">{q.q}</p>
        {q.colors && <Swatches colors={q.colors} />}
      </div>
      <div className="choices">
        {q.choices.map((c, i) => (
          <button
            key={c}
            className={answered ? (i === q.answer ? 'ok' : i === picked ? 'ng' : '') : ''}
            disabled={answered}
            onClick={() => choose(i)}
          >
            {c}
          </button>
        ))}
      </div>
      {answered && (
        <>
          <Talk who="towa">
            {picked === q.answer ? '正解！ ' : 'おしい。'}
            {q.explain}
          </Talk>
          <Review note={q.review} />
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
        <span key={id} className="tag new">
          ノートに追加：{unit.terms[id]?.title ?? id}
        </span>
      ))}
    </div>
  )
}
