import { useEffect, useRef } from 'react'
import page1 from '../assets/cv/page-1.webp'

const FILE = '/Muhammad-Shayan-Ahmed-Resume.pdf'

// Pop-up preview of the CV (pre-rendered image, so it works on phones too) with a download button.
export default function CvPreview({ onClose }) {
  const closeRef = useRef(null)
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div className="cv-modal" role="dialog" aria-modal="true" aria-label="CV preview" onClick={onClose}>
      <div className="cv-panel" onClick={(e) => e.stopPropagation()}>
        <header className="cv-head">
          <strong>Muhammad Shayan Ahmed · CV</strong>
          <div className="cv-head-actions">
            <a className="cv-dl" href={FILE} download="Muhammad-Shayan-Ahmed-Resume.pdf">Download PDF ↓</a>
            <button type="button" ref={closeRef} className="cv-x" onClick={onClose} aria-label="Close preview">✕</button>
          </div>
        </header>
        <div className="cv-scroll">
          <img src={page1} alt="Muhammad Shayan Ahmed resume, page 1" />
        </div>
      </div>
    </div>
  )
}
