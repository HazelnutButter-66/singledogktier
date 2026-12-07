import { useMemo } from 'react'
import { seriesOptions } from '../utils/decks'
import { useLang } from '../i18n'

// "All IPs" + every IP with its deck count. value '' means no filter.
export default function IpSelect({ value, onChange, className = '' }) {
  const { t, lang } = useLang()
  const options = useMemo(() => seriesOptions(lang), [lang])
  return (
    <select
      value={value} onChange={e => onChange(e.target.value)} aria-label={t('filter.ipLabel')}
      className={`max-w-full min-w-0 rounded-[10px] border bg-panel px-3 py-2 text-sm outline-none focus:border-accent2 ${value ? 'border-accent2 text-accent2' : 'border-line'} ${className}`}
    >
      <option value="">{t('filter.allIp')}</option>
      {options.map(o => <option key={o.slug} value={o.slug}>{o.name} ({o.count})</option>)}
    </select>
  )
}
