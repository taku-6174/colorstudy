import { Fragment, type CSSProperties, type ReactNode } from 'react'
import { ACH_IDS, ACHROMATIC, chrom, HUES, lightness, notation, sameColor, TONE_IDS, TONES, toCss, ach, type PColor } from '../color/pccs'
import type { PersonId } from '../content/types'
import { href, type Route } from '../router'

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

export function TopBar({ title, back, right }: { title: string; back?: Route; right?: ReactNode }) {
  return (
    <div className="top">
      {back && (
        <a className="btn" href={href(back)} aria-label="もどる">
          ←
        </a>
      )}
      <h1>{title}</h1>
      {right ?? (
        <a className="btn" href={href({ name: 'notes' })}>
          ノート
        </a>
      )}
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
