import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  DndContext, DragOverlay, MouseSensor, TouchSensor, useSensor, useSensors,
  useDraggable, useDroppable, pointerWithin, rectIntersection,
} from '@dnd-kit/core'
import { deckByKey, deckImage, deckName, deckLabel, hue, palette } from '../utils/decks'
import { blank, fromCurrent, findContainer, loadState, moveDeck, newTierId, saveState } from '../utils/makerState'

// ---------- one deck thumbnail (draggable, and a drop target so items can be reordered) ----------
function Face({ d, dragging }) {
  const [broken, setBroken] = useState(false)
  return (
    <div
      title={`${deckName(d)} #${deckLabel(d)}`}
      className={`relative grid aspect-[3/4] w-[68px] flex-none place-items-center overflow-hidden rounded-lg border border-line p-1 text-center text-[10px] leading-tight font-bold break-words text-white select-none ${dragging ? 'shadow-xl shadow-black/60 ring-2 ring-accent2' : ''}`}
      style={{ background: `hsl(${hue(d.series)} 45% 30%)` }}
    >
      {/* pointer-events-none: a long press on the image must not open the phone's "save image" menu, which cancels the drag */}
      {!broken && <img src={deckImage(d)} alt="" draggable={false} loading="lazy" onError={() => setBroken(true)} className="pointer-events-none absolute inset-0 size-full object-cover" />}
      <span>{deckName(d)}</span>
    </div>
  )
}

// tap-to-move: tap a deck to pick it up, then tap a tier (or another deck) to drop it there. Works without dragging.
const PickCtx = createContext({ selected: null, pick() {}, place() {} })

function Thumb({ d }) {
  const { selected, pick } = useContext(PickCtx)
  const drag = useDraggable({ id: d.key, data: { type: 'deck' } })
  const drop = useDroppable({ id: d.key, data: { type: 'deck' } })
  return (
    <div
      ref={n => { drag.setNodeRef(n); drop.setNodeRef(n) }}
      {...drag.listeners} {...drag.attributes}
      onClick={e => { e.stopPropagation(); pick(d.key) }}
      onContextMenu={e => e.preventDefault()}
      className={`cursor-grab touch-manipulation rounded-lg select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] ${drag.isDragging ? 'opacity-30' : ''} ${selected === d.key ? 'ring-2 ring-accent2' : ''} ${drop.isOver && !drag.isDragging ? 'outline-2 outline-accent2' : ''}`}
    >
      <Face d={d} />
    </div>
  )
}

function Drop({ id, className, children }) {
  const { selected, place } = useContext(PickCtx)
  const { setNodeRef, isOver } = useDroppable({ id, data: { type: 'container' } })
  return (
    <div ref={setNodeRef} onClick={() => place(id)}
      className={`${className} ${isOver ? 'bg-accent2/10' : ''} ${selected ? 'cursor-pointer hover:bg-accent2/5' : ''}`}>
      {children}
    </div>
  )
}

// ---------- tier row ----------
function TierRow({ tier, index, count, onChange, onMove, onRemove }) {
  const [open, setOpen] = useState(false)
  const btn = 'grid size-6 place-items-center rounded bg-black/25 text-xs text-white hover:bg-black/45 disabled:opacity-30'
  return (
    <div className="grid grid-cols-[120px_1fr] overflow-hidden rounded-xl border border-line bg-panel max-sm:grid-cols-[84px_1fr]">
      <div className="relative flex flex-col justify-between gap-2 p-2.5" style={{ background: tier.color }}>
        <input
          value={tier.name} onChange={e => onChange({ name: e.target.value })} aria-label="Tier name" maxLength={24}
          className="w-full rounded bg-black/20 px-1.5 py-1 text-sm font-bold text-white outline-none placeholder:text-white/60 focus:bg-black/35"
        />
        <div className="flex flex-wrap gap-1">
          <button className={btn} onClick={() => onMove(-1)} disabled={index === 0} aria-label="Move tier up">↑</button>
          <button className={btn} onClick={() => onMove(1)} disabled={index === count - 1} aria-label="Move tier down">↓</button>
          <button className={btn} onClick={() => setOpen(o => !o)} aria-label="Change color">🎨</button>
          <button className={btn} onClick={onRemove} aria-label="Delete tier">✕</button>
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
        {!tier.items.length && <p className="m-auto text-sm text-mute">Drop decks here</p>}
      </Drop>
    </div>
  )
}

// ---------- the page ----------
export default function TierMaker() {
  const [state, setState] = useState(loadState)
  const [query, setQuery] = useState('')
  const [activeKey, setActiveKey] = useState(null)
  useEffect(() => { saveState(state) }, [state])

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 10 } }),
  )
  const [selected, setSelected] = useState(null)
  const pick = key => {
    if (!selected) return setSelected(key)
    if (selected === key) return setSelected(null)
    setState(s => moveDeck(s, selected, findContainer(s, key), key))
    setSelected(null)
  }
  const place = id => {
    if (!selected) return
    setState(s => moveDeck(s, selected, id))
    setSelected(null)
  }
  // prefer a deck under the pointer (insert before it), otherwise the tier/pool box
  const collision = args => {
    const hits = pointerWithin(args)
    const list = hits.length ? hits : rectIntersection(args)
    const isDeck = h => h.data?.droppableContainer?.data?.current?.type === 'deck'
    const deck = list.find(h => isDeck(h) && h.id !== args.active.id)
    return deck ? [deck] : list.filter(h => !isDeck(h))
  }

  const onDragEnd = ({ active, over }) => {
    setActiveKey(null)
    if (!over) return
    const key = active.id
    if (over.data.current?.type === 'deck') {
      if (over.id === key) return
      setState(s => moveDeck(s, key, findContainer(s, over.id), over.id))
    } else {
      setState(s => moveDeck(s, key, over.id))
    }
  }

  const q = query.trim().toLowerCase()
  const pool = useMemo(
    () => state.pool.filter(k => !q || `${deckName(deckByKey[k])} ${deckByKey[k].series} ${deckByKey[k].id}`.toLowerCase().includes(q)),
    [state.pool, q],
  )

  const updateTier = (id, patch) => setState(s => ({ ...s, tiers: s.tiers.map(t => (t.id === id ? { ...t, ...patch } : t)) }))
  const moveTier = (i, dir) => setState(s => {
    const tiers = [...s.tiers]; const j = i + dir
    if (j < 0 || j >= tiers.length) return s
    ;[tiers[i], tiers[j]] = [tiers[j], tiers[i]]
    return { ...s, tiers }
  })
  const removeTier = id => setState(s => {
    const t = s.tiers.find(x => x.id === id)
    if (t.items.length && !confirm(`Delete "${t.name}"? Its ${t.items.length} decks go back to the pool.`)) return s
    return { tiers: s.tiers.filter(x => x.id !== id), pool: [...s.pool, ...t.items] }
  })
  const addTier = () => setState(s => ({ ...s, tiers: [...s.tiers, { id: newTierId(), name: 'New tier', color: palette[s.tiers.length % palette.length], items: [] }] }))
  const reset = (make, msg) => { if (confirm(msg)) setState(make()) }

  const download = () => {
    const out = {
      name: 'My SingleDogK tier list',
      tiers: state.tiers.map(t => ({ name: t.name, color: t.color, decks: t.items.map(k => `${deckName(deckByKey[k])} #${deckLabel(deckByKey[k])}`) })),
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }))
    a.download = 'my-tier-list.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const tb = 'rounded-[10px] border border-line bg-panel px-3.5 py-2 text-sm font-semibold hover:brightness-125'
  const placed = state.tiers.reduce((a, t) => a + t.items.length, 0)

  return (
    <PickCtx.Provider value={{ selected, pick, place }}>
    <DndContext sensors={sensors} collisionDetection={collision} onDragStart={e => { setSelected(null); setActiveKey(e.active.id) }} onDragEnd={onDragEnd} onDragCancel={() => setActiveKey(null)}>
      <header className="border-b border-line bg-panel py-10">
        <div className="mx-auto max-w-6xl px-5">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Tier List <span className="text-accent2">Maker</span></h1>
          <p className="mt-2 max-w-2xl text-mute">Drag decks between tiers to build your own ranking. Rename tiers, change colors, add or remove rows. Your list is saved in this browser automatically.</p>
          <p className="mt-1 text-sm text-accent2">{selected ? `Selected: ${deckName(deckByKey[selected])} — now tap a tier or another deck to move it (tap it again to cancel).` : 'On a phone: tap a deck, then tap a tier to move it, or press and hold a deck to drag.'}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button className={`${tb} !border-accent !bg-accent text-white`} onClick={addTier}>+ Add tier</button>
            <button className={tb} onClick={() => reset(fromCurrent, 'Replace your list with a copy of the current tier list?')}>Start from current tier list</button>
            <button className={tb} onClick={() => reset(blank, 'Clear everything and start from a blank S–C list?')}>Blank list</button>
            <button className={tb} onClick={download}>Download JSON</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-6">
        <div className="space-y-2.5">
          {state.tiers.map((t, i) => (
            <TierRow key={t.id} tier={t} index={i} count={state.tiers.length}
              onChange={p => updateTier(t.id, p)} onMove={d => moveTier(i, d)} onRemove={() => removeTier(t.id)} />
          ))}
          {!state.tiers.length && <p className="rounded-xl border border-dashed border-line p-8 text-center text-mute">No tiers yet. Click “Add tier”.</p>}
        </div>

        <section className="mt-6 rounded-2xl border border-line bg-panel">
          <div className="flex flex-wrap items-center gap-3 border-b border-line p-3">
            <h2 className="font-semibold">Deck pool <span className="font-normal text-mute">· {state.pool.length} left, {placed} placed</span></h2>
            <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search pool…" aria-label="Search pool"
              className="ml-auto min-w-[180px] rounded-[10px] border border-line bg-bg px-3 py-1.5 text-sm outline-none focus:border-accent2" />
          </div>
          <Drop id="pool" className="flex max-h-[420px] min-h-[120px] flex-wrap content-start gap-1.5 overflow-y-auto p-3">
            {pool.map(k => <Thumb key={k} d={deckByKey[k]} />)}
            {!pool.length && <p className="m-auto text-sm text-mute">{state.pool.length ? 'No decks match your search.' : 'Every deck is placed. Drag one here to take it out of a tier.'}</p>}
          </Drop>
        </section>
      </main>

      <DragOverlay dropAnimation={null}>{activeKey ? <Face d={deckByKey[activeKey]} dragging /> : null}</DragOverlay>
    </DndContext>
    </PickCtx.Provider>
  )
}
