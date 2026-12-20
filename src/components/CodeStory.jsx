import { useEffect, useMemo, useRef, useState } from 'react'

// The story so far, as a Python file that types itself out behind the hero.
const CODE = `# shayan.py  |  the story so far
from dataclasses import dataclass

@dataclass
class Engineer:
    name: str = "Muhammad Shayan Ahmed"
    city: str = "Karachi, Pakistan"
    role: str = "ML Engineer | AI Engineer"

journey = [
    (2023, "BS Software Engineering @ SSUET"),
    (2024, "ML foundations, BI dashboards"),
    (2025, "Aeterna AI + MedAI shipped"),
    (2026, "ML Engineering Intern @ FlyRank AI"),
    (2026, "SWE Intern @ KunjiSoft"),
    (2026, "Pak Angels Gen & Agentic AI: Top Performer"),
]

def run():
    shayan = Engineer()
    for year, milestone in journey:
        print(f"{year} -> {milestone}")
    return "Next: full-time ML Engineer, Jul 2027"

# press  Play Shayan.run()  to try the game
if __name__ == "__main__":
    run()`

const KEYWORDS = new Set(['from', 'import', 'class', 'def', 'for', 'in', 'return', 'if', 'as', 'True', 'False', 'None', 'self'])
const TOKEN_RE = /(#.*$)|(f?"[^"]*")|(@\w+)|(\b\d[\d_]*\b)|([A-Za-z_]\w*)|(\s+)|(.)/g

function tokenize(line) {
  const out = []
  let prevWord = ''
  for (const m of line.matchAll(TOKEN_RE)) {
    let type = ''
    if (m[1]) type = 'c'
    else if (m[2]) type = 's'
    else if (m[3]) type = 'd'
    else if (m[4]) type = 'n'
    else if (m[5]) {
      if (KEYWORDS.has(m[5])) type = 'k'
      else if (prevWord === 'def' || prevWord === 'class') type = 'f'
      prevWord = m[5]
    }
    out.push({ type, text: m[0] })
  }
  return out
}

const LINES = CODE.split('\n').map(tokenize)
const TOTAL = CODE.length

export default function CodeStory() {
  const rootRef = useRef(null)
  const [shown, setShown] = useState(0)
  const [visible, setVisible] = useState(true)
  const reduced = useMemo(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false, [])

  // Only type while the hero is on screen
  useEffect(() => {
    const el = rootRef.current?.parentElement
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (reduced) {
      setShown(TOTAL)
      return
    }
    if (!visible || shown >= TOTAL) return
    const ch = CODE[shown]
    const delay = shown === 0 ? 900 : ch === '\n' ? 170 : 22 + Math.random() * 34
    const t = setTimeout(() => setShown((n) => n + 1), delay)
    return () => clearTimeout(t)
  }, [shown, visible, reduced])

  let remaining = shown
  const rows = []
  for (let i = 0; i < LINES.length && remaining >= 0; i++) {
    const tokens = []
    let used = 0
    for (const tk of LINES[i]) {
      if (remaining <= 0) break
      const text = tk.text.slice(0, remaining)
      tokens.push(
        <span key={used} className={tk.type ? `cs-${tk.type}` : undefined}>{text}</span>,
      )
      remaining -= text.length
      used++
    }
    const lineEnd = remaining <= 0
    rows.push(
      <div className="cs-line" key={i}>
        <span className="cs-ln">{i + 1}</span>
        {tokens}
        {lineEnd && <span className="cs-cursor" />}
      </div>,
    )
    if (lineEnd) break
    remaining -= 1 // the newline
  }

  return (
    <div className="code-story" ref={rootRef} aria-hidden="true">
      <div className="cs-tab">shayan.py</div>
      <div className="cs-code">{rows}</div>
    </div>
  )
}
