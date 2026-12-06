import { useState } from 'react'
import { Confirm, Seg, Switch, TabBar, TopBar, useToast } from '../components/ui'
import { APP_NAME, APP_VERSION, CONTACT } from '../meta'
import { href, replaceRoute } from '../router'
import { progress, settings, useSettings } from '../state/progress'
import { sfx } from '../state/sound'
import { cloud, errorText, useAccount } from '../state/cloud'
import { AuthFlow, type AuthMode } from './Auth'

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
  const acc = useAccount()
  const [mode, setMode] = useState<AuthMode | null>(null)
  const [ask, setAsk] = useState<'out' | 'delete' | 'delete2' | null>(null)
  const [pwOpen, setPwOpen] = useState(false)
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState('')
  const [toast, show] = useToast()
  const act = async (f: () => Promise<void>, done: string) => {
    setMsg('')
    try {
      await f()
      show(done)
    } catch (e) {
      setMsg(errorText(e))
    }
  }
  if (acc.state === 'in')
    return (
      <>
        <TopBar title="アカウント" back={{ name: 'settings' }} />
        <div className="lst">
          <div>
            <span>状態</span>
            <b>ログイン中</b>
          </div>
          <div>
            <span>メールアドレス</span>
            <span className="v small">{acc.email}</span>
          </div>
          <div>
            <span>ユーザーID</span>
            <b className="mono">{acc.shortId || '—'}</b>
          </div>
          <div>
            <span>サーバーへの保存</span>
            <span className="v small">{acc.error ? acc.error : acc.saving ? '保存しています…' : acc.savedAt ? `保存済み（${new Date(acc.savedAt).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}）` : '保存済み'}</span>
          </div>
        </div>
        <p className="sub small">お問い合わせのときは、ユーザーIDを伝えてください。進み具合は、変わると数秒後に自動で保存されます。</p>
        <div className="lst">
          <button onClick={() => (setPwOpen(!pwOpen), setPw(''), setMsg(''))}>
            <span>パスワードを変える</span>
            <span className="v">{pwOpen ? '−' : '→'}</span>
          </button>
        </div>
        {pwOpen && (
          <form
            className="card"
            onSubmit={(e) => {
              e.preventDefault()
              if (pw.length < 8) return setMsg('パスワードは8文字以上にしてください。')
              void act(async () => (await cloud.changePassword(pw), setPwOpen(false)), 'パスワードを変えました')
            }}
          >
            <input type="password" autoComplete="new-password" placeholder="新しいパスワード（8文字以上）" aria-label="新しいパスワード" value={pw} onChange={(e) => setPw(e.target.value)} />
            <button className="main" type="submit" style={{ width: '100%' }}>
              変える
            </button>
          </form>
        )}
        {msg && (
          <p className="small" role="alert" style={{ color: 'var(--ng)' }}>
            {msg}
          </p>
        )}
        <div className="lst">
          <button onClick={() => setAsk('out')}>
            <span>ログアウト（別のアカウントに切りかえるとき）</span>
            <span className="v">→</span>
          </button>
          <button onClick={() => setAsk('delete')}>
            <span style={{ color: 'var(--ng)' }}>アカウントを削除</span>
            <span className="v">→</span>
          </button>
        </div>
        {ask === 'out' && (
          <Confirm
            title="ログアウトしますか？"
            body="進み具合はサーバーに保存してあるので、もう一度ログインすればもどります。別の人がこの端末を使えるように、この端末の進み具合は消えます。"
            ok="ログアウト"
            onCancel={() => setAsk(null)}
            onOk={() => (setAsk(null), void act(() => cloud.signOut(), 'ログアウトしました'))}
          />
        )}
        {ask === 'delete' && (
          <Confirm
            title="アカウントを削除しますか？"
            body="サーバーに保存した進み具合と、メールアドレス・ユーザーIDがすべて消えます。元にもどせません。この端末の進み具合は、ゲストとして残ります。"
            ok="次へ"
            danger
            onCancel={() => setAsk(null)}
            onOk={() => setAsk('delete2')}
          />
        )}
        {ask === 'delete2' && (
          <Confirm
            title="本当に削除しますか？"
            body={`${acc.email} のアカウントを削除します。`}
            ok="削除する"
            danger
            onCancel={() => setAsk(null)}
            onOk={() => (setAsk(null), void act(() => cloud.deleteAccount(), 'アカウントを削除しました'))}
          />
        )}
        {toast}
      </>
    )
  return (
    <>
      <TopBar title="アカウント" back={{ name: 'settings' }} />
      <div className="card">
        <span className="sub small">状態</span>
        <br />
        <b>{acc.state === 'loading' ? '確かめています…' : 'ゲスト（この端末だけに保存）'}</b>
      </div>
      <p className="sub">アカウントを作ると、機種変更してもログインするだけで進み具合がもどります。今のゲストの進み具合は、登録したときにそのまま引き継がれます。</p>
      {acc.state === 'off' ? (
        <>
          <div className="card small" style={{ lineHeight: 1.8 }}>
            <b>準備中</b>
            <br />
            アカウント機能は、認証サービス（Supabase）とメール送信の準備ができたら使えるようになります。それまでは、ゲストのまま全部の機能が使えます。
          </div>
          <div className="row">
            <button disabled>アカウントを作る</button>
            <button disabled>ログイン</button>
          </div>
        </>
      ) : mode ? (
        <div className="card">
          <AuthFlow key={mode} mode={mode} onDone={() => (setMode(null), show('ログインしました'))} />
          <button className="link-btn" onClick={() => setMode(null)}>
            やめる
          </button>
        </div>
      ) : (
        <div className="row">
          <button className="main" onClick={() => setMode('signup')}>
            アカウントを作る
          </button>
          <button onClick={() => setMode('login')}>ログイン</button>
        </div>
      )}
      <p className="fine">ログインすると、ユーザーIDの確認・パスワードの変更・ログアウト・アカウントの削除ができます。</p>
      {toast}
    </>
  )
}
