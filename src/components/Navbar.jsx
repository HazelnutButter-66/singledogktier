import { useLang } from '../i18n'

export default function Navbar({ view, setView }) {
  const { t, toggle } = useLang()
  const link = on => `rounded-lg px-3 py-1.5 text-[15px] whitespace-nowrap ${on ? 'bg-panel2 text-white' : 'text-mute hover:bg-panel2 hover:text-white'}`
  return (
    <nav className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-[60px] max-w-6xl items-center gap-3 px-5 sm:gap-6">
        <a href="#/" className="text-xl font-extrabold tracking-tight">Single<span className="text-accent">DogK</span></a>
        <div className="flex flex-1 gap-1 overflow-x-auto">
          <a href="#/" className={link(view === 'list')} onClick={() => setView('list')}>{t('nav.list')}</a>
          <a href="#/maker" className={link(view === 'maker')} onClick={() => setView('maker')}>{t('nav.maker')}</a>
          <a href="#" className={`${link(false)} max-sm:hidden`}>{t('nav.ban')}</a>
          <a href="#" className={`${link(false)} max-md:hidden`}>{t('nav.changelog')}</a>
        </div>
        <button onClick={toggle} aria-label="Switch language / 切换语言"
          className="rounded-[10px] border border-line px-3 py-2 text-sm font-semibold hover:brightness-125">🌐 {t('nav.lang')}</button>
        <a href="#" className="rounded-[10px] border border-line px-4 py-2 text-sm font-semibold hover:brightness-125 max-sm:hidden">{t('nav.login')}</a>
        <a href="#" className="rounded-[10px] border border-accent bg-accent px-4 py-2 text-sm font-semibold text-white hover:brightness-125 max-sm:hidden">{t('nav.register')}</a>
      </div>
    </nav>
  )
}