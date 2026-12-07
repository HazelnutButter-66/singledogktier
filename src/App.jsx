import { useEffect, useMemo, useState } from 'react'
import data from './data/decks.json'
import TierMaker from './components/TierMaker'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Toolbar from './components/Toolbar'
import TierSection from './components/TierSection'
import SeriesHover from './components/SeriesHover'
import { deckSearchText } from './utils/decks'
import { useLang } from './i18n'

export default function App() {
  const { tiers, imageBase, updated, version } = data
  const { t } = useLang()
  const [view, setView] = useState(() => (location.hash === '#/maker' ? 'maker' : 'list'))
  useEffect(() => {
    const onHash = () => setView(location.hash === '#/maker' ? 'maker' : 'list')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [view])
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('all')
  const total = useMemo(() => tiers.reduce((a, x) => a + x.decks.length, 0), [tiers])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tiers
      .filter(x => active === 'all' || x.id === active)
      .map(x => ({ tier: x, decks: x.decks.filter(d => !q || deckSearchText(d).includes(q)) }))
      .filter(x => x.decks.length)
  }, [tiers, query, active])

  return (
    <>
      <Navbar view={view} setView={setView} />
      {view === 'maker' ? <TierMaker /> : (
        <>
          <Hero updated={updated} version={version} total={total} tierCount={tiers.length} />
          <Toolbar query={query} setQuery={setQuery} tiers={tiers.slice(0, -1)} active={active} setActive={setActive} />
          <SeriesHover className="mx-auto block max-w-6xl px-5">
            {visible.length
              ? visible.map(({ tier, decks }) => <TierSection key={tier.id} tier={tier} decks={decks} imageBase={imageBase} />)
              : <p className="p-10 text-center text-mute">{t('list.empty')}</p>}
          </SeriesHover>
        </>
      )}
      <footer className="border-t border-line py-6 text-sm text-mute">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2.5 px-5">
          <span>{t('footer.copy')}</span>
          <a href="#">{t('footer.version', { v: version })}</a>
        </div>
      </footer>
      <a href="#" className="fixed right-5 bottom-5 rounded-full bg-accent2 px-4.5 py-3 font-bold text-[#06222a] shadow-lg shadow-black/50">{t('support')}</a>
    </>
  )
}