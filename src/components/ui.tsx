import { createContext, Fragment, useContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { ACH_IDS, ACHROMATIC, chrom, HUES, lightness, notation, sameColor, TONE_IDS, TONES, toCss, ach, type PColor } from '../color/pccs'
import type { PersonId } from '../content/types'
import { backTo, canGoBack, href, type Route, type Tab } from '../router'

/** "**太字**" を <b> にするだけの小さな整形 */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return (
    <>
      {parts.map((p, i) => (i % 2 ? <b key={i}>{p}</b> : <Fragment key={i}>{p}</Fragment>))}
    </>
  )
}

/** たくとさんの内容チェック用の印。リリース前に VITE_HIDE_REVIEW=1 で消せる */
export function Review({ note }: { note?: string }) {
  if (!note || import.meta.env.VITE_HIDE_REVIEW === '1') return null
  return (
    <p className="review">
      <span>要確認</span>
      {note}
    </p>
  )
}

export function TopBar({ title, back, right, small }: { title: string; back?: Route; right?: ReactNode; small?: boolean }) {
  return (
    <div className={`top${small ? ' small' : ''}`}>
      {back && (
        <a
          className="btn back"
          href={href(back)}
          aria-label="もどる"
          onClick={(e) => {
            // 直前に見ていた画面へもどる。前の画面がない（URLを直接開いた）ときは決まった画面へ
            if (canGoBack()) {
              e.preventDefault()
              history.back()
            }
          }}
        >
          ←
        </a>
      )}
      <h1>{title}</h1>
      {right}
    </div>
  )
}

const PEOPLE: Record<PersonId, { face: string; color: string; name: string }> = {
  towa: { face: 'ト', color: '#3d3d42', name: '工房の親方 トワ' },
  shop: { face: '商', color: '#b5562e', name: '商店街の会長' },
  cafe: { face: '店', color: '#5b7a4a', name: '喫茶こもれび 店主' },
  school: { face: '学', color: '#3f5f99', name: 'デザイン学校の生徒' },
}

export function Talk({ who, children }: { who: PersonId; children: ReactNode }) {
  const p = PEOPLE[who]
  return (
    <div className="talk">
      <div className="face" style={{ background: p.color }} aria-hidden>
        {p.face}
      </div>
      <div className="bubble">
        <span className="who">{p.name}</span>
        {children}
      </div>
    </div>
  )
}

export const textOn = (c: PColor) => (lightness(c) > 60 ? '#222' : '#fff')

export function Swatches({ colors, caption, showNotation }: { colors: PColor[]; caption?: string; showNotation?: boolean }) {
  return (
    <figure className="swatches">
      <div className="row-sw">
        {colors.map((c, i) => (
          <div key={i} className="sw-cell" style={{ background: toCss(c), color: textOn(c) }} title={notation(c)}>
            {showNotation && notation(c)}
          </div>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

export const starText = (n: number) => '★'.repeat(n) + '☆'.repeat(3 - n)

/** 24色相の切りかえボタン */
export function HuePicker({ hue, onPick }: { hue: number; onPick: (h: number) => void }) {
  return (
    <div className="hues" role="group" aria-label="色相">
      {HUES.map((h) => (
        <button
          key={h.no}
          className={hue === h.no ? 'on' : ''}
          style={{ background: toCss(chrom(h.no, 'v')) }}
          onClick={() => onPick(h.no)}
          aria-label={`${h.no} ${h.name}`}
          aria-pressed={hue === h.no}
        >
          {h.no}
        </button>
      ))}
    </div>
  )
}

/** トーン図（左に無彩色、右に12トーン）。selected と onPick を渡すと色を選べる */
export function ToneMap({ hue, selected, onPick }: { hue: number; selected?: PColor; onPick?: (c: PColor) => void }) {
  const cell = (c: PColor, text: string, style?: CSSProperties) => {
    const on = selected && sameColor(selected, c)
    const common = { background: toCss(c), color: textOn(c), ...style }
    return onPick ? (
      <button key={text} className={on ? 'on' : ''} style={common} onClick={() => onPick(c)} aria-pressed={!!on}>
        {text}
      </button>
    ) : (
      <div key={text} className="cell" style={common}>
        {text}
      </div>
    )
  }
  return (
    <div>
      <div className="tmap">
        <div className="ach">
          {ACH_IDS.map((id) => cell(ach(id), id))}
        </div>
        <div className="tg">
          {TONE_IDS.map((t) => cell(chrom(hue, t), t, { gridColumn: TONES[t].col, gridRow: `${TONES[t].row} / span 2` }))}
        </div>
      </div>
      <div className="axis">
        <span>← くすんだ</span>
        <span>鮮やか →</span>
      </div>
      <p className="sub small">上ほど明るく、下ほど暗い。{ACHROMATIC.W.name}〜{ACHROMATIC.Bk.name}は無彩色。</p>
    </div>
  )
}

/** 小さな色見本の列（16進の色） */
export function MiniSw({ colors }: { colors: string[] }) {
  return (
    <div className="mini-sw" aria-hidden>
      {colors.map((c, i) => (
        <i key={i} style={{ background: c }} />
      ))}
    </div>
  )
}

/** 切りかえボタンの並び */
export function Seg<T extends string | number>({
  items,
  value,
  onPick,
  label,
}: {
  items: [T, string, boolean?][]
  value: T
  onPick: (v: T) => void
  label: string
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {items.map(([v, t, dim]) => (
        <button key={String(v)} className={`${v === value ? 'on' : ''}${dim ? ' dim' : ''}`} aria-pressed={v === value} onClick={() => onPick(v)}>
          {t}
        </button>
      ))}
    </div>
  )
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button role="switch" aria-checked={on} aria-label={label} className={`switch${on ? ' on' : ''}`} onClick={() => onChange(!on)} />
}

/** 正解・不正解を、色だけでなく記号と文字でも出す */
export function Verdict({ ok, children }: { ok: boolean; children?: ReactNode }) {
  return (
    <p className={`verdict ${ok ? 'ok' : 'ng'}`}>
      <b aria-hidden>{ok ? '○' : '×'}</b>
      {ok ? '正解' : 'ちがう'}
      {children}
    </p>
  )
}
export const markClass = (answered: boolean, i: number, answer: number, picked: number | null) =>
  answered ? (i === answer ? 'ok' : i === picked ? 'ng' : '') : ''
/**
 * 選んでから「回答する」で確定する仕組み（本人希望 12-06: 1回目のタップで判定しない）。
 * key（問題そのもの）が変わると選択は自動で消える。
 */
export function useSel<T>(key: T) {
  const [s, setS] = useState<{ k: T; i: number } | null>(null)
  const sel = s && s.k === key ? s.i : null
  return [sel, (i: number) => setS({ k: key, i })] as const
}
export const SelCtx = createContext<number | null>(null)
/** markClass に「選択中（pick）」を足したもの。SelCtx の中で使う */
export function useMark() {
  const sel = useContext(SelCtx)
  return (answered: boolean, i: number, answer: number, picked: number | null) =>
    answered ? markClass(answered, i, answer, picked) : i === sel ? 'pick' : ''
}
export function AnswerButton({ sel, onAnswer }: { sel: number | null; onAnswer: (i: number) => void }) {
  return (
    <button className="main go" disabled={sel == null} onClick={() => sel != null && onAnswer(sel)}>
      回答する
    </button>
  )
}
export function Mark({ answered, i, answer, picked }: { answered: boolean; i: number; answer: number; picked: number | null }) {
  if (!answered) return null
  if (i === answer) return <span className="mark ok">○ 正解</span>
  if (i === picked) return <span className="mark ng">× ちがう</span>
  return null
}
/** 色の選択肢の上に出す ○ × */
export function SwMark({ answered, i, answer, picked }: { answered: boolean; i: number; answer: number; picked: number | null }) {
  if (!answered) return null
  if (i === answer) return <span className="tag-ok" aria-label="正解">○</span>
  if (i === picked) return <span className="tag-ng" aria-label="ちがう">×</span>
  return null
}

/** 左右に同じ色を置き、背景だけ変える図。「背景を消す」で同じ色と確かめられる */
export function ContrastDemo({ bg, center, caption }: { bg: [PColor, PColor]; center: PColor; caption?: string }) {
  const [plain, setPlain] = useState(false)
  return (
    <figure className="swatches" style={{ margin: '8px 0 14px' }}>
      <div className="demo">
        {bg.map((b, i) => (
          <div key={i} style={{ background: plain ? '#9a9a9a' : toCss(b) }}>
            <i style={{ background: toCss(center) }} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        {caption ? <figcaption>{caption}</figcaption> : <span />}
        <button onClick={() => setPlain(!plain)} style={{ minHeight: 36, fontSize: 13 }}>
          {plain ? '背景をもどす' : '背景を消す'}
        </button>
      </div>
    </figure>
  )
}

/** 同じ地色に細い線を重ねる図（同化） */
export function AssimDemo({ base, lines, caption }: { base: PColor; lines: [PColor, PColor]; caption?: string }) {
  return (
    <figure className="swatches">
      <div className="demo">
        {lines.map((l, i) => (
          <div
            key={i}
            style={{ background: `repeating-linear-gradient(90deg, ${toCss(l)} 0 2px, ${toCss(base)} 2px 9px)` }}
          />
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

/** 確認を1回はさむダイアログ */
export function Confirm({
  title,
  body,
  ok,
  danger,
  onOk,
  onCancel,
}: {
  title: string
  body: ReactNode
  ok: string
  danger?: boolean
  onOk: () => void
  onCancel: () => void
}) {
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={title} onClick={onCancel}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        <div className="sub">{body}</div>
        <div className="row">
          <button onClick={onCancel}>やめる</button>
          <button className={danger ? 'main danger' : 'main'} style={danger ? { background: 'var(--ng)', color: '#fff' } : undefined} onClick={onOk}>
            {ok}
          </button>
        </div>
      </div>
    </div>
  )
}

/** 数秒で消えるお知らせ */
export function useToast(): [ReactNode, (t: string) => void] {
  const [text, setText] = useState<string | null>(null)
  useEffect(() => {
    if (!text) return
    const id = setTimeout(() => setText(null), 2200)
    return () => clearTimeout(id)
  }, [text])
  return [text ? <div className="toast" role="status">{text}</div> : null, setText]
}

const ICO: Record<Tab, ReactNode> = {
  learn: (
    <>
      <path d="M3 5.5h6a3 3 0 0 1 3 3V20a2.5 2.5 0 0 0-2.5-2.5H3z" />
      <path d="M21 5.5h-6a3 3 0 0 0-3 3V20a2.5 2.5 0 0 1 2.5-2.5H21z" />
    </>
  ),
  practice: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  zukan: (
    <>
      <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 1.9-1 1.4-2-.6-1.2.2-2.5 1.6-2.5h2a3.5 3.5 0 0 0 3.5-3.5c0-5-3.8-9-8.5-9z" />
      <circle cx="7.5" cy="11" r="1.2" />
      <circle cx="10.5" cy="7.2" r="1.2" />
      <circle cx="15" cy="7.8" r="1.2" />
    </>
  ),
  notes: (
    <>
      <rect x="5" y="3.5" width="14" height="17" rx="2.5" />
      <path d="M9 8.5h6M9 12h6M9 15.5h4" />
    </>
  ),
  settings: (
    <>
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </>
  ),
}
const TABS: [Tab, string, Route][] = [
  ['learn', '授業', { name: 'learn' }],
  ['practice', '実践', { name: 'practice' }],
  ['zukan', '色図鑑', { name: 'zukan' }],
  ['notes', 'ノート', { name: 'notes', tab: 'terms' }],
  ['settings', '設定', { name: 'settings' }],
]
export function TabBar({ on }: { on: Tab }) {
  return (
    <nav className="tabbar" aria-label="メニュー">
      {TABS.map(([id, t, r]) => (
        <a key={id} href={href(r)} className={id === on ? 'on' : ''} aria-current={id === on ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden>
            {ICO[id]}
          </svg>
          {t}
        </a>
      ))}
    </nav>
  )
}

/** 上の階層の画面にもどるリンク（履歴をさかのぼるので、そのあと「←」で正しい画面にもどれる） */
export function UpLink({ to, className = 'btn', children }: { to: Route; className?: string; children: ReactNode }) {
  return (
    <a
      className={className}
      href={href(to)}
      onClick={(e) => {
        e.preventDefault()
        backTo(to)
      }}
    >
      {children}
    </a>
  )
}
