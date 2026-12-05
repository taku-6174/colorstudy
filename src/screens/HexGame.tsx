import { useMemo, useState } from 'react'
import { cmykToRgb, rgb255, rgbToCmyk, rgbToHex, parseColorInput, type RGB } from '../color/convert'
import { closeness } from '../color/analyze'
import { Seg, SwMark, Talk, TopBar, Verdict } from '../components/ui'
import { adviceRgb, HEX_ROUNDS, hexOf, makePickRound, randomColor } from '../game/hex'
import { href } from '../router'
import { progress } from '../state/progress'
import { sfx } from '../state/sound'

type Mode = 'match' | 'pick'
type Input = 'code' | 'rgb' | 'cmyk'

export function HexGame() {
  const [mode, setMode] = useState<Mode | null>(null)
  const [pref, setPref] = useState<Mode>('match')
  const [run, setRun] = useState(0)
  if (!mode)
    return (
      <>
        <TopBar title="色あて" back={{ name: 'practice' }} />
        <p className="sub">難易度MAX。画面の色を、カラーコード・RGB・CMYKで当てる。ぴったりは無理なので「近さ」で100点満点。</p>
        <h3>問題の形</h3>
        <Seg
          label="問題の形"
          value={pref}
          onPick={setPref}
          items={[
            ['match', '色 → 答え'],
            ['pick', '答え → 色'],
          ]}
        />
        <div className="card small">
          {pref === 'match' ? '出てきた色と同じ色を、コード・RGB・CMYKのどれかで作る。' : 'カラーコードを見て、4つの色から選ぶ。外れの色は正解のすぐ近くから作り、進むほど近くなる。'}
        </div>
        <button className="main go" onClick={() => setMode(pref)}>
          はじめる（{HEX_ROUNDS}問）
        </button>
        <p className="fine">CMYKは画面の上での簡易な換算です。実際の印刷の色とはずれます。RGBは授業の「加法混色」、CMYKは「減法混色」とつながっています。</p>
      </>
    )
  return <Run key={run} mode={mode} onRetry={() => setRun((r) => r + 1)} onBack={() => setMode(null)} />
}

function Run({ mode, onRetry, onBack }: { mode: Mode; onRetry: () => void; onBack: () => void }) {
  const [n, setN] = useState(0)
  const [scores, setScores] = useState<number[]>([])
  const [answered, setAnswered] = useState<number | null>(null)
  const [record, setRecord] = useState(false)
  const done = n >= HEX_ROUNDS
  if (done) {
    const total = Math.round(scores.reduce((a, b) => a + b, 0) / HEX_ROUNDS)
    return (
      <>
        <TopBar title="色あて" back={{ name: 'practice' }} />
        <div className="card center">
          <p className="sub small" style={{ margin: 0 }}>
            平均の近さ
          </p>
          <div className="score">
            {total}
            <small> 点</small>
          </div>
          <p className="sub small" style={{ margin: 0 }}>
            {record ? '最高記録を更新！' : `最高 ${progress.get().best.hex ?? total}点`}
          </p>
        </div>
        <Talk who="towa">{total >= 90 ? 'プロの目だ。数字と色がしっかり結びついてる。' : total >= 70 ? 'いい線いってる。RとGとBのバランスを意識してみよう。' : '色を数字で言うのはむずかしい。混色ラボで、光の三原色を動かしてみよう。'}</Talk>
        <a className="card link" href={href({ name: 'lab', lab: 'mix' })}>
          <span>
            <b>混色ラボ</b>
            <br />
            <span className="sub small">光（RGB）と絵の具（CMY）の重なりを見る</span>
          </span>
          <span aria-hidden>→</span>
        </a>
        <div className="row">
          <button onClick={onBack}>形を変える</button>
          <button className="main" onClick={onRetry}>
            もう一度
          </button>
        </div>
      </>
    )
  }
  const finish = (score: number) => {
    setAnswered(score)
    setScores((s) => [...s, score])
    sfx.result(score >= 80)
  }
  const next = () => {
    if (n + 1 >= HEX_ROUNDS) {
      const total = Math.round([...scores].reduce((a, b) => a + b, 0) / HEX_ROUNDS)
      setRecord(progress.recordBest('hex', total))
      sfx.done()
    }
    setN(n + 1)
    setAnswered(null)
    window.scrollTo(0, 0)
  }
  return (
    <>
      <TopBar title="色あて" small back={{ name: 'practice' }} />
      <p className="sub small">
        {n + 1} / {HEX_ROUNDS} ・ 難易度MAX ・ {mode === 'match' ? '色 → 答え' : '答え → 色'}
      </p>
      {mode === 'match' ? <Match key={n} onDone={finish} /> : <Pick key={n} n={n} onDone={finish} />}
      {answered != null && (
        <button className="main go" onClick={next}>
          {n + 1 >= HEX_ROUNDS ? '結果を見る' : '次へ'}
        </button>
      )}
    </>
  )
}

function Match({ onDone }: { onDone: (score: number) => void }) {
  const [target] = useState(() => randomColor())
  const [mine, setMine] = useState<RGB>([0.5, 0.5, 0.5])
  const [input, setInput] = useState<Input>('rgb')
  const [code, setCode] = useState('#808080')
  const [result, setResult] = useState<number | null>(null)
  const set = (c: RGB) => {
    setMine(c)
    setCode(rgbToHex(c).toUpperCase())
  }
  const rgb = rgb255(mine)
  const cmyk = rgbToCmyk(mine)
  return (
    <>
      <div className="grid2" style={{ margin: '6px 0 12px' }}>
        <div>
          <p className="sub small" style={{ margin: '0 0 2px' }}>
            お題
          </p>
          <div style={{ height: 110, borderRadius: 16, background: rgbToHex(target) }} />
        </div>
        <div>
          <p className="sub small" style={{ margin: '0 0 2px' }}>
            あなたの色
          </p>
          <div style={{ height: 110, borderRadius: 16, background: rgbToHex(mine), boxShadow: 'inset 0 0 0 1px #0001' }} />
        </div>
      </div>
      <Seg
        label="答え方"
        value={input}
        onPick={setInput}
        items={[
          ['code', 'コード'],
          ['rgb', 'RGB'],
          ['cmyk', 'CMYK'],
        ]}
      />
      <div className="card">
        {input === 'code' && (
          <input
            className="mono"
            value={code}
            disabled={result != null}
            onChange={(e) => {
              setCode(e.target.value)
              const c = parseColorInput(e.target.value)
              if (c) setMine(c)
            }}
            aria-label="カラーコード"
            placeholder="#RRGGBB"
            style={{ background: 'var(--bg)', fontSize: 20, textAlign: 'center', margin: 0 }}
          />
        )}
        {input === 'rgb' &&
          (['R', 'G', 'B'] as const).map((ch, i) => (
            <label key={ch} className="slider-row">
              <b>{ch}</b>
              <input type="range" min={0} max={255} value={rgb[i]} disabled={result != null} onChange={(e) => set(rgb.map((v, k) => (k === i ? Number(e.target.value) : v) / 255) as RGB)} />
              <span>{rgb[i]}</span>
            </label>
          ))}
        {input === 'cmyk' &&
          (['C', 'M', 'Y', 'K'] as const).map((ch, i) => (
            <label key={ch} className="slider-row">
              <b>{ch}</b>
              <input
                type="range"
                min={0}
                max={100}
                value={cmyk[i]}
                disabled={result != null}
                onChange={(e) => set(cmykToRgb(cmyk.map((v, k) => (k === i ? Number(e.target.value) : v)) as [number, number, number, number]))}
              />
              <span>{cmyk[i]}</span>
            </label>
          ))}
        <p className="sub small center mono" style={{ margin: '8px 0 0' }}>
          {rgbToHex(mine).toUpperCase()} ・ RGB {rgb.join(' ')} ・ CMYK {cmyk.join(' ')}
        </p>
      </div>
      {result == null ? (
        <button
          className="main go"
          onClick={() => {
            const s = closeness(target, mine)
            setResult(s)
            onDone(s)
          }}
        >
          これで答える
        </button>
      ) : (
        <>
          <Verdict ok={result >= 80}>
            <span style={{ marginLeft: 8 }}>近さ {result}点</span>
          </Verdict>
          <Talk who="towa">
            正解は <b className="mono">{hexOf(target)}</b>（RGB {rgb255(target).join('・')} ／ CMYK {rgbToCmyk(target).join('・')}）。{adviceRgb(target, mine)}
          </Talk>
        </>
      )}
    </>
  )
}

function Pick({ n, onDone }: { n: number; onDone: (score: number) => void }) {
  const r = useMemo(() => makePickRound(n), [n])
  const [picked, setPicked] = useState<number | null>(null)
  const showCmyk = n >= 3
  const answered = picked != null
  return (
    <>
      <div className="card center">
        <p className="sub small" style={{ margin: 0 }}>
          {showCmyk ? 'この CMYK の色はどれ？' : 'このコードの色はどれ？'}
        </p>
        <div className="mono" style={{ fontSize: 26, fontWeight: 700 }}>
          {showCmyk ? `C${rgbToCmyk(r.target)[0]} M${rgbToCmyk(r.target)[1]} Y${rgbToCmyk(r.target)[2]} K${rgbToCmyk(r.target)[3]}` : hexOf(r.target)}
        </div>
      </div>
      <div className="opts">
        {r.options.map((o, i) => (
          <button
            key={i}
            className={`sw ${answered ? (i === r.answer ? 'ok' : i === picked ? 'ng' : '') : ''}`}
            style={{ background: rgbToHex(o) }}
            disabled={answered}
            onClick={() => {
              setPicked(i)
              onDone(i === r.answer ? 100 : closeness(r.target, o))
            }}
            aria-label={`選択肢${i + 1}`}
          >
            <SwMark answered={answered} i={i} answer={r.answer} picked={picked} />
            {answered && <span className="mono" style={{ fontSize: 11, color: '#fff', textShadow: '0 0 3px #000' }}>{hexOf(o)}</span>}
          </button>
        ))}
      </div>
      {answered && (
        <>
          <Verdict ok={picked === r.answer} />
          <Talk who="towa">
            {picked === r.answer ? 'よく見分けた！ ' : `選んだ色は正解から近さ ${closeness(r.target, r.options[picked])}点。`}
            外れの色は、正解のすぐ近くの色から作っている。問題が進むほど近くなるよ。
          </Talk>
        </>
      )}
    </>
  )
}
