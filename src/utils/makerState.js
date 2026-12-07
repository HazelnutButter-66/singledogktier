import data from '../data/decks.json'
import { allDecks, deckByKey, tierColors } from './decks'

const STORAGE_KEY = 'singledogk-tiermaker-v1'
let counter = 0
export const newTierId = () => `tier-${Date.now().toString(36)}-${counter++}`

// copy of the official tier list (Not Released in Asia is left out)
export const fromCurrent = () => {
  const tiers = data.tiers.filter(t => t.id !== 'not-released-in-asia').map(t => ({
    id: newTierId(),
    name: t.name,
    color: tierColors[t.color],
    items: t.decks.map(d => `${d.series}:${d.id}`),
  }))
  const used = new Set(tiers.flatMap(t => t.items))
  return { tiers, pool: allDecks.map(d => d.key).filter(k => !used.has(k)) }
}

export const blank = () => ({
  tiers: [
    { id: newTierId(), name: 'S', color: '#ef4444', items: [] },
    { id: newTierId(), name: 'A', color: '#f97316', items: [] },
    { id: newTierId(), name: 'B', color: '#eab308', items: [] },
    { id: newTierId(), name: 'C', color: '#22c55e', items: [] },
  ],
  pool: allDecks.map(d => d.key),
})

// remove a deck from wherever it is, then insert it into `containerId` before `beforeKey` (or at the end)
export const moveDeck = (state, key, containerId, beforeKey) => {
  const tiers = state.tiers.map(t => ({ ...t, items: t.items.filter(k => k !== key) }))
  let pool = state.pool.filter(k => k !== key)
  const put = list => {
    const i = beforeKey ? list.indexOf(beforeKey) : -1
    const out = [...list]
    out.splice(i < 0 ? out.length : i, 0, key)
    return out
  }
  if (containerId === 'pool') pool = put(pool)
  else return { tiers: tiers.map(t => (t.id === containerId ? { ...t, items: put(t.items) } : t)), pool }
  return { tiers, pool }
}

export const findContainer = (state, key) => {
  if (state.pool.includes(key)) return 'pool'
  return state.tiers.find(t => t.items.includes(key))?.id
}

export const loadState = () => {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!s || !Array.isArray(s.tiers) || !Array.isArray(s.pool)) return fromCurrent()
    // drop unknown keys, and put any deck that went missing back in the pool
    const seen = new Set()
    const clean = list => list.filter(k => deckByKey[k] && !seen.has(k) && seen.add(k))
    const tiers = s.tiers.map(t => ({ ...t, items: clean(t.items) }))
    const pool = clean(s.pool)
    allDecks.forEach(d => { if (!seen.has(d.key)) pool.push(d.key) })
    return { tiers, pool }
  } catch {
    return fromCurrent()
  }
}

export const saveState = s => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)) } catch { /* storage full or blocked */ }
}
