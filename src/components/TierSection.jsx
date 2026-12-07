import DeckCard from './DeckCard'
import { tierStyles } from '../tierStyles'
import { deckName } from '../utils/decks'
import { useLang } from '../i18n'

export default function TierSection({ tier, decks, imageBase }) {
  const { t, lang } = useLang()
  const s = tierStyles[tier.color]
  return (
    <section className="my-5 grid overflow-hidden rounded-2xl border border-line bg-panel md:grid-cols-[150px_1fr]">
      <div className={`border-t-4 px-4 py-4 text-left md:border-r md:border-r-line ${s.border} ${s.tint}`}>
        <b className={`block text-xl leading-tight ${s.text}`}>{t(`tier.${tier.id}.short`)}</b>
        <small className="mt-1.5 block text-xs leading-snug text-mute">{t(`tier.${tier.id}.desc`)}</small>
        <small className="mt-0.5 block text-xs leading-snug font-semibold text-slate-100">{t('tier.decks', { n: decks.length })}</small>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-2 p-3 sm:grid-cols-[repeat(auto-fill,minmax(120px,1fr))] sm:gap-3 sm:p-4">
        {decks.map(d => (
          <DeckCard key={`${d.series}-${d.id}`} deck={d} name={deckName(d, lang)} imageBase={imageBase} style={s} />
        ))}
      </div>
    </section>
  )
}