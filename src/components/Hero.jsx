import { useLang } from '../i18n'

export default function Hero({ updated, version, total, tierCount }) {
  const { t, lang } = useLang()
  const date = new Date(updated).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-GB', { day: 'numeric', month: lang === 'zh' ? 'long' : 'short', year: 'numeric' })
  return (
    <header className="border-b border-line bg-panel py-14">
      <div className="mx-auto max-w-6xl px-5">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel2 px-3 py-1 text-[13px] text-mute">
          <i className="size-2 rounded-full bg-green-500" /> {t('hero.updated', { date, v: version })}
        </span>
        <h1 className="mt-4 mb-3 max-w-3xl text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-5xl">
          {t('hero.brand')} <span className="text-accent2">{t('hero.title')}</span>
        </h1>
        <p className="max-w-xl text-lg text-mute">{t('hero.sub')}</p>
        <div className="mt-6 flex flex-wrap gap-7 text-[13px] text-mute">
          <div><strong className="block text-2xl text-white">{total}</strong>{t('hero.decks')}</div>
          <div><strong className="block text-2xl text-white">{tierCount}</strong>{t('hero.tiers')}</div>
          <div><strong className="block text-2xl text-white">{t('hero.weekly')}</strong>{t('hero.review')}</div>
        </div>
      </div>
    </header>
  )
}