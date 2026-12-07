import { useMemo, useState } from 'react'
import data from './data/decks.json'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Toolbar from './components/Toolbar'
import TierSection from './components/TierSection'
import InfoCards from './components/InfoCards'

export default function App() {
  const { tiers, seriesNames, imageBase, updated, version } = data
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('All')
  const total = useMemo(() => tiers.reduce((a, t) => a + t.decks.length, 0), [tiers])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tiers
      .filter(t => active === 'All' || t.name === active)
      .map(t => ({
        tier: t,
        decks: t.decks.filter(d => !q || `${seriesNames[d.series] || ''} ${d.series} ${d.id}`.toLowerCase().includes(q)),
      }))
      .filter(x => x.decks.length)
  }, [tiers, seriesNames, query, active])

  return (
    <>
      <Navbar />
      <Hero updated={updated} version={version} total={total} tierCount={tiers.length} />
      <Toolbar query={query} setQuery={setQuery} tiers={tiers.slice(0, -1)} active={active} setActive={setActive} />
      <main className="mx-auto max-w-6xl px-5">
        {visible.length
          ? visible.map(({ tier, decks }) => <TierSection key={tier.id} tier={tier} decks={decks} seriesNames={seriesNames} imageBase={imageBase} />)
          : <p className="p-10 text-center text-mute">No decks match your search.</p>}
      </main>
      <InfoCards />
      <footer className="border-t border-line py-6 text-sm text-mute">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2.5 px-5">
          <span>© 2026 SingleDogK · Fan-made, not affiliated with Bandai</span>
          <a href="#">Version {version} · Release notes</a>
        </div>
      </footer>
      <a href="#" className="fixed right-5 bottom-5 rounded-full bg-accent2 px-4.5 py-3 font-bold text-[#06222a] shadow-lg shadow-black/50">♥ Support</a>
    </>
  )
}