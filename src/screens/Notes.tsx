import { Review, TopBar } from '../components/ui'
import { UNITS } from '../content'
import { useProgress } from '../state/progress'

export function Notes() {
  const p = useProgress()
  return (
    <>
      <TopBar title="用語ノート" back={{ name: 'home' }} right={<span />} />
      <p className="sub">確認テストや依頼で出会った用語が書き込まれていく。</p>
      {UNITS.map((u) => {
        const ids = Object.keys(u.terms)
        const got = ids.filter((id) => p.notes[`${u.id}:${id}`]).length
        return (
          <section key={u.id}>
            <h3>
              {u.title}（{got}/{ids.length}）
            </h3>
            {ids.map((id) => {
              const t = u.terms[id]
              return p.notes[`${u.id}:${id}`] ? (
                <div key={id} className="note">
                  <b>{t.title}</b>
                  {t.body}
                  <Review note={t.review} />
                </div>
              ) : (
                <div key={id} className="note lock">
                  <b>？？？</b>テストや依頼をこなすと書き込まれる
                </div>
              )
            })}
          </section>
        )
      })}
    </>
  )
}
