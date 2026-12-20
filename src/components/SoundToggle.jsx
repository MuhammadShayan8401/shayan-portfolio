import { useState } from 'react'
import { isSoundOn, setSound } from '../utils/uiSound'

export default function SoundToggle() {
  const [on, setOn] = useState(isSoundOn)
  const toggle = () => {
    const next = !on
    setSound(next)
    setOn(next)
  }
  const label = on ? 'Turn interface sounds off' : 'Turn interface sounds on'
  return (
    <button className="theme-toggle sound-toggle" onClick={toggle} aria-pressed={on} aria-label={label} title={label}>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4V5z" />
        {on ? (
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
        ) : (
          <path d="m16 9 5 6M21 9l-5 6" />
        )}
      </svg>
    </button>
  )
}
