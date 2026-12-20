// Subtle UI sounds, synthesised with WebAudio (no audio files). Off by default.
const KEY = 'shayan-ui-sound'
let ctx = null
let enabled = false
try { enabled = window.localStorage.getItem(KEY) === '1' } catch { /* storage unavailable */ }

export const isSoundOn = () => enabled

export function setSound(on) {
  enabled = on
  try { window.localStorage.setItem(KEY, on ? '1' : '0') } catch { /* ignore */ }
  if (on) click()
}

function blip(freq, dur, type, slideTo, vol) {
  if (!enabled) return
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      ctx = new AC()
    }
    if (ctx.state === 'suspended') ctx.resume()
    const t0 = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t0)
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur)
    gain.gain.setValueAtTime(vol, t0)
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t0)
    osc.stop(t0 + dur + 0.02)
  } catch { /* audio is optional */ }
}

const click = () => blip(540, 0.07, 'triangle', 820, 0.05)
const hover = () => blip(1100, 0.03, 'sine', null, 0.012)

const INTERACTIVE = 'a[href], button, [role="button"], summary, select'

export function initUiSound() {
  let lastEl = null
  let lastAt = 0
  const skip = (el) => !el || el.closest('.runner-overlay') // the game has its own audio
  const onClick = (e) => {
    const el = e.target.closest?.(INTERACTIVE)
    if (el && !skip(el)) click()
  }
  const onOver = (e) => {
    if (e.pointerType !== 'mouse') return
    const el = e.target.closest?.(INTERACTIVE)
    if (!el || skip(el) || el === lastEl) return
    const now = performance.now()
    lastEl = el
    if (now - lastAt < 70) return
    lastAt = now
    hover()
  }
  const onOut = (e) => { if (!e.relatedTarget || !lastEl?.contains(e.relatedTarget)) lastEl = null }
  document.addEventListener('click', onClick, true)
  document.addEventListener('pointerover', onOver, true)
  document.addEventListener('pointerout', onOut, true)
  return () => {
    document.removeEventListener('click', onClick, true)
    document.removeEventListener('pointerover', onOver, true)
    document.removeEventListener('pointerout', onOut, true)
  }
}
