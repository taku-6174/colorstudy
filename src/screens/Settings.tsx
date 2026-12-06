import { useState } from 'react'
import { Confirm, Seg, Switch, TabBar, TopBar, useToast } from '../components/ui'
import { APP_NAME, APP_VERSION, CONTACT } from '../meta'
import { href, replaceRoute } from '../router'
import { progress, settings, useSettings } from '../state/progress'
import { sfx } from '../state/sound'

export function Settings() {
  const s = useSettings()
  const [ask, setAsk] = useState(false)
  const [toast, show] = useToast()
  return (
    <>
      <TopBar title="設定" />
      <div className="lst">
        <a href={href({ name: 'account' })}>
          <span>アカウント</span>
          <span className="v">ゲスト →</span>
        </a>
      </div>
      <div className="lst">
        <button onClick={() => show('購入の記録はまだありません（アプリ版で使えるようになります）')}>
          <span>購入を復元</span>
          <span className="v">→</span>
        </button>
        <button onClick={() => setAsk(true)}>
          <span style={{ color: 'var(--ng)' }}>進み具合をリセット</span>
          <span />
        </button>
      </div>
      <div className="lst">
        <div>
          <span>効果音</span>
          <Switch
            on={s.sound}
            label="効果音"
            onChange={(v) => {
              settings.update({ sound: v })
              if (v) sfx.ok()
            }}
          />
        </div>
      </div>
      <div className="lst">
        <a href={href({ name: 'terms', tab: 'color' })}>
          <span>色の表示について</span>
          <span className="v">→</span>
        </a>
        <a href={href({ name: 'terms', tab: 'terms' })}>
          <span>利用規約</span>
          <span className="v">→</span>
        </a>
        <a href={href({ name: 'terms', tab: 'privacy' })}>
          <span>プライバシーポリシー</span>
          <span className="v">→</span>
        </a>
        <button onClick={() => show(CONTACT)}>
          <span>お問い合わせ</span>
          <span className="v">→</span>
        </button>
      </div>
      <p className="fine">色は画面表示用の近似です。端末や画面の明るさで見え方が変わります。このアプリは色彩検定の公式教材ではありません。</p>
      <p className="fine center">
        {APP_NAME} ver {APP_VERSION}
      </p>
      {ask && (
        <Confirm
          title="進み具合をリセットしますか？"
          body="星・テストの点・用語ノート・復習・配色ノート・覚えた色名がすべて消えます。元にもどせません。"
          ok="リセットする"
          danger
          onCancel={() => setAsk(false)}
          onOk={() => {
            progress.reset()
            setAsk(false)
            show('リセットしました')
          }}
        />
      )}
      {toast}
      <TabBar on="settings" />
    </>
  )
}

export function TermsBody({ tab }: { tab: 'terms' | 'privacy' | 'color' }) {
  if (tab === 'privacy')
    return (
      <div className="small" style={{ lineHeight: 1.9 }}>
        <p>
          <b>集める情報</b>
          <br />
          今の版では、何も集めません。進み具合や設定は、この端末のブラウザの中（localStorage）だけに保存し、サーバーには送りません。
        </p>
        <p>
          <b>写真</b>
          <br />
          「写真から調べる」で選んだ写真は、端末の中で色を読むだけで、どこにも送りません。
        </p>
        <p>
          <b>アカウント（今後）</b>
          <br />
          アカウント機能を入れたときは、登録した人だけ、メールアドレス・表示名・進み具合を保存します。使い道はログインと進み具合のバックアップだけで、広告には使いません。
        </p>
        <p>
          <b>消したいとき</b>
          <br />
          設定 → 進み具合をリセット で、端末のデータを消せます。
        </p>
        <p className="sub">※ 下書きです。公開前に内容を確定します。</p>
      </div>
    )
  if (tab === 'color')
    return (
      <div className="small" style={{ lineHeight: 1.9 }}>
        <p>
          このアプリの色は、<b>画面で表示するための近似</b>です。PCCS（日本色研配色体系）やマンセル表色系の正式な色票の値ではありません。
        </p>
        <p>同じ色でも、端末の画面・明るさの設定・まわりの照明で見え方が変わります。</p>
        <p>CMYKの数値は画面上の簡易な換算です。実際の印刷では、紙やインクによって色が変わります。</p>
        <p>色の見え方のシミュレーションは研究で使われる式による近似で、診断に使えるものではありません。</p>
      </div>
    )
  return (
    <div className="small" style={{ lineHeight: 1.9 }}>
      <p>
        <b>このアプリについて</b>
        <br />
        色と配色を学ぶための勉強アプリです。色彩検定の公式教材ではなく、検定の主催団体とは関係ありません。
      </p>
      <p>
        <b>内容について</b>
        <br />
        解説と問題はこのアプリのために書いたものです。内容の正しさには注意していますが、試験の対策に使うときは、お手元のテキストでも確認してください。
      </p>
      <p>
        <b>禁止すること</b>
        <br />
        アプリの文章や問題を、許可なくほかの場所で配ることはできません。
      </p>
      <p className="sub">※ 下書きです。公開前に内容を確定します。</p>
    </div>
  )
}

export function Terms({ tab }: { tab: 'terms' | 'privacy' | 'color' }) {
  return (
    <>
      <TopBar title={tab === 'color' ? '色の表示について' : '利用規約・プライバシー'} back={{ name: 'settings' }} />
      {tab !== 'color' && (
        <Seg
          label="切りかえ"
          value={tab}
          onPick={(t) => replaceRoute({ name: 'terms', tab: t })}
          items={[
            ['terms', '利用規約'],
            ['privacy', 'プライバシー'],
          ]}
        />
      )}
      <TermsBody tab={tab} />
    </>
  )
}

export function Account() {
  return (
    <>
      <TopBar title="アカウント" back={{ name: 'settings' }} />
      <div className="card">
        <span className="sub small">状態</span>
        <br />
        <b>ゲスト（この端末だけに保存）</b>
      </div>
      <p className="sub">
        アカウントを作ると、機種変更してもログインするだけで進み具合がもどります。今のゲストの進み具合は、登録したときにそのまま引き継がれます。メールアドレスとパスワードで登録し、確認は6けたの番号で行う予定です。
      </p>
      <div className="card small" style={{ lineHeight: 1.8 }}>
        <b>準備中</b>
        <br />
        アカウント機能は、認証サービス（Supabase）とメール送信の準備ができたら使えるようになります。それまでは、ゲストのまま全部の機能が使えます。
      </div>
      <div className="row">
        <button disabled>アカウントを作る</button>
        <button disabled>ログイン</button>
      </div>
      <h3>登録したあとに使えるもの</h3>
      <div className="lst small">
        <div>
          <span>ユーザーID・メールアドレスの確認</span>
          <b className="sub" style={{ whiteSpace: 'nowrap' }}>準備中</b>
        </div>
        <div>
          <span>パスワードを変える</span>
          <b className="sub" style={{ whiteSpace: 'nowrap' }}>準備中</b>
        </div>
        <div>
          <span>ログアウト（別のアカウントに切りかえるとき）</span>
          <b className="sub" style={{ whiteSpace: 'nowrap' }}>準備中</b>
        </div>
        <div>
          <span>アカウントを削除（確認つき。保存した進み具合も消えます）</span>
          <b className="sub" style={{ whiteSpace: 'nowrap' }}>準備中</b>
        </div>
      </div>
      <p className="fine">ストアの決まりで、アプリの中からアカウントを削除できるようにする必要があります。</p>
    </>
  )
}
