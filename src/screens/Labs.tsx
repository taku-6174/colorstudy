import { useMemo, useState } from 'react'
import { hexToRgb, rgbToHex, type RGB } from '../color/convert'
import { CVD_INFO, HARD_TO_TELL_DE, nearestPccs, simulateCvd, type CvdType } from '../color/analyze'
import { deltaE } from '../color/convert'
import { M_CHROMAS, M_HUE_NAMES, M_HUES, M_VALUES, munsellNotation, munsellToRgb, type MHue } from '../color/munsell'
import { chrom, hueDistance, hueRelation, HUES, label, normHue, TONES, toCss, toRgb, type PColor } from '../color/pccs'
import { HuePicker, MiniSw, Review, Seg, Talk, ToneMap, TopBar } from '../components/ui'
import { href, type LabId } from '../router'
import { useProgress } from '../state/progress'

export const LABS: { id: LabId; title: string; sub: string; grade: string }[] = [
  { id: 'hue', title: '色相環ラボ', sub: 'PCCSの24色相と、補色・類似・対照', grade: '3級' },
  { id: 'tone', title: 'トーン図ラボ', sub: '12トーンの位置とイメージ', grade: '3級' },
  { id: 'mix', title: '混色ラボ', sub: '光（加法）と絵の具（減法）', grade: '3級' },
  { id: 'light', title: '照明ラボ', sub: '光の色で見え方が変わる', grade: '3級' },
  { id: 'munsell', title: 'マンセルラボ', sub: '10色相と断面', grade: '2級' },
  { id: 'cvd', title: '色の見え方', sub: '色覚のタイプでどう見えるか', grade: '2級' },
]

export function LabList() {
  return (
    <>
      <TopBar title="ラボ" back={{ name: 'practice' }} />
      <p className="sub">問題ではなく、さわって確かめる場所。</p>
      {LABS.map((l) => (
        <a key={l.id} className="stage" href={href({ name: 'lab', lab: l.id })}>
          <span className="t">
            <span className="n">{l.title}</span>
            <br />
            <span className="sub small">{l.sub}</span>
          </span>
          <span className="badge">{l.grade}</span>
        </a>
      ))}
    </>
  )
}

export function Lab({ lab, arg }: { lab: LabId; arg?: string }) {
  const title = LABS.find((l) => l.id === lab)?.title ?? 'ラボ'
  return (
    <>
      <TopBar title={title} back={{ name: 'labs' }} />
      {lab === 'hue' && <HueLab />}
      {lab === 'tone' && <ToneLab />}
      {lab === 'mix' && <MixLab />}
      {lab === 'light' && <LightLab />}
      {lab === 'munsell' && <MunsellLab />}
      {lab === 'cvd' && <CvdLab arg={arg} />}
    </>
  )
}

// ---------- 色相環 ----------
type HueMode = 'comp' | 'similar' | 'contrast'
const PRIMARIES: Record<string, { name: string; hues: number[]; note: string }> = {
  psy: { name: '心理四原色', hues: [2, 8, 12, 18], note: '赤・黄・緑・青。ほかの色が混ざって見えない色' },
  light: { name: '色光の三原色', hues: [3, 12, 19], note: '光を重ねて色を作るもと（R・G・B）' },
  ink: { name: '色料の三原色', hues: [24, 8, 16], note: '絵の具やインクを混ぜて色を作るもと（M・Y・C）' },
}

function HueLab() {
  const [hue, setHue] = useState(2)
  const [mode, setMode] = useState<HueMode>('comp')
  const [prim, setPrim] = useState<string | null>(null)
  const lit = (h: number) => {
    const d = hueDistance(hue, h)
    if (mode === 'comp') return d === 12
    if (mode === 'similar') return d >= 1 && d <= 3
    return d >= 8 && d <= 10
  }
  const cx = 150
  const cy = 140
  const R = 128
  const r = 76
  const pt = (a: number, rr: number) => `${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`
  const ang = (i: number) => (i / 24) * Math.PI * 2 - Math.PI / 2
  const info = HUES[hue - 1]
  const comp = HUES[normHue(hue + 12) - 1]
  return (
    <>
      <Seg
        label="関係"
        value={mode}
        onPick={setMode}
        items={[
          ['comp', '補色'],
          ['similar', '類似'],
          ['contrast', '対照'],
        ]}
      />
      <svg viewBox="0 0 300 280" style={{ width: '100%', display: 'block' }} role="img" aria-label="PCCSの24色相環">
        {HUES.map((h, i) => {
          const on = h.no === hue
          const l = lit(h.no)
          const p = prim ? PRIMARIES[prim].hues.includes(h.no) : false
          return (
            <g key={h.no} onClick={() => setHue(h.no)} style={{ cursor: 'pointer' }}>
              <path
                d={`M${pt(ang(i - 0.5), r)} L${pt(ang(i - 0.5), R)} A${R} ${R} 0 0 1 ${pt(ang(i + 0.5), R)} L${pt(ang(i + 0.5), r)} A${r} ${r} 0 0 0 ${pt(ang(i - 0.5), r)}Z`}
                fill={toCss(chrom(h.no, 'v'))}
                stroke={on || l ? 'var(--ink)' : 'var(--bg)'}
                strokeWidth={on ? 4 : l ? 3 : 1.5}
                opacity={prim && !p ? 0.25 : 1}
              />
              <text x={cx + Math.cos(ang(i)) * (R + 10)} y={cy + Math.sin(ang(i)) * (R + 10) + 3} textAnchor="middle" fontSize="8.5" fill="var(--sub)">
                {h.no}
              </text>
            </g>
          )
        })}
        {mode === 'comp' && (
          <line
            x1={cx + Math.cos(ang(hue - 1)) * (r - 4)}
            y1={cy + Math.sin(ang(hue - 1)) * (r - 4)}
            x2={cx + Math.cos(ang(hue + 11)) * (r - 4)}
            y2={cy + Math.sin(ang(hue + 11)) * (r - 4)}
            stroke="var(--ink)"
            strokeWidth="2"
          />
        )}
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--ink)">
          {info.no}: {info.sym}
        </text>
        <text x={cx} y={cy + 16} textAnchor="middle" fontSize="11" fill="var(--sub)">
          {info.name}
        </text>
      </svg>
      <div className="card small">
        {mode === 'comp' && (
          <>
            <b>補色</b>: 色相環で向かい合う色。{info.no}:{info.sym} の補色は <b>{comp.no}:{comp.sym}（{comp.name}）</b>。
          </>
        )}
        {mode === 'similar' && (
          <>
            <b>類似色相</b>: 色相差が小さい（となり〜3つ先）色どうし。まとまりやすい。
          </>
        )}
        {mode === 'contrast' && (
          <>
            <b>対照色相</b>: 色相差が大きい（8〜10）色どうし。メリハリが出る。
          </>
        )}
        <br />
        <span className="sub">色相をタップすると切りかわる。</span>
      </div>
      <Review note="色相差の区切り（類似2〜3、対照8〜10 など）と、三原色の位置" />
      <h3>原色の位置を重ねる</h3>
      <Seg
        label="原色"
        value={prim ?? ''}
        onPick={(v) => setPrim(v === prim || v === '' ? null : v)}
        items={[
          ['', 'なし'],
          ['psy', '心理四原色'],
          ['light', '色光'],
          ['ink', '色料'],
        ]}
      />
      {prim && <p className="sub small">{PRIMARIES[prim].note}</p>}
      <h3>色相差の呼び方</h3>
      <div className="lst">
        {([[0, '0'], [1, '1'], [2, '2〜3'], [4, '4〜7'], [8, '8〜10'], [11, '11〜12']] as [number, string][]).map(([d, t]) => (
          <div key={d}>
            <span>差 {t}</span>
            <span className="v">{hueRelation(d)}</span>
          </div>
        ))}
      </div>
    </>
  )
}

// ---------- トーン図 ----------
function ToneLab() {
  const [hue, setHue] = useState(14)
  const [sel, setSel] = useState<PColor>(chrom(14, 'sf'))
  const c = sel.kind === 'c' ? chrom(hue, sel.tone) : sel
  return (
    <>
      <HuePicker hue={hue} onPick={setHue} />
      <ToneMap hue={hue} selected={c} onPick={setSel} />
      <div className="card" style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 12 }}>
        <i style={{ width: 60, height: 60, borderRadius: 14, background: toCss(c), flex: 'none', boxShadow: 'inset 0 0 0 1px #0001' }} />
        <div className="small" style={{ lineHeight: 1.7 }}>
          <b>{label(c)}</b>
          {c.kind === 'c' && (
            <>
              <br />
              {TONES[c.tone].group} ・ {TONES[c.tone].image}
            </>
          )}
          <br />
          <span className="sub mono">{toCss(c).toUpperCase()}</span>
        </div>
      </div>
      <p className="fine">トーンの名前・グループ・イメージ語はアプリ独自の言い回しです。色は画面用の近似です。</p>
    </>
  )
}

// ---------- 混色 ----------
function MixLab() {
  const [mode, setMode] = useState<'add' | 'sub'>('add')
  const [v, setV] = useState([100, 100, 100])
  const add = mode === 'add'
  const names = add ? ['赤 R', '緑 G', '青 B'] : ['シアン C', 'マゼンタ M', 'イエロー Y']
  const base = add ? ['#ff0000', '#00ff00', '#0000ff'] : ['#00ffff', '#ff00ff', '#ffff00']
  const scaled = base.map((hex, i) => {
    const c = hexToRgb(hex)!
    const k = v[i] / 100
    return rgbToHex((add ? c.map((x) => x * k) : c.map((x) => 1 - (1 - x) * k)) as RGB)
  })
  return (
    <>
      <Seg
        label="混色の種類"
        value={mode}
        onPick={setMode}
        items={[
          ['add', '光（加法混色）'],
          ['sub', '絵の具（減法混色）'],
        ]}
      />
      <svg viewBox="0 0 300 220" style={{ width: '100%', display: 'block', background: add ? '#000' : '#fff', borderRadius: 16, boxShadow: 'inset 0 0 0 1px #0001' }} role="img" aria-label="3つの円の重なり">
        <g style={{ isolation: 'isolate' }}>
          {[
            [120, 85],
            [180, 85],
            [150, 138],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={60} fill={scaled[i]} style={{ mixBlendMode: add ? 'screen' : 'multiply' }} />
          ))}
        </g>
      </svg>
      <div className="card" style={{ marginTop: 10 }}>
        {names.map((n, i) => (
          <label key={n} className="slider-row" style={{ gridTemplateColumns: '84px 1fr 40px' }}>
            <span>{n}</span>
            <input type="range" min={0} max={100} value={v[i]} onChange={(e) => setV(v.map((x, k) => (k === i ? Number(e.target.value) : x)))} />
            <span>{v[i]}</span>
          </label>
        ))}
      </div>
      <Talk who="towa">
        {add
          ? '光は重ねるほど明るくなる。赤と緑が重なった所は黄、3つ全部が重なると白になる。テレビやスマホの画面はこのしくみ。'
          : '絵の具やインクは重ねるほど暗くなる。シアンとイエローで緑、3つ全部で黒に近づく。印刷はこのしくみ。'}
      </Talk>
      <details className="card">
        <summary>やってみよう</summary>
        <ul className="small" style={{ paddingLeft: '1.2em', margin: '8px 0 0' }}>
          {add ? (
            <>
              <li>赤（R）と緑（G）を重ねると何色？ → イエロー（黄）</li>
              <li>緑（G）と青（B）を重ねると？ → シアン</li>
              <li>赤（R）と青（B）を重ねると？ → マゼンタ</li>
            </>
          ) : (
            <>
              <li>シアン（C）とイエロー（Y）を重ねると何色？ → 緑</li>
              <li>マゼンタ（M）とイエロー（Y）を重ねると？ → 赤</li>
              <li>シアン（C）とマゼンタ（M）を重ねると？ → 青（青紫）</li>
            </>
          )}
        </ul>
      </details>
      <p className="fine">考え方を見るための図です。実際の絵の具の混ざり方とは違います。中間混色（並置混色・回転混色）は今後追加します。</p>
    </>
  )
}

// ---------- 照明 ----------
/** 色温度（K）→ 光の色（Tanner Helland の近似式） */
function kelvinToRgb(k: number): RGB {
  const t = k / 100
  const r = t <= 66 ? 255 : 329.698727446 * (t - 60) ** -0.1332047592
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * (t - 60) ** -0.0755148492
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307
  return [r, g, b].map((x) => Math.max(0, Math.min(255, x)) / 255) as RGB
}
const LIGHTS: [number, string][] = [
  [1900, 'ろうそく'],
  [2800, '電球色'],
  [5000, '昼白色'],
  [6500, '昼光色'],
]
const OBJECTS: [string, string][] = [
  ['#d4402f', 'りんご'],
  ['#4f8a3c', '葉'],
  ['#e9c42a', 'レモン'],
  ['#2f5fa8', '青い布'],
  ['#f2efe8', '白い皿'],
]

function LightLab() {
  const [k, setK] = useState(2800)
  const light = kelvinToRgb(k)
  const white = kelvinToRgb(6500)
  const lit = (hex: string) => rgbToHex(hexToRgb(hex)!.map((v, i) => Math.min(1, (v * light[i]) / white[i])) as RGB)
  return (
    <>
      <svg viewBox="0 0 300 170" style={{ width: '100%', display: 'block', borderRadius: 16 }} role="img" aria-label="照明に照らされた物">
        <rect width="300" height="170" fill={lit('#e8e4dc')} />
        <ellipse cx="150" cy="142" rx="120" ry="18" fill={lit('#bdb5a6')} />
        <circle cx="70" cy="110" r="28" fill={lit(OBJECTS[0][0])} />
        <path d="M110 120 q20 -60 50 -50 q-10 45 -50 50z" fill={lit(OBJECTS[1][0])} />
        <ellipse cx="190" cy="118" rx="24" ry="18" fill={lit(OBJECTS[2][0])} />
        <rect x="225" y="88" width="52" height="46" rx="6" fill={lit(OBJECTS[3][0])} />
        <ellipse cx="150" cy="150" rx="40" ry="8" fill={lit(OBJECTS[4][0])} />
      </svg>
      <p className="sub small" style={{ margin: '10px 0 2px' }}>
        光の色: {k}K（{LIGHTS.reduce((b, l) => (Math.abs(l[0] - k) < Math.abs(b[0] - k) ? l : b))[1]}に近い）
      </p>
      <input type="range" min={1800} max={8000} step={100} value={k} onChange={(e) => setK(Number(e.target.value))} aria-label="色温度" />
      <div className="seg" style={{ marginTop: 6 }}>
        {LIGHTS.map(([kk, n]) => (
          <button key={kk} className={k === kk ? 'on' : ''} onClick={() => setK(kk)}>
            {n}
          </button>
        ))}
      </div>
      <div className="lst">
        {OBJECTS.map(([hex, n]) => (
          <div key={n}>
            <span>{n}</span>
            <span style={{ display: 'flex', gap: 6, alignItems: 'center' }} className="small sub">
              昼の光
              <i style={{ width: 22, height: 22, borderRadius: 6, background: hex, boxShadow: 'inset 0 0 0 1px #0002' }} />→
              <i style={{ width: 22, height: 22, borderRadius: 6, background: lit(hex), boxShadow: 'inset 0 0 0 1px #0002' }} />
            </span>
          </div>
        ))}
      </div>
      <Talk who="towa">色温度が低い光（電球色・ろうそく）は赤みが強く、高い光（昼光色）は青みがかる。同じ物でも、照らす光で見え方が変わるんだ。</Talk>
      <p className="fine">物の色に光の色を掛け合わせただけの簡単な図です（本物の分光の計算ではありません）。演色性・条件等色（メタメリズム）の説明は授業で扱います。</p>
    </>
  )
}

// ---------- マンセル ----------
function MunsellLab() {
  const [hue, setHue] = useState<MHue>('G')
  const [sel, setSel] = useState<[number, number] | null>([5, 8])
  const cell = (v: number, c: number) => munsellToRgb(hue, v, c)
  const selInfo = sel ? cell(sel[0], sel[1]) : null
  return (
    <>
      <svg viewBox="0 0 300 220" style={{ width: '100%', display: 'block' }} role="img" aria-label="マンセルの10色相">
        {M_HUES.map((h, i) => {
          const a = (i / 10) * Math.PI * 2 - Math.PI / 2
          const x = 150 + Math.cos(a) * 82
          const y = 110 + Math.sin(a) * 82
          const on = h === hue
          return (
            <g key={h} onClick={() => setHue(h)} style={{ cursor: 'pointer' }}>
              <circle cx={x} cy={y} r={on ? 24 : 20} fill={rgbToHex(munsellToRgb(h, 5, 8).rgb)} stroke={on ? 'var(--ink)' : 'var(--bg)'} strokeWidth={on ? 3 : 2} />
              <text x={x} y={y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">
                {h}
              </text>
            </g>
          )
        })}
        <text x="150" y="106" textAnchor="middle" fontSize="12" fill="var(--sub)">
          10色相
        </text>
        <text x="150" y="123" textAnchor="middle" fontSize="11" fill="var(--sub)">
          （各 5 が代表）
        </text>
      </svg>
      <p className="sub small" style={{ margin: '4px 0' }}>
        5{hue}（{M_HUE_NAMES[hue]}）の断面 ・ 縦: 明度 V ・ 横: 彩度 C
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: `22px repeat(${M_CHROMAS.length + 1}, minmax(0, 1fr))`, gap: 3, fontSize: 10, color: 'var(--sub)' }}>
        {M_VALUES.map((v) => (
          <div key={v} style={{ display: 'contents' }}>
            <span style={{ alignSelf: 'center' }}>{v}</span>
            <button
              aria-label={`N${v}`}
              onClick={() => setSel([v, 0])}
              style={{ minHeight: 24, padding: 0, borderRadius: 4, background: rgbToHex(munsellToRgb(hue, v, 0).rgb), boxShadow: sel?.[0] === v && sel[1] === 0 ? 'inset 0 0 0 2px var(--ink)' : 'inset 0 0 0 1px #0001' }}
            />
            {M_CHROMAS.map((c) => {
              const m = cell(v, c)
              const on = sel?.[0] === v && sel[1] === c
              return m.inGamut ? (
                <button
                  key={c}
                  aria-label={munsellNotation(hue, v, c)}
                  onClick={() => setSel([v, c])}
                  style={{ minHeight: 24, padding: 0, borderRadius: 4, background: rgbToHex(m.rgb), boxShadow: on ? '0 0 0 2px var(--ink)' : 'none' }}
                />
              ) : (
                <span key={c} />
              )
            })}
          </div>
        ))}
        <span />
        <span className="center">0</span>
        {M_CHROMAS.map((c) => (
          <span key={c} className="center">
            {c}
          </span>
        ))}
      </div>
      {sel && selInfo && (
        <div className="card" style={{ marginTop: 12, display: 'flex', gap: 12, alignItems: 'center' }}>
          <i style={{ width: 52, height: 52, borderRadius: 12, background: rgbToHex(selInfo.rgb), flex: 'none' }} />
          <div className="small" style={{ lineHeight: 1.7 }}>
            <b style={{ fontSize: 16 }}>{munsellNotation(hue, sel[0], sel[1])}</b>
            <br />
            {sel[1] === 0 ? `無彩色 ・ 明度 ${sel[0]}` : `色相 5${hue} ・ 明度 ${sel[0]} ・ 彩度 ${sel[1]}`}
            <br />
            <span className="sub">PCCSでいうと: {label(nearestPccs(selInfo.rgb).color)} あたり</span>
          </div>
        </div>
      )}
      <Talk who="towa">マンセルは「色相 明度/彩度」の順に書く。色相によって出せる彩度の範囲がちがうから、断面の形がでこぼこになるんだ。</Talk>
      <Review note="マンセルの色は L*a*b* からの仮の近似（Munsell Renotation Data に差し替え予定）。断面の形はおおよそ" />
    </>
  )
}

// ---------- 色の見え方 ----------
const DEFAULT_PAL = ['#3d9a4f', '#d9453b', '#f0c419', '#2f6fb5', '#f2efe8']

function CvdLab({ arg }: { arg?: string }) {
  const p = useProgress()
  const initial = useMemo(() => {
    const cs = (arg ?? '').split(',').map((h) => hexToRgb(h)).filter((c): c is RGB => !!c)
    return cs.length >= 2 ? cs.map(rgbToHex) : DEFAULT_PAL
  }, [arg])
  const [pal, setPal] = useState<string[]>(initial)
  const rgbs = pal.map((h) => hexToRgb(h)!)
  const row = (k: CvdType | null) => {
    const sim = rgbs.map((c) => simulateCvd(c, k))
    const hard = deltaE(sim[0], sim[1]) < HARD_TO_TELL_DE
    return (
      <div key={k ?? 'c'} style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, gap: 8 }}>
          <b>{k ? CVD_INFO[k].name : '一般的な見え方（C型）'}</b>
          <span className="sub small">{k ? CVD_INFO[k].note : ''}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `1.5fr repeat(${sim.length}, 1fr)`, gap: 4, marginTop: 4 }}>
          <div style={{ background: rgbToHex(sim[0]), borderRadius: 8, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 13, color: rgbToHex(sim[1]), minHeight: 34 }}>OPEN</div>
          {sim.map((c, i) => (
            <i key={i} style={{ height: 34, borderRadius: 7, background: rgbToHex(c), boxShadow: 'inset 0 0 0 1px #0001' }} />
          ))}
        </div>
        {hard && <p className="small" style={{ color: 'var(--ng)', margin: '4px 0 0' }}>× 1色目と2色目（文字と背景）が見分けにくい</p>}
      </div>
    )
  }
  return (
    <>
      <p className="sub small">同じ配色が、色覚のタイプによってどう見えるか（近似）。1色目を背景、2色目を文字として見本を出す。</p>
      {row(null)}
      {(['p', 'd', 't'] as CvdType[]).map(row)}
      <div className="card small">
        見分けにくいときは、<b>明るさの差</b>をつけると読みやすくなる。色だけに頼らず、形や文字でも区別できるようにするのがカラーユニバーサルデザインの考え方。
      </div>
      <h3>色を変える</h3>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {pal.map((h, i) => (
          <input key={i} type="color" value={h} onChange={(e) => setPal(pal.map((x, k) => (k === i ? e.target.value : x)))} aria-label={`${i + 1}色目`} style={{ width: 48, height: 40, border: 0, padding: 0, background: 'none' }} />
        ))}
      </div>
      {p.palettes.length > 0 && (
        <>
          <h3>配色ノートから選ぶ</h3>
          {p.palettes.slice(0, 6).map((x) => (
            <button key={x.id} className="card" style={{ display: 'block', width: '100%', textAlign: 'left', borderRadius: 18 }} onClick={() => setPal(x.colors.length >= 2 ? x.colors : pal)}>
              <span className="small">{x.name}</span>
              <MiniSw colors={x.colors} />
            </button>
          ))}
        </>
      )}
      <p className="fine">
        Machado ら（2009）の変換式による近似です。診断に使えるものではありません。見え方には個人差があります。強さ（弱いタイプ）の切りかえは今後追加します。
      </p>
      <Review note="P型・D型・T型の呼び方と説明の書き方" />
    </>
  )
}

export const pccsRgb = (c: PColor) => toRgb(c)
