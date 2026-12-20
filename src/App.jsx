import { lazy, Suspense, useEffect, useState } from 'react'
import Cursor from './components/Cursor'
import CursorTrail from './components/CursorTrail'
import { initUiSound } from './utils/uiSound'
import ScrollProgress from './components/ScrollProgress'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import About from './components/About'
import Projects from './components/Projects'
import Toolkit from './components/Toolkit'
import Skills from './components/Skills'
import Timeline from './components/Timeline'
import Certifications from './components/Certifications'
import Testimonials from './components/Testimonials'
import Trophies from './components/Trophies'
import Preloader from './components/Preloader'
import Contact from './components/Contact'
import Footer from './components/Footer'
import BackToTop from './components/BackToTop'
import useReveal from './hooks/useReveal'
import useTheme from './hooks/useTheme'

const RunnerGame = lazy(() => import('./components/RunnerGame'))

export default function App() {
  useReveal()
  const [theme, toggleTheme] = useTheme()
  const [gameOpen, setGameOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  useEffect(() => initUiSound(), [])

  return (
    <>
      {loading && <Preloader onDone={() => setLoading(false)} />}
      <Cursor />
      <CursorTrail />
      <ScrollProgress />
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <Hero onPlay={() => setGameOpen(true)} />
      <Marquee />
      <About />
      <Projects />
      <Toolkit />
      <Skills />
      <Timeline />
      <Certifications />
      <Testimonials />
      <Trophies onPlay={() => setGameOpen(true)} />
      <Contact />
      <Footer onPlay={() => setGameOpen(true)} />
      <BackToTop />
      {gameOpen && (
        <Suspense fallback={null}>
          <RunnerGame onClose={() => setGameOpen(false)} />
        </Suspense>
      )}
    </>
  )
}
