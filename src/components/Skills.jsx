// Official tech logos (devicon MIT, SciPy from simple-icons CC0). Stable Diffusion, SegFormer and MiDaS have no official logo, so they get simple letter badges.
const ICON_URLS = import.meta.glob('../assets/tech/*.svg', { eager: true, query: '?url', import: 'default' })
const iconFor = (file) => ICON_URLS[`../assets/tech/${file}.svg`]
const ICONS = {
  Python: 'python', PyTorch: 'pytorch', TensorFlow: 'tensorflow', Keras: 'keras',
  'Scikit-Learn': 'scikitlearn', OpenCV: 'opencv', 'Hugging Face': 'huggingface',
  Pandas: 'pandas', NumPy: 'numpy', Plotly: 'plotly', Matplotlib: 'matplotlib', Streamlit: 'streamlit',
  FastAPI: 'fastapi', Flask: 'flask', React: 'react', 'Node.js': 'nodejs', MongoDB: 'mongodb',
  MySQL: 'mysql', 'Railway · Vercel': 'vercel',
  SciPy: 'scipy', 'Stable Diffusion': 'stablediffusion', SegFormer: 'segformer', MiDaS: 'midas',
  Transformers: 'huggingface', Diffusers: 'huggingface',
}
// Black logos that need to be inverted on dark backgrounds
const MONO = new Set(['Flask', 'Railway · Vercel'])
// Dark logos that get a light chip behind them on dark backgrounds
const LIFT = new Set(['Pandas', 'MySQL'])

const CATEGORIES = [
  {
    title: 'AI / ML',
    items: ['Python', 'PyTorch', 'TensorFlow', 'Keras', 'Scikit-Learn', 'OpenCV', 'SciPy'],
  },
  {
    title: 'Generative AI',
    items: ['Stable Diffusion', 'Hugging Face', 'SegFormer', 'MiDaS', 'Transformers', 'Diffusers'],
  },
  {
    title: 'Data Tooling',
    items: ['Pandas', 'NumPy', 'Plotly', 'Matplotlib', 'Streamlit'],
  },
  {
    title: 'Backend / Frontend',
    items: ['FastAPI', 'Flask', 'React', 'Node.js', 'MongoDB', 'MySQL', 'Railway · Vercel'],
  },
]

const LEARNING = [
  'Generative AI & LLM applications',
  'AI agents and agentic workflows',
  'Advanced machine learning engineering',
  'Research-oriented ML evaluation and validation',
  'Production deployment of AI applications',
]

export default function Skills() {
  return (
    <section id="skills">
      <div className="skills-inner">
        <div className="sec-label reveal">Tech Stack</div>
        <h2 className="sec-h reveal rd1" style={{ marginBottom: 48 }}>
          Tools of the <em>trade</em>
        </h2>
        <div className="skills-grid reveal rd2">
          {CATEGORIES.map((cat) => (
            <div className="skill-cat" key={cat.title}>
              <div className="skill-cat-title">{cat.title}</div>
              <div className="skill-items">
                {cat.items.map((item) => {
                  const icon = ICONS[item] && iconFor(ICONS[item])
                  return (
                    <span className={`skill-item${icon ? ' has-icon' : ''}`} key={item}>
                      {icon && (
                        <img
                          className={`skill-icon${MONO.has(item) ? ' mono' : ''}${LIFT.has(item) ? ' lift' : ''}`}
                          src={icon}
                          alt=""
                          width="18"
                          height="18"
                          loading="lazy"
                        />
                      )}
                      {item}
                    </span>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="learning-panel reveal rd3">
          <div className="learning-head">
            <span className="learning-badge">In Progress</span>
            <span className="learning-title">Currently Learning</span>
          </div>
          <div className="learning-list">
            {LEARNING.map((item) => (
              <div className="learning-item" key={item}>
                <span className="learning-dot" aria-hidden="true" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
