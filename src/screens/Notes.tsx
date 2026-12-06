import { useState } from 'react'
import { Confirm, MiniSw, Review, Seg, TabBar, TopBar } from '../components/ui'
import { UNITS } from '../content'
import { href, replaceRoute, type NotesTab } from '../router'
import { GRADUATE, progress, useProgress, type ReviewItem } from '../state/progress'

/** ノート: 用語・復習・配色 の3つを切りかえる */
export function Notes({ tab }: { tab: NotesTab }) {
  const p = useProgress()
  return (
    <>
      <TopBar title="ノート" />
      <Seg
        label="ノートの種類"
        value={tab}
        onPick={(t) => replaceRoute({ name: 'notes', tab: t })}
        items={[
          ['terms', '用語'],
          ['review', `復習${Object.keys(p.review).length ? ` ${Object.keys(p.review).length}` : ''}`],
          ['palette', '配色'],
        ]}
      />
      {tab === 'terms' && <Terms />}
      {tab === 'review' && <ReviewList />}
      {tab === 'palette' && <Palettes />}
      <TabBar on="notes" />
    </>
  )
}

function Terms() {
  const p = useProgress()
  const [q, setQ] = useState('')
  const total = UNITS.reduce((s, u) => s + Object.keys(u.terms).length, 0)
  const got = Object.keys(p.notes).length
  return (
    <>
      <input type="search" placeholder="用語をさがす" value={q} onChange={(e) => setQ(e.target.value)} aria-label="用語をさがす" />
      <p className="sub small">
        集めた用語 {got} / {total}
      </p>
      {UNITS.map((u) => {
        const ids = Object.keys(u.terms).filter((id) => !q || (p.notes[`${u.id}:${id}`] && (u.terms[id].title + u.terms[id].body).includes(q)))
        if (!ids.length) return null
        // 用語がどの解説ページに出てくるか（太字で書かれている最初のページ）
        const pageOf = (title: string) => {
          const key = title.split(/[・（]/)[0]
          const i = u.lesson.findIndex((lp) => lp.blocks.some((b) => 'text' in b && typeof b.text === 'string' && b.text.includes(`**${key}`)))
          return i < 0 ? 0 : i
        }
        return (
          <section key={u.id}>
            <h3>{u.title}</h3>
            {ids.map((id) => {
              const t = u.terms[id]
              return p.notes[`${u.id}:${id}`] ? (
                <div key={id} className="note">
                  <b>{t.title}</b>
                  <span className="small">{t.body}</span>
                  <Review note={t.review} />
                  <div style={{ marginTop: 4 }}>
                    <a className="tag" href={href({ name: 'lesson', unit: u.id, page: pageOf(t.title) })}>
                      解説で読む →
                    </a>
                  </div>
                </div>
              ) : (
                <div key={id} className="note lock">
                  <b>？？？</b>
                  <span className="small">「{u.title}」の確認テストや依頼で見つかる</span>
                </div>
              )
            })}
          </section>
        )
      })}
    </>
  )
}

const where = (r: ReviewItem) => {
  const ref = r.ref
  if (ref.kind === 'quiz') return UNITS.find((u) => u.id === ref.unit)?.title ?? '確認テスト'
  if (ref.kind === 'colorName') return `色図鑑 ${ref.grade}級`
  return ref.unit ? (UNITS.find((u) => u.id === ref.unit)?.title ?? '実践') : '実践'
}

function ReviewList() {
  const p = useProgress()
  const items = Object.values(p.review)
  if (!items.length)
    return (
      <div className="card sub" style={{ marginTop: 8 }}>
        間違えた問題はまだありません。確認テスト・依頼・色名クイズで間違えると、ここにたまります。
      </div>
    )
  const groups = new Map<string, ReviewItem[]>()
  for (const it of items) groups.set(where(it), [...(groups.get(where(it)) ?? []), it])
  return (
    <>
      <a className="card dark" href={href({ name: 'reviewPlay' })}>
        <b style={{ fontSize: 17 }}>まとめて解き直す</b>
        <br />
        <span className="sub small">
          たまっている問題 {items.length}問 ・ {GRADUATE}回続けて正解で卒業
        </span>
      </a>
      <h3>どこで間違えたか</h3>
      {[...groups].map(([g, its]) => (
        <div key={g} className="stage">
          <span className="t">
            <span className="n">{g}</span>
            <br />
            <span className="sub small">{[...new Set(its.map((i) => (i.label.length > 16 ? `${i.label.slice(0, 16)}…` : i.label)))].slice(0, 2).join(' ／ ')}</span>
          </span>
          <span className="badge">{its.length}問</span>
        </div>
      ))}
    </>
  )
}

function Palettes() {
  const p = useProgress()
  const [del, setDel] = useState<string | null>(null)
  return (
    <>
      <p className="sub small">依頼で作った配色や、写真・コードで調べた色を残す。</p>
      {!p.palettes.length && <div className="card sub">まだありません。看板の依頼や、色図鑑の「配色ノートに保存」から追加できます。</div>}
      {p.palettes.map((x) => (
        <div key={x.id} className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
            <b>{x.name}</b>
            {x.tag && <span className="tag" style={{ margin: 0, background: 'var(--card2)' }}>{x.tag}</span>}
          </div>
          <MiniSw colors={x.colors} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
            <span className="sub small mono">{x.colors.map((c) => c.toUpperCase()).join(' ')}</span>
            <span>
              {x.colors.length >= 2 && (
                <a className="tag" href={href({ name: 'lab', lab: 'cvd', arg: x.colors.map((c) => c.slice(1)).join(',') })}>
                  見え方
                </a>
              )}
              <button className="tag" style={{ minHeight: 0, border: 0 }} onClick={() => setDel(x.id)}>
                消す
              </button>
            </span>
          </div>
          {x.memo && <p className="sub small" style={{ margin: '4px 0 0' }}>{x.memo}</p>}
        </div>
      ))}
      <a className="btn main go" href={href({ name: 'game', unit: 'tone', stage: 'tone-sign' })}>
        ＋ 看板の配色を作る
      </a>
      {del && (
        <Confirm
          title="この配色を消しますか？"
          body="配色ノートから消えます。"
          ok="消す"
          danger
          onCancel={() => setDel(null)}
          onOk={() => {
            progress.removePalette(del)
            setDel(null)
          }}
        />
      )}
    </>
  )
}
