import { useState } from 'react'
import { tierStyles } from '../tierStyles'

// hue from series slug so each series keeps a consistent solid color
const hue = s => [...s].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360

export default function DeckCard({ deck, name, imageBase, style }) {
  const [broken, setBroken] = useState(false)
  const stem = deck.id.includes('_') ? `${deck.id}deck` : `${deck.id}_deck`
  const id = deck.id.replace('_', '.')
  return (
    <a href="#" data-series={deck.series} className={`group overflow-hidden rounded-xl border border-line bg-panel2 transition duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/50`}>
      <div className="relative grid aspect-[3/4] place-items-center overflow-hidden p-2 text-center text-sm leading-tight sm:p-2.5 sm:text-base font-bold break-words text-white"
           style={{ background: `hsl(${hue(deck.series)} 45% 30%)` }}>
        {!broken && (
          <img src={`${import.meta.env.BASE_URL}decks/${stem}.webp`} alt={`${name} ${id}`} loading="lazy" onError={() => setBroken(true)}
               className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-110" />
        )}
        <span>{name}</span>
      </div>
      <div className="flex items-center justify-between gap-1.5 border-t border-line px-2.5 py-2 text-xs">
        <span className="truncate font-semibold">{name}</span>
        <em className={`flex-none not-italic ${style.text}`}>#{id}</em>
      </div>
    </a>
  )
}