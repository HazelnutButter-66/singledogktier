import { deckByKey, deckImage, deckLabel, deckName, hue } from './decks'

// Draws a tier list onto a canvas and returns it as a PNG blob.
// Card images come from this site (public/decks), so the canvas is never "tainted" and can be exported.

const FONT = '"Noto Sans SC","Microsoft YaHei","PingFang SC",system-ui,-apple-system,"Segoe UI",sans-serif'

const loadImage = src => new Promise(resolve => {
  const img = new Image()
  img.onload = () => resolve(img)
  img.onerror = () => resolve(null) // missing image -> coloured tile
  img.src = src
})

// split text into lines that fit maxW (breaks between words, or between characters for long words / Chinese)
function wrap(ctx, text, maxW) {
  const lines = []
  let line = ''
  for (const ch of [...String(text)]) {
    if (ctx.measureText(line + ch).width > maxW && line) { lines.push(line.trimEnd()); line = ch.trimStart() } else line += ch
  }
  if (line.trim()) lines.push(line.trimEnd())
  return lines
}

// wrap at spaces; if a single word is still too wide, shrink the font (down to 14px), and only then break inside the word
function fitLabel(ctx, text, maxW, start = 24) {
  for (let size = start; size >= 14; size -= 1) {
    ctx.font = `800 ${size}px ${FONT}`
    const words = String(text).split(/\s+/).filter(Boolean)
    if (words.every(w => ctx.measureText(w).width <= maxW)) {
      const lines = []
      let line = ''
      for (const w of words) {
        const next = line ? `${line} ${w}` : w
        if (line && ctx.measureText(next).width > maxW) { lines.push(line); line = w } else line = next
      }
      if (line) lines.push(line)
      return { lines, size }
    }
  }
  ctx.font = `800 14px ${FONT}`
  return { lines: wrap(ctx, text, maxW), size: 14 } // e.g. Chinese text has no spaces: break between characters
}

const textOn = hex => {
  const n = parseInt(hex.replace('#', '').padEnd(6, '0').slice(0, 6), 16)
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return lum > 0.6 ? '#111827' : '#ffffff'
}

const roundRect = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r) }

// round picture, cover-fitted and centred on (cx, cy)
function drawCircle(ctx, img, cx, cy, d) {
  ctx.save()
  ctx.beginPath(); ctx.arc(cx, cy, d / 2, 0, Math.PI * 2); ctx.clip()
  const r = Math.max(d / img.width, d / img.height)
  ctx.drawImage(img, cx - (img.width * r) / 2, cy - (img.height * r) / 2 - d * 0.04, img.width * r, img.height * r)
  ctx.restore()
}

// banner = wide cover picture (fixed 1200 x 450); avatar = round profile picture on the left. Either, both, or neither.
export async function buildTierImage({ title, tiers, lang, credit, avatar, banner }) {
  const W = 1200, pad = 24, labelW = 170, gap = 8, tw = 84, th = 112, footH = 52
  const [bn, pf] = await Promise.all([banner ? loadImage(banner) : null, avatar ? loadImage(avatar) : null])
  const bannerH = bn ? 450 : 0
  const titleH = bn ? bannerH + 8 : pf ? 128 : 84
  const rowInner = W - pad * 2 - labelW - 16
  const cols = Math.max(1, Math.floor((rowInner + gap) / (tw + gap)))

  // layout
  const rows = tiers.map(t => {
    const lines = Math.max(1, Math.ceil(t.items.length / cols))
    return { ...t, h: Math.max(112, lines * (th + gap) + gap) }
  })
  const H = titleH + rows.reduce((a, r) => a + r.h + 6, 0) + footH
  // keep the canvas small enough for phones (iOS Safari gives up around 16 million pixels) and the PNG a sensible size
  let scale = 2
  while (scale > 1 && W * scale * H * scale > 12e6) scale -= 0.25

  const canvas = document.createElement('canvas')
  canvas.width = W * scale
  canvas.height = H * scale
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)

  // load all card images first
  const keys = [...new Set(tiers.flatMap(t => t.items))]
  const imgs = {}
  await Promise.all(keys.map(async k => { imgs[k] = await loadImage(deckImage(deckByKey[k])) }))

  // background + title
  ctx.fillStyle = '#0d0f17'; ctx.fillRect(0, 0, W, H)
  ctx.textBaseline = 'middle'
  if (bn) {
    // the banner fills the top edge to edge and fades into the page background, so its lower edge is hidden
    const k = Math.max(W / bn.width, bannerH / bn.height) // cover-fit, keeping the upper part (faces) in view
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, bannerH); ctx.clip()
    ctx.drawImage(bn, (W - bn.width * k) / 2, (bannerH - bn.height * k) * 0.25, bn.width * k, bn.height * k)
    ctx.restore()
    const fade = ctx.createLinearGradient(0, bannerH * 0.4, 0, bannerH)
    fade.addColorStop(0, 'rgba(13,15,23,0)')
    fade.addColorStop(0.55, 'rgba(13,15,23,.88)')
    fade.addColorStop(1, 'rgba(13,15,23,1)')
    ctx.fillStyle = fade; ctx.fillRect(0, bannerH * 0.4, W, bannerH * 0.6 + 1)
    if (pf) {
      // profile circle at the left, name and site line to its right
      const d = 150, cx = pad + 28 + d / 2, cy = bannerH - 108
      drawCircle(ctx, pf, cx, cy, d)
      const tx = cx + d / 2 + 34
      ctx.textAlign = 'left'
      ctx.fillStyle = '#ffffff'; ctx.font = `800 54px ${FONT}`
      ctx.fillText(title, tx, cy - 20, W - tx - pad)
      ctx.fillStyle = '#cbd5e1'; ctx.font = `600 22px ${FONT}`
      ctx.fillText(credit, tx, cy + 36, W - tx - pad)
    } else {
      ctx.textAlign = 'center'
      ctx.fillStyle = '#ffffff'; ctx.font = `800 56px ${FONT}`
      ctx.fillText(title, W / 2, bannerH - 92, W - 80)
      ctx.fillStyle = '#cbd5e1'; ctx.font = `600 22px ${FONT}`
      ctx.fillText(credit, W / 2, bannerH - 40, W - 80)
      ctx.textAlign = 'left'
    }
  } else if (pf) {
    // no banner: a header row with the round picture on the left and the title beside it
    const d = 92, cx = pad + 10 + d / 2
    drawCircle(ctx, pf, cx, titleH / 2, d)
    ctx.fillStyle = '#ffffff'; ctx.font = `800 40px ${FONT}`; ctx.textAlign = 'left'
    ctx.fillText(title, cx + d / 2 + 28, titleH / 2 + 2, W - cx - d / 2 - 28 - pad)
  } else {
    ctx.fillStyle = '#ffffff'; ctx.font = `800 34px ${FONT}`
    ctx.fillText(title, pad, titleH / 2 + 4, W - pad * 2)
  }
  let y = titleH
  for (const row of rows) {
    // row background + colored label
    ctx.fillStyle = '#161926'; roundRect(ctx, pad, y, W - pad * 2, row.h, 12); ctx.fill()
    ctx.fillStyle = row.color; roundRect(ctx, pad, y, labelW, row.h, [12, 0, 0, 12]); ctx.fill()
    ctx.fillStyle = textOn(row.color); ctx.textAlign = 'center'
    const { lines: all, size } = fitLabel(ctx, row.name || '', labelW - 24)
    const lines = all.slice(0, 4)
    lines.forEach((ln, i) => ctx.fillText(ln, pad + labelW / 2, y + row.h / 2 + (i - (lines.length - 1) / 2) * (size + 6), labelW - 16))
    ctx.textAlign = 'left'

    // cards
    row.items.forEach((k, i) => {
      const d = deckByKey[k]
      const x = pad + labelW + 8 + (i % cols) * (tw + gap)
      const cy = y + gap + Math.floor(i / cols) * (th + gap)
      ctx.save()
      roundRect(ctx, x, cy, tw, th, 8); ctx.clip()
      ctx.fillStyle = `hsl(${hue(d.series)} 45% 30%)`; ctx.fillRect(x, cy, tw, th)
      const img = imgs[k]
      if (img) {
        // cover-fit the picture inside the card
        const r = Math.max(tw / img.width, th / img.height)
        const w = img.width * r, h = img.height * r
        ctx.drawImage(img, x + (tw - w) / 2, cy + (th - h) / 2, w, h)
        // solid bar along the bottom with the IP name
        ctx.font = `700 10px ${FONT}`
        const nameLines = wrap(ctx, deckName(d, lang), tw - 8).slice(0, 2)
        const barH = nameLines.length * 12 + 6
        ctx.fillStyle = 'rgba(0,0,0,.82)'; ctx.fillRect(x, cy + th - barH, tw, barH)
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'
        nameLines.forEach((ln, j) => ctx.fillText(ln, x + tw / 2, cy + th - barH + 9 + j * 12))
        ctx.textAlign = 'left'
      } else {
        ctx.fillStyle = '#fff'; ctx.font = `700 12px ${FONT}`; ctx.textAlign = 'center'
        const nl = wrap(ctx, deckName(d, lang), tw - 10).slice(0, 5)
        nl.forEach((ln, j) => ctx.fillText(ln, x + tw / 2, cy + th / 2 + (j - (nl.length - 1) / 2) * 15))
        ctx.font = `600 10px ${FONT}`; ctx.fillStyle = 'rgba(255,255,255,.7)'
        ctx.fillText(`#${deckLabel(d)}`, x + tw / 2, cy + th - 10)
        ctx.textAlign = 'left'
      }
      ctx.restore()
    })
    y += row.h + 6
  }

  ctx.fillStyle = '#9aa1bb'; ctx.font = `500 15px ${FONT}`; ctx.textAlign = 'right'
  ctx.fillText(credit, W - pad, H - footH / 2 + 2)

  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'))
}
