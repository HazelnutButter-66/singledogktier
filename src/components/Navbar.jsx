export default function Navbar({ view, setView }) {
  const link = on => `rounded-lg px-3 py-1.5 text-[15px] ${on ? 'bg-panel2 text-white' : 'text-mute hover:bg-panel2 hover:text-white'}`
  return (
    <nav className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-[60px] max-w-6xl items-center gap-4 px-5 sm:gap-7">
        <a href="#/" className="text-xl font-extrabold tracking-tight">Single<span className="text-accent">DogK</span></a>
        <div className="flex flex-1 gap-1">
          <a href="#/" className={link(view === 'list')} onClick={() => setView('list')}>Tier List</a>
          <a href="#/maker" className={link(view === 'maker')} onClick={() => setView('maker')}>Tier Maker</a>
          <a href="#" className={`${link(false)} max-sm:hidden`}>Ban Pick</a>
          <a href="#" className={`${link(false)} max-md:hidden`}>Changelog</a>
        </div>
        <a href="#" className="rounded-[10px] border border-line px-4 py-2 text-sm font-semibold hover:brightness-125 max-sm:hidden">Log in</a>
        <a href="#" className="rounded-[10px] border border-accent bg-accent px-4 py-2 text-sm font-semibold text-white hover:brightness-125 max-sm:hidden">Register</a>
      </div>
    </nav>
  )
}
