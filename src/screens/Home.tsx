import { chrom, HUES } from '../color/pccs'
import { Swatches, Talk } from '../components/ui'
import { CHAPTERS, findUnit } from '../content'
import { href } from '../router'
import { useProgress } from '../state/progress'

export function Home() {
  const p = useProgress()
  return (
    <>
      <h2 className="title">いろどり工房</h2>
      <p className="sub">色を使って、色を学ぶ。解説を読んで、確認テストを解いて、依頼をこなして覚える。</p>
      <Swatches colors={HUES.filter((h) => h.no % 2 === 0).map((h) => chrom(h.no, 'v'))} />
      <Talk who="towa">ようこそ、いろどり工房へ。ここは看板やポスターの色を決める小さな工房さ。読むだけじゃなく、手を動かして覚えていこう。</Talk>

      <h3>もくじ</h3>
      {CHAPTERS.map((ch) => (
        <section key={ch.id} className="chapter">
          <div className="ch-head">
            <span className="ch-id">{ch.id}</span>
            <span>{ch.title}</span>
          </div>
          {ch.units.length === 0 ? (
            <p className="sub small">{ch.note ?? '準備中'}</p>
          ) : (
            ch.units.map((id) => {
              const u = findUnit(id)!
              const stars = u.games.reduce((s, g) => s + (p.stars[g.id] ?? 0), 0)
              return (
                <a key={id} className="stage" href={href({ name: 'unit', unit: id })}>
                  <span className="t">
                    <span className="n">{u.title}</span>
                    <br />
                    <span className="sub small">
                      {u.grade}級 ・ 星 {stars}/{u.games.length * 3}
                    </span>
                  </span>
                  <span aria-hidden>→</span>
                </a>
              )
            })
          )}
        </section>
      ))}
      <p className="fine">
        色は画面表示用の近似です。色彩検定の対策に使う場合、細かい定義は手元のテキストでも確認してください。
        このアプリは色彩検定の公式教材ではありません。
      </p>
    </>
  )
}
