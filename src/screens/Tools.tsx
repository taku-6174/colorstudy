import { useEffect, useRef, useState } from 'react'
import { parseColorInput, rgbToHex, type RGB } from '../color/convert'
import { chrom, toCss } from '../color/pccs'
import { TopBar, useToast } from '../components/ui'
import { nearestName } from '../content/colorNames'
import { href } from '../router'
import { progress } from '../state/progress'
import { ColorFacts } from './Zukan'

function NameRow({ rgb }: { rgb: RGB }) {
  const n = nearestName(rgb)
  return (
    <div className="card small" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
      <i style={{ width: 28, height: 28, borderRadius: 8, background: n.item.hex, flex: 'none' }} />
      <span>
        近い色名: <b>{n.item.name}</b>（{n.item.yomi}）{n.dE > 12 && <span className="sub"> ・ あまり近くない</span>}
      </span>
    </div>
  )
}

function SaveButtons({ rgb, from }: { rgb: RGB; from: string }) {
  const [toast, show] = useToast()
  const hex = rgbToHex(rgb).toUpperCase()
  return (
    <>
      <div className="row">
        <button
          onClick={() => {
            navigator.clipboard?.writeText(hex).then(
              () => show(`${hex} をコピーしました`),
              () => show('コピーできませんでした'),
            )
          }}
        >
          コードをコピー
        </button>
        <button
          className="main"
          onClick={() => {
            progress.savePalette({ name: `${from} ${hex}`, colors: [hex], tag: nearestName(rgb).item.name })
            show('配色ノートに保存しました')
          }}
        >
          配色ノートに保存
        </button>
      </div>
      {toast}
    </>
  )
}

/** コード（または RGB・CMYK）を入れると色を見せる */
export function CodeLook({ hex }: { hex?: string }) {
  const [text, setText] = useState(hex ? `#${hex.replace('#', '').toUpperCase()}` : '#3A7FB8')
  const rgb = parseColorInput(text)
  return (
    <>
      <TopBar title="コードから色を見る" back={{ name: 'zukan' }} />
      <input className="mono" value={text} onChange={(e) => setText(e.target.value)} aria-label="カラーコード" style={{ fontSize: 20, fontWeight: 700 }} autoCapitalize="characters" spellCheck={false} />
      <p className="sub small" style={{ marginTop: -4 }}>
        例: #3A7FB8 ／ 58 127 184（RGB）／ cmyk 68 31 0 28
      </p>
      {rgb ? (
        <>
          <div className="big-sw" style={{ background: rgbToHex(rgb) }} />
          <ColorFacts rgb={rgb} />
          <NameRow rgb={rgb} />
          <SaveButtons rgb={rgb} from="コード" />
        </>
      ) : (
        <div className="card sub">色として読めませんでした。#RRGGBB の形か、0〜255 の数字3つで入れてください。</div>
      )}
      <p className="fine">CMYKは画面上の簡易な換算です。印刷では紙やインクによって色が変わります。</p>
    </>
  )
}

/** 写真の1か所をタップして色を調べる。写真は端末の中で読むだけで、どこにも送らない */
export function PickPhoto() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [has, setHas] = useState(false)
  const [pt, setPt] = useState<{ x: number; y: number } | null>(null)
  const [rgb, setRgb] = useState<RGB | null>(null)

  const sampleAt = (fx: number, fy: number) => {
    const c = canvas.current
    if (!c) return
    const ctx = c.getContext('2d', { willReadFrequently: true })!
    const x = Math.round(fx * c.width)
    const y = Math.round(fy * c.height)
    // まわり数ピクセルの平均（ノイズで色がぶれないように）
    const r = Math.max(2, Math.round(c.width / 200))
    const x0 = Math.max(0, x - r)
    const y0 = Math.max(0, y - r)
    const w = Math.min(c.width - x0, r * 2 + 1)
    const h = Math.min(c.height - y0, r * 2 + 1)
    const d = ctx.getImageData(x0, y0, w, h).data
    let R = 0
    let G = 0
    let B = 0
    const n = d.length / 4
    for (let i = 0; i < d.length; i += 4) {
      R += d[i]
      G += d[i + 1]
      B += d[i + 2]
    }
    setRgb([R / n / 255, G / n / 255, B / n / 255])
  }

  const draw = (img: CanvasImageSource, w: number, h: number) => {
    const c = canvas.current!
    const scale = Math.min(1, 1200 / Math.max(w, h))
    c.width = Math.round(w * scale)
    c.height = Math.round(h * scale)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    setHas(true)
    setPt({ x: 0.5, y: 0.5 })
    sampleAt(0.5, 0.5)
  }

  const onFile = (f?: File) => {
    if (!f) return
    const url = URL.createObjectURL(f)
    const img = new Image()
    img.onload = () => {
      draw(img, img.naturalWidth, img.naturalHeight)
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  const sample = () => {
    // 見本の写真のかわりに、その場で風景の絵を描く
    const c = document.createElement('canvas')
    c.width = 900
    c.height = 600
    const g = c.getContext('2d')!
    const sky = g.createLinearGradient(0, 0, 0, 360)
    sky.addColorStop(0, toCss(chrom(17, 'lt')))
    sky.addColorStop(1, toCss(chrom(16, 'p')))
    g.fillStyle = sky
    g.fillRect(0, 0, 900, 360)
    g.fillStyle = toCss(chrom(7, 'b'))
    g.beginPath()
    g.arc(700, 140, 70, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = toCss(chrom(12, 'dk'))
    g.beginPath()
    g.moveTo(60, 380)
    g.lineTo(240, 120)
    g.lineTo(420, 380)
    g.fill()
    g.fillStyle = toCss(chrom(11, 'd'))
    g.fillRect(0, 360, 900, 240)
    g.fillStyle = toCss(chrom(2, 'v'))
    g.fillRect(560, 400, 90, 90)
    g.fillStyle = toCss(chrom(20, 'dp'))
    g.fillRect(680, 420, 120, 70)
    draw(c, 900, 600)
  }

  const onPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!has || (e.type === 'pointermove' && e.buttons === 0)) return
    const r = e.currentTarget.getBoundingClientRect()
    const fx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    const fy = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    setPt({ x: fx, y: fy })
    sampleAt(fx, fy)
  }

  useEffect(() => () => setRgb(null), [])

  return (
    <>
      <TopBar title="写真から色を調べる" back={{ name: 'zukan' }} />
      <div className="photo" onPointerDown={onPointer} onPointerMove={onPointer} style={{ display: has ? 'block' : 'none' }}>
        <canvas ref={canvas} />
        {pt && <span className="ring-pick" style={{ left: `${pt.x * 100}%`, top: `${pt.y * 100}%`, background: rgb ? rgbToHex(rgb) : undefined }} />}
      </div>
      {!has && (
        <div className="card center" style={{ padding: '36px 16px' }}>
          <p className="sub">写真を選ぶと、タップした所の色が分かります。</p>
        </div>
      )}
      <div className="row">
        <label className="btn main" style={{ cursor: 'pointer' }}>
          {has ? '別の写真' : '写真を選ぶ'}
          <input type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} style={{ display: 'none' }} />
        </label>
        <button onClick={sample}>見本の絵で試す</button>
      </div>
      {has && <p className="sub small center">見たい所をタップ（指でずらして調整）</p>}
      {rgb && (
        <>
          <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <i style={{ width: 56, height: 56, borderRadius: 12, background: rgbToHex(rgb), flex: 'none' }} />
            <div className="small">
              <b className="mono" style={{ fontSize: 17 }}>
                {rgbToHex(rgb).toUpperCase()}
              </b>
              <br />
              <span className="sub">{nearestName(rgb).item.name}に近い</span>
            </div>
          </div>
          <ColorFacts rgb={rgb} />
          <NameRow rgb={rgb} />
          <SaveButtons rgb={rgb} from="写真" />
          <a className="tag" href={href({ name: 'code', hex: rgbToHex(rgb) })}>
            コードの画面で見る →
          </a>
        </>
      )}
      <p className="fine">写真の色は、照明やカメラの設定で変わります（授業の「照明と見え方」の話）。写真は端末の中で読むだけで、どこにも送りません。</p>
    </>
  )
}
