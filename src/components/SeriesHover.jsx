import { useState } from 'react'

// Hover a card with a mouse and every card of the same IP (data-series) stays bright, while the rest fade.
// It listens on the container (event delegation) and only swaps one <style> tag, so the cards themselves never re-render.
export default function SeriesHover({ children, className }) {
  const [series, setSeries] = useState(null)

  const over = e => {
    if (e.pointerType !== 'mouse') return // a tap on a phone must not leave everything dimmed
    const s = e.target.closest?.('[data-series]')?.dataset.series
    setSeries(s && /^[a-z0-9]+$/i.test(s) ? s : null)
  }

  return (
    <main className={className} onPointerOver={over} onPointerLeave={() => setSeries(null)}>
      {series && (
        <style>{`[data-series]:not([data-series="${series}"]){opacity:.35}`}</style>
      )}
      {children}
    </main>
  )
}
