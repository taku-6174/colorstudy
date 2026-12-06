// アカウントとサーバー保存（Supabase）。
// 鍵（VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY）がないときは何もしない（ゲストのまま動く）。
// 画面の確認用に VITE_FAKE_AUTH=1 でビルドすると、サーバーなしの「にせもの」で動く（確認番号はいつも 123456）。
import { useSyncExternalStore } from 'react'
import { mergeProgress, mergeSettings } from './merge'
import { empty, progress, sanitizeProgress, sanitizeSettings, settings, type Progress, type Settings } from './progress'

type Remote = { data: unknown; settings: unknown } | null

/** サーバーとのやりとり。本物（Supabase）と、確認用のにせものの2つがある */
export type AuthApi = {
  signUp(email: string, password: string): Promise<void>
  verifySignup(email: string, code: string): Promise<void>
  resendSignup(email: string): Promise<void>
  signIn(email: string, password: string): Promise<void>
  signOut(): Promise<void>
  sendReset(email: string): Promise<void>
  verifyReset(email: string, code: string): Promise<void>
  updatePassword(password: string): Promise<void>
  deleteAccount(): Promise<void>
  /** 今ログインしている人（いなければ null） */
  current(): Promise<{ email: string; shortId: string } | null>
  pull(): Promise<Remote>
  push(data: Progress, settings: Settings): Promise<void>
}

export type Account =
  | { state: 'off' } // 鍵がない（準備中）
  | { state: 'loading' }
  | { state: 'guest' }
  | { state: 'in'; email: string; shortId: string; saving: boolean; savedAt?: number; error?: string }

// ---------- エラーの言いかえ ----------
export function errorText(e: unknown): string {
  const o = (e ?? {}) as { code?: string; message?: string; status?: number }
  const code = o.code ?? ''
  const msg = (o.message ?? '').toLowerCase()
  if (code === 'invalid_credentials' || msg.includes('invalid login')) return 'メールアドレスかパスワードがちがいます。'
  if (code === 'user_already_exists' || msg.includes('already registered')) return 'このメールアドレスはもう登録されています。ログインしてください。'
  if (code === 'weak_password' || msg.includes('password should')) return 'パスワードは8文字以上にしてください。'
  if (code === 'otp_expired' || msg.includes('token has expired') || msg.includes('invalid otp') || msg.includes('otp')) return '番号がちがうか、期限が切れています。もう一度送ってください。'
  if (code === 'email_not_confirmed' || msg.includes('not confirmed')) return 'メールの確認がまだです。届いた6けたの番号を入れてください。'
  if (code.startsWith('over_') || o.status === 429) return '送る回数が多すぎます。少し時間をおいてから試してください。'
  if (msg.includes('fetch') || msg.includes('network')) return 'インターネットにつながっていないようです。'
  return 'うまくいきませんでした。時間をおいてもう一度試してください。'
}

// ---------- 本物（Supabase） ----------
async function supabaseApi(url: string, key: string): Promise<AuthApi> {
  const { createClient } = await import('@supabase/supabase-js')
  const sb = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } })
  const ok = <T extends { error: unknown }>(r: T) => {
    if (r.error) throw r.error
    return r
  }
  const uid = async () => (await sb.auth.getUser()).data.user?.id
  return {
    signUp: async (email, password) => void ok(await sb.auth.signUp({ email, password })),
    verifySignup: async (email, code) => void ok(await sb.auth.verifyOtp({ email, token: code, type: 'signup' })),
    resendSignup: async (email) => void ok(await sb.auth.resend({ type: 'signup', email })),
    signIn: async (email, password) => void ok(await sb.auth.signInWithPassword({ email, password })),
    signOut: async () => void ok(await sb.auth.signOut()),
    sendReset: async (email) => void ok(await sb.auth.resetPasswordForEmail(email)),
    verifyReset: async (email, code) => void ok(await sb.auth.verifyOtp({ email, token: code, type: 'recovery' })),
    updatePassword: async (password) => void ok(await sb.auth.updateUser({ password })),
    deleteAccount: async () => {
      ok(await sb.rpc('delete_account'))
      await sb.auth.signOut()
    },
    current: async () => {
      const u = (await sb.auth.getSession()).data.session?.user
      if (!u) return null
      const prof = await sb.from('profiles').select('short_id').eq('id', u.id).maybeSingle()
      return { email: u.email ?? '', shortId: (prof.data?.short_id as string | undefined) ?? '' }
    },
    pull: async () => {
      const id = await uid()
      if (!id) return null
      const r = ok(await sb.from('progress').select('data, settings').eq('user_id', id).maybeSingle())
      return r.data ? { data: r.data.data, settings: r.data.settings } : null
    },
    push: async (data, s) => {
      const id = await uid()
      if (!id) return
      ok(await sb.from('progress').upsert({ user_id: id, data, settings: s, updated_at: new Date().toISOString() }))
    },
  }
}

// ---------- 確認用のにせもの（この端末の localStorage だけで動く） ----------
function fakeApi(): AuthApi {
  type Db = { users: Record<string, { password: string; confirmed: boolean; shortId: string; data?: unknown; settings?: unknown }>; me: string | null }
  const K = 'colorstudy-fake-auth'
  const read = (): Db => {
    try {
      return JSON.parse(localStorage.getItem(K) ?? '') as Db
    } catch {
      return { users: {}, me: null }
    }
  }
  const write = (d: Db) => localStorage.setItem(K, JSON.stringify(d))
  const fail = (code: string) => Promise.reject({ code })
  const CODE = '123456'
  const wait = () => new Promise((r) => setTimeout(r, 200))
  return {
    signUp: async (email, password) => {
      await wait()
      const d = read()
      if (password.length < 8) return fail('weak_password')
      if (d.users[email]?.confirmed) return fail('user_already_exists')
      d.users[email] = { password, confirmed: false, shortId: Math.random().toString(36).slice(2, 10).toUpperCase() }
      write(d)
    },
    verifySignup: async (email, code) => {
      await wait()
      const d = read()
      if (code !== CODE || !d.users[email]) return fail('otp_expired')
      d.users[email].confirmed = true
      d.me = email
      write(d)
    },
    resendSignup: async () => void (await wait()),
    signIn: async (email, password) => {
      await wait()
      const d = read()
      const u = d.users[email]
      if (!u || u.password !== password) return fail('invalid_credentials')
      if (!u.confirmed) return fail('email_not_confirmed')
      d.me = email
      write(d)
    },
    signOut: async () => {
      const d = read()
      d.me = null
      write(d)
    },
    sendReset: async () => void (await wait()),
    verifyReset: async (email, code) => {
      await wait()
      const d = read()
      if (code !== CODE || !d.users[email]) return fail('otp_expired')
      d.me = email
      write(d)
    },
    updatePassword: async (password) => {
      const d = read()
      if (password.length < 8) return fail('weak_password')
      if (d.me) d.users[d.me].password = password
      write(d)
    },
    deleteAccount: async () => {
      const d = read()
      if (d.me) delete d.users[d.me]
      d.me = null
      write(d)
    },
    current: async () => {
      const d = read()
      return d.me && d.users[d.me] ? { email: d.me, shortId: d.users[d.me].shortId } : null
    },
    pull: async () => {
      const d = read()
      const u = d.me ? d.users[d.me] : undefined
      return u ? { data: u.data ?? {}, settings: u.settings ?? {} } : null
    },
    push: async (data, s) => {
      const d = read()
      if (d.me) Object.assign(d.users[d.me], { data, settings: s })
      write(d)
    },
  }
}

// ---------- 状態 ----------
const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY_ = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const FAKE = import.meta.env.VITE_FAKE_AUTH === '1'
export const cloudEnabled = FAKE || !!(URL_ && KEY_)

let api: AuthApi | null = null
let account: Account = cloudEnabled ? { state: 'loading' } : { state: 'off' }
const listeners = new Set<() => void>()
const setAccount = (a: Account) => {
  account = a
  listeners.forEach((l) => l())
}
async function getApi(): Promise<AuthApi> {
  if (!api) api = FAKE ? fakeApi() : await supabaseApi(URL_!, KEY_!)
  return api
}

/** サーバーの進み具合と端末の進み具合を合わせて、両方に保存する */
async function syncAfterLogin() {
  const a = await getApi()
  const me = await a.current()
  if (!me) return setAccount({ state: 'guest' })
  setAccount({ state: 'in', ...me, saving: true })
  const r = await a.pull()
  const p = r ? mergeProgress(progress.get(), sanitizeProgress(r.data)) : progress.get()
  const s = r ? mergeSettings(settings.get(), sanitizeSettings(r.settings)) : settings.get()
  progress.replace(p)
  settings.replace(s)
  await a.push(p, s)
  setAccount({ state: 'in', ...me, saving: false, savedAt: Date.now() })
}

// ログイン中は、進み具合が変わったら少し待ってから保存する
let timer: ReturnType<typeof setTimeout> | undefined
let lastSent = ''
function schedulePush() {
  if (account.state !== 'in') return
  const body = JSON.stringify([progress.get(), settings.get()])
  if (body === lastSent) return
  clearTimeout(timer)
  timer = setTimeout(async () => {
    if (account.state !== 'in') return
    const cur = account
    setAccount({ ...cur, saving: true })
    try {
      await (await getApi()).push(progress.get(), settings.get())
      lastSent = body
      setAccount({ ...cur, saving: false, savedAt: Date.now(), error: undefined })
    } catch (e) {
      setAccount({ ...cur, saving: false, error: errorText(e) })
    }
  }, 3000)
}

export const cloud = {
  get: () => account,
  subscribe: (l: () => void) => {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  /** アプリの起動時に1回 */
  start: async () => {
    if (!cloudEnabled) return
    progress.subscribe(schedulePush)
    try {
      await syncAfterLogin()
    } catch {
      setAccount({ state: 'guest' })
    }
  },
  signUp: async (email: string, password: string) => (await getApi()).signUp(email, password),
  resendSignup: async (email: string) => (await getApi()).resendSignup(email),
  /** 番号が合えば登録完了。ゲストの進み具合をそのまま送る */
  verifySignup: async (email: string, code: string) => {
    await (await getApi()).verifySignup(email, code)
    await syncAfterLogin()
  },
  signIn: async (email: string, password: string) => {
    await (await getApi()).signIn(email, password)
    await syncAfterLogin()
  },
  sendReset: async (email: string) => (await getApi()).sendReset(email),
  verifyReset: async (email: string, code: string) => (await getApi()).verifyReset(email, code),
  /** 再設定の番号を確かめたあと、新しいパスワードを決めてログインした状態にする */
  setNewPassword: async (password: string) => {
    await (await getApi()).updatePassword(password)
    await syncAfterLogin()
  },
  changePassword: async (password: string) => (await getApi()).updatePassword(password),
  /** ログアウト: 別の人がこの端末で使えるように、端末の進み具合も消す（サーバーには残る） */
  signOut: async () => {
    clearTimeout(timer)
    if (account.state === 'in') await (await getApi()).push(progress.get(), settings.get())
    await (await getApi()).signOut()
    progress.replace(empty())
    setAccount({ state: 'guest' })
  },
  /** アカウント削除: サーバーのデータを全部消す。端末の進み具合はゲストとして残す */
  deleteAccount: async () => {
    clearTimeout(timer)
    await (await getApi()).deleteAccount()
    setAccount({ state: 'guest' })
  },
}

export function useAccount(): Account {
  return useSyncExternalStore(cloud.subscribe, cloud.get, cloud.get)
}
