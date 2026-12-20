// Builds a 1200x630 share picture (score, level, trophy illustration, signature) and shares or downloads it.
import sigUrl from '../assets/art/signature.webp'
import { REWARDS } from './runner/rewards'

const ART = import.meta.glob('../assets/art/r-*.webp', { eager: true, query: '?url', import: 'default' })
const load = (src) =>
  new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })

export async function buildShareCard({ score, level, best, daily, unlocked }) {
  const W = 1200
  const H = 630
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#F5F0E8'
  ctx.fillRect(0, 0, W, H)
  const g = ctx.createRadialGradient(150, 80, 20, 150, 80, 700)
  g.addColorStop(0, 'rgba(240,180,41,.28)')
  g.addColorStop(1, 'rgba(240,180,41,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = '#1A1612'
  ctx.lineWidth = 6
  ctx.strokeRect(24, 24, W - 48, H - 48)

  const lastId = unlocked[unlocked.length - 1]
  const def = REWARDS.find((r) => r.id === lastId) || REWARDS[0]
  const [sig, art] = await Promise.all([load(sigUrl), load(ART[`../assets/art/${def.art}.webp`])])

  // trophy frame (right)
  const fx = 720, fy = 80, fw = 400, fh = 470
  ctx.fillStyle = '#1A1612'
  ctx.fillRect(fx + 12, fy + 12, fw, fh)
  ctx.fillStyle = '#F0B429'
  ctx.fillRect(fx, fy, fw, fh)
  ctx.strokeRect(fx, fy, fw, fh)
  if (art) {
    const s = Math.min((fw - 30) / art.width, (fh - 30) / art.height)
    ctx.drawImage(art, fx + (fw - art.width * s) / 2, fy + (fh - art.height * s) / 2, art.width * s, art.height * s)
  }

  if (sig) {
    const sw = 300
    ctx.drawImage(sig, 70, 70, sw, (sig.height / sig.width) * sw)
  }
  ctx.fillStyle = '#1A1612'
  ctx.font = '700 22px "Courier New", monospace'
  ctx.fillText(daily ? 'DAILY CHALLENGE SCORE' : 'MY SHAYAN.RUN SCORE', 70, 250)
  ctx.font = '400 150px Georgia, "Times New Roman", serif'
  ctx.fillText(String(score).padStart(5, '0'), 62, 390)
  ctx.font = '700 30px "Courier New", monospace'
  ctx.fillText(`LEVEL ${level}   ·   BEST ${String(best).padStart(5, '0')}`, 70, 450)
  ctx.font = '400 24px "Courier New", monospace'
  ctx.fillStyle = 'rgba(26,22,18,.7)'
  ctx.fillText(`Trophy: ${def.title}`, 70, 500)
  ctx.fillText(location.host || 'shayan.run', 70, 545)
  return new Promise((resolve) => c.toBlob(resolve, 'image/png'))
}

export async function shareRun(stats) {
  const blob = await buildShareCard(stats)
  if (!blob) return 'failed'
  const file = new File([blob], 'shayan-run-score.png', { type: 'image/png' })
  const text = `I scored ${stats.score} (level ${stats.level}) on Shayan.run. Beat me: ${location.origin}`
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text })
      return 'shared'
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled'
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'shayan-run-score.png'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  return 'downloaded'
}
