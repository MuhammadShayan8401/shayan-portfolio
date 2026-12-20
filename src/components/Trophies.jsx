import { useEffect, useState } from 'react'
import { REWARDS, loadRewards } from '../game/runner/rewards'

const ART = import.meta.glob('../assets/art/r-*.webp', { eager: true, query: '?url', import: 'default' })
const url = (art) => ART[`../assets/art/${art}.webp`]

// Trophy gallery: illustrations unlock inside the runner game (progress is stored in this browser).
export default function Trophies({ onPlay }) {
  const [ids, setIds] = useState(() => loadRewards().ids)
  const [open, setOpen] = useState(null)

  useEffect(() => {
    const sync = () => setIds(loadRewards().ids)
    window.addEventListener('storage', sync)
    window.addEventListener('focus', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('focus', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  // refresh when the game closes (App passes a changing key through onPlay -> remount is overkill, so poll lightly)
  useEffect(() => {
    const t = setInterval(() => setIds(loadRewards().ids), 1500)
    return () => clearInterval(t)
  }, [])

  const detail = REWARDS.find((r) => r.id === open)
  return (
    <section id="trophies">
      <div className="trophies-inner">
        <div className="sec-label reveal">Trophy Room</div>
        <h2 className="sec-h reveal rd1">
          The <em>trophy</em> room
        </h2>
        <p className="trophies-sub reveal rd2">
          Every illustration from the game. {ids.length}/{REWARDS.length} unlocked so far; play Shayan.run to earn the rest.
          <button type="button" className="trophies-play" onClick={onPlay}>Play now →</button>
        </p>
        <ul className="trophy-grid reveal rd2">
          {REWARDS.map((r) => {
            const has = ids.includes(r.id)
            return (
              <li key={r.id}>
                <button type="button" className={`trophy${has ? '' : ' is-locked'}`} onClick={() => setOpen(r.id)} aria-label={has ? `${r.title}, view illustration` : `${r.title}, not unlocked yet: ${r.how}`}>
                  <span className="trophy-img"><img src={url(r.art)} alt="" loading="lazy" /></span>
                  {!has && <span className="trophy-lock" aria-hidden="true">🔒</span>}
                  <strong>{r.title}</strong>
                  <small>{has ? r.caption : `Unlock: ${r.how}`}</small>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      {detail && (
        <div className="trophy-lightbox" role="dialog" aria-modal="true" aria-label={detail.title} onClick={() => setOpen(null)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={url(detail.art)} alt={detail.title} />
            <figcaption><strong>{detail.title}</strong> {ids.includes(detail.id) ? detail.caption : `Not unlocked yet. ${detail.how}`}</figcaption>
            <button type="button" onClick={() => setOpen(null)} aria-label="Close">✕</button>
          </figure>
        </div>
      )}
    </section>
  )
}
