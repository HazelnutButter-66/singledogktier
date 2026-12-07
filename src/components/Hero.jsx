export default function Hero({ updated, version, total, tierCount }) {
  const date = new Date(updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  return (
    <header className="border-b border-line bg-panel py-14">
      <div className="mx-auto max-w-6xl px-5">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel2 px-3 py-1 text-[13px] text-mute">
          <i className="size-2 rounded-full bg-green-500" /> Updated {date} · v{version}
        </span>
        <h1 className="mt-4 mb-3 max-w-3xl text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-5xl">
          SingleDogK <span className="text-accent2">Union Arena Malaysia Tier List</span>
        </h1>
        <p className="max-w-xl text-lg text-mute">
          Clean, fast, up-to-date meta rankings for the Malaysian community. Pick your deck, prep for tournaments, and plan your bans.
        </p>
        <div className="mt-6 flex flex-wrap gap-7 text-[13px] text-mute">
          <div><strong className="block text-2xl text-white">{total}</strong>decks ranked</div>
          <div><strong className="block text-2xl text-white">{tierCount}</strong>tiers</div>
          <div><strong className="block text-2xl text-white">Weekly</strong>meta review</div>
        </div>
      </div>
    </header>
  )
}