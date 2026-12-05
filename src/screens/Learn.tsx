import { Seg, TabBar, TopBar, useToast } from '../components/ui'
import { findUnit, GRADES, whereIs } from '../content'
import { chapterRate, pct, unitRate } from '../content/progressCalc'
import { href } from '../router'
import { settings, useProgress, useSettings } from '../state/progress'

/** 授業タブのトップ: 級を選んで、単元を並べる */
export function Learn() {
  const p = useProgress()
  const s = useSettings()
  const [toast, show] = useToast()
  const grade = s.grade
  const last = p.lastUnit ? findUnit(p.lastUnit) : undefined
  const lastWhere = last ? whereIs(last.id) : null
  const reviewCount = Object.keys(p.review).length
  return (
    <>
      <TopBar title="授業" />
      <Seg
        label="級"
        value={grade as number}
        onPick={(g) => (g === 1 ? show('1級はあとから追加します') : settings.update({ grade: g as 3 | 2 }))}
        items={[
          [3, '3級'],
          [2, '2級'],
          [1, '1級 準備中', true],
        ]}
      />
      {last && (
        <a className="card" href={href({ name: 'unit', unit: last.id })}>
          <span className="sub small">続きから</span>
          <br />
          <b>
            {lastWhere ? `${lastWhere.ch.title} ・ ` : ''}
            {last.title}
          </b>
          <div className="progressbar">
            <div style={{ width: pct(unitRate(last, p)) }} />
          </div>
        </a>
      )}
      {reviewCount > 0 && (
        <a className="card link" href={href({ name: 'notes', tab: 'review' })}>
          <span>
            <b>復習</b> <span className="sub small">間違えた問題 {reviewCount}問</span>
          </span>
          <span aria-hidden>→</span>
        </a>
      )}
      <h3>{grade}級の単元</h3>
      {GRADES[grade].map((ch) => {
        const r = chapterRate(ch, p)
        return (
          <a key={ch.no} className={`stage${r == null ? ' lock' : ''}`} href={href({ name: 'chapter', grade, ch: ch.no })}>
            <span className="num">{ch.no}</span>
            <span className="t">
              <span className="n">{ch.title}</span>
              <br />
              <span className="sub small">{ch.parts.length}パート</span>
            </span>
            <span className="badge">{r == null ? '準備中' : pct(r)}</span>
          </a>
        )
      })}
      <a className="card link" href={href({ name: 'exam', grade })} style={{ marginTop: 16 }}>
        <span>
          <b>模擬試験</b>
          <br />
          <span className="sub small">{grade}級パック</span>
        </span>
        <span aria-hidden>→</span>
      </a>
      <p className="fine">色は画面表示用の近似です。このアプリは色彩検定の公式教材ではありません。</p>
      {toast}
      <TabBar on="learn" />
    </>
  )
}
