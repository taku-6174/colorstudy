# ログイン機能を動かす手順（Supabase）

アプリ側のコードはできています。下の手順で Supabase を用意して、2つの鍵を入れると動きます。鍵を入れるまでは、アプリはゲストのまま動きます。

## 1. プロジェクトを作る
1. https://supabase.com で無料アカウントを作る（GitHub でログインできる）
2. 「New project」でプロジェクトを作る。地域は Tokyo（Northeast Asia）がおすすめ
3. データベースのパスワードは、どこかに控えておく（アプリには使わない）

## 2. 表を作る
1. 左のメニュー「SQL Editor」を開く
2. `supabase/migrations/0001_init.sql` の中身を全部貼りつけて「Run」

## 3. メールの確認を「6けたの番号」にする
1. 「Authentication」→「Sign In / Providers」→ Email が有効になっていることを確認。「Confirm email」をオンにする
2. 「Authentication」→「Emails」→「Templates」で、次の2つの本文に `{{ .Token }}`（6けたの番号）を入れる
   - Confirm signup（登録の確認）
   - Reset password（パスワードの再設定）
   例: 「コロルの確認番号は {{ .Token }} です。アプリに入力してください。」
3. 本番では「SMTP Settings」で自分のメール送信サービス（Resend など）をつなぐ。Supabase の標準の送信は1時間に数通までなので、テスト用にしか使えない

## 4. 鍵をアプリに入れる
「Project Settings」→「API」にある2つを使う。
- Project URL
- anon public key（公開してよい鍵。service_role の鍵は絶対に使わない）

手元で動かすときは、リポジトリの一番上に `.env.local` を作って書く（このファイルは Git に入れない）:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```
公開用のサイト（Vercel / Cloudflare Pages）では、同じ2つを環境変数に入れる。

## 5. 動作の流れ（アプリ側）
- 登録: メール・パスワード → メールの6けたの番号 → 完了。ゲストの進み具合をそのまま送る
- ログイン: メール・パスワード → サーバーの進み具合と端末の進み具合を合わせる（多いほう・新しいほうを残す）
- ログイン中は、進み具合が変わると数秒後に自動で保存
- パスワード再設定: メール → 6けたの番号 → 新しいパスワード
- アカウント削除: 確認のあと、サーバーのデータを全部消す。端末の進み具合は残る
