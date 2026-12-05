import { useMemo, useState } from 'react'
import { Talk, TopBar, Verdict } from '../components/ui'
import { findUnit } from '../content'
import { COLOR_NAMES, findName, similarNames } from '../content/colorNames'
import { makeRound, type RoundKind } from '../game/rounds'
import { shuffle } from '../game/random'
import { href } from '../router'
import { GRADUATE, progress, reviewKey, type ReviewItem } from '../state/progress'
import { sfx } from '../state/sound'
import { RoundView } from './game/RoundView'
import { QuizCard, shuffled } from './Quiz'
import { ColorNameQ } from './Zukan'

/** 復習: 間違えた問題をシャッフルして解き直す */
export function ReviewPlay() {
  const [items] = useState(() => shuffle(Object.values(progress.get().review)).slice(0, 20))
  const [n, setN] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [ok, setOk] = useState(0)
  const [grad, setGrad] = useState(0)
  if (!items.length || n >= items.length)
    return (
      <>
        <TopBar title="復習" back={{ name: 'notes', tab: 'review' }} />
        {items.length ? (
          <>
            <div className="card center">
              <div className="score">
                {ok}
                <small> / {items.length}</small>
              </div>
              <p className="sub small" style={{ margin: 0 }}>
                卒業した問題 {grad}問
              </p>
            </div>
            <Talk who="towa">続けて{GRADUATE}回正解すると、その問題は卒業。日をあけて解き直すと、もっと覚えやすいよ。</Talk>
          </>
        ) : (
          <div className="card sub">復習する問題はありません。</div>
        )}
        <a className="btn main go" href={href({ name: 'notes', tab: 'review' })}>
          ノートへもどる
        </a>
      </>
    )
  const it = items[n]
  const onPick = (i: number, good: boolean) => {
    if (picked != null) return
    setPicked(i)
    sfx.result(good)
    if (good) setOk((x) => x + 1)
    const before = progress.get().review[reviewKey(it.ref)]
    progress.answer(it.ref, good, it.label)
    if (good && before && before.streak + 1 >= GRADUATE) setGrad((g) => g + 1)
  }
  return (
    <>
      <TopBar title="復習" back={{ name: 'notes', tab: 'review' }} />
      <p className="sub small">
        {n + 1} / {items.length} ・ 続けて正解 {(progress.get().review[reviewKey(it.ref)]?.streak ?? GRADUATE)}/{GRADUATE}
      </p>
      <Item key={n} it={it} picked={picked} onPick={onPick} />
      {picked != null && (
        <button
          className="main go"
          onClick={() => {
            setN(n + 1)
            setPicked(null)
            window.scrollTo(0, 0)
          }}
        >
          {n + 1 < items.length ? '次の問題' : '結果を見る'}
        </button>
      )}
    </>
  )
}

function Item({ it, picked, onPick }: { it: ReviewItem; picked: number | null; onPick: (i: number, ok: boolean) => void }) {
  const ref = it.ref
  const q = useMemo(() => {
    if (ref.kind === 'quiz') {
      const item = findUnit(ref.unit)?.quiz[ref.q]
      return item ? { type: 'quiz' as const, q: shuffled(item) } : null
    }
    if (ref.kind === 'round') return { type: 'round' as const, r: makeRound(ref.game as RoundKind, ref.difficulty, ref.seed) }
    const target = findName(ref.name)
    if (!target) return null
    const options = shuffle([target, ...similarNames(target, COLOR_NAMES, 3)])
    return { type: 'name' as const, q: { target, options, answer: options.indexOf(target), mode: 'toName' as const } }
  }, [ref])
  if (!q) return <div className="card sub">この問題は見つかりませんでした（内容が変わった可能性があります）。</div>
  if (q.type === 'quiz') return <QuizCard q={q.q} picked={picked} onPick={(i) => onPick(i, i === q.q.answer)} />
  if (q.type === 'round') return <RoundView round={q.r} picked={picked} onPick={onPick} />
  return (
    <>
      <ColorNameQ q={q.q} picked={picked} onPick={(i) => onPick(i, i === q.q.answer)} />
      {picked != null && (
        <>
          <Verdict ok={picked === q.q.answer} />
          <Talk who="towa">
            <b>{q.q.target.name}</b>（{q.q.target.yomi}）。{q.q.target.note}
          </Talk>
        </>
      )}
    </>
  )
}
