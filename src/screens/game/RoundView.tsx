// 「1か所だけ選ぶ」型の問題の表示。単元の依頼・エンドレス・復習で共通に使う。
import { useState } from 'react'
import { label, notation, toCss, type PColor } from '../../color/pccs'
import { AnswerButton, ContrastDemo, Mark, markClass, SelCtx, SwMark, Talk, textOn, useMark, useSel, Verdict } from '../../components/ui'
import { CLASSES, HUE_SCHEMES, hueLabel, MIX_COLORS, ROUND_INFO, toneLabel, WARM_COOL, type AnyRound } from '../../game/rounds'
import { toneName } from '../../game/toneGames'

export type RoundProps = { round: AnyRound; picked: number | null; onPick: (i: number, ok: boolean) => void }

/** 問題の見出し（何をすればいいか） */
export const roundPrompt = (r: AnyRound): string => {
  switch (r.kind) {
    case 'garland':
      return '点線の旗に入る色はどれ？'
    case 'odd':
      return '1つだけトーンが違うクッションをタップしよう。'
    case 'text':
      return '文字の色を選んで「これにする」を押そう。'
    case 'accent':
      return '点線の丸に入れる差し色はどれ？'
    case 'contrast':
      return r.r.question
    case 'toneName':
      return 'この色のトーンはどれ？'
    case 'classify':
      return 'この色はどの仲間？'
    case 'hueName':
      return 'この色の色相はどれ？'
    case 'mix':
      return r.r.mode === 'add' ? '光を重ねると何色になる？' : 'インクを重ねると何色になる？'
    case 'hueScheme':
      return 'この2色の配色の名前は？'
    case 'warmCool':
      return 'この色は暖色・寒色・中性色のどれ？'
    case 'afterimage':
      return '見つめたあとに見える色は？'
  }
}

/** 復習リストに出す短い説明 */
export const roundLabel = (r: AnyRound) => `${ROUND_INFO[r.kind].title}`

export function RoundView({ round, picked, onPick }: RoundProps) {
  const [sel, setSel] = useSel(round)
  // 文字色の問題は、もともと「選ぶ → これにする」の2段階
  if (round.kind === 'text') return <TextColor key={JSON.stringify(round.r.bg)} round={round} picked={picked} onPick={onPick} />
  const choose = (i: number) => setSel(i)
  return (
    <SelCtx.Provider value={sel}>
      <RoundBody round={round} picked={picked} onPick={choose} />
      {picked == null && <AnswerButton sel={sel} onAnswer={(i) => onPick(i, i === round.r.answer)} />}
    </SelCtx.Provider>
  )
}

function RoundBody({ round, picked, onPick }: RoundProps) {
  switch (round.kind) {
    case 'garland':
      return <Garland round={round} picked={picked} onPick={onPick} />
    case 'odd':
      return <Odd round={round} picked={picked} onPick={onPick} />
    case 'text':
      return null
    case 'accent':
      return <Accent round={round} picked={picked} onPick={onPick} />
    case 'contrast':
      return <Contrast round={round} picked={picked} onPick={onPick} />
    case 'toneName':
      return <ToneName round={round} picked={picked} onPick={onPick} />
    case 'classify':
      return <Classify round={round} picked={picked} onPick={onPick} />
    case 'hueName':
      return <HueName round={round} picked={picked} onPick={onPick} />
    case 'mix':
      return <Mix round={round} picked={picked} onPick={onPick} />
    case 'hueScheme':
      return <HueScheme round={round} picked={picked} onPick={onPick} />
    case 'warmCool':
      return <WarmCool round={round} picked={picked} onPick={onPick} />
    case 'afterimage':
      return <Afterimage round={round} picked={picked} onPick={onPick} />
  }
}

type P<K extends AnyRound['kind']> = { round: Extract<AnyRound, { kind: K }>; picked: number | null; onPick: (i: number, ok: boolean) => void }

function ColorOptions({ options, answer, picked, onPick }: { options: PColor[]; answer: number; picked: number | null; onPick: (i: number, ok: boolean) => void }) {
  const answered = picked != null
  const mc = useMark()
  return (
    <div className="opts">
      {options.map((o, i) => (
        <button
          key={i}
          className={`sw ${mc(answered, i, answer, picked)}`}
          style={{ background: toCss(o) }}
          disabled={answered}
          onClick={() => onPick(i, i === answer)}
          aria-label={answered ? label(o) : `選択肢${i + 1}`}
        >
          <SwMark answered={answered} i={i} answer={answer} picked={picked} />
          {answered && <span style={{ color: textOn(o) }}>{notation(o)}</span>}
        </button>
      ))}
    </div>
  )
}

function GarlandArt({ flags, fill }: { flags: (PColor | null)[]; fill: PColor | null }) {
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
        return c ? <polygon key={i} points={pts} fill={toCss(c)} /> : <polygon key={i} points={pts} fill="none" stroke="#999" strokeDasharray="5 4" strokeWidth="2" />
      })}
    </svg>
  )
}

function Garland({ round: { r }, picked, onPick }: P<'garland'>) {
  const answered = picked != null
  return (
    <>
      <div className="art">
        <GarlandArt flags={r.flags} fill={answered ? r.options[picked] : null} />
      </div>
      <p className="q">点線の旗に入る色はどれ？</p>
      <ColorOptions options={r.options} answer={r.answer} picked={picked} onPick={onPick} />
      {answered && (
        <>
          <Verdict ok={picked === r.answer} />
          <Talk who="towa">
            ほかの旗はぜんぶ <b>{toneName(r.tone)}</b>。色相がばらばらでも、トーンがそろうとまとまって見える。これが<b>同一トーン配色</b>。
          </Talk>
        </>
      )}
    </>
  )
}

function Odd({ round: { r }, picked, onPick }: P<'odd'>) {
  const answered = picked != null
  const mc = useMark()
  return (
    <>
      <p className="q">1つだけトーンが違うクッションをタップしよう。</p>
      <div className="sofa">
        <div className="cushions">
          {r.items.map((c, i) => (
            <button
              key={i}
              className={`cushion ${mc(answered, i, r.answer, picked)}`}
              style={{ background: toCss(c) }}
              disabled={answered}
              onClick={() => onPick(i, i === r.answer)}
              aria-label={`クッション${i + 1}`}
            >
              <SwMark answered={answered} i={i} answer={r.answer} picked={picked} />
              {answered && <span style={{ color: textOn(c) }}>{notation(c)}</span>}
            </button>
          ))}
        </div>
        <div className="sofa-base" />
      </div>
      {answered && (
        <>
          <Verdict ok={picked === r.answer} />
          <Talk who="towa">
            ほかは <b>{toneName(r.tone)}</b> で、浮いていたのは <b>{toneName(r.oddTone)}</b>。トーンがそろっていれば、色相がいろいろでもまとまる（<b>トーンイントーン</b>の考え方）。
          </Talk>
        </>
      )}
    </>
  )
}

function TextColor({ round: { r }, picked, onPick }: P<'text'>) {
  const [preview, setPreview] = useState<number | null>(null)
  const answered = picked != null
  const shown = answered ? picked : preview
  const textColor = shown != null ? r.options[shown].color : null
  return (
    <>
      <div className="card-preview" style={{ background: toCss(r.bg) }}>
        <div className="card-name" style={{ color: textColor ? toCss(textColor) : 'transparent', outline: textColor ? 'none' : '2px dashed #8888' }}>
          Atelier Iro
        </div>
        <div className="card-sub" style={{ color: textColor ? toCss(textColor) : 'transparent' }}>
          色えらびの小さなお店
        </div>
      </div>
      <p className="sub small">背景：{label(r.bg)}</p>
      {!answered && <p className="q">文字の色を選んで「これにする」を押そう。</p>}
      <div className="opts">
        {r.options.map((o, i) => (
          <button
            key={i}
            className={`sw ${answered ? markClass(true, i, r.answer, picked) : preview === i ? 'pick' : ''}`}
            style={{ background: toCss(r.bg), color: toCss(o.color) }}
            disabled={answered}
            onClick={() => setPreview(i)}
            aria-label={`文字色 ${label(o.color)}`}
          >
            <SwMark answered={answered} i={i} answer={r.answer} picked={picked} />
            <span className="aa">Aa</span>
          </button>
        ))}
      </div>
      {!answered && (
        <button className="main go" disabled={preview == null} onClick={() => preview != null && onPick(preview, preview === r.answer)}>
          これにする
        </button>
      )}
      {answered && (
        <>
          <Verdict ok={picked === r.answer} />
          <Talk who="towa">
            {r.options[picked].reason}
            {picked !== r.answer && (
              <>
                {' '}
                正解は <b>{label(r.options[r.answer].color)}</b>。
              </>
            )}
          </Talk>
        </>
      )}
    </>
  )
}

function Accent({ round: { r }, picked, onPick }: P<'accent'>) {
  const answered = picked != null
  const [bg, block, side, text] = r.base
  const fill = answered ? toCss(r.options[picked].color) : 'none'
  return (
    <>
      <div className="art">
        <svg viewBox="0 0 300 200" role="img" aria-label="ポスター">
          <rect width="300" height="200" fill={toCss(bg)} />
          <rect x="20" y="20" width="160" height="160" fill={toCss(block)} />
          <rect x="196" y="20" width="84" height="74" fill={toCss(side)} />
          <circle cx="238" cy="140" r="30" fill={fill} stroke={answered ? 'none' : '#777'} strokeWidth="2" strokeDasharray="6 5" />
          <text x="34" y="64" fontSize="22" fontWeight="800" fill={toCss(text)}>
            SUMMER
          </text>
          <text x="34" y="90" fontSize="22" fontWeight="800" fill={toCss(text)}>
            LIVE
          </text>
        </svg>
      </div>
      <p className="q">点線の丸に入れる差し色はどれ？</p>
      <ColorOptions options={r.options.map((o) => o.color)} answer={r.answer} picked={picked} onPick={onPick} />
      {answered && (
        <>
          <Verdict ok={picked === r.answer} />
          <Talk who="towa">
            {r.options[picked].reason}
            {picked !== r.answer && <> {r.options[r.answer].reason}</>}
          </Talk>
        </>
      )}
    </>
  )
}

function Contrast({ round: { r }, picked, onPick }: P<'contrast'>) {
  const answered = picked != null
  const mc = useMark()
  return (
    <>
      <ContrastDemo key={JSON.stringify(r.bg)} bg={r.bg} center={r.center} caption={answered ? '「背景を消す」で同じ色か確かめよう' : undefined} />
      <p className="q">{r.question}</p>
      <div className="choices">
        {r.choices.map((c, i) => (
          <button key={c} className={mc(answered, i, r.answer, picked)} disabled={answered} onClick={() => onPick(i, i === r.answer)}>
            <span>{c}</span>
            <Mark answered={answered} i={i} answer={r.answer} picked={picked} />
          </button>
        ))}
      </div>
      {answered && (
        <>
          <Verdict ok={picked === r.answer} />
          <Talk who="towa">{r.explain}</Talk>
        </>
      )}
    </>
  )
}

function ToneName({ round: { r }, picked, onPick }: P<'toneName'>) {
  const answered = picked != null
  const mc = useMark()
  return (
    <>
      <div className="big-sw" style={{ background: toCss(r.color) }} />
      <p className="q">この色のトーンはどれ？</p>
      <div className="choices">
        {r.choices.map((t, i) => (
          <button key={t} className={mc(answered, i, r.answer, picked)} disabled={answered} onClick={() => onPick(i, i === r.answer)}>
            <span>{toneLabel(t)}</span>
            <Mark answered={answered} i={i} answer={r.answer} picked={picked} />
          </button>
        ))}
      </div>
      {answered && (
        <>
          <Verdict ok={picked === r.answer} />
          <Talk who="towa">
            この色は <b>{label(r.color)}</b>。色は画面用の近似なので、トーン図の位置と合わせて覚えよう。
          </Talk>
        </>
      )}
    </>
  )
}

const CLASS_HINT: Record<(typeof CLASSES)[number], string> = {
  純色: 'その色相でいちばん鮮やかな色（v）。',
  明清色: '純色に白を混ぜた、澄んだ明るい色（b・lt・p）。',
  暗清色: '純色に黒を混ぜた、澄んだ暗い色（dp・dk・dkg）。',
  中間色: '純色に灰色を混ぜた、にごった色（s・sf・d・ltg・g）。濁色ともいう。',
  無彩色: '白・灰色・黒。色みがなく、明度だけを持つ。',
}

function Classify({ round: { r }, picked, onPick }: P<'classify'>) {
  const answered = picked != null
  const mc = useMark()
  return (
    <>
      <div className="big-sw" style={{ background: toCss(r.color) }} />
      <p className="q">この色はどの仲間？</p>
      <div className="choices">
        {CLASSES.map((c, i) => (
          <button key={c} className={mc(answered, i, r.answer, picked)} disabled={answered} onClick={() => onPick(i, i === r.answer)}>
            <span>{c}</span>
            <Mark answered={answered} i={i} answer={r.answer} picked={picked} />
          </button>
        ))}
      </div>
      {answered && (
        <>
          <Verdict ok={picked === r.answer} />
          <Talk who="towa">
            この色は <b>{label(r.color)}</b>。<b>{CLASSES[r.answer]}</b>は、{CLASS_HINT[CLASSES[r.answer]]}
          </Talk>
        </>
      )}
    </>
  )
}

function HueName({ round: { r }, picked, onPick }: P<'hueName'>) {
  const answered = picked != null
  const mc = useMark()
  return (
    <>
      <div className="big-sw" style={{ background: toCss(r.color) }} />
      <p className="q">この色（ビビッドトーン）の色相はどれ？</p>
      <div className="choices">
        {r.choices.map((h, i) => (
          <button key={h} className={mc(answered, i, r.answer, picked)} disabled={answered} onClick={() => onPick(i, i === r.answer)}>
            <span>{hueLabel(h)}</span>
            <Mark answered={answered} i={i} answer={r.answer} picked={picked} />
          </button>
        ))}
      </div>
      {answered && (
        <>
          <Verdict ok={picked === r.answer} />
          <Talk who="towa">
            正解は <b>{hueLabel(r.hue)}</b>。PCCSの色相環では、2:R（赤）・8:Y（黄）・12:G（緑）・18:B（青）を目じるしにすると位置がつかみやすい。
          </Talk>
        </>
      )}
    </>
  )
}

/** 文字の選択肢（共通） */
function TextChoices({ items, answer, picked, onPick }: { items: React.ReactNode[]; answer: number; picked: number | null; onPick: (i: number, ok: boolean) => void }) {
  const answered = picked != null
  const mc = useMark()
  return (
    <div className="choices">
      {items.map((it, i) => (
        <button key={i} className={mc(answered, i, answer, picked)} disabled={answered} onClick={() => onPick(i, i === answer)}>
          <span>{it}</span>
          <Mark answered={answered} i={i} answer={answer} picked={picked} />
        </button>
      ))}
    </div>
  )
}

const Dot = ({ hex, size = 14 }: { hex: string; size?: number }) => (
  <i style={{ display: 'inline-block', width: size, height: size, borderRadius: '50%', background: hex, border: '1px solid #0002', verticalAlign: 'middle', marginRight: 6 }} />
)

function Mix({ round: { r }, picked, onPick }: P<'mix'>) {
  const answered = picked != null
  const add = r.mode === 'add'
  const out = MIX_COLORS[r.choices[r.answer]]
  return (
    <>
      <div className="card center" style={{ background: add ? '#1b1b1d' : '#ffffff', color: add ? '#fff' : undefined }}>
        <p className="small" style={{ margin: '0 0 8px' }}>{add ? '加法混色（色光を重ねる）' : '減法混色（色料・フィルターを重ねる）'}</p>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {r.inputs.map((k, i) => (
            <span key={k}>
              {i > 0 && <b style={{ marginRight: 8 }}>＋</b>}
              <Dot hex={MIX_COLORS[k].hex} size={36} />
              <span className="small">{MIX_COLORS[k].name}</span>
            </span>
          ))}
          <b>＝ ？</b>
        </div>
      </div>
      <p className="q">{add ? '光を重ねると何色になる？' : 'インクを重ねると何色になる？'}</p>
      <TextChoices
        items={r.choices.map((k) => (
          <>
            <Dot hex={MIX_COLORS[k].hex} />
            {MIX_COLORS[k].name}
          </>
        ))}
        answer={r.answer}
        picked={picked}
        onPick={onPick}
      />
      {answered && (
        <>
          <Verdict ok={picked === r.answer} />
          <Talk who="towa">
            {add
              ? `光は重ねるほど明るくなる（加法混色）。R＋G＝Y、G＋B＝C、B＋R＝M、3色で白。だから答えは${out.name}。`
              : `インクは重ねるほど暗くなる（減法混色）。C＋M＝B、M＋Y＝R、Y＋C＝G、3色で黒に近い色。だから答えは${out.name === '黒' ? '黒（に近い色）' : out.name}。`}
          </Talk>
        </>
      )}
    </>
  )
}

function HueScheme({ round: { r }, picked, onPick }: P<'hueScheme'>) {
  const answered = picked != null
  const ha = r.a.kind === 'c' ? r.a.hue : 0
  const hb = r.b.kind === 'c' ? r.b.hue : 0
  return (
    <>
      <div className="grid2">
        {[r.a, r.b].map((c, i) => (
          <div key={i} className="center">
            <div className="big-sw" style={{ background: toCss(c), height: 90, margin: 0 }} />
            <span className="small">{hueLabel(i ? hb : ha)}</span>
          </div>
        ))}
      </div>
      <p className="q">この2色の配色の名前は？</p>
      <TextChoices items={[...HUE_SCHEMES]} answer={r.answer} picked={picked} onPick={onPick} />
      {answered && (
        <>
          <Verdict ok={picked === r.answer} />
          <Talk who="towa">
            {ha}番と{hb}番の色相差は <b>{r.diff}</b>。色相差0＝同一、1＝隣接、2〜3＝類似、4〜7＝中差、8〜10＝対照、11〜12＝補色。だから <b>{HUE_SCHEMES[r.answer]}</b>。
          </Talk>
        </>
      )}
    </>
  )
}

function WarmCool({ round: { r }, picked, onPick }: P<'warmCool'>) {
  const answered = picked != null
  return (
    <>
      <div className="big-sw" style={{ background: toCss(r.color) }} />
      <p className="q">この色は暖色・寒色・中性色のどれ？</p>
      <TextChoices items={[...WARM_COOL]} answer={r.answer} picked={picked} onPick={onPick} />
      {answered && (
        <>
          <Verdict ok={picked === r.answer} />
          <Talk who="towa">
            この色は <b>{label(r.color)}</b>。PCCSの色相番号で1〜8（赤〜黄）が暖色、13〜19（青緑〜青）が寒色、それ以外（黄緑・緑・紫・赤紫）が中性色。トーンが変わっても、色相で分ける。
          </Talk>
        </>
      )}
    </>
  )
}

function Afterimage({ round: { r }, picked, onPick }: P<'afterimage'>) {
  const answered = picked != null
  const right = r.choices[r.answer]
  return (
    <>
      <div className="big-sw" style={{ background: toCss(r.color) }} />
      <p className="q">この色をしばらく見つめてから白い紙を見ると、どんな色みが見える？</p>
      <ColorOptions options={r.choices} answer={r.answer} picked={picked} onPick={onPick} />
      {answered && (
        <>
          <Verdict ok={picked === r.answer} />
          <Talk who="towa">
            見つめた色の<b>心理補色</b>の色みが残って見える（補色残像）。PCCSの色相環では向かい側の色で、この場合は <b>{right.kind === 'c' ? hueLabel(right.hue) : ''}</b>。
          </Talk>
        </>
      )}
    </>
  )
}
