import { useMemo, useState } from 'react'
import { hexToRgb, rgb255, rgbToCmyk } from '../color/convert'
import { nearestPccs } from '../color/analyze'
import { label } from '../color/pccs'
import { AnswerButton, Mark, SelCtx, Seg, TabBar, Talk, TopBar, useMark, useSel, Verdict } from '../components/ui'
import { COLOR_NAMES, namesOf, pairText, similarNames, type ColorName } from '../content/colorNames'
import { shuffle } from '../game/random'
import { href } from '../router'
import { progress, settings, useProgress, useSettings } from '../state/progress'
import { sfx } from '../state/sound'

export function Zukan() {
  const p = useProgress()
  const s = useSettings()
  const grade = s.grade
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<ColorName | null>(null)
  const list = namesOf(grade).filter((x) => !q || x.name.includes(q) || x.yomi.includes(q) || x.kei.includes(q))
  const learned = namesOf(grade).filter((x) => p.learnedColors[x.name]).length
  return (
    <>
      <TopBar title="色図鑑" />
      <div className="grid2" style={{ marginBottom: 6 }}>
        <a className="card center" href={href({ name: 'pick' })} style={{ margin: 0 }}>
          <b>写真から調べる</b>
          <br />
          <span className="sub small">タップした所の色</span>
        </a>
        <a className="card center" href={href({ name: 'code' })} style={{ margin: 0 }}>
          <b>コードを入れる</b>
          <br />
          <span className="sub small">#3A7FB8 → 色</span>
        </a>
      </div>
      <h3>色名</h3>
      <Seg
        label="級"
        value={grade as number}
        onPick={(g) => settings.update({ grade: g as 3 | 2 })}
        items={[
          [3, '3級の色名'],
          [2, '2級の色名'],
        ]}
      />
      <input type="search" placeholder="色名・読み・系統色名でさがす" value={q} onChange={(e) => setQ(e.target.value)} aria-label="色の名前をさがす" />
      <div className="card link">
        <span>
          <b>ランダムで出題</b>
          <br />
          <span className="sub small">{grade}級の色名から10問。色を見て名前を答える</span>
        </span>
        <a className="btn main" href={href({ name: 'zukanQuiz', grade })}>
          はじめる
        </a>
      </div>
      <div className="card link">
        <span>
          <b>系統色名もいっしょに</b>
          <br />
          <span className="sub small">色名から系統色名を答える問題もまぜる</span>
        </span>
        <a className="btn" href={href({ name: 'zukanQuiz', grade, kei: true })}>
          はじめる
        </a>
      </div>
      <p className="sub small">
        覚えた色 {learned} / {namesOf(grade).length}
      </p>
      <div className="grid3">
        {list.map((x) => (
          <button key={x.name} className="cn" onClick={() => setOpen(x)}>
            <i style={{ background: x.hex }} />
            {x.name}
            {p.learnedColors[x.name] && <span style={{ color: 'var(--ok)' }}> ✓</span>}
            <br />
            <span className="r">{x.kei}</span>
          </button>
        ))}
      </div>
      {!list.length && <p className="sub">見つかりませんでした。</p>}
      <p className="fine">上が慣用色名、下が系統色名です。系統色名とマンセル値は JIS Z 8102 によります。色はマンセル値から計算した画面表示用の近似で、端末によって見え方が変わります。</p>
      {open && <NameDetail x={open} onClose={() => setOpen(null)} />}
      <TabBar on="zukan" />
    </>
  )
}

function NameDetail({ x, onClose }: { x: ColorName; onClose: () => void }) {
  const rgb = hexToRgb(x.hex)!
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={x.name} onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <div className="big-sw" style={{ background: x.hex, height: 120 }} />
        <h2 style={{ marginBottom: 0 }}>{x.name}</h2>
        <p className="sub small">
          {x.yomi ? `${x.yomi} ・ ` : ''}
          {x.kind === '和' ? '和名' : '外来色名'} ・ {x.grade}級
        </p>
        <div className="lst small">
          <div>
            <span>系統色名</span>
            <b>{x.kei}</b>
          </div>
          <div>
            <span>マンセル値（JIS）</span>
            <b>{x.munsell}</b>
          </div>
          <div>
            <span>カラーコード</span>
            <b className="mono">{x.hex.toUpperCase()}</b>
          </div>
          <div>
            <span>RGB</span>
            <b>{rgb255(rgb).join('・')}</b>
          </div>
          <div>
            <span>PCCSに近い記号</span>
            <b>{label(nearestPccs(rgb).color)}</b>
          </div>
        </div>
        <button className="main" style={{ width: '100%' }} onClick={onClose}>
          閉じる
        </button>
      </div>
    </div>
  )
}

const QN = 10
type ZQ = { target: ColorName; options: ColorName[]; answer: number; mode: 'toName' | 'toColor' | 'toKei' }

function makeQuiz(grade: 3 | 2, kei: boolean): ZQ[] {
  const p = progress.get()
  const pool = namesOf(grade)
  // 覚えていない色と、前にまちがえた色を多めに
  const weight = (x: ColorName) => (p.review[`c:${grade}:${x.name}`] ? 3 : p.learnedColors[x.name] ? 1 : 2)
  const bag = shuffle(pool.flatMap((x) => Array(weight(x)).fill(x) as ColorName[]))
  const picked: ColorName[] = []
  for (const x of bag) if (!picked.includes(x) && picked.length < QN) picked.push(x)
  const modes = shuffle(Array.from({ length: picked.length }, (_, i): ZQ['mode'] => (kei && i % 2 ? 'toKei' : 'toName')))
  return picked.map((target, i) => {
    const mode = modes[i]
    if (mode === 'toKei') {
      // 系統色名を選ぶ。同じ系統色名の色名は選択肢に入れない
      const others: ColorName[] = []
      for (const x of [...shuffle(similarNames(target, COLOR_NAMES, 8)), ...shuffle(pool)])
        if (x.kei !== target.kei && !others.some((o) => o.kei === x.kei) && others.length < 3) others.push(x)
      const options = shuffle([target, ...others])
      return { target, options, answer: options.indexOf(target), mode }
    }
    const near = similarNames(target, COLOR_NAMES, 6)
    const options = shuffle([target, ...shuffle(near).slice(0, 3)])
    return { target, options, answer: options.indexOf(target), mode }
  })
}

export function ZukanQuiz({ grade, kei }: { grade: 3 | 2; kei: boolean }) {
  const [qs, setQs] = useState(() => makeQuiz(grade, kei))
  const [n, setN] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [correct, setCorrect] = useState(0)
  const done = n >= qs.length
  const q = qs[Math.min(n, qs.length - 1)]
  const answered = picked != null
  const optsKey = useMemo(() => q.options.map((o) => o.name).join(), [q])
  if (done)
    return (
      <>
        <TopBar title={`色名クイズ ${grade}級`} back={{ name: 'zukan' }} />
        <div className="card center">
          <div className="score">
            {correct}
            <small> / {qs.length}</small>
          </div>
        </div>
        <Talk who="towa">{correct >= 8 ? '色名と色がしっかり結びついてるね。' : '似た色が多いから、図鑑で見比べてからもう一度やってみよう。'}</Talk>
        <div className="row">
          <a className="btn" href={href({ name: 'zukan' })}>
            図鑑へ
          </a>
          <button
            className="main"
            onClick={() => {
              setQs(makeQuiz(grade, kei))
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
  const choose = (i: number) => {
    if (answered) return
    const ok = i === q.answer
    setPicked(i)
    sfx.result(ok)
    if (ok) {
      setCorrect((c) => c + 1)
      progress.learnColor(q.target.name)
    }
    progress.answer({ kind: 'colorName', name: q.target.name, grade }, ok, `色名: ${q.target.name}`)
  }
  return (
    <>
      <TopBar title={`色名クイズ ${grade}級`} back={{ name: 'zukan' }} />
      <p className="sub small">
        {n + 1} / {qs.length} ・ {q.mode === 'toName' ? '色 → 名前' : q.mode === 'toKei' ? '色名 → 系統色名' : '名前 → 色'}
      </p>
      <ColorNameQ key={optsKey} q={q} picked={picked} onPick={choose} />
      {answered && (
        <>
          <Verdict ok={picked === q.answer} />
          <Talk who="towa">
            {pairText(q.target)}。
          </Talk>
          <button
            className="main go"
            onClick={() => {
              if (n + 1 >= qs.length) sfx.done()
              setN(n + 1)
              setPicked(null)
              window.scrollTo(0, 0)
            }}
          >
            {n + 1 < qs.length ? '次の問題' : '結果を見る'}
          </button>
        </>
      )}
    </>
  )
}

export function ColorNameQ({ q, picked, onPick }: { q: Pick<ZQ, 'target' | 'options' | 'answer' | 'mode'>; picked: number | null; onPick: (i: number) => void }) {
  const [sel, setSel] = useSel(q)
  return (
    <SelCtx.Provider value={sel}>
      <ColorNameBody q={q} picked={picked} onSel={setSel} />
      {picked == null && <AnswerButton sel={sel} onAnswer={onPick} />}
    </SelCtx.Provider>
  )
}

function ColorNameBody({ q, picked, onSel }: { q: Pick<ZQ, 'target' | 'options' | 'answer' | 'mode'>; picked: number | null; onSel: (i: number) => void }) {
  const answered = picked != null
  const mc = useMark()
  if (q.mode === 'toKei')
    return (
      <>
        <div className="big-sw" style={{ background: q.target.hex }} />
        <p className="q">
          <b>{q.target.name}</b>
          {q.target.yomi && <span className="sub small">（{q.target.yomi}）</span>} の系統色名は？
        </p>
        <div className="choices">
          {q.options.map((o, i) => (
            <button key={o.name} className={mc(answered, i, q.answer, picked)} disabled={answered} onClick={() => onSel(i)}>
              <span>{o.kei}</span>
              <Mark answered={answered} i={i} answer={q.answer} picked={picked} />
            </button>
          ))}
        </div>
      </>
    )
  if (q.mode === 'toName')
    return (
      <>
        <div className="big-sw" style={{ background: q.target.hex }} />
        <p className="q">この色の名前は？</p>
        <div className="choices">
          {q.options.map((o, i) => (
            <button key={o.name} className={mc(answered, i, q.answer, picked)} disabled={answered} onClick={() => onSel(i)}>
              <span>{o.name}</span>
              <Mark answered={answered} i={i} answer={q.answer} picked={picked} />
            </button>
          ))}
        </div>
      </>
    )
  return (
    <>
      <div className="card center">
        <b style={{ fontSize: 24 }}>{q.target.name}</b>
        <br />
        <span className="sub small">{q.target.yomi}</span>
      </div>
      <p className="q">この名前の色はどれ？</p>
      <div className="opts">
        {q.options.map((o, i) => (
          <button key={o.name} className={`sw ${mc(answered, i, q.answer, picked)}`} style={{ background: o.hex }} disabled={answered} onClick={() => onSel(i)} aria-label={answered ? o.name : `選択肢${i + 1}`}>
            {answered && (
              <span className="small" style={{ background: '#fffd', color: '#1b1b1d', borderRadius: 8, padding: '0 6px' }}>
                {i === q.answer ? '○ ' : i === picked ? '× ' : ''}
                {o.name}
              </span>
            )}
          </button>
        ))}
      </div>
    </>
  )
}

/** 色の情報の一覧（コード入力と写真で共通） */
export function ColorFacts({ rgb }: { rgb: [number, number, number] }) {
  const pc = nearestPccs(rgb)
  return (
    <div className="lst small">
      <div>
        <span>カラーコード</span>
        <b className="mono">{'#' + rgb255(rgb).map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}</b>
      </div>
      <div>
        <span>RGB</span>
        <b>{rgb255(rgb).join('・')}</b>
      </div>
      <div>
        <span>CMYK（画面上の換算）</span>
        <b>{rgbToCmyk(rgb).join('・')}</b>
      </div>
      <div>
        <span>PCCSに近い記号</span>
        <b>{label(pc.color)}</b>
      </div>
    </div>
  )
}
