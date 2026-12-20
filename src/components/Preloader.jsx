import { useEffect, useState } from 'react'
import sigBlack from '../assets/art/signature.webp'
import sigWhite from '../assets/art/signature-white.webp'

const MIN_MS = 1400
const MAX_MS = 6000

// Full-screen intro: the signature fades in while images, fonts and the page itself finish loading.
export default function Preloader({ onDone }) {
  const [pct, setPct] = useState(4)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const t0 = performance.now()
    const parts = { page: false, fonts: false, imgs: 0 }
    let alive = true
    const imgs = [...document.images]
    imgs.forEach((img) => {
      if (img.complete) parts.imgs++
      else {
        const done = () => { parts.imgs++ }
        img.addEventListener('load', done, { once: true })
        img.addEventListener('error', done, { once: true })
      }
    })
    if (document.readyState === 'complete') parts.page = true
    else window.addEventListener('load', () => { parts.page = true }, { once: true })
    ;(document.fonts?.ready ?? Promise.resolve()).then(() => { parts.fonts = true })

    let raf
    let finished = false
    const tick = () => {
      if (!alive) return
      const now = performance.now() - t0
      const real = (parts.page ? 0.4 : 0) + (parts.fonts ? 0.3 : 0) + 0.3 * (imgs.length ? Math.min(1, parts.imgs / imgs.length) : 1)
      const timed = Math.min(1, now / MIN_MS)
      const p = now > MAX_MS ? 1 : Math.min(real, timed)
      setPct(Math.max(4, Math.round(p * 100)))
      if (p >= 1 && !finished) {
        finished = true
        setLeaving(true)
        setTimeout(() => alive && onDone(), 650)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { alive = false; cancelAnimationFrame(raf) }
  }, [onDone])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  return (
    <div className={`preloader${leaving ? ' is-leaving' : ''}`} role="status" aria-live="polite" aria-label={`Loading ${pct}%`}>
      <div className="pre-sig">
        <img className="sig-light" src={sigBlack} alt="Shayan" />
        <img className="sig-dark" src={sigWhite} alt="" aria-hidden="true" />
      </div>
      <div className="pre-bar"><i style={{ width: `${pct}%` }} /></div>
      <span className="pre-pct">{pct}%</span>
    </div>
  )
}
