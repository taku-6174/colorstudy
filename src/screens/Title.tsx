import { useState } from 'react'
import { chrom, toCss } from '../color/pccs'
import { href } from '../router'
import { settings, TERMS_VERSION, useSettings } from '../state/progress'
import { sfx } from '../state/sound'
import { TermsBody } from './Settings'
import { AuthFlow } from './Auth'
import { cloudEnabled } from '../state/cloud'
import { APP_NAME, APP_TAGLINE, APP_VERSION } from '../meta'

/** 起動したときのタイトル画面。どこかをタップすると始まる */
export function Title({ onStart }: { onStart: () => void }) {
  return (
    <div className="title-screen" onClick={() => (sfx.tap(), onStart())} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onStart()} aria-label="タップしてはじめる">
      <a className="btn corner" href={href({ name: 'settings' })} onClick={(e) => (e.stopPropagation(), onStart())}>
        設定
      </a>
      <svg viewBox="0 0 200 170" style={{ width: 230 }} className="ring" aria-hidden>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2
          return <circle key={i} cx={100 + Math.cos(a) * 62} cy={86 + Math.sin(a) * 62} r={15} fill={toCss(chrom(i * 2 + 2, 'v'))} style={{ animationDelay: `${i * 0.05}s` }} />
        })}
        <rect x="76" y="62" width="48" height="46" rx="6" fill="var(--bg)" stroke="var(--ink)" strokeWidth="3" />
        <path d="M84 76h32M84 86h32M84 96h20" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <div className="logo">{APP_NAME}</div>
      <p className="sub" style={{ marginTop: 8 }}>
        {APP_TAGLINE}
      </p>
      <p className="tap">画面をタップしてはじめる</p>
      <p className="foot">ver {APP_VERSION} ・ 色彩検定の公式教材ではありません</p>
    </div>
  )
}

/** 最初の1回だけ: 利用規約とプライバシーポリシーへの同意 */
export function Consent() {
  const s = useSettings()
  const [ok, setOk] = useState(false)
  const [view, setView] = useState<'terms' | 'privacy' | 'signup' | 'login' | null>(null)
  const guest = () => (sfx.done(), settings.update({ agreedTerms: TERMS_VERSION }))
  if (s.agreedTerms >= TERMS_VERSION) return null
  if (view === 'signup' || view === 'login')
    return (
      <div className="title-screen" style={{ cursor: 'default', justifyContent: 'flex-start', textAlign: 'left', overflowY: 'auto' }}>
        <div style={{ maxWidth: 520, width: '100%' }}>
          <div className="top">
            <button className="back" onClick={() => setView(null)} aria-label="もどる">
              ←
            </button>
            <h1>{view === 'signup' ? 'アカウントを作る' : 'ログイン'}</h1>
          </div>
          {cloudEnabled ? (
            <AuthFlow key={view} mode={view} onDone={guest} />
          ) : (
            <>
              <p className="sub">
                {view === 'signup'
                  ? 'メールアドレスとパスワードで登録します。メールに届く6けたの番号で確認します。'
                  : '前のスマホで登録したメールアドレスとパスワードでログインすると、進み具合がもどります。'}
              </p>
              <div className="card small" style={{ lineHeight: 1.8 }}>
                <b>準備中</b>
                <br />
                アカウント機能は、認証サービスの準備ができたら使えるようになります。今はゲストではじめて、あとから「設定 → アカウント」で登録できます。ゲストの進み具合は、登録したときにそのまま引き継がれます。
              </div>
            </>
          )}
          <button className="go" onClick={guest}>
            ゲストではじめる
          </button>
        </div>
      </div>
    )
  if (view)
    return (
      <div className="title-screen" style={{ cursor: 'default', justifyContent: 'flex-start', textAlign: 'left', overflowY: 'auto' }}>
        <div style={{ maxWidth: 520, width: '100%' }}>
          <div className="top">
            <button className="back" onClick={() => setView(null)} aria-label="もどる">
              ←
            </button>
            <h1>{view === 'terms' ? '利用規約' : 'プライバシーポリシー'}</h1>
          </div>
          <TermsBody tab={view} />
        </div>
      </div>
    )
  return (
    <div className="title-screen" style={{ cursor: 'default', justifyContent: 'flex-start', textAlign: 'left', overflowY: 'auto' }}>
      <div style={{ maxWidth: 520, width: '100%', paddingTop: 24 }}>
        <h2 style={{ fontSize: 26 }}>はじめる前に</h2>
        <p className="sub">{APP_NAME}を使う前に、利用規約とプライバシーポリシーを確認してください。</p>
        <div className="card small" style={{ lineHeight: 1.8 }}>
          <b>かんたんに言うと</b>
          <br />・登録しなくても、ゲストのまま全部使えます
          <br />・ゲストの進み具合は、この端末の中だけに保存します
          <br />・登録すると、機種変更してもログインで進み具合がもどります
          <br />・色は画面表示用の近似です
          <br />・色彩検定の公式教材ではありません
        </div>
        <div className="lst">
          <button onClick={() => setView('terms')}>
            <span>利用規約</span>
            <span className="v">→</span>
          </button>
          <button onClick={() => setView('privacy')}>
            <span>プライバシーポリシー</span>
            <span className="v">→</span>
          </button>
        </div>
        <label className="card" style={{ display: 'flex', gap: 10, alignItems: 'center', cursor: 'pointer' }}>
          <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} style={{ width: 22, height: 22, accentColor: 'var(--ink)' }} />
          <span>利用規約とプライバシーポリシーに同意する</span>
        </label>
        <button className="main go" disabled={!ok} onClick={() => setView('signup')}>
          アカウントを作ってはじめる
        </button>
        <button className="go" disabled={!ok} onClick={() => setView('login')}>
          ログイン（前に登録した人）
        </button>
        <button className="go" disabled={!ok} onClick={guest}>
          ゲストではじめる
        </button>
        <p className="sub small center" style={{ marginTop: 8 }}>
          ゲストではじめても、あとから登録できます
        </p>
      </div>
    </div>
  )
}
