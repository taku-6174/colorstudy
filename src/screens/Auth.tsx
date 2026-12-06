// 登録・ログイン・パスワード再設定の入力画面（最初の画面と「設定 → アカウント」で共通）
import { useState, type FormEvent } from 'react'
import { cloud, errorText } from '../state/cloud'

export type AuthMode = 'signup' | 'login' | 'reset'

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)

export function AuthFlow({ mode: first, onDone }: { mode: AuthMode; onDone: () => void }) {
  const [mode, setMode] = useState<AuthMode>(first)
  const [step, setStep] = useState<'form' | 'code' | 'newpw'>('form')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [note, setNote] = useState('')

  const run = async (f: () => Promise<void>) => {
    setBusy(true)
    setErr('')
    try {
      await f()
    } catch (e) {
      setErr(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (step === 'form') {
      if (!isEmail(email)) return setErr('メールアドレスの形を確かめてください。')
      if (mode !== 'reset' && pw.length < 8) return setErr('パスワードは8文字以上にしてください。')
      if (mode === 'signup') return run(async () => (await cloud.signUp(email, pw), setStep('code'), setCode('')))
      if (mode === 'login') return run(async () => (await cloud.signIn(email, pw), onDone()))
      return run(async () => (await cloud.sendReset(email), setStep('code'), setCode('')))
    }
    if (step === 'code') {
      if (!/^\d{6}$/.test(code)) return setErr('6けたの数字を入れてください。')
      if (mode === 'signup') return run(async () => (await cloud.verifySignup(email, code), onDone()))
      return run(async () => (await cloud.verifyReset(email, code), setStep('newpw'), setPw('')))
    }
    if (pw.length < 8) return setErr('パスワードは8文字以上にしてください。')
    return run(async () => (await cloud.setNewPassword(pw), onDone()))
  }

  const title = step === 'code' ? 'メールの番号を入れる' : step === 'newpw' ? '新しいパスワード' : mode === 'signup' ? 'アカウントを作る' : mode === 'login' ? 'ログイン' : 'パスワードの再設定'
  return (
    <form onSubmit={submit} noValidate>
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      {step === 'form' && (
        <>
          <p className="sub small">
            {mode === 'signup'
              ? 'メールアドレスとパスワードで登録します。メールに届く6けたの番号で確認します。今の進み具合はそのまま引き継がれます。'
              : mode === 'login'
                ? '登録したメールアドレスとパスワードを入れてください。進み具合がもどります。'
                : '登録したメールアドレスに、6けたの番号を送ります。'}
          </p>
          <input type="email" autoComplete="email" placeholder="メールアドレス" aria-label="メールアドレス" value={email} onChange={(e) => setEmail(e.target.value.trim())} />
          {mode !== 'reset' && (
            <input
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              placeholder="パスワード（8文字以上）"
              aria-label="パスワード"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
            />
          )}
        </>
      )}
      {step === 'code' && (
        <>
          <p className="sub small">
            <b>{email}</b> に6けたの番号を送りました。メールが見つからないときは、迷惑メールのフォルダも見てください。
          </p>
          <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456" aria-label="6けたの番号" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} style={{ letterSpacing: '0.3em', fontSize: 22, textAlign: 'center' }} />
        </>
      )}
      {step === 'newpw' && (
        <input type="password" autoComplete="new-password" placeholder="新しいパスワード（8文字以上）" aria-label="新しいパスワード" value={pw} onChange={(e) => setPw(e.target.value)} />
      )}
      {err && (
        <p className="small" role="alert" style={{ color: 'var(--ng)' }}>
          {err}
        </p>
      )}
      {note && <p className="small sub">{note}</p>}
      <button className="main go" type="submit" disabled={busy}>
        {busy ? '送っています…' : step === 'code' ? '確かめる' : step === 'newpw' ? 'このパスワードにする' : mode === 'signup' ? '番号を送る' : mode === 'login' ? 'ログイン' : '番号を送る'}
      </button>
      {step === 'code' && (
        <button
          type="button"
          className="link-btn"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await (mode === 'signup' ? cloud.resendSignup(email) : cloud.sendReset(email))
              setNote('もう一度送りました。')
            })
          }
        >
          番号をもう一度送る
        </button>
      )}
      {step === 'form' && mode === 'login' && (
        <button type="button" className="link-btn" onClick={() => (setMode('reset'), setErr(''))}>
          パスワードを忘れたとき
        </button>
      )}
    </form>
  )
}
