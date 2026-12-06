import { TopBar, useToast } from '../components/ui'
import { useSettings } from '../state/progress'

const PACKS: { id: string; grade: 3 | 2; items: string[] }[] = [
  { id: 'grade3', grade: 3, items: ['模擬試験 3回分と分野別の練習'] },
  { id: 'grade2', grade: 2, items: ['模擬試験 3回分と分野別の練習'] },
]

/** 検定パックの購入（今は仮。アプリ版でストアの課金につなぐ） */
export function Shop() {
  const s = useSettings()
  const [toast, show] = useToast()
  return (
    <>
      <TopBar title="検定パック" back={{ name: 'learn' }} />
      <p className="sub">ゲーム・解説・確認テストは無料。模擬試験と分野別の練習だけ、級ごとに買い切り。月額はかかりません。（今の試作版は無料で使えます）</p>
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
