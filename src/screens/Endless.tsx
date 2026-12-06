import { useMemo, useState } from 'react'
import { Talk, TopBar, UpLink } from '../components/ui'
import { findUnit } from '../content'
import { makeRound, newSeed, ROUND_INFO, type RoundKind, type Theme } from '../game/rounds'
import { pick } from '../game/random'
import { href } from '../router'
import { progress } from '../state/progress'
import { sfx } from '../state/sound'
import { RoundView } from './game/RoundView'
import { LEVELS, THEMES } from './Practice'

const LIVES = 3

/** エンドレス: 3回まちがえるまで問題が続く。進むほどむずかしくなる */
export function Endless({ theme, kind, level }: { theme: string; kind?: string; level: number }) {
  const t = (theme === 'eye' ? 'eye' : 'design') as Theme
  const kinds: RoundKind[] = kind && kind in ROUND_INFO ? [kind as RoundKind] : THEMES[t].kinds
  const [run, setRun] = useState(0)
  return <Run key={run} t={t} kinds={kinds} mixKey={kind && kind in ROUND_INFO ? kind : 'mix'} level={level} onRetry={() => setRun((r) => r + 1)} />
}

function Run({ t, kinds, mixKey, level, onRetry }: { t: Theme; kinds: RoundKind[]; mixKey: string; level: number; onRetry: () => void }) {
  const [count, setCount] = useState(0)
  const [miss, setMiss] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const base = [0, 1, 3][level] ?? 1
  const diffAt = (n: number) => Math.min(4, base + Math.floor(n / 4))
  const [q, setQ] = useState(() => ({ kind: pick(kinds), seed: newSeed(), difficulty: diffAt(0) }))
  const [record, setRecord] = useState<boolean | null>(null)
  const difficulty = q.difficulty
  const round = useMemo(() => makeRound(q.kind, q.difficulty, q.seed), [q])
  const key = `endless:${t}:${mixKey}`
  const over = miss >= LIVES
  const title = kinds.length === 1 ? ROUND_INFO[kinds[0]].title : `${THEMES[t].title} エンドレス`

  if (over && picked == null) {
    const lessons = [...new Set(kinds.map((k) => ROUND_INFO[k].unit).filter((u): u is string => !!u))]
    return (
      <>
        <TopBar title={title} small back={{ name: 'theme', theme: t }} />
        <div className="card center">
          <p className="sub small" style={{ margin: 0 }}>
            続いた問題
          </p>
          <div className="score">
            {count}
            <small> 問</small>
          </div>
          <p className="sub small" style={{ margin: 0 }}>
            {record ? '最高記録を更新！' : `最高 ${progress.get().best[key] ?? count}問`} ・ {LEVELS[level]?.[1]}
          </p>
        </div>
        <Talk who="towa">{count >= 15 ? 'すごい集中力だ。もう立派な色の職人だね。' : count >= 6 ? 'いい目をしてる。むずかしさを上げてもいいかも。' : 'まずは見比べることに慣れよう。授業で解説を読むのも手だよ。'}</Talk>
        {lessons.map((u) => {
          const unit = findUnit(u)
          return unit ? (
            <a key={u} className="card link" href={href({ name: 'unit', unit: u })}>
              <span>
                <span className="sub small">この問題は授業で習える</span>
                <br />
                <b>{unit.title}</b>
              </span>
              <span aria-hidden>→</span>
            </a>
          ) : null
        })}
        <div className="row">
          <UpLink className="btn" to={{ name: 'theme', theme: t }}>
            もどる
          </UpLink>
          <button className="main" onClick={onRetry}>
            もう一度
          </button>
        </div>
      </>
    )
  }

  const onPick = (i: number, ok: boolean) => {
    if (picked != null) return
    setPicked(i)
    sfx.result(ok)
    progress.answer({ kind: 'round', game: q.kind, seed: q.seed, difficulty }, ok, ROUND_INFO[q.kind].title)
    if (ok) setCount((c) => c + 1)
    else {
      const m = miss + 1
      setMiss(m)
      if (m >= LIVES) setRecord(progress.recordBest(key, count))
    }
  }
  const next = () => {
    setPicked(null)
    if (!over) setQ({ kind: pick(kinds), seed: newSeed(), difficulty: diffAt(count) })
    window.scrollTo(0, 0)
  }
  return (
    <>
      <TopBar title={title} small back={{ name: 'theme', theme: t }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} className="small">
        <span className="sub">
          {count + 1}問目 ・ {ROUND_INFO[q.kind].title}
        </span>
        <span className="lives" aria-label={`のこり ${LIVES - miss}`}>
          {'●'.repeat(LIVES - miss)}
          <span style={{ color: 'var(--line)' }}>{'●'.repeat(miss)}</span>
        </span>
      </div>
      <RoundView key={q.seed} round={round} picked={picked} onPick={onPick} />
      {picked != null && (
        <button className="main go" onClick={next}>
          {over ? '結果を見る' : '次の問題'}
        </button>
      )}
    </>
  )
}
