import { starText, Talk, TopBar } from '../components/ui'
import type { Unit } from '../content/types'
import { href } from '../router'
import { useProgress } from '../state/progress'

export function UnitPage({ unit }: { unit: Unit }) {
  const p = useProgress()
  const quizTotal = unit.quiz.length + (unit.quizExtra?.().length ?? 0)
  const best = p.quizBest[unit.id]
  return (
    <>
      <TopBar title={unit.title} back={{ name: 'home' }} />
      <p className="sub">
        {unit.chapters.join('・')} ／ {unit.grade}級 — {unit.summary}
      </p>
      <Talk who="towa">まず解説をざっと読んで、確認テストで手ごたえを見て、それから依頼に挑戦しよう。順番は自由だよ。</Talk>

      <h3>1. 解説</h3>
      <a className="stage" href={href({ name: 'lesson', unit: unit.id, page: 0 })}>
        <span className="num">本</span>
        <span className="t">
          <span className="n">解説を読む</span>
          <br />
          <span className="sub small">{unit.lesson.length}ページ</span>
        </span>
        <span className="badge">{p.lessonDone[unit.id] ? '読んだ' : ''}</span>
      </a>

      <h3>2. 確認テスト</h3>
      <a className="stage" href={href({ name: 'quiz', unit: unit.id })}>
        <span className="num">問</span>
        <span className="t">
          <span className="n">確認テスト</span>
          <br />
          <span className="sub small">{quizTotal}問</span>
        </span>
        <span className="badge">{best != null ? `最高 ${best}/${quizTotal}` : ''}</span>
      </a>

      <h3>3. 依頼</h3>
      {unit.games.map((g, i) => (
        <a key={g.id} className="stage" href={href({ name: 'game', unit: unit.id, stage: g.id })}>
          <span className="num">{i + 1}</span>
          <span className="t">
            <span className="n">{g.title}</span>
            <br />
            <span className="sub small">{g.summary}</span>
          </span>
          <span className="stars">{starText(p.stars[g.id] ?? 0)}</span>
        </a>
      ))}
    </>
  )
}
