import { useCallback, useEffect, useState } from 'react'
import logoS from '../assets/art/logo-s.png'
import desk from '../assets/art/r-desk.webp'
import jersey from '../assets/art/r-jersey.webp'
import banner from '../assets/art/banner.webp'

const BASE = import.meta.env.BASE_URL
const ASSETS = [
  ...['normal', 'armor'].flatMap((s) => ['open', 'closed', 'idleB', 'duck', 'duckB'].map((k) => `${BASE}assets/runner/sprites/${s}-${k}.webp`)),
  ...['dia', 'noite'].flatMap((p) => ['skyline', 'obstaculos'].map((n) => `${BASE}assets/runner/${n === 'obstaculos' ? '' : 'bg-'}${n}-${p}.webp`)),
]

const CHAPTERS = [
  { tag: 'Karachi · 2023', title: 'Press start.', text: 'BS Software Engineering at SSUET. A deep fascination with AI and data begins.', img: null },
  { tag: '2024 · Data', title: 'First models.', text: 'Predictive models, BI dashboards and the first deep learning experiments.', img: desk },
  { tag: '2025 · Build', title: 'Aeterna goes live.', text: 'A production AI interior design platform, plus pneumonia detection and outbreak prediction for healthcare.', img: banner, cls: 'is-wide' },
  { tag: 'Jul – Sep 2026 · FlyRank AI', title: 'Gearing up.', text: 'ML Engineering intern, remote: problem statements, exploratory analysis and experiment plans with mentors.', img: `${BASE}assets/runner/sprites/armor-open.webp` },
  { tag: 'Oct 2026 · KunjiSoft', title: 'Bugs are bosses.', text: 'SWE intern on a live factory-monitoring dashboard: real-time reports, CSV export, mobile layouts. Meet OVERFIT-9000.', img: null },
  { tag: 'Off the clock', title: 'Match day.', text: 'Football on one screen, model training on the other. Same desk, different jersey.', img: jersey },
  { tag: 'Oct 2026 · Pak Angels', title: 'Top Performer.', text: 'Generative and Agentic AI certificate, Cohort 11. Next stop: a full-time ML Engineering role by July 2027.', img: null },
]
// Your own slide art: drop files named slide-1.webp, slide-2.png ... (in chapter order) into src/assets/story/
const SLIDE_ART = import.meta.glob('../assets/story/slide-*.{webp,png,jpg,jpeg}', { eager: true, query: '?url', import: 'default' })
const slideFor = (n) => {
  const key = Object.keys(SLIDE_ART).find((k) => new RegExp(`slide-0*${n + 1}(-cut)?\\.`).test(k))
  return key ? { url: SLIDE_ART[key], cut: key.includes('-cut.') } : null
}
const STEP_MS = 2800

export default function StoryLoader({ onDone, onClose }) {
  const [i, setI] = useState(0)
  const [assets, setAssets] = useState(0)
  const [skip, setSkip] = useState(false)

  // preload the game's art, count real progress
  useEffect(() => {
    let done = 0
    let alive = true
    ASSETS.forEach((src) => {
      const img = new Image()
      const finish = () => alive && setAssets(++done / ASSETS.length)
      img.onload = finish
      img.onerror = finish
      img.src = src
    })
    return () => { alive = false }
  }, [])

  useEffect(() => {
    if (skip || i >= CHAPTERS.length - 1) return
    const t = setTimeout(() => setI((n) => n + 1), STEP_MS)
    return () => clearTimeout(t)
  }, [i, skip])

  const storyDone = skip || i >= CHAPTERS.length - 1
  const storyProgress = skip ? 1 : (i + 1) / CHAPTERS.length
  const progress = Math.min(assets, storyProgress)
  const ready = storyDone && assets >= 1
  const pct = Math.round(progress * 100)
  const go = useCallback(() => ready && onDone(), [ready, onDone])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if ((e.key === 'Enter' || e.key === ' ') && ready) { e.preventDefault(); onDone() }
      else if (e.key === 'ArrowRight') setI((n) => Math.min(CHAPTERS.length - 1, n + 1))
      else if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [ready, onDone, onClose])

  const slide = slideFor(i)
  const ch = { ...CHAPTERS[i], img: slide ? slide.url : CHAPTERS[i].img, cls: slide ? (slide.cut ? 'is-cut' : 'is-full') : CHAPTERS[i].cls }
  return (
    <div className="story-screen" role="dialog" aria-modal="true" aria-label="Loading Shayan.run: my story">
      <button type="button" className="story-close" onClick={onClose} aria-label="Close game">✕</button>
      <div className="story-inner">
        <div className="story-brand"><img src={logoS} alt="" width="40" height="40" /><span>SHAYAN.RUN</span></div>
        <div key={i} className={`story-card ${ch.cls || ''}`}>
          {ch.img && <div className="story-art"><img src={ch.img} alt="" /></div>}
          <div className="story-copy" aria-live="polite">
            <span className="story-tag">{ch.tag}</span>
            <h2>{ch.title}</h2>
            <p>{ch.text}</p>
          </div>
        </div>
        <div className="story-dots" role="tablist" aria-label="Chapters">
          {CHAPTERS.map((c, n) => (
            <button key={n} type="button" role="tab" aria-selected={n === i} aria-label={`Chapter ${n + 1}: ${c.tag}`} className={n === i ? 'on' : n < i ? 'seen' : ''} onClick={() => setI(n)} />
          ))}
        </div>
        <div className="story-load">
          <div className="story-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Loading"><i style={{ width: `${pct}%` }} /></div>
          <div className="story-row">
            <span>{ready ? 'READY' : `LOADING… ${pct}%`}</span>
            {ready ? (
              <button type="button" className="story-start" onClick={go} autoFocus>
                <img src={logoS} alt="" width="28" height="28" /> Start
              </button>
            ) : (
              <button type="button" className="story-skip" onClick={() => setSkip(true)}>Skip story ›</button>
            )}
          </div>
          <p className="story-hint">Collect power-ups to level up. Every achievement unlocks an illustration of me.</p>
        </div>
      </div>
    </div>
  )
}
