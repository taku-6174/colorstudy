// 色空間の変換（sRGB / HSL / CIE L*a*b*）
// ここは数式どおりの計算なので「近似」ではない。近似なのは pccs.ts の対応表のほう。

export type RGB = [number, number, number] // 0〜1

/** HSL(h:0-360, s:0-100, l:0-100) → sRGB(0〜1) */
export function hslToRgb(h: number, s: number, l: number): RGB {
  const S = s / 100
  const L = l / 100
  const k = (n: number) => (n + h / 30) % 12
  const a = S * Math.min(L, 1 - L)
  const f = (n: number) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [f(0), f(8), f(4)]
}

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)

/** sRGB → 相対輝度 Y（0〜1, D65） */
export function relativeLuminance([r, g, b]: RGB): number {
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}

/** sRGB → CIE L*a*b*（D65） */
export function rgbToLab(rgb: RGB): [number, number, number] {
  const [r, g, b] = rgb.map(toLinear)
  const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
  const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b
  const Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116)
  const fx = f(X)
  const fy = f(Y)
  const fz = f(Z)
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)]
}

/** WCAG のコントラスト比（1〜21）。文字の読みやすさの目安に使う */
export function contrastRatio(a: RGB, b: RGB): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  const [hi, lo] = la > lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}

export function rgbToHex([r, g, b]: RGB): string {
  const h = (v: number) =>
    Math.round(Math.max(0, Math.min(1, v)) * 255)
      .toString(16)
      .padStart(2, '0')
  return `#${h(r)}${h(g)}${h(b)}`
}

// ---------- ここから: 色図鑑・色あて・ラボで使う変換 ----------

export type Lab = [number, number, number]

const fromLinear = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)

/** CIE L*a*b*（D65）→ sRGB。画面で出せない色なら inGamut が false */
export function labToRgb([L, a, b]: Lab): { rgb: RGB; inGamut: boolean } {
  const fy = (L + 16) / 116
  const fx = fy + a / 500
  const fz = fy - b / 200
  const inv = (t: number) => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27))
  const X = inv(fx) * 0.95047
  const Y = inv(fy)
  const Z = inv(fz) * 1.08883
  const lin = [
    3.2406 * X - 1.5372 * Y - 0.4986 * Z,
    -0.9689 * X + 1.8758 * Y + 0.0415 * Z,
    0.0557 * X - 0.204 * Y + 1.057 * Z,
  ]
  const inGamut = lin.every((v) => v >= -0.001 && v <= 1.001)
  const rgb = lin.map((v) => fromLinear(Math.max(0, Math.min(1, v)))) as RGB
  return { rgb, inGamut }
}

/** "#3a7fb8" / "3A7FB8" / "#38b" → sRGB。読めなければ null */
export function hexToRgb(hex: string): RGB | null {
  let h = hex.trim().replace(/^#/, '')
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.replace(/./g, (c) => c + c)
  if (!/^[0-9a-f]{6}$/i.test(h)) return null
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB
}

/** 0〜255 の整数3つ */
export const rgb255 = (c: RGB) => c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255)) as [number, number, number]

/**
 * sRGB → CMYK（0〜100）。画面の上での簡易な換算で、印刷の色とは一致しない。
 * K = 1 - max(R,G,B)、C = (1-R-K)/(1-K) …という一般的な式。
 */
export function rgbToCmyk([r, g, b]: RGB): [number, number, number, number] {
  const k = 1 - Math.max(r, g, b)
  if (k >= 1) return [0, 0, 0, 100]
  const f = (v: number) => Math.round(((1 - v - k) / (1 - k)) * 100)
  return [f(r), f(g), f(b), Math.round(k * 100)]
}

export function cmykToRgb([c, m, y, k]: [number, number, number, number]): RGB {
  const K = k / 100
  return [c, m, y].map((v) => (1 - v / 100) * (1 - K)) as RGB
}

/** CIEDE2000 色差。人の目の感じ方に近い。1 ≒ 並べてやっと分かる差、5 を超えるとはっきり違う */
export function deltaE2000(l1: Lab, l2: Lab): number {
  const [L1, a1, b1] = l1
  const [L2, a2, b2] = l2
  const rad = Math.PI / 180
  const C1 = Math.hypot(a1, b1)
  const C2 = Math.hypot(a2, b2)
  const Cm = (C1 + C2) / 2
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)))
  const a1p = (1 + G) * a1
  const a2p = (1 + G) * a2
  const C1p = Math.hypot(a1p, b1)
  const C2p = Math.hypot(a2p, b2)
  const hp = (b: number, a: number) => {
    if (a === 0 && b === 0) return 0
    const h = Math.atan2(b, a) / rad
    return h >= 0 ? h : h + 360
  }
  const h1p = hp(b1, a1p)
  const h2p = hp(b2, a2p)
  const dLp = L2 - L1
  const dCp = C2p - C1p
  let dhp = 0
  if (C1p * C2p !== 0) {
    dhp = h2p - h1p
    if (dhp > 180) dhp -= 360
    else if (dhp < -180) dhp += 360
  }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * rad)
  const Lmp = (L1 + L2) / 2
  const Cmp = (C1p + C2p) / 2
  let hmp = h1p + h2p
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) > 180) hmp += h1p + h2p < 360 ? 360 : -360
    hmp /= 2
  }
  const T =
    1 -
    0.17 * Math.cos((hmp - 30) * rad) +
    0.24 * Math.cos(2 * hmp * rad) +
    0.32 * Math.cos((3 * hmp + 6) * rad) -
    0.2 * Math.cos((4 * hmp - 63) * rad)
  const dTheta = 30 * Math.exp(-(((hmp - 275) / 25) ** 2))
  const Rc = 2 * Math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7))
  const Sl = 1 + (0.015 * (Lmp - 50) ** 2) / Math.sqrt(20 + (Lmp - 50) ** 2)
  const Sc = 1 + 0.045 * Cmp
  const Sh = 1 + 0.015 * Cmp * T
  const Rt = -Math.sin(2 * dTheta * rad) * Rc
  return Math.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh))
}

export const deltaE = (a: RGB, b: RGB) => deltaE2000(rgbToLab(a), rgbToLab(b))

/**
 * 入力欄の文字をできるだけ色として読む。
 * "#3A7FB8" / "3a7fb8" / "rgb(58,127,184)" / "58 127 184" / "cmyk 68 31 0 28"
 */
export function parseColorInput(text: string): RGB | null {
  const t = text.trim().toLowerCase()
  const hex = hexToRgb(t)
  if (hex) return hex
  const nums = (t.match(/-?\d+(\.\d+)?/g) ?? []).map(Number)
  if (t.startsWith('cmyk') || nums.length === 4) {
    if (nums.length !== 4 || nums.some((n) => n < 0 || n > 100)) return null
    return cmykToRgb(nums as [number, number, number, number])
  }
  if (nums.length === 3 && nums.every((n) => n >= 0 && n <= 255)) return nums.map((n) => n / 255) as RGB
  return null
}
