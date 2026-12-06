import { starText, Talk, TopBar } from '../components/ui'
import { findUnit, same3Of, whereIs } from '../content'
import { doneIn3, quizTotal } from '../content/progressCalc'
import type { Unit } from '../content/types'
import { href } from '../router'
import { useProgress } from '../state/progress'

/** パートのハブ: 解説・確認テスト・依頼へ分かれる */
export function UnitPage({ unit }: { unit: Unit }) {
  const p = useProgress()
  const total = quizTotal(unit)
  const best = p.quizBest[unit.id]
  const w = whereIs(unit.id)
  const pickGames = unit.games.filter((g) => g.type !== 'freeDesign')
  const fullGames = unit.games.filter((g) => g.type === 'freeDesign')
  const pack = `${unit.grade}級パック`
  let n = 0
  const game = (g: Unit['games'][number]) => (
    <a key={g.id} className="stage" href={href({ name: 'game', unit: unit.id, stage: g.id })}>
      <span className="num">{++n}</span>
      <span className="t">
        <span className="n">{g.title}</span>
        <br />
        <span className="sub small">{g.summary}</span>
      </span>
      <span className="stars">{starText(p.stars[g.id] ?? 0)}</span>
    </a>
  )
  return (
    <>
      <TopBar title={unit.title} back={w ? { name: 'chapter', grade: w.grade, ch: w.ch.no } : { name: 'learn' }} />
      <p className="sub small">
        {unit.grade}級{w ? ` ・ ${w.ch.title}` : ''} ― {unit.summary}
      </p>
      <SameAs3 unit={unit} />
      <Talk who="towa">解説をざっと読んで、確認テストで手ごたえを見て、それから依頼に挑戦しよう。順番は自由だよ。</Talk>

      <h3>1. 解説</h3>
      <a className="stage" href={href({ name: 'lesson', unit: unit.id, page: 0 })}>
        <span className="num">本</span>
        <span className="t">
          <span className="n">基本の解説</span>
          <br />
          <span className="sub small">{unit.lesson.length}ページ ・ 無料</span>
        </span>
        <span className="badge">{p.lessonDone[unit.id] ? '読んだ' : ''}</span>
      </a>
      <a className="stage lock" href={href({ name: 'shop' })}>
        <span className="num">鍵</span>
        <span className="t">
          <span className="n">詳しい解説</span>
          <br />
          <span className="sub small">検定に出る細かい所 ・ {pack}</span>
        </span>
        <span className="badge">有料</span>
      </a>

      <h3>2. 確認テスト</h3>
      <a className="stage" href={href({ name: 'quiz', unit: unit.id })}>
        <span className="num">問</span>
        <span className="t">
          <span className="n">確認テスト</span>
          <br />
          <span className="sub small">{total}問</span>
        </span>
        <span className="badge">{best != null ? `最高 ${best}/${total}` : 'まだ'}</span>
      </a>
      <a className="stage lock" href={href({ name: 'shop' })}>
        <span className="num">鍵</span>
        <span className="t">
          <span className="n">追加の確認テスト</span>
          <br />
          <span className="sub small">{pack}</span>
        </span>
        <span className="badge">有料</span>
      </a>

      {pickGames.length > 0 && <h3>3. 依頼（1か所だけ選ぶ）</h3>}
      {pickGames.map(game)}
      {fullGames.length > 0 && <h3>4. 依頼（全部決める）</h3>}
      {fullGames.map(game)}
    </>
  )
}

/** 2級の「3級と同じ内容」のパートで、スキップできることを知らせる */
function SameAs3({ unit }: { unit: Unit }) {
  const p = useProgress()
  const s3 = same3Of(unit.id)
  const u3 = s3 ? findUnit(s3) : undefined
  if (!s3 || !u3) return null
  const done = doneIn3(s3, p)
  const w = whereIs(unit.id)
  const parts = w?.ch.parts ?? []
  const i = parts.findIndex((x) => x.unit === unit.id)
  const next = parts.slice(i + 1).find((x) => x.unit)
  return (
    <div className="card">
      <b>3級と同じ内容</b>
      <p className="sub small" style={{ margin: '2px 0 8px' }}>
        {done
          ? `3級の「${u3.title}」で学習済みなので、このパートはスキップできます（進み具合も済みとして数えます）。`
          : `3級の「${u3.title}」と同じ内容です。3級で解説を読み、確認テストで6割以上とれていれば、スキップできるようになります。`}
      </p>
      {done && w && (
        <a className="btn main" href={next?.unit ? href({ name: 'unit', unit: next.unit }) : href({ name: 'chapter', grade: w.grade, ch: w.ch.no })}>
          スキップして{next?.unit ? '次のパートへ' : '単元にもどる'}
        </a>
      )}
    </div>
  )
}
