import type { CapacitorConfig } from '@capacitor/cli'

// スマホアプリ（iOS / Android）の設定。
// appId はストアに出したあと変えられない。公開前に自分のドメインなどで決め直す【要決定: たくと】
const config: CapacitorConfig = {
  appId: 'app.colorstudy.coloru',
  appName: 'コロル',
  webDir: 'dist',
}

export default config
