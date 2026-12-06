# スマホアプリ化（Capacitor）

Web版（dist/）をそのまま iPhone / Android アプリに包む設定です。

## 決めること（公開前に必須）
- `capacitor.config.ts` の `appId`（今は仮の `app.colorstudy.coloru`）。ストアに出したあとは変えられません。自分のドメインを逆にした形（例: `jp.example.coloru`）がふつうです。
- アプリ名（今は「コロル」）。商標の確認後に決めます。

## 作り方
1. `npm run cap:sync`（Webをビルドして android/ ios/ にコピー。Capacitor 9 の CLI は Node 24 以上が必要）
2. Android: Android Studio で `android/` を開いてビルド
3. iPhone: Mac の Xcode で `ios/App` を開いてビルド（Mac と Apple Developer 登録 年99ドルが必要）

## あとで入れるもの
- ストア課金（模擬試験の級パック）: RevenueCat などのプラグイン
- アイコン・起動画面: `@capacitor/assets` で一括生成
