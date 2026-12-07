import data from '../data/decks.json'

export const { seriesNames, imageBase } = data

export const tierColors = {
  t0: '#94a3b8', t1: '#ef4444', t15: '#f97316', t2: '#eab308',
  t25: '#84cc16', t3: '#22c55e', t4: '#14b8a6', t5: '#64748b',
}

export const palette = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#14b8a6', '#22d3ee', '#3b82f6', '#7c5cff', '#d946ef', '#ec4899', '#94a3b8']

export const hue = s => [...s].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360

export const deckName = d => seriesNames[d.series] || d.series.toUpperCase()
export const deckImage = d => `${imageBase}${d.id.includes('_') ? `${d.id}deck` : `${d.id}_deck`}.webp`
export const deckLabel = d => d.id.replace('_', '.')

// flat list of every deck with a unique key
export const allDecks = data.tiers.flatMap(t => t.decks.map(d => ({ ...d, key: `${d.series}:${d.id}` })))
export const deckByKey = Object.fromEntries(allDecks.map(d => [d.key, d]))
