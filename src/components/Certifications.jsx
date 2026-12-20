import { useEffect, useState } from 'react'
import certImg from '../assets/art/cert-pakangels.webp'

const CREDENTIAL = 'https://aspirepk.org/hub/certificate/a2edbe7d-71d4-41b1-b853-1560ead679cd/'

const CERTS = [
  {
    title: 'Generative and Agentic AI Application Developer Certificate',
    badge: 'Top Performer',
    issuer: 'Pak Angels & Aspire Pakistan',
    meta: 'Cohort 11 · Aug – Oct 2026 · Issued October 17, 2026',
    id: 'PAGAI-TP-1640',
    about: 'Completed Pak Angels Generative & Agentic AI Training (Cohort 11, Aug – Oct 2026) with Aspire Pakistan and was awarded Top Performer. The certificate can be verified online through its QR code or the credential link.',
    skills: ['Generative AI', 'Prompt Engineering', 'RAG', 'AI Agents', 'Multi-Agent Systems', 'Vibe Coding', 'Workflow Automation'],
    desc: 'Covered Generative AI, prompt engineering, RAG, AI agents, multi-agent systems, vibe coding, and workflow automation.',
    img: certImg,
    link: CREDENTIAL,
  },
]

export default function Certifications() {
  const [open, setOpen] = useState(null)
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const tilt = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    e.currentTarget.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`
    e.currentTarget.style.setProperty('--sx', `${(x + 0.5) * 100}%`)
  }
  const untilt = (e) => { e.currentTarget.style.transform = '' }

  return (
    <section id="certifications">
      <div className="cert-inner">
        <div className="sec-label reveal">Certifications</div>
        <h2 className="sec-h reveal rd1">
          Verified <em>credentials</em>
        </h2>
        {CERTS.map((c) => (
          <article className="cert-card reveal rd2" key={c.id}>
            <button type="button" className="cert-thumb" onMouseMove={tilt} onMouseLeave={untilt} onClick={() => setOpen(c)} aria-label={`View ${c.title} full size`}>
              <img src={c.img} alt={`${c.title} awarded to Muhammad Shayan Ahmed`} loading="lazy" />
              <span>View full size</span>
            </button>
            <div className="cert-body">
              <span className="cert-badge">{c.badge}</span>
              <h3>{c.title}</h3>
              <div className="cert-issuer">{c.issuer}</div>
              <div className="cert-meta">{c.meta}</div>
              <p>{c.about}</p>
              <ul className="cert-skills">
                {c.skills.map((k, i) => <li key={k} style={{ '--i': i }}>{k}</li>)}
              </ul>
              <div className="cert-id">Certificate ID <b>{c.id}</b></div>
              <div className="cert-actions">
                <a className="cert-link" href={c.link} target="_blank" rel="noopener noreferrer">View credential ↗</a>
              </div>
            </div>
          </article>
        ))}
      </div>
      {open && (
        <div className="trophy-lightbox cert-lightbox" role="dialog" aria-modal="true" aria-label={open.title} onClick={() => setOpen(null)}>
          <figure onClick={(e) => e.stopPropagation()} style={{ maxWidth: 'min(1100px,100%)' }}>
            <img src={open.img} alt={open.title} style={{ background: '#fff' }} />
            <figcaption>{open.title} · {open.id}</figcaption>
            <button type="button" onClick={() => setOpen(null)} aria-label="Close">✕</button>
          </figure>
        </div>
      )}
    </section>
  )
}
