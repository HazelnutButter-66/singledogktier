export default function Toolbar({ query, setQuery, tiers, active, setActive }) {
  const chip = 'cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px]'
  return (
    <div className="sticky top-[60px] z-10 border-b border-line bg-bg py-3.5">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5">
        <input
          type="search" value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search deck or series…" aria-label="Search decks"
          className="min-w-[220px] flex-1 rounded-[10px] border border-line bg-panel px-3.5 py-2.5 text-[15px] outline-none focus:border-accent2"
        />
        <div className="flex flex-wrap gap-1.5">
          {['All', ...tiers.map(t => t.name)].map(n => (
            <button key={n} onClick={() => setActive(n)}
              className={`${chip} ${active === n ? 'border-accent bg-accent text-white' : 'border-line bg-panel text-mute hover:text-white'}`}>
              {n}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}