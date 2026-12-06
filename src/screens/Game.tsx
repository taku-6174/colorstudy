import { useMemo, useState } from 'react'
import { ach, chrom, label, toCss, type PColor } from '../color/pccs'
import { HuePicker, starText, Talk, ToneMap, TopBar, UpLink } from '../components/ui'
import type { GameStage, Unit } from '../content/types'
import { makeRound, newSeed, ROUND_INFO, type RoundKind } from '../game/rounds'
import { judgeCafeSign, ROUNDS, starsFor, starsForCorrect, type Sign, type Verdict } from '../game/toneGames'
import { href } from '../router'
import { progress } from '../state/progress'
import { sfx } from '../state/sound'
import { RoundView } from './game/RoundView'
import { NewNotes } from './Quiz'

export function Game({ unit, stage }: { unit: Unit; stage: GameStage }) {
  // key を変えると最初からやり直しになる
  const [run, setRun] = useState(0)
  const props = { unit, stage, onRetry: () => setRun((r) => r + 1) }
  return stage.type === 'freeDesign' ? <FreeDesign key={run} {...props} /> : <Rounds key={run} {...props} kind={stage.type} />
}

type GameProps = { unit: Unit; stage: GameStage; onRetry: () => void }

/** 次の依頼（同じパートの中で次のもの） */
function nextStage(unit: Unit, stage: GameStage) {
  const i = unit.games.findIndex((g) => g.id === stage.id)
  return unit.games[i + 1]
}

// ---------- 5問続けて答える形式（1か所だけ選ぶ） ----------

function Rounds({ unit, stage, onRetry, kind }: GameProps & { kind: RoundKind }) {
  const [seeds] = useState(() => Array.from({ length: ROUNDS }, () => newSeed()))
  const rounds = useMemo(() => seeds.map((s, i) => makeRound(kind, i, s)), [seeds, kind])
  const [n, setN] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [correct, setCorrect] = useState(0)
  const [outcome, setOutcome] = useState<{ stars: number; fresh: string[] } | null>(null)

  if (outcome) {
    const nx = nextStage(unit, stage)
    return (
      <>
        <TopBar title={stage.title} small back={{ name: 'unit', unit: unit.id }} />
        <div className="card center">
          <div className="score">
            {correct}
            <small> / {ROUNDS}</small>
          </div>
          <div className="stars big">{starText(outcome.stars)}</div>
        </div>
        <Talk who={stage.client}>
          {correct === ROUNDS ? 'ばっちりです！ ありがとう！' : correct >= 3 ? '助かりました！ だいぶ良くなりました。' : 'うーん、もう少し見比べてもらえるかな…。'}
        </Talk>
        <NewNotes unit={unit} ids={outcome.fresh} />
        {correct < ROUNDS && <p className="sub small">間違えた問題は「ノート → 復習」に入りました。</p>}
        <div className="row">
          <button onClick={onRetry}>もう一度</button>
          {nx ? (
            <a className="btn main" href={href({ name: 'game', unit: unit.id, stage: nx.id })}>
              次の依頼へ
            </a>
          ) : (
            <UpLink className="btn main" to={{ name: 'unit', unit: unit.id }}>
              パートにもどる
            </UpLink>
          )}
        </div>
      </>
    )
  }

  const round = rounds[n]
  const pick = (i: number, ok: boolean) => {
    if (picked != null) return
    setPicked(i)
    sfx.result(ok)
    if (ok) setCorrect((c) => c + 1)
    progress.answer({ kind: 'round', game: kind, seed: seeds[n], difficulty: n, unit: unit.id }, ok, ROUND_INFO[kind].title)
  }
  const next = () => {
    if (n + 1 >= ROUNDS) {
      const stars = starsForCorrect(correct, ROUNDS)
      progress.recordStars(stage.id, stars)
      sfx.done()
      setOutcome({ stars, fresh: progress.addNotes(unit.id, stage.notes) })
    }
    setN(n + 1)
    setPicked(null)
    window.scrollTo(0, 0)
  }
  return (
    <>
      <TopBar title={stage.title} small back={{ name: 'unit', unit: unit.id }} />
      <p className="sub small">
        {n + 1} / {ROUNDS}
      </p>
      {n === 0 && picked == null && <Talk who={stage.client}>{stage.ask}</Talk>}
      <RoundView key={n} round={round} picked={picked} onPick={pick} />
      {picked != null ? (
        <button className="main go" onClick={next}>
          {n + 1 >= ROUNDS ? '結果を見る' : '次へ'}
        </button>
      ) : (
        <details className="card">
          <summary>トワのヒント</summary>
          <p style={{ marginTop: 8 }}>{stage.hint}</p>
        </details>
      )}
    </>
  )
}

// ---------- 依頼④: 看板を全部決める ----------

const REGIONS: [keyof Sign, string][] = [
  ['bg', '背景'],
  ['main', '文字'],
  ['line', '縁取り'],
]

function SignArt({ s }: { s: Sign }) {
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label="看板のプレビュー">
      <rect width="320" height="200" fill={toCss(s.bg)} />
      <text x="160" y="64" textAnchor="middle" fontSize="18" fill={toCss(s.main)} fontFamily="'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', serif">
        喫茶
      </text>
      <text
        x="160"
        y="138"
        textAnchor="middle"
        fontSize="60"
        fontFamily="'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', serif"
        fill={toCss(s.main)}
        stroke={toCss(s.line)}
        strokeWidth="10"
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        こもれび
      </text>
    </svg>
  )
}

function FreeDesign(p: GameProps) {
  const [sign, setSign] = useState<Sign>({ bg: ach('W'), main: ach('dkGy'), line: ach('W') })
  const [region, setRegion] = useState<keyof Sign>('main')
  const [hue, setHue] = useState(12)
  const [verdict, setVerdict] = useState<{ v: Verdict; stars: number; fresh: string[] } | null>(null)
  const [saved, setSaved] = useState(false)
  const cur = sign[region]

  const set = (c: PColor) => setSign((s) => ({ ...s, [region]: c }))
  const regionLabel = useMemo(() => REGIONS.find((x) => x[0] === region)![1], [region])

  if (verdict) {
    const { v, stars, fresh } = verdict
    return (
      <>
        <TopBar title={p.stage.title} small back={{ name: 'unit', unit: p.unit.id }} />
        <div className="card center">
          <div className="score">
            {v.score}
            <small>点</small>
          </div>
          <div className="stars big">{starText(stars)}</div>
        </div>
        <Talk who={p.stage.client}>
          {v.score >= 85
            ? 'まさにうちの店の雰囲気です！ 森の木もれびみたい。'
            : v.score >= 60
              ? 'いい感じです。もう少しだけ落ち着くと最高かも。'
              : 'うーん、ちょっとうちの店っぽくないかな…。'}
        </Talk>
        <div className="art">
          <SignArt s={sign} />
        </div>
        <div className="card">
          <ul className="items">
            {v.items.map(([ok, t]) => (
              <li key={t} className={ok ? 'ok' : ''}>
                {t}
              </li>
            ))}
          </ul>
        </div>
        {v.technique && (
          <Talk who="towa">
            今の配色、名前があるんだ。<b>{v.technique}</b>っていうんだよ。
          </Talk>
        )}
        <NewNotes unit={p.unit} ids={fresh} />
        <div className="row">
          <button
            onClick={() => {
              progress.savePalette({ name: p.stage.title.replace(/^依頼.\s*/, ''), colors: [sign.bg, sign.main, sign.line].map(toCss), tag: v.technique || undefined, memo: `${v.score}点` })
              setSaved(true)
            }}
            disabled={saved}
          >
            {saved ? '保存しました' : '配色ノートに保存'}
          </button>
          <a className="btn" href={href({ name: 'lab', lab: 'cvd', arg: [sign.bg, sign.main, sign.line].map((c) => toCss(c).slice(1)).join(',') })}>
            見え方を確かめる
          </a>
        </div>
        <div className="row">
          <button onClick={() => setVerdict(null)}>直す</button>
          <UpLink className="btn main" to={{ name: 'unit', unit: p.unit.id }}>
            パートにもどる
          </UpLink>
        </div>
      </>
    )
  }

  return (
    <>
      <TopBar title={p.stage.title} small back={{ name: 'unit', unit: p.unit.id }} />
      <Talk who={p.stage.client}>{p.stage.ask}</Talk>
      <div className="art">
        <SignArt s={sign} />
      </div>
      <div className="regions">
        {REGIONS.map(([id, n]) => (
          <button
            key={id}
            className={region === id ? 'on' : ''}
            onClick={() => {
              setRegion(id)
              const c = sign[id]
              if (c.kind === 'c') setHue(c.hue)
            }}
          >
            <span className="chip" style={{ background: toCss(sign[id]) }} />
            {n}
          </button>
        ))}
      </div>
      <HuePicker
        hue={hue}
        onPick={(h) => {
          setHue(h)
          if (cur.kind === 'c') set(chrom(h, cur.tone))
        }}
      />
      <ToneMap hue={hue} selected={cur} onPick={set} />
      <p className="cur">
        {regionLabel}：<b>{label(cur)}</b>
      </p>
      <details className="card">
        <summary>トワのヒント</summary>
        <p style={{ marginTop: 8 }}>{p.stage.hint}</p>
      </details>
      <button
        className="main go"
        onClick={() => {
          const v = judgeCafeSign(sign)
          const stars = starsFor(v.score)
          progress.recordStars(p.stage.id, stars)
          const fresh = progress.addNotes(p.unit.id, [...new Set([...p.stage.notes.filter(() => v.score >= 60), ...v.notes])])
          setVerdict({ v, stars, fresh })
          setSaved(false)
          sfx.done()
          window.scrollTo(0, 0)
        }}
      >
        納品する
      </button>
      <p className="fine">採点の基準は仮のものです（色相のまとまり・文字の読みやすさ・落ち着き）。</p>
    </>
  )
}
