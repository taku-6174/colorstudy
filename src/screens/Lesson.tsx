import { useState } from 'react'
import { HuePicker, Review, Rich, Swatches, ToneMap, TopBar } from '../components/ui'
import type { Block, Unit } from '../content/types'
import { href } from '../router'
import { progress } from '../state/progress'

function LessonBlock({ b }: { b: Block }) {
  const [hue, setHue] = useState(8)
  switch (b.kind) {
    case 'p':
      return (
        <>
          <p>
            <Rich text={b.text} />
          </p>
          <Review note={b.review} />
        </>
      )
    case 'point':
      return (
        <div className="point">
          <p>
            <Rich text={b.text} />
          </p>
          <Review note={b.review} />
        </div>
      )
    case 'swatches':
      return <Swatches colors={b.colors} caption={b.caption} showNotation={b.showNotation} />
    case 'toneMap':
      return (
        <div className="card">
          <HuePicker hue={hue} onPick={setHue} />
          <ToneMap hue={hue} />
          {b.caption && <p className="sub small">{b.caption}</p>}
        </div>
      )
    case 'table':
      return (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {b.head.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((c, j) => (
                      <td key={j}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Review note={b.review} />
        </>
      )
  }
}

export function Lesson({ unit, page }: { unit: Unit; page: number }) {
  const i = Math.min(page, unit.lesson.length - 1)
  const lp = unit.lesson[i]
  const last = i === unit.lesson.length - 1
  return (
    <>
      <TopBar title={`解説 ${i + 1}/${unit.lesson.length}`} back={{ name: 'unit', unit: unit.id }} />
      <div className="progressbar" aria-hidden>
        <div style={{ width: `${((i + 1) / unit.lesson.length) * 100}%` }} />
      </div>
      <h2>{lp.title}</h2>
      {lp.blocks.map((b, k) => (
        <LessonBlock key={`${i}-${k}`} b={b} />
      ))}
      <div className="row">
        {i > 0 && (
          <a className="btn" href={href({ name: 'lesson', unit: unit.id, page: i - 1 })}>
            前へ
          </a>
        )}
        {last ? (
          <a className="btn main" href={href({ name: 'quiz', unit: unit.id })} onClick={() => progress.finishLesson(unit.id)}>
            確認テストへ
          </a>
        ) : (
          <a className="btn main" href={href({ name: 'lesson', unit: unit.id, page: i + 1 })}>
            次へ
          </a>
        )}
      </div>
    </>
  )
}
