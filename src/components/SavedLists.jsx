import { useState } from 'react'
import { useLang } from '../i18n'
import { loadStore, saveStore, makeList } from '../utils/makerState'

// "My saved lists": one card per list kept in this browser (read from / written to the same store as the Tier Maker)
export default function SavedLists({ setView }) {
  const { t } = useLang()
  const [store, setStoreRaw] = useState(() => loadStore(t('maker.defaultName', { n: 1 }), x => t(`tier.${x.id}.short`)))
  const setStore = s => { setStoreRaw(s); saveStore(s) }

  const open = id => { saveStore({ ...store, activeId: id }); location.hash = '#/maker'; setView('maker') }
  const dup = l => setStore({ ...store, lists: [...store.lists, makeList(`${l.name} (2)`.slice(0, 40), { tiers: l.tiers.map(x => ({ ...x, items: [...x.items] })), pool: [...l.pool], avatar: l.avatar, banner: l.banner })] })
  const del = l => {
    if (store.lists.length < 2 || !confirm(t('maker.confirmDeleteList', { name: l.name }))) return
    const lists = store.lists.filter(x => x.id !== l.id)
    setStore({ lists, activeId: store.activeId === l.id ? lists[0].id : store.activeId })
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <h1 className="text-2xl font-extrabold">{t('saved.title')}</h1>
      <p className="mt-1 mb-6 text-sm text-mute">{t('saved.note')}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {store.lists.map(l => {
          const count = l.tiers.reduce((a, x) => a + x.items.length, 0)
          return (
            <article key={l.id} className="overflow-hidden rounded-xl border border-line bg-panel">
              <div className="relative h-28 bg-panel2">
                {l.banner && <img src={l.banner} alt="" className="h-full w-full object-cover" />}
                {l.avatar && <img src={l.avatar} alt="" className="absolute bottom-2 left-3 size-14 rounded-full border-2 border-accent2 object-cover" />}
                {l.id === store.activeId && <span className="absolute top-2 right-2 rounded bg-accent2 px-2 py-0.5 text-xs font-bold text-[#06222a]">{t('saved.current')}</span>}
              </div>
              <div className="p-4">
                <h2 className="truncate font-bold">{l.name}</h2>
                <p className="mt-1 text-xs text-mute">{t('saved.stats', { tiers: l.tiers.length, decks: count })}</p>
                <div className="mt-3 flex h-3 overflow-hidden rounded">
                  {l.tiers.map(x => <span key={x.id} style={{ background: x.color, flexGrow: Math.max(x.items.length, 0.3) }} />)}
                </div>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => open(l.id)} className="flex-1 rounded-[10px] bg-accent px-3 py-2 text-sm font-semibold text-white hover:brightness-125">{t('saved.open')}</button>
                  <button onClick={() => dup(l)} className="rounded-[10px] border border-line px-3 py-2 text-sm hover:brightness-125">{t('saved.dup')}</button>
                  {store.lists.length > 1 && <button onClick={() => del(l)} className="rounded-[10px] border border-line px-3 py-2 text-sm text-red-400 hover:brightness-125">✕</button>}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </main>
  )
}
