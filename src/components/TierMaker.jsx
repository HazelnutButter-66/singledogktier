import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  DndContext, DragOverlay, MouseSensor, useSensor, useSensors,
  useDraggable, useDroppable, pointerWithin, rectIntersection,
} from '@dnd-kit/core'
import { deckByKey, deckImage, deckName, deckLabel, deckSearchText, hue, palette } from '../utils/decks'
import { useLang } from '../i18n'
import { buildTierImage } from '../utils/exportImage'
import SeriesHover from './SeriesHover'
import IpSelect from './IpSelect'
import { blank, fromCurrent, findContainer, loadStore, makeList, moveDeck, newTierId, parseImport, saveStore } from '../utils/makerState'

// ---------- one deck thumbnail (draggable, and a drop target so items can be reordered) ----------
function Face({ d, dragging }) {
  const [broken, setBroken] = useState(false)
  const { lang } = useLang()
  return (
    <div
      title={`${deckName(d, lang)} #${deckLabel(d)}`}
      className={`relative grid aspect-[3/4] w-[54px] flex-none sm:w-[76px] place-items-center overflow-hidden rounded-lg border border-line p-1 text-center text-[10px] leading-tight font-bold break-words text-white select-none ${dragging ? 'shadow-xl shadow-black/60 ring-2 ring-accent2' : ''}`}
      style={{ background: `hsl(${hue(d.series)} 45% 30%)` }}
    >
      {/* pointer-events-none: a long press on the image must not open the phone's "save image" menu, which cancels the drag */}
      {!broken && <img src={deckImage(d)} alt="" draggable={false} loading="lazy" onError={() => setBroken(true)} className="pointer-events-none absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-110" />}
      {/* no picture: name fills the tile. With a picture: a solid bar along the bottom shows the IP name */}
      {broken
        ? <span>{deckName(d, lang)}</span>
        : <span className="absolute inset-x-0 bottom-0 line-clamp-2 bg-black/80 px-0.5 py-0.5 text-[8px] transition-colors group-hover:bg-accent2 group-hover:text-[#06222a] leading-[1.15] sm:px-1 sm:text-[9px] font-bold text-white">{deckName(d, lang)}</span>}
    </div>
  )
}

// Tap (or long-press) a deck to open the "Move to…" menu. On a computer you can also drag with the mouse.
const MenuCtx = createContext({ open() {} })

function Thumb({ d }) {
  const { open } = useContext(MenuCtx)
  const drag = useDraggable({ id: d.key, data: { type: 'deck' } })
  const drop = useDroppable({ id: d.key, data: { type: 'deck' } })
  return (
    <div
      ref={n => { drag.setNodeRef(n); drop.setNodeRef(n) }}
      {...drag.listeners} {...drag.attributes}
      onClick={() => open(d.key)}
      onContextMenu={e => { e.preventDefault(); open(d.key) }}
      data-series={d.series}
      className={`group cursor-pointer rounded-lg transition duration-150 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/50 select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] ${drag.isDragging ? 'opacity-30' : ''} ${drop.isOver && !drag.isDragging ? 'outline-2 outline-accent2' : ''}`}
    >
      <Face d={d} />
    </div>
  )
}

function Drop({ id, className, children }) {
  const { setNodeRef, isOver } = useDroppable({ id, data: { type: 'container' } })
  return <div ref={setNodeRef} className={`${className} ${isOver ? 'bg-accent2/10' : ''}`}>{children}</div>
}

// ---------- "Move to…" sheet ----------
function MoveMenu({ deckKey, tiers, current, onPick, onClose }) {
  const { t, lang } = useLang()
  const d = deckByKey[deckKey]
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  const row = 'flex w-full items-center gap-3 rounded-lg border border-line bg-panel px-3 py-2.5 text-left text-[15px] hover:brightness-125 disabled:opacity-50'
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}
        className="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl border border-line bg-panel2 p-4 sm:max-w-sm sm:rounded-2xl">
        <div className="mb-4 flex items-center gap-3">
          <Face d={d} />
          <div className="min-w-0"><b className="block truncate">{deckName(d, lang)}</b><span className="text-xs text-mute">#{deckLabel(d)}</span></div>
        </div>
        <p className="mb-2 text-xs font-semibold tracking-wide text-mute uppercase">{t('maker.moveTo')}</p>
        <div className="grid gap-1.5">
          {tiers.map(x => (
            <button key={x.id} className={row} disabled={current === x.id} onClick={() => onPick(x.id)}>
              <i className="size-3.5 flex-none rounded-full" style={{ background: x.color }} />
              <span className="flex-1 truncate">{x.name || '—'}</span>
              {current === x.id && <span className="text-xs text-mute">{t('maker.current')}</span>}
            </button>
          ))}
          <button className={row} disabled={current === 'pool'} onClick={() => onPick('pool')}>
            <i className="size-3.5 flex-none rounded-full border border-mute" />
            <span className="flex-1">{t('maker.toPool')}</span>
            {current === 'pool' && <span className="text-xs text-mute">{t('maker.current')}</span>}
          </button>
        </div>
        <button onClick={onClose} className="mt-3 w-full rounded-lg border border-line py-2.5 text-sm font-semibold hover:brightness-125">{t('maker.cancel')}</button>
      </div>
    </div>
  )
}

// ---------- tier row ----------
function TierRow({ tier, index, count, onChange, onMove, onRemove }) {
  const [open, setOpen] = useState(false)
  const { t } = useLang()
  const btn = 'grid size-6 place-items-center rounded bg-black/25 text-xs text-white hover:bg-black/45 disabled:opacity-30'
  return (
    <div className="grid overflow-hidden rounded-xl border border-line bg-panel sm:grid-cols-[120px_1fr]">
      <div className="relative flex items-center gap-2 p-2.5 sm:flex-col sm:items-stretch sm:justify-between" style={{ background: tier.color }}>
        <textarea
          value={tier.name} onChange={e => onChange({ name: e.target.value.replace(/\n/g, ' ') })} onKeyDown={e => e.key === 'Enter' && e.preventDefault()}
          aria-label={t('maker.tierName')} maxLength={24} rows={2}
          className="w-full min-w-0 resize-none rounded bg-black/20 max-sm:flex-1 px-1.5 py-1 text-sm leading-tight font-bold text-white outline-none placeholder:text-white/60 focus:bg-black/35"
        />
        <div className="flex gap-1 max-sm:flex-none sm:flex-wrap">
          <button className={btn} onClick={() => onMove(-1)} disabled={index === 0} aria-label={t('maker.up')}>↑</button>
          <button className={btn} onClick={() => onMove(1)} disabled={index === count - 1} aria-label={t('maker.down')}>↓</button>
          <button className={btn} onClick={() => setOpen(o => !o)} aria-label={t('maker.color')}>🎨</button>
          <button className={btn} onClick={onRemove} aria-label={t('maker.delete')}>✕</button>
        </div>
        {open && (
          <div className="absolute top-full left-2 z-20 mt-1 grid grid-cols-6 gap-1.5 rounded-lg border border-line bg-panel2 p-2 shadow-xl">
            {palette.map(c => (
              <button key={c} onClick={() => { onChange({ color: c }); setOpen(false) }} aria-label={c}
                className={`size-6 rounded-full border-2 ${c === tier.color ? 'border-white' : 'border-transparent'}`} style={{ background: c }} />
            ))}
          </div>
        )}
      </div>
      <Drop id={tier.id} className="flex min-h-[104px] flex-wrap content-start gap-1.5 p-2">
        {tier.items.map(k => <Thumb key={k} d={deckByKey[k]} />)}
        {!tier.items.length && <p className="m-auto text-sm text-mute">{t('maker.dropHere')}</p>}
      </Drop>
    </div>
  )
}

// ---------- the page ----------
export default function TierMaker() {
  const { t, lang } = useLang()
  const [store, setStore] = useState(() => loadStore(t('maker.defaultName', { n: 1 }), x => t(`tier.${x.id}.short`)))
  const [query, setQuery] = useState('')
  const [ip, setIp] = useState('')                  // pool filter: '' = all IPs
  const [collapsed, setCollapsed] = useState(() => new Set()) // IP groups folded shut in the pool
  const [activeKey, setActiveKey] = useState(null) // deck being dragged
  const [menuKey, setMenuKey] = useState(null)     // deck whose "Move to…" menu is open
  useEffect(() => { saveStore(store) }, [store])

  // the list being edited; `state` / `setState` work on it exactly like a single list
  const active = store.lists.find(l => l.id === store.activeId)
  const state = { tiers: active.tiers, pool: active.pool }
  const setState = fn => setStore(st => ({ ...st, lists: st.lists.map(l => (l.id === st.activeId ? { ...l, ...fn({ tiers: l.tiers, pool: l.pool }) } : l)) }))

  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }))
  // prefer a deck under the pointer (insert before it), otherwise the tier/pool box
  const collision = args => {
    const hits = pointerWithin(args)
    const list = hits.length ? hits : rectIntersection(args)
    const isDeck = h => h.data?.droppableContainer?.data?.current?.type === 'deck'
    const deck = list.find(h => isDeck(h) && h.id !== args.active.id)
    return deck ? [deck] : list.filter(h => !isDeck(h))
  }

  const onDragEnd = ({ active: a, over }) => {
    setActiveKey(null)
    if (!over) return
    const key = a.id
    if (over.data.current?.type === 'deck') {
      if (over.id === key) return
      setState(s => moveDeck(s, key, findContainer(s, over.id), over.id))
    } else {
      setState(s => moveDeck(s, key, over.id))
    }
  }

  const q = query.trim().toLowerCase()
  const pool = useMemo(
    () => state.pool.filter(k => (!ip || deckByKey[k].series === ip) && (!q || deckSearchText(deckByKey[k]).includes(q))),
    [state.pool, q, ip],
  )
  // the pool grouped under one heading per IP, sorted by the IP's name
  const groups = useMemo(() => {
    const m = new Map()
    pool.forEach(k => { const s = deckByKey[k].series; if (!m.has(s)) m.set(s, []); m.get(s).push(k) })
    return [...m].map(([slug, keys]) => ({ slug, name: deckName({ series: slug }, lang), keys }))
      .sort((a, b) => a.name.localeCompare(b.name, lang === 'zh' ? 'zh-CN' : 'en'))
  }, [pool, lang])
  const toggleGroup = slug => setCollapsed(c => { const n = new Set(c); n.has(slug) ? n.delete(slug) : n.add(slug); return n })

  // ----- tiers -----
  const updateTier = (id, patch) => setState(s => ({ ...s, tiers: s.tiers.map(x => (x.id === id ? { ...x, ...patch } : x)) }))
  const moveTier = (i, dir) => setState(s => {
    const tiers = [...s.tiers]; const j = i + dir
    if (j < 0 || j >= tiers.length) return s
    ;[tiers[i], tiers[j]] = [tiers[j], tiers[i]]
    return { ...s, tiers }
  })
  const removeTier = id => {
    const tier = state.tiers.find(x => x.id === id)
    if (tier.items.length && !confirm(t('maker.confirmDelete', { name: tier.name, n: tier.items.length }))) return
    setState(s => ({ tiers: s.tiers.filter(x => x.id !== id), pool: [...s.pool, ...tier.items] }))
  }
  const addTier = () => setState(s => ({ ...s, tiers: [...s.tiers, { id: newTierId(), name: t('maker.newTier'), color: palette[s.tiers.length % palette.length], items: [] }] }))

  // ----- several lists -----
  const addList = (base, name) => setStore(st => { const l = makeList(name, base); return { lists: [...st.lists, l], activeId: l.id } })
  const nextName = () => t('maker.defaultName', { n: store.lists.length + 1 })
  const newBlank = () => addList(blank(), nextName())
  const newOfficial = () => addList(fromCurrent(x => t(`tier.${x.id}.short`)), nextName())
  const duplicate = () => addList({ tiers: active.tiers.map(x => ({ ...x, id: newTierId(), items: [...x.items] })), pool: [...active.pool], avatar: active.avatar, banner: active.banner }, t('maker.copySuffix', { name: active.name }))
  const rename = () => {
    const n = prompt(t('maker.promptName'), active.name)
    if (n && n.trim()) setStore(st => ({ ...st, lists: st.lists.map(l => (l.id === st.activeId ? { ...l, name: n.trim().slice(0, 40) } : l)) }))
  }
  const removeList = () => {
    if (store.lists.length < 2 || !confirm(t('maker.confirmDeleteList', { name: active.name }))) return
    setStore(st => {
      const i = st.lists.findIndex(l => l.id === st.activeId)
      const lists = st.lists.filter(l => l.id !== st.activeId)
      return { lists, activeId: lists[Math.min(i, lists.length - 1)].id }
    })
  }

  // two pictures per list, both shrunk so they stay small in browser storage (they never leave this device):
  //   banner = wide cover picture, 1200 x 450;  avatar = round profile picture, 256 x 256. Faces are kept (the upper part wins when cropping).
  const SIZES = { banner: [1200, 450], avatar: [256, 256] }
  const setPic = (field, value) => setStore(st => ({ ...st, lists: st.lists.map(l => (l.id === st.activeId ? { ...l, [field]: value } : l)) }))
  const pickPic = field => e => {
    const file = e.target.files?.[0]
    e.target.value = '' // lets the same file be chosen again later
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 15 * 1024 * 1024) return alert(t('maker.avatarBad'))
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const [cw, ch] = SIZES[field]
      const c = document.createElement('canvas')
      c.width = cw; c.height = ch
      const r = Math.max(cw / img.width, ch / img.height)
      const ctx = c.getContext('2d')
      ctx.fillStyle = '#161926'; ctx.fillRect(0, 0, cw, ch)
      ctx.drawImage(img, (cw - img.width * r) / 2, (ch - img.height * r) * 0.25, img.width * r, img.height * r)
      URL.revokeObjectURL(url)
      setPic(field, c.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => { URL.revokeObjectURL(url); alert(t('maker.avatarBad')) }
    img.src = url
  }
  // load a downloaded file back in, as a new list (it never overwrites the list you are editing)
  const importFile = async e => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('too big')
      const { name, ...base } = parseImport(await file.text())
      addList(base, name || file.name.replace(/\.json$/i, '') || nextName())
    } catch {
      alert(t('maker.importBad'))
    }
  }

  const download = () => {
    // `key` is what Import reads back; `name` is only there so a person can read the file
    const out = {
      app: 'singledogk-tierlist', version: 1,
      name: active.name,
      avatar: active.avatar || '',
      banner: active.banner || '',
      tiers: state.tiers.map(x => ({ name: x.name, color: x.color, decks: x.items.map(k => ({ key: k, name: `${deckName(deckByKey[k], lang)} #${deckLabel(deckByKey[k])}` })) })),
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }))
    a.download = `${active.name.replace(/[^\p{L}\p{N}_-]+/gu, '_') || 'tier-list'}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  // draw the list into a PNG (used by both Preview and Build image)
  const makeBlob = tiers => buildTierImage({ title: active.name, tiers, lang, credit: t('img.credit'), avatar: active.avatar, banner: active.banner })
  const fileName = `${active.name.replace(/[^\p{L}\p{N}_-]+/gu, '_') || 'tier-list'}.png`

  // Preview: show the finished picture on this page before building / saving it
  const [preview, setPreview] = useState(null) // { url, file }
  const closePreview = () => setPreview(p => { if (p) URL.revokeObjectURL(p.url); return null })
  useEffect(() => {
    if (!preview) return
    const onKey = e => { if (e.key === 'Escape') closePreview() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [preview])
  const showPreview = async () => {
    if (building) return
    const tiers = state.tiers.filter(x => x.items.length)
    if (!tiers.length) return alert(t('maker.imgEmpty'))
    setBuilding(true)
    try {
      const url = URL.createObjectURL(await makeBlob(tiers))
      setPreview(p => { if (p) URL.revokeObjectURL(p.url); return { url, file: fileName } })
    } catch {
      alert(t('maker.imgFail'))
    } finally {
      setBuilding(false)
    }
  }

  // draw the list into a PNG and show it in a new tab, so it can be saved with right-click / long-press
  const [building, setBuilding] = useState(false)
  const buildImage = async () => {
    if (building) return
    const tiers = state.tiers.filter(x => x.items.length)
    if (!tiers.length) return alert(t('maker.imgEmpty'))
    setBuilding(true)
    const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
    const win = window.open('', '_blank') // must open inside the click, or popup blockers stop it
    // show a message right away: a big list takes a few seconds, and a blank tab looks broken
    if (win) {
      win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(active.name)}</title></head><body style="margin:0;background:#0d0f17;color:#9aa1bb;font:16px system-ui,sans-serif;display:grid;place-items:center;height:100vh;text-align:center;padding:0 24px">${esc(t('img.building'))}</body></html>`)
      win.document.close()
    }
    try {
      const blob = await makeBlob(tiers)
      const url = URL.createObjectURL(blob)
      const file = `${active.name.replace(/[^\p{L}\p{N}_-]+/gu, '_') || 'tier-list'}.png`
      if (win) {
        win.document.open()
        win.document.write(`<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(active.name)}</title></head>
<body style="margin:0;background:#0d0f17;color:#9aa1bb;font:15px system-ui,sans-serif;text-align:center">
<p style="margin:14px">${esc(t('img.hint'))} <a href="${url}" download="${esc(file)}" style="color:#22d3ee;font-weight:600">${esc(t('img.download'))}</a></p>
<img src="${url}" alt="${esc(active.name)}" style="max-width:100%;height:auto;display:block;margin:0 auto 24px"></body></html>`)
        win.document.close()
      } else {
        const a = document.createElement('a'); a.href = url; a.download = file; a.click() // popup was blocked: just download it
      }
    } catch {
      win?.close()
      alert(t('maker.imgFail'))
    } finally {
      setBuilding(false)
    }
  }

  const tb = 'rounded-[10px] border border-line bg-panel px-3.5 py-2 text-sm font-semibold hover:brightness-125 disabled:opacity-40 disabled:hover:brightness-100'
  const placed = state.tiers.reduce((a, x) => a + x.items.length, 0)

  return (
    <MenuCtx.Provider value={{ open: setMenuKey }}>
    <DndContext sensors={sensors} collisionDetection={collision} onDragStart={e => { setMenuKey(null); setActiveKey(e.active.id) }} onDragEnd={onDragEnd} onDragCancel={() => setActiveKey(null)}>
      <header className="border-b border-line bg-panel py-10">
        <div className="mx-auto max-w-7xl px-5">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('maker.title1')} <span className="text-accent2">{t('maker.title2')}</span></h1>
          <p className="mt-2 max-w-2xl text-mute">{t('maker.intro')}</p>
          <p className="mt-1 text-sm text-accent2">{t('maker.hint')}</p>

          <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-bg p-2.5">
            <label htmlFor="list-select" className="px-1 text-sm text-mute">{t('maker.lists')}</label>
            <select id="list-select" value={store.activeId} onChange={e => { setStore(st => ({ ...st, activeId: e.target.value })); setQuery('') }}
              className="min-w-[160px] max-w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm font-semibold outline-none focus:border-accent2">
              {store.lists.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
            <button className={tb} onClick={rename}>{t('maker.rename')}</button>
            <button className={tb} onClick={duplicate}>{t('maker.duplicate')}</button>
            <button className={tb} onClick={removeList} disabled={store.lists.length < 2}>{t('maker.deleteList')}</button>
            <div className="flex w-full flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-2.5">
              <div className="flex items-center gap-2">
                {active.banner
                  ? <img src={active.banner} alt="" className="h-10 w-[107px] rounded-md border border-line object-cover" />
                  : <span className="grid h-10 w-[107px] place-items-center rounded-md border border-dashed border-line text-[11px] text-mute">1200 × 450</span>}
                <label className={`${tb} cursor-pointer`}>
                  {active.banner ? t('maker.bannerChange') : t('maker.banner')}
                  <input type="file" accept="image/*" className="hidden" onChange={pickPic('banner')} />
                </label>
                {active.banner && <button className={tb} onClick={() => setPic('banner', '')}>{t('maker.bannerRemove')}</button>}
              </div>
              <div className="flex items-center gap-2">
                {active.avatar
                  ? <img src={active.avatar} alt="" className="size-10 rounded-full border border-line object-cover" />
                  : <span className="grid size-10 place-items-center rounded-full border border-dashed border-line text-lg text-mute">👤</span>}
                <label className={`${tb} cursor-pointer`}>
                  {active.avatar ? t('maker.avatarChange') : t('maker.avatar')}
                  <input type="file" accept="image/*" className="hidden" onChange={pickPic('avatar')} />
                </label>
                {active.avatar && <button className={tb} onClick={() => setPic('avatar', '')}>{t('maker.avatarRemove')}</button>}
              </div>
            </div>          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button className={`${tb} !border-accent !bg-accent text-white`} onClick={addTier}>{t('maker.add')}</button>
            <button className={tb} onClick={newBlank}>{t('maker.newBlank')}</button>
            <button className={tb} onClick={newOfficial}>{t('maker.newOfficial')}</button>
            <button className={tb} onClick={showPreview} disabled={building}>{t('maker.preview')}</button>
            <button className={`${tb} !border-accent2 text-accent2`} onClick={buildImage} disabled={building}>{building ? t('maker.building') : t('maker.buildImage')}</button>
            {/* Download / Import JSON are hidden for now. The code (download, importFile) is still above; put these back to show them:
            <button className={tb} onClick={download}>{t('maker.download')}</button>
            <label className={`${tb} cursor-pointer`}>{t('maker.import')}<input type="file" accept=".json,application/json" className="hidden" onChange={importFile} /></label> */}
          </div>
        </div>
      </header>

      <SeriesHover className="mx-auto grid max-w-7xl items-start gap-6 px-5 py-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-2.5">
          {state.tiers.map((tr, i) => (
            <TierRow key={tr.id} tier={tr} index={i} count={state.tiers.length}
              onChange={p => updateTier(tr.id, p)} onMove={d => moveTier(i, d)} onRemove={() => removeTier(tr.id)} />
          ))}
          {!state.tiers.length && <p className="rounded-xl border border-dashed border-line p-8 text-center text-mute">{t('maker.noTiers')}</p>}
        </div>

        {/* wide screens: the pool sits on the right and stays in view while you scroll the tiers; phones: it goes below */}
        <section className="rounded-2xl border border-line bg-panel lg:sticky lg:top-[76px]">
          <div className="flex flex-wrap items-center gap-3 border-b border-line p-3">
            <h2 className="font-semibold">{t('maker.pool')} <span className="font-normal text-mute">· {t('maker.poolCount', { left: state.pool.length, placed })}</span></h2>
            <div className="ml-auto flex min-w-0 flex-wrap gap-2">
              <IpSelect value={ip} onChange={setIp} className="!bg-bg !py-1.5" />
              <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t('maker.searchPool')} aria-label={t('maker.searchPool')}
                className="min-w-[140px] flex-1 rounded-[10px] border border-line bg-bg px-3 py-1.5 text-sm outline-none focus:border-accent2" />
            </div>
          </div>
          <Drop id="pool" className="max-h-[420px] min-h-[120px] overflow-y-auto p-3 lg:max-h-[calc(100vh-200px)]">
            {groups.map(g => {
              const shut = collapsed.has(g.slug) && !ip && !q // searching or filtering always shows the matches
              return (
                <div key={g.slug} className="mb-2">
                  <button onClick={() => toggleGroup(g.slug)} aria-expanded={!shut}
                    className="mb-1.5 flex w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left text-sm font-semibold hover:bg-panel2">
                    <span className="w-3 text-xs text-mute">{shut ? '▸' : '▾'}</span>
                    <span className="truncate">{g.name}</span>
                    <span className="ml-auto text-xs font-normal text-mute">{g.keys.length}</span>
                  </button>
                  {!shut && <div className="flex flex-wrap gap-1.5">{g.keys.map(k => <Thumb key={k} d={deckByKey[k]} />)}</div>}
                </div>
              )
            })}
            {!pool.length && <p className="py-6 text-center text-sm text-mute">{state.pool.length ? t('maker.poolNoMatch') : t('maker.poolEmpty')}</p>}
          </Drop>
        </section>
      </SeriesHover>

      <DragOverlay dropAnimation={null}>{activeKey ? <Face d={deckByKey[activeKey]} dragging /> : null}</DragOverlay>
    </DndContext>

    {preview && (
      <div className="fixed inset-0 z-50 flex flex-col bg-black/85" onClick={closePreview}>
        <div className="mx-auto flex w-full max-w-3xl items-center gap-2 p-3" onClick={e => e.stopPropagation()}>
          <b className="mr-auto truncate">{t('maker.preview')}</b>
          <a href={preview.url} download={preview.file} className={tb}>{t('img.download')}</a>
          <button className={tb} onClick={() => window.open(preview.url, '_blank')}>{t('maker.openTab')}</button>
          <button className={tb} onClick={closePreview} aria-label={t('maker.cancel')}>✕</button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-6" onClick={e => e.stopPropagation()}>
          <img src={preview.url} alt={active.name} className="mx-auto w-full max-w-3xl rounded-xl" />
        </div>
      </div>
    )}

    {menuKey && deckByKey[menuKey] && (
      <MoveMenu deckKey={menuKey} tiers={state.tiers} current={findContainer(state, menuKey)}
        onPick={id => { setState(s => moveDeck(s, menuKey, id)); setMenuKey(null) }} onClose={() => setMenuKey(null)} />
    )}
    </MenuCtx.Provider>
  )
}
