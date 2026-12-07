import DeckCard from './DeckCard'
import { tierStyles } from '../tierStyles'
import { deckName, tierColors } from '../utils/decks'
import { useLang } from '../i18n'

export default function TierSection({ tier, decks, imageBase }) {
  const { t, lang } = useLang()
  const s = tierStyles[tier.color]
  return (
    <section className="my-5 grid overflow-hidden rounded-2xl border border-line bg-panel md:grid-cols-[150px_1fr]">
      <div style={{ background: tierColors[tier.color] }} className="px-4 py-4 text-left text-slate-900">
        <b className="block text-xl leading-tight">{t(`tier.${tier.id}.short`)}</b>
        <small className="mt-1.5 block text-xs leading-snug font-medium opacity-80">{t(`tier.${tier.id}.desc`)}</small>
        <small className="mt-0.5 block text-xs leading-snug font-bold">{t('tier.decks', { n: decks.length })}</small>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-2 p-3 sm:grid-cols-[repeat(auto-fill,minmax(120px,1fr))] sm:gap-3 sm:p-4">
        {decks.map(d => (
          <DeckCard key={`${d.series}-${d.id}`} deck={d} name={deckName(d, lang)} imageBase={imageBase} style={s} />
        ))}
      </div>
    </section>
  )
}