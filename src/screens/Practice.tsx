import { useState } from 'react'
import { chrom, toCss } from '../color/pccs'
import { MiniSw, Seg, TabBar, TopBar } from '../components/ui'
import { ROUND_INFO, type RoundKind, type Theme } from '../game/rounds'
import { href } from '../router'
import { useProgress } from '../state/progress'

export const THEMES: Record<Theme, { title: string; sub: string; kinds: RoundKind[] }> = {
  design: { title: '配色をつくる', sub: '旗・文字色・差し色・看板', kinds: ['garland', 'text', 'accent'] },
  eye: { title: '色を見る目', sub: '間違い探し・トーン当て・仲間分け・色相当て・対比', kinds: ['odd', 'toneName', 'classify', 'hueName', 'contrast'] },
}
export const LEVELS: [number, string][] = [
  [0, 'やさしい'],
  [1, 'ふつう'],
  [2, 'むずかしい'],
]

/** 実践タブのトップ: テーマのカードだけを並べる */
export function Practice() {
  const p = useProgress()
  const best = (k: string) => (p.best[k] ? `最高 ${p.best[k]}${k === 'hex' ? '点' : '問'}` : '')
  const card = (to: string, title: string, sub: string, colors: string[], rec: string) => (
    <a className="card" href={to} style={{ padding: '16px 18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <b style={{ fontSize: 17 }}>{title}</b>
        <span className="sub small">{rec}</span>
      </div>
      <span className="sub small">{sub}</span>
      <MiniSw colors={colors} />
    </a>
  )
  return (
    <>
      <TopBar title="実践" />
      <p className="sub">検定を受けない人も。ゲーム感覚で、色と配色を手で覚える。</p>
      {card(href({ name: 'theme', theme: 'design' }), THEMES.design.title, THEMES.design.sub, [toCss(chrom(12, 'dk')), toCss(chrom(12, 'ltg')), toCss(chrom(12, 'p')), toCss(chrom(8, 'v'))], best('endless:design:mix'))}
      {card(href({ name: 'theme', theme: 'eye' }), THEMES.eye.title, THEMES.eye.sub, [2, 8, 14, 20].map((h, i) => toCss(chrom(h, i === 2 ? 'd' : 'sf'))), best('endless:eye:mix'))}
      {card(href({ name: 'labs' }), 'ラボ', '色相環・トーン図・混色・照明・マンセル・見え方', [2, 8, 14, 20].map((h) => toCss(chrom(h, 'v'))), '')}
      {card(href({ name: 'hex' }), '色あて（難易度MAX）', 'カラーコード・RGB・CMYK', ['#3a7fb8', '#c0504d', '#9bbb59', '#f2c314'], best('hex'))}
      <TabBar on="practice" />
    </>
  )
}

/** テーマの画面: エンドレスと、種類を選んで練習 */
export function ThemePage({ theme }: { theme: string }) {
  const t = (theme === 'eye' ? 'eye' : 'design') as Theme
  const info = THEMES[t]
  const p = useProgress()
  const [level, setLevel] = useState(1)
  return (
    <>
      <TopBar title={info.title} back={{ name: 'practice' }} />
      <a className="card dark" href={href({ name: 'endless', theme: t, level })}>
        <b style={{ fontSize: 17 }}>エンドレス</b>
        <br />
        <span className="sub small">種類をまぜて、毎回ちがう問題が次々に出る。3回まちがえたら終わり。</span>
        <div className="small" style={{ marginTop: 4, opacity: 0.8 }}>
          最高 {p.best[`endless:${t}:mix`] ?? 0}問
        </div>
      </a>
      <h3>むずかしさ</h3>
      <Seg label="むずかしさ" value={level} onPick={setLevel} items={LEVELS} />
      <h3>種類を選んで練習</h3>
      {info.kinds.map((k) => (
        <a key={k} className="stage" href={href({ name: 'endless', theme: t, kind: k, level })}>
          <span className="t">
            <span className="n">{ROUND_INFO[k].title}</span>
            <br />
            <span className="sub small">{ROUND_INFO[k].sub}</span>
          </span>
          <span className="badge">{p.best[`endless:${t}:${k}`] ? `最高 ${p.best[`endless:${t}:${k}`]}問` : ''}</span>
        </a>
      ))}
      {t === 'design' && (
        <a className="stage" href={href({ name: 'game', unit: 'tone', stage: 'tone-sign' })}>
          <span className="t">
            <span className="n">看板を全部決める</span>
            <br />
            <span className="sub small">背景・文字・縁取り（喫茶こもれび）</span>
          </span>
          <span className="badge">全部決める</span>
        </a>
      )}
      <p className="fine">問題の色は毎回ランダムに作っています。</p>
    </>
  )
}
