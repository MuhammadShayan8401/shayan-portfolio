import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import '../game/runner.css'
import { RunnerGame as Engine } from '../game/runner/runner-game'
import { COPY, OBSTACLE_JOKES } from '../game/runner/copy'
import { RANKING_SIZE, validateName } from '../game/runner/runner-ranking'
import { GOAT_TEXTURE, GOAT_DURATION } from '../game/runner/runner-goat'
import { isGlobalRanking } from '../game/runner/ranking-firestore'
import { useSignal } from '../game/runner/useSignal'
import logoS from '../assets/art/logo-s.png'
import sigBlack from '../assets/art/signature.webp'
import sigWhite from '../assets/art/signature-white.webp'
import deskArt from '../assets/art/r-desk.webp'
import jerseyArt from '../assets/art/r-jersey.webp'
import goatArt from '../assets/art/r-goat.webp'
import { projects } from '../data/projects'
import { shareRun } from '../game/share'
import { PACK_LABEL } from '../game/runner/runner-packs'
import StoryLoader from './StoryLoader'
import { RewardGallery, RewardToast } from './RewardArt'

const FX_LABEL = { gpu: 'GPU', chai: 'x2', gemini: 'SLOW' }
const MILESTONE_PROJECTS = ['aeterna', 'medai', 'business-dashboard']
const pad = (n) => String(n).padStart(5, '0')

const Icon = ({ d, label }) => (
  <svg viewBox="0 0 16 16" aria-hidden={label ? undefined : true} role={label ? 'img' : undefined} aria-label={label}>
    <path d={d} />
  </svg>
)
const ICONS = {
  play: 'M4 2.5v11a.5.5 0 0 0 .77.42l8.5-5.5a.5.5 0 0 0 0-.84l-8.5-5.5A.5.5 0 0 0 4 2.5z',
  close: 'M2.1 2.1a.75.75 0 0 1 1.06 0L8 6.94l4.84-4.84a.75.75 0 1 1 1.06 1.06L9.06 8l4.84 4.84a.75.75 0 1 1-1.06 1.06L8 9.06 3.16 13.9a.75.75 0 0 1-1.06-1.06L6.94 8 2.1 3.16a.75.75 0 0 1 0-1.06z',
  volume: 'M9 2.2v11.6a.5.5 0 0 1-.82.38L4.6 11H2.5A1.5 1.5 0 0 1 1 9.5v-3A1.5 1.5 0 0 1 2.5 5h2.1l3.58-3.18A.5.5 0 0 1 9 2.2zm3.3 2.1a5 5 0 0 1 0 7.4l-.9-.9a3.7 3.7 0 0 0 0-5.6l.9-.9z',
  mute: 'M9 2.2v11.6a.5.5 0 0 1-.82.38L4.6 11H2.5A1.5 1.5 0 0 1 1 9.5v-3A1.5 1.5 0 0 1 2.5 5h2.1l3.58-3.18A.5.5 0 0 1 9 2.2zm2.6 3.9 1.4 1.4 1.4-1.4.9.9-1.4 1.4 1.4 1.4-.9.9-1.4-1.4-1.4 1.4-.9-.9L12.1 8.4 10.7 7z',
  restart: 'M8 3a5 5 0 1 0 4.9 6h-1.6A3.5 3.5 0 1 1 8 4.5V6.8l3.4-2.9L8 1v2z',
  trophy: 'M3 1h10v2.5a3 3 0 0 1-2 2.83V8a2 2 0 0 0 1 1.7V11H4V9.7A2 2 0 0 0 5 8V6.33A3 3 0 0 1 3 3.5V1zm-1.5 1H3v1.5c0 .5.1 1 .3 1.4A2 2 0 0 1 1.5 3V2zm13 0V3a2 2 0 0 1-1.8 1.9c.2-.4.3-.9.3-1.4V2h1.5zM5 12h6v2H5z',
  pencil: 'M12.1.6a1.5 1.5 0 0 1 2.12 0l1.18 1.18a1.5 1.5 0 0 1 0 2.12L5.5 13.7 1 15l1.3-4.5L12.1.6z',
  globe: 'M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0zm5.9 7H11.7a12 12 0 0 0-1.1-5A6 6 0 0 1 13.9 7zM8 1.7c.8.9 1.6 2.7 1.7 5.3H6.3C6.4 4.4 7.2 2.6 8 1.7zM6.3 9h3.4c-.1 2.6-.9 4.4-1.7 5.3C7.2 13.4 6.4 11.6 6.3 9zM5.4 2a12 12 0 0 0-1.1 5H2.1A6 6 0 0 1 5.4 2zM2.1 9h2.2c.1 1.9.5 3.6 1.1 5A6 6 0 0 1 2.1 9zm8.5 5c.6-1.4 1-3.1 1.1-5h2.2a6 6 0 0 1-3.3 5z',
}

/* ───────────── sub-screens ───────────── */

function BossHud({ hud }) {
  const percent = Math.round((100 * hud.hp) / Math.max(1, hud.max))
  return (
    <div className="rn-boss">
      <div className="boss-hud">
        <div className="boss-head">
          <span className="boss-name">{COPY.bossName} <span className="boss-level">v{hud.level}</span></span>
          <span className="boss-value">{percent}%</span>
        </div>
        <div className="boss-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={COPY.bossHealth}>
          <i style={{ width: `${percent}%` }} className={percent <= 33 ? 'is-low' : ''} />
        </div>
        {hud.maxLives > 0 && (
          <span className="boss-lives" role="img" aria-label={`${COPY.bossLives}: ${hud.lives}/${hud.maxLives}`}>
            {Array.from({ length: hud.maxLives }, (_, i) => (
              <i key={i} className={i < hud.lives ? '' : 'is-lost'} aria-hidden="true" />
            ))}
          </span>
        )}
        <span className="boss-hint">{typeof window !== 'undefined' && window.matchMedia?.('(pointer:coarse)').matches ? 'TAP / HOLD: SHOOT · SWIPE ↑: JUMP' : COPY.bossHint}</span>
      </div>
    </div>
  )
}

function NameCard({ game }) {
  const ranking = game.ranking
  const saved = useSignal(ranking.name)
  const [editing, setEditing] = useState(() => !saved)
  const [draft, setDraft] = useState(saved)
  const [error, setError] = useState(null)
  const fieldRef = useRef(null)
  const playRef = useRef(null)

  useEffect(() => {
    const el = editing ? fieldRef.current : playRef.current
    el?.focus()
    if (el instanceof HTMLInputElement) el.select()
  }, [editing])

  const submit = (e) => {
    e.preventDefault()
    if (editing) {
      const err = validateName(draft)
      setError(err)
      if (err || !ranking.saveName(draft)) {
        fieldRef.current?.focus()
        return
      }
    }
    game.confirmName()
  }
  const errorText = !error ? '' : error === 'length' ? COPY.nameErrorLength : COPY.nameErrorInvalid

  return (
    <div className="rn-name">
      <form className="name-card" onSubmit={submit} noValidate>
        {editing ? (
          <>
            <label className="name-prompt" htmlFor="runner-name-field">{COPY.nameTitle}</label>
            <input
              ref={fieldRef}
              id="runner-name-field"
              className="name-field"
              type="text"
              maxLength={16}
              autoComplete="nickname"
              autoCapitalize="words"
              spellCheck={false}
              enterKeyHint="go"
              aria-invalid={error ? 'true' : undefined}
              aria-describedby="runner-name-error"
              value={draft}
              onChange={(e) => { setDraft(e.target.value); if (error) setError(null) }}
            />
          </>
        ) : (
          <>
            <span className="name-prompt">{COPY.playAs}</span>
            <strong className="name-current">{saved}</strong>
          </>
        )}
        <span className="name-error" id="runner-name-error" aria-live="polite">{errorText}</span>
        <button ref={playRef} type="submit" className="run-btn name-submit">
          <Icon d={ICONS.play} />
          <span>{COPY.nameSubmit}</span>
        </button>
        {!editing && (
          <button type="button" className="link-btn name-change" onClick={() => { setDraft(saved); setError(null); setEditing(true) }}>
            <Icon d={ICONS.pencil} />
            <span>{COPY.changeName}</span>
          </button>
        )}
      </form>
    </div>
  )
}

function Leaderboard({ ranking, leader, dailyBest, daily, score }) {
  const top = useSignal(ranking.top)
  const state = useSignal(ranking.state)
  const remote = useSignal(ranking.remotePosition)
  const rows = leader ? [leader, ...top.filter((e) => e.id !== leader.id)].slice(0, RANKING_SIZE) : top
  const index = top.findIndex((e) => e.id === ranking.playerId)
  const position = leader ? 1 : index >= 0 ? index + 1 : remote
  const view = leader
    ? 'list'
    : state === 'ready'
      ? top.length ? 'list' : 'empty'
      : state === 'unavailable' ? 'unavailable' : 'loading'

  return (
    <div className="rn-board">
      <section className="board" aria-labelledby="runner-board-title">
        <h3 className="board-title" id="runner-board-title">
          <Icon d={ICONS.globe} />
          {isGlobalRanking() ? COPY.rankingTitle.replace('TOP 10 RUNS', 'GLOBAL TOP 10') : COPY.rankingTitle}
        </h3>
        <div className="board-body" aria-live="polite" aria-busy={view === 'loading'}>
          {view === 'list' && (
            <ol className="board-list">
              {rows.map((entry, i) => {
                const mine = entry.id === ranking.playerId
                const goat = i === 0 && leader !== null
                return (
                  <li key={entry.id} className={`board-row${mine ? ' is-player' : ''}${goat ? ' is-goat' : ''}`} aria-current={mine ? 'true' : undefined}>
                    <span className="board-pos">{goat ? <Icon d={ICONS.trophy} label={COPY.rankingLeader} /> : i + 1}</span>
                    <span className="board-name">
                      {entry.name}
                      {mine && <span className="board-you"> ({COPY.rankingYou})</span>}
                    </span>
                    <span className="board-score">{pad(entry.score)}</span>
                  </li>
                )
              })}
            </ol>
          )}
          {view === 'empty' && <p className="board-status">{COPY.rankingEmpty}</p>}
          {view === 'unavailable' && <p className="board-status is-off">{COPY.rankingUnavailable}</p>}
          {view === 'loading' && <p className="board-status">{COPY.rankingLoading}</p>}
        </div>
        {daily && <p className="board-me">Today's best: <strong>{pad(dailyBest)}</strong></p>}
        {(view === 'list' || view === 'empty') && position ? (
          <p className="board-me">{COPY.rankingPosition}: <strong>#{position}</strong></p>
        ) : null}
      </section>
      {rows.length <= 5 && (
        <img className="board-desk" src={score >= 1000 ? jerseyArt : deskArt} alt={score >= 1000 ? 'Shayan at his desk in a football jersey' : 'Shayan at his PC desk'} />
      )}
    </div>
  )
}

const CONFETTI_COLORS = ['#D63B2F', '#111114', '#F5F1E8', '#E6D3B0', '#8E8C86', '#9E241C']
function Goat({ onDone }) {
  const confetti = useMemo(
    () => Array.from({ length: 22 }, (_, i) => ({
      x: `${(i * 37 + 7) % 100}%`,
      delay: `${((i * 53) % 90) / 100}s`,
      spin: `${(i % 2 ? 1 : -1) * (300 + ((i * 71) % 360))}deg`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    })),
    [],
  )
  useEffect(() => {
    const t = setTimeout(onDone, GOAT_DURATION)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div className="rn-goat" onClick={onDone} onPointerDown={(e) => e.stopPropagation()}>
      <div className="goat" role="alertdialog" aria-labelledby="runner-goat-title" aria-describedby="runner-goat-sub" style={{ '--concrete': `url(${GOAT_TEXTURE})` }}>
        <div className="goat-poster" aria-hidden="true"><div className="goat-sheet"><i className="goat-rays" /></div></div>
        {confetti.map((c, i) => (
          <i key={i} className="goat-confetti" aria-hidden="true" style={{ left: c.x, backgroundColor: c.color, animationDelay: c.delay, '--spin': c.spin }} />
        ))}
        <div className="goat-rider" aria-hidden="true">
          <i className="goat-flash" />
          <img className="goat-art" src={goatArt} alt="" />
          <i className="goat-dust is-trail" />
          <i className="goat-dust is-brake" />
        </div>
        <div className="goat-copy">
          <strong className="goat-title" id="runner-goat-title">{COPY.goatTitle}</strong>
          <span className="goat-sub" id="runner-goat-sub">{COPY.goatSubtitle}</span>
          <span className="goat-skip">{COPY.goatSkip}</span>
        </div>
      </div>
    </div>
  )
}

/* ───────────── main modal ───────────── */

export default function RunnerGame({ onClose }) {
  const [stage, setStage] = useState('story')
  useEffect(() => {
    if (stage !== 'story') return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [stage])
  if (stage === 'story') return <StoryLoader onDone={() => setStage('play')} onClose={onClose} />
  return <GameWindow onClose={onClose} />
}

function GameWindow({ onClose }) {
  const canvasRef = useRef(null)
  const stageRef = useRef(null)
  const windowRef = useRef(null)
  const [game, setGame] = useState(null)
  const [gallery, setGallery] = useState(false)

  useEffect(() => {
    const g = new Engine()
    g.onClosed = () => onClose()
    g.attach({ canvas: canvasRef.current, stage: stageRef.current, gameWindow: windowRef.current })
    g.init()
    setGame(g)
    if (import.meta.env.DEV) window.__runner = g // dev-only test hook
    const prevOverflow = document.body.style.overflow
    const prevFocus = document.activeElement
    document.body.style.overflow = 'hidden'
    return () => {
      g.destroy()
      document.body.style.overflow = prevOverflow
      prevFocus?.focus?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const close = useCallback(() => game?.close(), [game])

  return (
    <div className="runner-overlay">
      <section
        ref={windowRef}
        className="runner-window"
        role="dialog"
        aria-modal="true"
        aria-labelledby="runner-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="runner-header">
          <h2 className="runner-title" id="runner-title">
            <span className="rt rn-brand">
              <img className="rn-logo" src={logoS} alt="" width="30" height="30" />
              <span className="rn-sig">
                <img className="sig-light" src={sigBlack} alt="Shayan" />
                <img className="sig-dark" src={sigWhite} alt="" aria-hidden="true" />
              </span>
              <span className="rn-run">RUN</span>
            </span>
          </h2>
          {game && <HeaderActions game={game} close={close} onGallery={() => setGallery(true)} />}
        </header>
        <div className="runner-body">
          {game && <Hud game={game} />}
          <div className="runner-stage" ref={stageRef}>
            <canvas
              ref={canvasRef}
              className="runner-canvas"
              role="img"
              aria-label={COPY.canvasLabel}
              onPointerDown={(e) => game?.onCanvasPointerDown(e.nativeEvent)}
              onPointerMove={(e) => game?.onCanvasPointerMove(e.nativeEvent)}
              onPointerUp={(e) => game?.onCanvasPointerUp(e.nativeEvent)}
              onPointerCancel={(e) => game?.onCanvasPointerCancel(e.nativeEvent)}
            />
            {game && <Overlays game={game} close={close} />}
            {game && !gallery && <RewardToast game={game} onOpen={() => game.gameState() !== 'running' && setGallery(true)} />}
            {game && gallery && <RewardGallery game={game} onClose={() => setGallery(false)} />}
          </div>
          {game && <LiveRegion game={game} />}
        </div>
      </section>
    </div>
  )
}

function HeaderActions({ game, close, onGallery }) {
  const muted = useSignal(game.isMuted)
  const count = useSignal(game.unlocked).length
  const state = useSignal(game.gameState)
  const pack = useSignal(game.pack)
  return (
    <div className="runner-actions">
      <button type="button" className="header-btn runner-pack" aria-label={`Music: ${PACK_LABEL[pack]}. Click to change`} onClick={() => game.cyclePack()}>
        <span aria-hidden="true">♪</span><span className="pack-name">{PACK_LABEL[pack]}</span>
      </button>
      <button type="button" className="header-btn runner-gallery-btn" aria-label={`Illustration gallery, ${count} unlocked`} disabled={state === 'running'} onClick={onGallery}>
        <Icon d={ICONS.trophy} /><span className="rg-count">{count}</span>
      </button>
      <button type="button" className="header-btn runner-mute" aria-label={muted ? COPY.unmuteLabel : COPY.muteLabel} aria-pressed={muted} onClick={() => game.toggleMute()}>
        <Icon d={muted ? ICONS.mute : ICONS.volume} />
      </button>
      <button type="button" className="header-btn runner-close" aria-label={COPY.closeLabel} onClick={close}>
        <Icon d={ICONS.close} />
      </button>
    </div>
  )
}

function Hud({ game }) {
  const score = useSignal(game.score)
  const best = useSignal(game.best)
  const level = useSignal(game.level)
  const power = useSignal(game.power)
  const shield = useSignal(game.shield)
  const effects = useSignal(game.effects)
  return (
    <div className="runner-hud">
      <span className="lvl-hud" aria-label={`Level ${level}, ${power} of 3 power-ups, ${shield} shields`}>
        <b>LV {level}</b>
        <span className="lvl-pips" aria-hidden="true">{[0, 1, 2].map((n) => <i key={n} className={n < power ? 'on' : ''} />)}</span>
        {shield > 0 && <span className="lvl-shield" aria-hidden="true">◈ {shield}</span>}
        {level >= 3 && <span className="lvl-gun">{level >= 5 ? 'SPREAD' : 'RAPID'}</span>}
        {effects.map((e) => <span key={e.kind} className={`fx fx-${e.kind}`}>{FX_LABEL[e.kind]} {e.left}s</span>)}
      </span>
      <span className="best-score">{COPY.bestLabel} {pad(best)}</span>
      <span className={`current-score${score >= 100 && score % 100 < 3 ? ' milestone' : ''}`}>{pad(score)}</span>
    </div>
  )
}

function LiveRegion({ game }) {
  const msg = useSignal(game.liveMessage)
  return (
    <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' }} aria-live="polite" aria-atomic="true">
      {msg}
    </span>
  )
}

function ModeSwitch({ game }) {
  const daily = useSignal(game.daily)
  const dailyBest = useSignal(game.dailyBest)
  return (
    <span className="mode-switch" role="group" aria-label="Game mode" onClick={(e) => e.stopPropagation()}>
      <button type="button" aria-pressed={!daily} className={!daily ? 'on' : ''} onClick={() => game.setDaily(false)}>Classic</button>
      <button type="button" aria-pressed={daily} className={daily ? 'on' : ''} onClick={() => game.setDaily(true)}>
        Daily challenge{daily ? ` · best ${pad(dailyBest)}` : ''}
      </button>
    </span>
  )
}

function MilestoneBanner({ game }) {
  const m = useSignal(game.milestone)
  const [shown, setShown] = useState(null)
  useEffect(() => {
    if (!m) return undefined
    setShown(m)
    const t = setTimeout(() => setShown(null), 5200)
    return () => clearTimeout(t)
  }, [m])
  if (!shown) return null
  const p = projects.find((x) => x.id === MILESTONE_PROJECTS[shown.idx])
  if (!p) return null
  const name = Array.isArray(p.title) ? p.title.join(' ') : p.title
  return (
    <a key={shown.n} className="milestone-banner" href={p.live} target="_blank" rel="noreferrer">
      <em>{[300, 600, 1000][shown.idx]} points · project unlocked</em>
      <strong>{name}</strong>
      <small>Open live project ↗</small>
    </a>
  )
}

function ShareButton({ game }) {
  const [msg, setMsg] = useState('')
  const onShare = async () => {
    setMsg('…')
    const res = await shareRun({
      score: game.score(),
      level: game.level(),
      best: game.best(),
      daily: game.daily(),
      unlocked: game.unlocked(),
    })
    setMsg(res === 'downloaded' ? 'Image saved' : res === 'shared' ? 'Shared' : '')
    setTimeout(() => setMsg(''), 2500)
  }
  return (
    <button type="button" className="share-btn" onClick={onShare}>
      {msg || 'Share card'}
    </button>
  )
}

function Overlays({ game, close }) {
  const state = useSignal(game.gameState)
  const hud = useSignal(game.bossHud)
  const goat = useSignal(game.goat)
  const leader = useSignal(game.goatLeader)
  const hit = useSignal(game.obstacleHit)
  const record = useSignal(game.isNewRecord)
  const score = useSignal(game.score)
  const best = useSignal(game.best)
  const daily = useSignal(game.daily)
  const dailyBest = useSignal(game.dailyBest)

  const goTo = (hash) => {
    close()
    setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 80)
  }

  return (
    <>
      {hud && <BossHud hud={hud} />}
      <MilestoneBanner game={game} />
      {state === 'ready' && (
        <div className="runner-ready">
          <strong>{COPY.readyTitle}</strong>
          <span>{typeof window !== 'undefined' && window.matchMedia?.('(pointer:coarse)').matches ? 'TAP / SWIPE ↑: JUMP · SWIPE ↓: DUCK · GRAB ⚡ TO LEVEL UP' : COPY.readyHint}</span>
          <ModeSwitch game={game} />
        </div>
      )}
      {state === 'gameover' && !goat && (
        <div className={`runner-gameover${record ? ' is-record' : ''}`}>
          <div className={`gameover-card${record ? ' is-record' : ''}`}>
            <div className="gameover-main">
              <strong className="gameover-title">{COPY.gameOverTitle}</strong>
              <span className="obstacle-hit">{COPY.obstaclePrefix}: {COPY.obstacles[hit]}</span>
              <span className="gameover-joke">{OBSTACLE_JOKES[hit]}</span>
              {record && (
                <span className="record-badge">
                  <Icon d={ICONS.trophy} />
                  {COPY.newRecordBadge}
                </span>
              )}
              {daily && <span className="daily-line">Daily challenge · today's best {pad(dailyBest)}</span>}
              <div className="score-grid">
                <strong>{COPY.scoreLabel}</strong>
                <strong>{COPY.bestLabel}</strong>
                <span>{pad(score)}</span>
                <span>{pad(best)}</span>
              </div>
              <button type="button" className="restart-btn" onClick={() => game.restart()}>
                <Icon d={ICONS.restart} />
                {COPY.restartButton}
              </button>
              <div className="gameover-ctas">
                <button type="button" className="rn-link" onClick={() => goTo('#projects')}>See projects</button>
                <a className="rn-link" href="mailto:m.shayan.8401@gmail.com">Say hello</a>
                <ShareButton game={game} />
              </div>
            </div>
            <Leaderboard ranking={game.ranking} leader={leader} dailyBest={dailyBest} daily={daily} score={score} />
          </div>
        </div>
      )}
      {goat && <Goat onDone={() => game.finishGoat()} />}
      {state === 'name' && <NameCard game={game} />}
    </>
  )
}
