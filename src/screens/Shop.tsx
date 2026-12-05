import { Talk, TopBar, useToast } from '../components/ui'
import { href } from '../router'
import { useSettings } from '../state/progress'

const PACKS: { id: string; grade: 3 | 2; items: string[] }[] = [
  { id: 'grade3', grade: 3, items: ['詳しい解説（全単元）', '追加の確認テスト', '模擬試験 3回分と分野別の練習'] },
  { id: 'grade2', grade: 2, items: ['2級の単元の詳しい解説', '追加の確認テスト', '模擬試験 3回分と分野別の練習'] },
]

/** 検定パックの購入（今は仮。アプリ版でストアの課金につなぐ） */
export function Shop() {
  const s = useSettings()
  const [toast, show] = useToast()
  return (
    <>
      <TopBar title="検定パック" back={{ name: 'learn' }} />
      <p className="sub">ゲームと基本の解説は無料。検定対策だけ、級ごとに買い切り。月額はかかりません。</p>
      {PACKS.map((p) => (
        <div key={p.id} className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <b>{p.grade}級パック</b>
            {s.owned[p.id] && <span className="tag on" style={{ margin: 0 }}>お試し中</span>}
          </div>
          <ul className="small" style={{ margin: '6px 0 10px', paddingLeft: '1.2em' }}>
            {p.items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span className="sub small">価格は未定</span>
            <button className="main" onClick={() => show('購入はアプリ版でできるようになります')}>
              購入する
            </button>
          </div>
        </div>
      ))}
      <button className="go" onClick={() => show('購入の記録はまだありません')}>
        購入を復元
      </button>
      <p className="fine">このアプリは色彩検定の公式教材ではありません。</p>
      {toast}
    </>
  )
}

/** 模擬試験のトップ（中身は準備中） */
export function Exam({ grade }: { grade: 3 | 2 }) {
  return (
    <>
      <TopBar title={`模擬試験 ${grade}級`} back={{ name: 'learn' }} />
      <div className="card">
        <b>{grade}級パック</b>
        <p className="sub small" style={{ margin: 0 }}>
          本番に近い問題数と時間で解き、分野ごとの出来を見る。
        </p>
      </div>
      {[1, 2, 3].map((n) => (
        <div key={n} className="stage lock">
          <span className="num">{n}</span>
          <span className="t">
            <span className="n">模擬試験 第{n}回</span>
            <br />
            <span className="sub small">問題を準備中</span>
          </span>
        </div>
      ))}
      <Talk who="towa">模擬試験の問題は、単元がそろってから作るよ。それまでは、確認テストと「ノート → 復習」で力をつけておこう。</Talk>
      <a className="btn go" href={href({ name: 'shop' })}>
        パックの中身を見る
      </a>
    </>
  )
}
