import { useEffect, useRef } from 'react'

const LIFE = 520 // ms a trail dot lives

// A short gold trail behind the pointer. Desktop mouse only; skipped for reduced motion and while the game is open.
export default function CursorTrail() {
  const ref = useRef(null)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduced) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let pts = []
    let raf = 0
    let dpr = 1

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
    }
    const frame = (now) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      pts = pts.filter((p) => now - p.t < LIFE)
      for (const p of pts) {
        const k = 1 - (now - p.t) / LIFE
        ctx.beginPath()
        ctx.arc(p.x, p.y, 1 + 5 * k, 0, 6.283)
        ctx.fillStyle = `rgba(240,180,41,${0.45 * k})`
        ctx.fill()
      }
      raf = pts.length ? requestAnimationFrame(frame) : 0
    }
    const onMove = (e) => {
      if (e.pointerType !== 'mouse' || document.querySelector('.runner-overlay')) return
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() })
      if (pts.length > 40) pts.shift()
      if (!raf) raf = requestAnimationFrame(frame)
    }
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return <canvas ref={ref} className="cursor-trail" aria-hidden="true" />
}
