export default function Navbar() {
  const link = 'rounded-lg px-3 py-1.5 text-[15px] text-mute hover:bg-panel2 hover:text-white'
  return (
    <nav className="sticky top-0 z-20 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-[60px] max-w-6xl items-center gap-7 px-5">
        <a href="#" className="text-xl font-extrabold tracking-tight">Single<span className="text-accent">DogK</span></a>
        <div className="flex flex-1 gap-1">
          <a href="#" className={`${link} bg-panel2 !text-white`}>Tier List</a>
          <a href="#" className={link}>Ban Pick</a>
          <a href="#" className={`${link} max-sm:hidden`}>Changelog</a>
        </div>
        <a href="#" className="rounded-[10px] border border-line px-4 py-2 text-sm font-semibold hover:brightness-125">Log in</a>
        <a href="#" className="rounded-[10px] border border-accent bg-accent px-4 py-2 text-sm font-semibold text-white hover:brightness-125">Register</a>
      </div>
    </nav>
  )
}