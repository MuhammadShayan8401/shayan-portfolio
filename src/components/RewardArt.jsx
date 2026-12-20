import { useEffect, useState } from 'react'
import { REWARDS } from '../game/runner/rewards'
import { useSignal } from '../game/runner/useSignal'

// art/<name>.webp -> url, resolved at build time
const ART = import.meta.glob('../assets/art/r-*.webp', { eager: true, query: '?url', import: 'default' })
export const rewardUrl = (art) => ART[`../assets/art/${art}.webp`]
export const rewardById = (id) => REWARDS.find((r) => r.id === id)

/** Unlock toast: slides in when an achievement is earned. */
export function RewardToast({ game, onOpen }) {
  const reward = useSignal(game.reward)
  const [shown] = useStateWithTimeout(reward)
  if (!shown) return null
  const def = rewardById(shown.id)
  if (!def) return null
  return (
    <button type="button" key={shown.n} className="reward-toast" onClick={onOpen} aria-live="polite">
      <img src={rewardUrl(def.art)} alt="" />
      <span>
        <em>Achievement unlocked</em>
        <strong>{def.title}</strong>
        <small>New illustration added to your gallery</small>
      </span>
    </button>
  )
}

function useStateWithTimeout(value, ms = 4200) {
  const [shown, setShown] = useState(null) // eslint-disable-line
  useEffect(() => {
    if (!value) return
    setShown(value)
    const t = setTimeout(() => setShown(null), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return [shown]
}

/** Gallery of every reward, locked ones are silhouettes. */
export function RewardGallery({ game, onClose }) {
  const unlocked = useSignal(game.unlocked)
  const [open, setOpen] = useState(null)
  const detail = open && rewardById(open)
  return (
    <div className="reward-gallery" role="dialog" aria-modal="true" aria-label="Illustration gallery" onClick={(e) => e.stopPropagation()}>
      <div className="rg-head">
        <h3>Illustration gallery <span>{unlocked.length}/{REWARDS.length}</span></h3>
        <button type="button" className="header-btn" onClick={onClose} aria-label="Close gallery">✕</button>
      </div>
      {detail ? (
        <div className="rg-detail">
          <img src={rewardUrl(detail.art)} alt={detail.title} />
          <div>
            <strong>{detail.title}</strong>
            <p>{detail.caption}</p>
            <button type="button" className="rn-link" onClick={() => setOpen(null)}>Back</button>
          </div>
        </div>
      ) : (
        <ul className="rg-grid">
          {REWARDS.map((r) => {
            const has = unlocked.includes(r.id)
            return (
              <li key={r.id}>
                <button type="button" className={`rg-card${has ? '' : ' is-locked'}`} disabled={!has} onClick={() => setOpen(r.id)}>
                  <span className="rg-img"><img src={rewardUrl(r.art)} alt="" /></span>
                  <strong>{has ? r.title : '???'}</strong>
                  <small>{has ? 'Unlocked' : r.how}</small>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
