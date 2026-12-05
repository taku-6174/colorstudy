import { TopBar } from '../components/ui'
import { findUnit, GRADES } from '../content'
import { chapterRate, pct, unitRate } from '../content/progressCalc'
import { href } from '../router'
import { useProgress } from '../state/progress'

/** 単元の中のパート一覧 */
export function ChapterPage({ grade, ch }: { grade: 3 | 2; ch: number }) {
  const p = useProgress()
  const chapter = GRADES[grade].find((c) => c.no === ch) ?? GRADES[grade][0]
  const r = chapterRate(chapter, p)
  return (
    <>
      <TopBar title={chapter.title} back={{ name: 'learn' }} />
      <p className="sub small">
        {grade}級 ・ {chapter.parts.length}パート{r != null && ` ・ 進み具合 ${pct(r)}`}
      </p>
      {r != null && (
        <div className="progressbar">
          <div style={{ width: pct(r) }} />
        </div>
      )}
      <div style={{ marginTop: 10 }}>
        {chapter.parts.map((part, i) => {
          const u = part.unit ? findUnit(part.unit) : undefined
          const inner = (
            <>
              <span className="num">{i + 1}</span>
              <span className="t">
                <span className="n">{part.title}</span>
                <br />
                <span className="sub small">{u ? `解説 ・ テスト ・ 依頼${u.games.length}` : part.sub}</span>
              </span>
              <span className="badge">{u ? pct(unitRate(u, p)) : '準備中'}</span>
            </>
          )
          return u ? (
            <a key={i} className="stage" href={href({ name: 'unit', unit: u.id })}>
              {inner}
            </a>
          ) : (
            <div key={i} className="stage lock">
              {inner}
            </div>
          )
        })}
      </div>
      <p className="fine">パートの名前は仮です。中身は少しずつ追加します。</p>
    </>
  )
}
