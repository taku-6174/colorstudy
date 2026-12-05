// 効果音。音声ファイルは使わず、その場で短い音を作る（設定でオフにできる）。
import { settings } from './progress'

let ctx: AudioContext | null = null

function tone(freqs: number[], dur = 0.09, type: OscillatorType = 'sine', gain = 0.06) {
  if (!settings.get().sound) return
  try {
    ctx ??= new AudioContext()
    let t = ctx.currentTime
    for (const f of freqs) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = type
      o.frequency.value = f
      g.gain.setValueAtTime(gain, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      o.connect(g).connect(ctx.destination)
      o.start(t)
      o.stop(t + dur)
      t += dur * 0.9
    }
  } catch {
    /* 音が出せない環境では何もしない */
  }
}

export const sfx = {
  ok: () => tone([880, 1320], 0.1),
  ng: () => tone([220, 180], 0.12, 'triangle', 0.05),
  tap: () => tone([660], 0.04, 'sine', 0.03),
  done: () => tone([660, 880, 1320], 0.11),
  result: (ok: boolean) => (ok ? sfx.ok() : sfx.ng()),
}
