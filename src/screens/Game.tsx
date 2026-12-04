import { useMemo, useState, type ReactNode } from 'react'
import { ach, chrom, label, notation, toCss, type PColor } from '../color/pccs'
import { HuePicker, starText, Talk, textOn, ToneMap, TopBar } from '../components/ui'
import type { GameStage, Unit } from '../content/types'
import {
  judgeCafeSign,
  makeOddOneRound,
  makePickToneRound,
  makeTextColorRound,
  ROUNDS,
  starsFor,
  starsForCorrect,
  toneName,
  type Sign,
  type Verdict,
} from '../game/toneGames'
import { href } from '../router'
import { progress } from '../state/progress'
import { NewNotes } from './Quiz'

export function Game({ unit, stage }: { unit: Unit; stage: GameStage }) {
  // key を変えると最初からやり直しになる
  const [run, setRun] = useState(0)
  const props = { unit, stage, onRetry: () => setRun((r) => r + 1) }
  switch (stage.type) {
    case 'pickTone':
      return <PickTone key={run} {...props} />
    case 'oddOne':
      return <OddOne key={run} {...props} />
    case 'textColor':
      return <TextColor key={run} {...props} />
    case 'freeDesign':
      return <FreeDesign key={run} {...props} />
  }
}

type GameProps = { unit: Unit; stage: GameStage; onRetry: () => void }

// ---------- 何問か続けて答える形式の共通部分 ----------

type RoundState = { n: number; picked: number | null; correct: number }
type Outcome = { stars: number; fresh: string[] }

function useRounds<R>(unit: Unit, stage: GameStage, make: (difficulty: number) => R) {
  const [rounds] = useState(() => Array.from({ length: ROUNDS }, (_, i) => make(i)))
  const [st, setSt] = useState<RoundState>({ n: 0, picked: null, correct: 0 })
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  return {
    round: rounds[Math.min(st.n, ROUNDS - 1)],
    ...st,
    outcome,
    pick: (i: number, ok: boolean) => {
      if (st.picked == null) setSt({ ...st, picked: i, correct: st.correct + (ok ? 1 : 0) })
    },
    next: () => {
      if (st.n + 1 >= ROUNDS) {
        // 最後の問題のあとで、星と用語ノートを保存する
        const stars = starsForCorrect(st.correct, ROUNDS)
        progress.recordStars(stage.id, stars)
        setOutcome({ stars, fresh: progress.addNotes(unit.id, stage.notes) })
      }
      setSt({ n: st.n + 1, picked: null, correct: st.correct })
      window.scrollTo(0, 0)
    },
  }
}

function RoundFrame({
  stage,
  unit,
  n,
  children,
}: {
  stage: GameStage
  unit: Unit
  n: number
  children: ReactNode
}) {
  return (
    <>
      <TopBar title={`${stage.title}`} back={{ name: 'unit', unit: unit.id }} />
      <p className="sub small">
        {n + 1} / {ROUNDS} 問目
      </p>
      {n === 0 && <Talk who={stage.client}>{stage.ask}</Talk>}
      {children}
      <details className="card">
        <summary>トワのヒント</summary>
        <p style={{ marginTop: 8 }}>{stage.hint}</p>
      </details>
    </>
  )
}

function RoundResult({ unit, stage, correct, onRetry, saved }: GameProps & { correct: number; saved: Outcome }) {
  return (
    <>
      <TopBar title={stage.title} back={{ name: 'unit', unit: unit.id }} />
      <div className="card center">
        <div className="score">
          {correct}/{ROUNDS}
        </div>
        <div className="stars big">{starText(saved.stars)}</div>
      </div>
      <Talk who={stage.client}>
        {correct === ROUNDS ? 'ばっちりです！ ありがとう！' : correct >= 3 ? '助かりました！ だいぶ良くなりました。' : 'うーん、もう少し見比べてもらえるかな…。'}
      </Talk>
      <NewNotes unit={unit} ids={saved.fresh} />
      <EndButtons unit={unit} onRetry={onRetry} />
    </>
  )
}

function EndButtons({ unit, onRetry }: { unit: Unit; onRetry: () => void }) {
  return (
    <div className="row">
      <button onClick={onRetry}>もう一度</button>
      <a className="btn main" href={href({ name: 'unit', unit: unit.id })}>
        単元にもどる
      </a>
    </div>
  )
}

function NextButton({ last, onClick }: { last: boolean; onClick: () => void }) {
  return (
    <button className="main go" onClick={onClick}>
      {last ? '結果を見る' : '次へ'}
    </button>
  )
}

// ---------- 依頼①: ガーランド ----------

function Garland({ flags, fill }: { flags: (PColor | null)[]; fill: PColor | null }) {
  const w = 320
  const step = w / flags.length
  return (
    <svg viewBox={`0 0 ${w} 150`} role="img" aria-label="旗飾り">
      <rect width={w} height={150} fill="#f6f4ee" />
      <path d={`M0 18 Q ${w / 2} 48 ${w} 18`} stroke="#6b5a44" strokeWidth="2" fill="none" />
      {flags.map((f, i) => {
        const x = i * step + 6
        const y = 18 + Math.sin(((i + 0.5) / flags.length) * Math.PI) * 22
        const c = f ?? fill
        const pts = `${x},${y} ${x + step - 12},${y} ${x + (step - 12) / 2},${y + 90}`
        return c ? (
          <polygon key={i} points={pts} fill={toCss(c)} />
        ) : (
          <polygon key={i} points={pts} fill="none" stroke="#999" strokeDasharray="5 4" strokeWidth="2" />
        )
      })}
    </svg>
  )
}

function PickTone(p: GameProps) {
  const g = useRounds(p.unit, p.stage, (d) => makePickToneRound(d))
  if (g.outcome) return <RoundResult {...p} correct={g.correct} saved={g.outcome} />
  const r = g.round
  const answered = g.picked != null
  return (
    <RoundFrame stage={p.stage} unit={p.unit} n={g.n}>
      <div className="art">
        <Garland flags={r.flags} fill={answered ? r.options[g.picked!] : null} />
      </div>
      <p className="q">点線の旗に入る色はどれ？</p>
      <div className="opts">
        {r.options.map((o, i) => (
          <button
            key={i}
            className={`sw ${answered ? (i === r.answer ? 'ok' : i === g.picked ? 'ng' : '') : ''}`}
            style={{ background: toCss(o) }}
            disabled={answered}
            onClick={() => g.pick(i, i === r.answer)}
            aria-label={`選択肢${i + 1}`}
          >
            {answered && <span style={{ color: textOn(o) }}>{notation(o)}</span>}
          </button>
        ))}
      </div>
      {answered && (
        <>
          <Talk who="towa">
            {g.picked === r.answer ? '正解！ ' : 'おしい。'}
            ほかの旗はぜんぶ <b>{toneName(r.tone)}</b>。色相がばらばらでも、トーンがそろうとまとまって見える。これが<b>同一トーン配色</b>。
          </Talk>
          <NextButton last={g.n + 1 >= ROUNDS} onClick={g.next} />
        </>
      )}
    </RoundFrame>
  )
}

// ---------- 依頼②: 浮いたクッション ----------

function OddOne(p: GameProps) {
  const g = useRounds(p.unit, p.stage, (d) => makeOddOneRound(d))
  if (g.outcome) return <RoundResult {...p} correct={g.correct} saved={g.outcome} />
  const r = g.round
  const answered = g.picked != null
  return (
    <RoundFrame stage={p.stage} unit={p.unit} n={g.n}>
      <p className="q">1つだけトーンが違うクッションをタップしよう。</p>
      <div className="sofa">
        <div className="cushions">
          {r.items.map((c, i) => (
            <button
              key={i}
              className={`cushion ${answered ? (i === r.answer ? 'ok' : i === g.picked ? 'ng' : '') : ''}`}
              style={{ background: toCss(c) }}
              disabled={answered}
              onClick={() => g.pick(i, i === r.answer)}
              aria-label={`クッション${i + 1}`}
            >
              {answered && <span style={{ color: textOn(c) }}>{notation(c)}</span>}
            </button>
          ))}
        </div>
        <div className="sofa-base" />
      </div>
      {answered && (
        <>
          <Talk who="towa">
            {g.picked === r.answer ? '見抜いたね！ ' : 'だまされた？ '}
            ほかは <b>{toneName(r.tone)}</b> で、浮いていたのは <b>{toneName(r.oddTone)}</b>。
            トーンがそろっていれば、色相がいろいろでもまとまる（<b>トーンイントーン</b>の考え方）。
          </Talk>
          <NextButton last={g.n + 1 >= ROUNDS} onClick={g.next} />
        </>
      )}
    </RoundFrame>
  )
}

// ---------- 依頼③: ショップカードの文字 ----------

function TextColor(p: GameProps) {
  const g = useRounds(p.unit, p.stage, () => makeTextColorRound())
  const [preview, setPreview] = useState<number | null>(null)
  if (g.outcome) return <RoundResult {...p} correct={g.correct} saved={g.outcome} />
  const r = g.round
  const answered = g.picked != null
  const shown = answered ? g.picked! : preview
  const textColor = shown != null ? r.options[shown].color : null
  return (
    <RoundFrame stage={p.stage} unit={p.unit} n={g.n}>
      <div className="card-preview" style={{ background: toCss(r.bg) }}>
        <div className="card-name" style={{ color: textColor ? toCss(textColor) : 'transparent', outline: textColor ? 'none' : '2px dashed #8888' }}>
          Atelier Iro
        </div>
        <div className="card-sub" style={{ color: textColor ? toCss(textColor) : 'transparent' }}>
          色えらびの小さなお店
        </div>
      </div>
      <p className="sub small">背景：{label(r.bg)}</p>
      <p className="q">{answered ? '' : '文字の色を選んで「これにする」を押そう。'}</p>
      <div className="opts">
        {r.options.map((o, i) => (
          <button
            key={i}
            className={`sw ${answered ? (i === r.answer ? 'ok' : i === g.picked ? 'ng' : '') : preview === i ? 'pick' : ''}`}
            style={{ background: toCss(r.bg), color: toCss(o.color) }}
            disabled={answered}
            onClick={() => setPreview(i)}
            aria-label={`文字色 ${label(o.color)}`}
          >
            <span className="aa">Aa</span>
          </button>
        ))}
      </div>
      {!answered && (
        <button className="main go" disabled={preview == null} onClick={() => preview != null && g.pick(preview, preview === r.answer)}>
          これにする
        </button>
      )}
      {answered && (
        <>
          <Talk who="towa">
            {g.picked === r.answer ? '正解！ ' : 'おしい。'}
            {r.options[g.picked!].reason}
            {g.picked !== r.answer && (
              <>
                {' '}
                正解は <b>{label(r.options[r.answer].color)}</b>。
              </>
            )}
          </Talk>
          <NextButton
            last={g.n + 1 >= ROUNDS}
            onClick={() => {
              setPreview(null)
              g.next()
            }}
          />
        </>
      )}
    </RoundFrame>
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
      <text x="160" y="64" textAnchor="middle" fontSize="18" fill={toCss(s.main)} fontFamily="'Shippori Mincho', serif">
        喫茶
      </text>
      <text
        x="160"
        y="138"
        textAnchor="middle"
        fontSize="60"
        fontFamily="'Shippori Mincho', serif"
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
  const cur = sign[region]

  const set = (c: PColor) => setSign((s) => ({ ...s, [region]: c }))
  const regionLabel = useMemo(() => REGIONS.find((x) => x[0] === region)![1], [region])

  if (verdict) {
    const { v, stars, fresh } = verdict
    return (
      <>
        <TopBar title={p.stage.title} back={{ name: 'unit', unit: p.unit.id }} />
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
          <button onClick={() => setVerdict(null)}>直す</button>
          <a className="btn main" href={href({ name: 'unit', unit: p.unit.id })}>
            単元にもどる
          </a>
        </div>
      </>
    )
  }

  return (
    <>
      <TopBar title={p.stage.title} back={{ name: 'unit', unit: p.unit.id }} />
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
          window.scrollTo(0, 0)
        }}
      >
        納品する
      </button>
      <p className="fine">採点の基準は仮のものです（色相のまとまり・文字の読みやすさ・落ち着き）。</p>
    </>
  )
}
