import DeckCard from './DeckCard'
import { tierStyles } from '../tierStyles'

export default function TierSection({ tier, decks, seriesNames, imageBase }) {
  const s = tierStyles[tier.color]
  return (
    <section className="my-5 grid overflow-hidden rounded-2xl border border-line bg-panel md:grid-cols-[150px_1fr]">
      <div className={`border-t-4 px-4 py-4 text-left md:border-r md:border-r-line ${s.border} ${s.tint}`}>
        <b className={`block text-xl leading-tight ${s.text}`}>{tier.name.replace('Tier ', 'T')}</b>
        <small className="mt-1.5 block text-xs leading-snug text-mute">{tier.desc}</small>
        <small className="mt-0.5 block text-xs leading-snug font-semibold text-slate-100">{decks.length} decks</small>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3 p-4">
        {decks.map(d => (
          <DeckCard key={`${d.series}-${d.id}`} deck={d} name={seriesNames[d.series] || d.series.toUpperCase()} imageBase={imageBase} style={s} />
        ))}
      </div>
    </section>
  )
}