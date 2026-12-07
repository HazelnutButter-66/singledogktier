import data from '../data/decks.json'
import { allDecks, deckByKey, deckLabel, deckName, tierColors } from './decks'

const STORAGE_KEY = 'singledogk-tiermaker-v1'
let counter = 0
export const newTierId = () => `tier-${Date.now().toString(36)}-${counter++}`

// copy of the official tier list (Not Released in Asia is left out)
export const fromCurrent = (label = t => t.name) => {
  const tiers = data.tiers.filter(t => t.id !== 'not-released-in-asia').map(t => ({
    id: newTierId(),
    name: label(t),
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

// drop unknown decks, and put any deck that went missing back in the pool
const sanitize = (s, label) => {
  if (!s || !Array.isArray(s.tiers) || !Array.isArray(s.pool)) return fromCurrent(label)
  const seen = new Set()
  const clean = list => (Array.isArray(list) ? list : []).filter(k => deckByKey[k] && !seen.has(k) && seen.add(k))
  const tiers = s.tiers.map(t => ({ id: t.id || newTierId(), name: String(t.name ?? ''), color: t.color || '#94a3b8', items: clean(t.items) }))
  const pool = clean(s.pool)
  allDecks.forEach(d => { if (!seen.has(d.key)) pool.push(d.key) })
  return { tiers, pool }
}

// ---- import a downloaded JSON file ----
// a deck entry is { key: "steins:422", name: "…" } (new files), a plain key string, or the older text form "Steins;Gate #422"
const OLD_FORM = /^(.*) #(\S+)$/
const resolveDeck = entry => {
  const raw = typeof entry === 'string' ? entry : entry?.key
  if (typeof raw === 'string' && deckByKey[raw]) return raw
  const text = typeof entry === 'string' ? entry : entry?.name
  const m = typeof text === 'string' ? OLD_FORM.exec(text) : null
  if (!m) return null
  const hit = allDecks.find(d => deckLabel(d) === m[2] && (deckName(d, 'en') === m[1] || deckName(d, 'zh') === m[1]))
  return hit ? hit.key : null
}

// throws if the text is not a tier list file; unknown decks are skipped, decks that are not listed go back to the pool
export const parseImport = text => {
  const j = JSON.parse(text)
  if (!j || !Array.isArray(j.tiers)) throw new Error('not a tier list file')
  const tiers = j.tiers.slice(0, 50).map(t => ({
    id: newTierId(),
    name: String(t?.name ?? '').slice(0, 24),
    color: /^#[0-9a-f]{6}$/i.test(t?.color) ? t.color : '#94a3b8',
    items: (Array.isArray(t?.decks) ? t.decks : []).map(resolveDeck).filter(Boolean),
  }))
  const avatar = typeof j.avatar === 'string' && j.avatar.startsWith('data:image/') && j.avatar.length < 1500000 ? j.avatar : ''
  const banner = typeof j.banner === 'string' && j.banner.startsWith('data:image/') && j.banner.length < 1500000 ? j.banner : ''
  return { name: String(j.name || '').slice(0, 40), avatar, banner, ...sanitize({ tiers, pool: [] }) }
}

// ---- several saved lists ("versions") ----
const STORE_KEY = 'singledogk-tiermaker-v2'
export const newListId = () => `list-${Date.now().toString(36)}-${counter++}`
export const makeList = (name, base) => ({ id: newListId(), name, ...base })

export const loadStore = (firstName = 'List 1', label) => {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY))
    if (s && Array.isArray(s.lists) && s.lists.length) {
      const lists = s.lists.map(l => ({
        id: l.id || newListId(), name: String(l.name || 'List'),
        avatar: typeof l.avatar === 'string' && l.avatar.startsWith('data:image/') ? l.avatar : '',
        banner: typeof l.banner === 'string' && l.banner.startsWith('data:image/') ? l.banner : '',
        ...sanitize(l),
      }))
      return { lists, activeId: lists.some(l => l.id === s.activeId) ? s.activeId : lists[0].id }
    }
  } catch { /* fall through to a fresh store */ }
  // first visit, or an older single-list save: keep that list as the first one
  let base
  try { base = sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY)), label) } catch { base = fromCurrent(label) }
  const first = makeList(firstName, base)
  return { lists: [first], activeId: first.id }
}

export const saveStore = s => {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)) } catch { /* storage full or blocked */ }
}
