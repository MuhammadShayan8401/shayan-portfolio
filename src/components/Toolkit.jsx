import toolkitImg from '../assets/project-pdf-toolkit.webp'

const APP_URL = 'https://pdf-converter-studio.streamlit.app/'
const REPO_URL = 'https://github.com/MuhammadShayan8401/PDF-Converter-Studio'

const GROUPS = [
  {
    title: 'Convert to PDF',
    items: ['Images (JPG, PNG, WebP, TIFF…)', 'Word documents', 'PowerPoint decks', 'Excel workbooks'],
  },
  {
    title: 'Convert from PDF',
    items: ['JPG images', 'Editable Word', 'PowerPoint', 'Excel tables', 'Text · Markdown · HTML'],
  },
  {
    title: 'Edit & Protect',
    items: [
      'Visual editor: retype, annotate, sign',
      'Fill form fields',
      'Find & replace across the document',
      'Redact · watermark · page numbers',
      'Password protect / unlock',
    ],
  },
  {
    title: 'PDF Utilities',
    items: ['OCR to searchable PDF', 'Compress', 'Split & reorder pages', 'Extract images', 'Crop, resize & metadata'],
  },
  {
    title: 'AI Tools',
    items: [
      'Chat with a PDF, with citations',
      'Summarize & translate',
      'Extract data to JSON / Excel / CSV',
      'Compare two PDFs',
      'Quizzes & Anki flashcards',
    ],
  },
]

export default function Toolkit() {
  return (
    <section id="toolkit">
      <div className="toolkit-inner">
        <div className="toolkit-top">
          <div className="toolkit-pitch">
            <div className="sec-label reveal">Product</div>
            <h2 className="sec-h reveal rd1">
              Every PDF job.
              <br />
              One <em>toolkit</em>.
            </h2>
            <p className="toolkit-lead reveal rd2">
              <strong>PDF Converter Studio</strong> is the toolkit I wished existed: convert, edit,
              redact, OCR and chat with your PDFs, all in one place, without juggling a dozen
              single-purpose sites.
            </p>
            <ul className="toolkit-points reveal rd2">
              <li>
                <b>20+</b> tools behind one simple sidebar
              </li>
              <li>
                Keeps your <b>layout, tables and symbols</b> intact when converting
              </li>
              <li>
                <b>AI tools are optional</b>: only they send content to Google&apos;s Gemini API
              </li>
            </ul>
            <div className="toolkit-btns reveal rd3">
              <a className="btn-dark" href={APP_URL} target="_blank" rel="noreferrer">
                Launch the toolkit →
              </a>
              <a className="btn-ghost" href={REPO_URL} target="_blank" rel="noreferrer">
                View source on GitHub
              </a>
            </div>
          </div>

          <a
            className="toolkit-shot reveal rd2"
            href={APP_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Open PDF Converter Studio"
          >
            <img
              src={toolkitImg}
              alt="PDF Converter Studio home screen with tools for converting to and from PDF"
              loading="lazy"
            />
            <span className="toolkit-shot-tag">Live · Streamlit</span>
          </a>
        </div>

        <div className="toolkit-grid reveal rd2">
          {GROUPS.map((g) => (
            <div className="toolkit-cat" key={g.title}>
              <div className="toolkit-cat-title">{g.title}</div>
              <ul>
                {g.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
