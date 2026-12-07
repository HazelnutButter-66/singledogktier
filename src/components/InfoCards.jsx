import { useLang } from '../i18n'

const btn = 'inline-block rounded-[10px] border px-4 py-2 text-sm font-semibold hover:brightness-125'
export default function InfoCards() {
  const { t } = useLang()
  return (
    <section className="mx-auto mt-12 mb-7 grid max-w-6xl gap-4 px-5 md:grid-cols-3">
      <div className="rounded-2xl border border-line bg-panel p-5">
        <h3 className="mb-2 font-semibold">{t('info.how.h')}</h3>
        <p className="mb-3.5 text-[15px] text-mute">{t('info.how.p')}</p>
        <a href="#" className={`${btn} border-line`}>{t('info.how.btn')}</a>
      </div>
      <div className="rounded-2xl border border-line bg-panel p-5">
        <h3 className="mb-2 font-semibold">{t('info.comm.h')}</h3>
        <p className="mb-3.5 text-[15px] text-mute">{t('info.comm.p')}</p>
        <div className="flex gap-2">
          <a href="#" className={`${btn} border-accent bg-accent text-white`}>{t('info.comm.discord')}</a>
          <a href="#" className={`${btn} border-line`}>{t('info.comm.shopee')}</a>
        </div>
      </div>
      <div className="rounded-2xl border border-line bg-panel p-5">
        <h3 className="mb-2 font-semibold">{t('info.dev.h')}</h3>
        <p className="mb-3.5 text-[15px] text-mute">{t('info.dev.p')}</p>
        <a href="#" className={`${btn} border-line`}>{t('info.dev.btn')}</a>
      </div>
    </section>
  )
}