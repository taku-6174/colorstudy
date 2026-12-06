import { useEffect, useMemo, useState } from 'react'
import { Review, Talk, TopBar, UpLink } from '../components/ui'
import { GRADES } from '../content'
import { chapterPool, EXAM_MINUTES, EXAM_SIZE, isReviewChapter, makeExam, makeField, PASS_RATE, type ExamItem } from '../game/exam'
import { newSeed } from '../game/rounds'
import { href } from '../router'
import { progress, useProgress } from '../state/progress'
import { sfx } from '../state/sound'
import { QuizCard } from './Quiz'

/** 模擬試験のトップ: 模擬試験（試作）と分野別の練習 */
export function Exam({ grade }: { grade: 3 | 2 }) {
  const p = useProgress()
  const best = p.best[`exam:${grade}`]
  return (
    <>
      <TopBar title={`模擬試験 ${grade}級`} back={{ name: 'learn' }} />
      <a className="stage" href={href({ name: 'examRun', grade })}>
        <span className="num">試</span>
        <span className="t">
          <span className="n">模擬試験（試作）</span>
          <br />
          <span className="sub small">
            {EXAM_SIZE}問・{EXAM_MINUTES[grade]}分・{Math.round(PASS_RATE * 100)}%で合格のめやす
          </span>
        </span>
        <span className="badge">{best ? `最高 ${best}問` : ''}</span>
      </a>
      <p className="sub small">
        今は確認テストの問題から、分野の配分を本番に近づけて出題します。本番用の新しい問題は準備中です。
        {grade === 2 && '2級は「3級の範囲」からも約2割出ます。'}
      </p>
      <h3>分野別の練習</h3>
      <p className="sub small">単元を1つ選んで、10問ずつ。1問ごとに答え合わせします。</p>
      {GRADES[grade].map((ch) => {
        const n = chapterPool(grade, ch.no).length
        if (!n) return null
        return (
          <a key={ch.no} className="stage" href={href({ name: 'field', grade, ch: ch.no })}>
            <span className="num">{ch.no}</span>
            <span className="t">
              <span className="n">{ch.title}</span>
              <br />
              <span className="sub small">
                {n}問から出題{isReviewChapter(grade, ch.no) ? '（3級と同じ問題）' : ''}
              </span>
            </span>
          </a>
        )
      })}
      <p className="fine">試験時間と合格のめやすは、公開されている情報をもとにしています。実際の問題数や配点は公表されていません。</p>
    </>
  )
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, '0')}`

/** 模擬試験の本体。答え合わせは最後にまとめて */
export function ExamRun({ grade }: { grade: 3 | 2 }) {
  const [seed, setSeed] = useState(newSeed)
  const items = useMemo(() => makeExam(grade, seed), [grade, seed])
  const [ans, setAns] = useState<(number | null)[]>(() => items.map(() => null))
  const [n, setN] = useState(0)
  const [start, setStart] = useState(() => Date.now())
  const [now, setNow] = useState(() => Date.now())
  const [done, setDone] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [showList, setShowList] = useState(false)
  const limit = EXAM_MINUTES[grade] * 60
  const left = limit - Math.floor((now - start) / 1000)

  const submit = () => {
    if (done) return
    let correct = 0
    items.forEach((x, i) => {
      const ok = ans[i] === x.item.answer
      if (ok) correct++
      progress.answer({ kind: 'quiz', unit: x.unit, q: x.q }, ok, x.item.q)
    })
    progress.recordBest(`exam:${grade}`, correct)
    sfx.done()
    setDone(true)
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    if (done) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [done])
  useEffect(() => {
    if (!done && left <= 0) submit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, done])

  if (done)
    return (
      <ExamResult
        grade={grade}
        items={items}
        ans={ans}
        used={Math.min(limit, Math.floor((now - start) / 1000))}
        onRetry={() => {
          const s = newSeed()
          setSeed(s)
          setAns(makeExam(grade, s).map(() => null))
          setN(0)
          setStart(Date.now())
          setNow(Date.now())
          setDone(false)
          setConfirm(false)
        }}
      />
    )

  const x = items[n]
  const answered = ans.filter((a) => a != null).length
  return (
    <>
      <TopBar title={`模擬試験 ${grade}級`} back={{ name: 'exam', grade }} />
      <div className="exam-bar">
        <span>
          {n + 1} / {items.length}
        </span>
        <span className={left < 300 ? 'warn' : ''}>残り {mmss(left)}</span>
      </div>
      <p className="sub small" style={{ margin: '4px 0' }}>
        単元{x.ch} {x.chTitle}
      </p>
      <div className="card">
        <p className="q" style={{ margin: 0 }}>
          {x.item.q}
        </p>
      </div>
      <div className="choices">
        {x.item.choices.map((c, i) => (
          <button key={c} className={ans[n] === i ? 'pick' : ''} aria-pressed={ans[n] === i} onClick={() => setAns(ans.map((a, k) => (k === n ? (a === i ? null : i) : a)))}>
            <span>{c}</span>
          </button>
        ))}
      </div>
      <div className="row">
        <button disabled={n === 0} onClick={() => setN(n - 1)}>
          前へ
        </button>
        {n + 1 < items.length ? (
          <button className="main" onClick={() => setN(n + 1)}>
            次へ
          </button>
        ) : (
          <button className="main" onClick={() => setConfirm(true)}>
            提出する
          </button>
        )}
      </div>
      <button className="link-btn" onClick={() => setShowList(!showList)} style={{ marginTop: 12 }}>
        解答状況を{showList ? 'とじる' : '見る'}（{answered} / {items.length} 問 答えた）
      </button>
      {showList && (
        <div className="exam-grid">
          {items.map((_, i) => (
            <button key={i} className={`${ans[i] != null ? 'on' : ''}${i === n ? ' cur' : ''}`} onClick={() => setN(i)}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
      {(confirm || n + 1 >= items.length) && (
        <div className="card" style={{ marginTop: 12 }}>
          {answered < items.length ? <p className="small" style={{ marginTop: 0 }}>まだ {items.length - answered} 問 答えていません。このまま提出しますか？</p> : <p className="small" style={{ marginTop: 0 }}>全部答えました。提出して答え合わせをしますか？</p>}
          <button className="main" style={{ width: '100%' }} onClick={submit}>
            提出して答え合わせ
          </button>
        </div>
      )}
    </>
  )
}

function ExamResult({ grade, items, ans, used, onRetry }: { grade: 3 | 2; items: ExamItem[]; ans: (number | null)[]; used: number; onRetry: () => void }) {
  const correct = items.filter((x, i) => ans[i] === x.item.answer).length
  const need = Math.ceil(items.length * PASS_RATE)
  const pass = correct >= need
  const byCh = new Map<number, { title: string; ok: number; all: number }>()
  items.forEach((x, i) => {
    const c = byCh.get(x.ch) ?? { title: x.chTitle, ok: 0, all: 0 }
    c.all++
    if (ans[i] === x.item.answer) c.ok++
    byCh.set(x.ch, c)
  })
  const wrong = items.map((x, i) => ({ x, a: ans[i] })).filter(({ x, a }) => a !== x.item.answer)
  return (
    <>
      <TopBar title={`模擬試験 ${grade}級 結果`} back={{ name: 'exam', grade }} />
      <div className="card center">
        <div className="score">
          {correct}
          <small> / {items.length}</small>
        </div>
        <p style={{ margin: '4px 0 0', fontWeight: 700, color: pass ? 'var(--ok)' : 'var(--ng)' }}>{pass ? '合格のめやす（70%）に届きました' : `合格のめやす（70%）まで あと${need - correct}問`}</p>
        <p className="sub small" style={{ margin: 0 }}>かかった時間 {mmss(used)}</p>
      </div>
      <h3>単元ごとの出来</h3>
      <div className="lst">
        {[...byCh.entries()].map(([no, c]) => (
          <div key={no}>
            <span>
              {no}. {c.title}
            </span>
            <span className="v" style={{ color: c.ok / c.all < PASS_RATE ? 'var(--ng)' : undefined }}>
              {c.ok} / {c.all}
            </span>
          </div>
        ))}
      </div>
      <Talk who="towa">{pass ? 'いい調子。赤い単元があれば、分野別の練習でそこだけ固めておこう。' : '70%に届かなかった単元から、解説を読み直して分野別の練習をしよう。間違えた問題は復習リストに入れておいたよ。'}</Talk>
      {wrong.length > 0 && (
        <>
          <h3>間違えた問題（{wrong.length}問）</h3>
          {wrong.map(({ x, a }, i) => (
            <div key={i} className="card small">
              <p style={{ margin: 0, fontWeight: 700 }}>{x.item.q}</p>
              <p style={{ margin: '4px 0 0', color: 'var(--ng)' }}>× あなたの答え: {a == null ? '（答えなし）' : x.item.choices[a]}</p>
              <p style={{ margin: 0, color: 'var(--ok)' }}>○ 正解: {x.item.choices[x.item.answer]}</p>
              <p className="sub" style={{ margin: '4px 0 0' }}>{x.item.explain}</p>
              <Review note={x.item.review} />
              <a href={href({ name: 'lesson', unit: x.unit, page: x.item.page ?? 0 })}>解説を読む →</a>
            </div>
          ))}
        </>
      )}
      <div className="row">
        <UpLink className="btn" to={{ name: 'exam', grade }}>
          もどる
        </UpLink>
        <button className="main" onClick={onRetry}>
          もう一度（別の問題）
        </button>
      </div>
    </>
  )
}

/** 分野別の練習: 1問ずつ答え合わせ */
export function FieldRun({ grade, ch }: { grade: 3 | 2; ch: number }) {
  const [seed, setSeed] = useState(newSeed)
  const items = useMemo(() => makeField(grade, ch, seed), [grade, ch, seed])
  const [n, setN] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [correct, setCorrect] = useState(0)
  const title = GRADES[grade].find((c) => c.no === ch)?.title ?? ''
  if (!items.length)
    return (
      <>
        <TopBar title="分野別の練習" back={{ name: 'exam', grade }} />
        <p className="sub">この単元にはまだ問題がありません。</p>
      </>
    )
  if (n >= items.length)
    return (
      <>
        <TopBar title={`分野別 ${title}`} back={{ name: 'exam', grade }} />
        <div className="card center">
          <div className="score">
            {correct}
            <small> / {items.length}</small>
          </div>
        </div>
        <Talk who="towa">{correct / items.length >= PASS_RATE ? 'この単元はいい感じ。ほかの単元もやってみよう。' : '間違えた問題は復習リストに入れておいたよ。解説を読み直してから、もう一度やってみよう。'}</Talk>
        <div className="row">
          <UpLink className="btn" to={{ name: 'exam', grade }}>
            もどる
          </UpLink>
          <button
            className="main"
            onClick={() => {
              setSeed(newSeed())
              setN(0)
              setPicked(null)
              setCorrect(0)
            }}
          >
            もう一度
          </button>
        </div>
      </>
    )
  const x = items[n]
  return (
    <>
      <TopBar title={`分野別 ${title}`} back={{ name: 'exam', grade }} />
      <p className="sub small">
        {n + 1} / {items.length}
      </p>
      <QuizCard
        key={`${seed}-${n}`}
        q={x.item}
        picked={picked}
        onPick={(i) => {
          const ok = i === x.item.answer
          setPicked(i)
          sfx.result(ok)
          if (ok) setCorrect((c) => c + 1)
          progress.answer({ kind: 'quiz', unit: x.unit, q: x.q }, ok, x.item.q)
        }}
      />
      {picked != null && (
        <button
          className="main go"
          onClick={() => {
            if (n + 1 >= items.length) sfx.done()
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
