import { useLang } from '../i18n'
import IpSelect from './IpSelect'

// `active` is a tier id, or 'all'
export default function Toolbar({ query, setQuery, tiers, active, setActive, ip, setIp }) {
  const { t } = useLang()
  const chip = 'cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px]'
  return (
    <div className="sticky top-[60px] z-10 border-b border-line bg-bg py-3.5">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-5">
        <input
          type="search" value={query} onChange={e => setQuery(e.target.value)}
          placeholder={t('toolbar.search')} aria-label={t('toolbar.search')}
          className="min-w-[220px] flex-1 rounded-[10px] border border-line bg-panel px-3.5 py-2.5 text-[15px] outline-none focus:border-accent2"
        />
        <IpSelect value={ip} onChange={setIp} />
        <div className="flex flex-wrap gap-1.5">
          {[{ id: 'all', label: t('toolbar.all') }, ...tiers.map(x => ({ id: x.id, label: t(`tier.${x.id}`) }))].map(c => (
            <button key={c.id} onClick={() => setActive(c.id)}
              className={`${chip} ${active === c.id ? 'border-accent bg-accent text-white' : 'border-line bg-panel text-mute hover:text-white'}`}>
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}