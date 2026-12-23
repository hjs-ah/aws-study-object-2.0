// v2: v1's structure (certification, then cases and domains) with a draggable canvas and flash cards.
import { useEffect, useState } from 'react'
import { BookOpen, Bot, Building2, ArrowLeft, ChartColumn, Check, ChevronsUpDown, Menu, Moon, Sun } from 'lucide-react'
import { CERTIFICATIONS, getCert } from './data/certs.js'
import { TRAPS, trapIndexFor } from './data/traps.js'
import { LABS } from './data/labs.js'
import { load, save } from './store.js'
import { EXAM_READY, QUESTIONS, cardsFor, casesFor, domainStats } from './score.js'
import Board from './Board.jsx'
import Concepts from './Concepts.jsx'
import HowTo from './HowTo.jsx'
import { Cards, Lab, Questions, Traps } from './Study.jsx'

const CERT_ICON = { 'saa-c03': Building2, 'aip-c01': Bot }
const TABS = { concepts: 'Concept Map', cards: 'Flash Cards', scenarios: "Scenario Q's", 'architecture-trap': 'Architecture Trap', lab: 'Lab Guide' }

// Routes live in the hash (#/saa-c03/case/web-app), so v2 works on any host and inside a frame
const readRoute = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
function useRoute() {
  const [route, setRoute] = useState(readRoute)
  useEffect(() => {
    const on = () => setRoute(readRoute())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

function useTheme() {
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('aws-study-theme') === 'dark' ? 'dark' : 'light' } catch { return 'light' }
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('aws-study-theme', theme) } catch { /* private window */ }
  }, [theme])
  return [theme, () => setTheme(theme === 'dark' ? 'light' : 'dark')]
}

function ThemeButton({ theme, toggle }) {
  const Icon = theme === 'dark' ? Sun : Moon
  return (
    <button type="button" className="btn btn--sm" onClick={toggle}>
      <Icon size={14} aria-hidden="true" />{theme === 'dark' ? 'Light' : 'Dark'}
    </button>
  )
}

export default function App() {
  const [certSlug, kind, id] = useRoute()
  const [theme, toggle] = useTheme()
  const [progress, setProgress] = useState(load)
  useEffect(() => save(progress), [progress])
  const cert = getCert(certSlug)
  if (!cert) return <Landing theme={theme} toggle={toggle} />
  return <Shell key={cert.slug} {...{ cert, kind, id, theme, toggle, progress, setProgress }} />
}

function Landing({ theme, toggle }) {
  const [slug, setSlug] = useState(CERTIFICATIONS[0].slug)
  const cert = getCert(slug)
  const cases = casesFor(slug)
  const questions = cert.domains.reduce((n, d) => n + QUESTIONS[d.slug].length, 0)
  return (
    <main className="landing">
      <div className="landing__theme"><ThemeButton theme={theme} toggle={toggle} /></div>
      <h1>AWS Certification Study</h1>
      <p className="lede">Choose a certification, then design it, check it and study it.</p>
      <div className="certs" role="group" aria-label="Certification">
        {CERTIFICATIONS.map((c) => {
          const Icon = CERT_ICON[c.slug]
          return (
            <button key={c.slug} type="button" aria-pressed={c.slug === slug} onClick={() => setSlug(c.slug)}>
              <Icon size={22} aria-hidden="true" />
              <span><b>{c.title}</b><small>{c.examCode}, {c.level}</small></span>
            </button>
          )
        })}
      </div>
      <section className="certcard" aria-live="polite">
        <h2>{cert.title}</h2>
        <p>{cert.description}</p>
        <dl>
          <div><dt>Cases</dt><dd>{cases.length}</dd></div>
          <div><dt>Domains</dt><dd>{cert.domains.length}</dd></div>
          <div><dt>Questions</dt><dd>{questions}</dd></div>
          <div><dt>Passing score</dt><dd>{cert.passing}</dd></div>
        </dl>
        <a className="btn primary" href={`#/${slug}`}>Start studying {cert.examCode}</a>
        <p className="hint">No account needed. Progress is saved in this browser.</p>
      </section>
    </main>
  )
}

function Shell({ cert, kind, id, theme, toggle, progress, setProgress }) {
  const wide = () => window.innerWidth > 860
  const [open, setOpen] = useState(wide)
  const base = `#/${cert.slug}`
  const cases = casesFor(cert.slug)
  const Icon = CERT_ICON[cert.slug]
  const at = (k, x) => (kind === k && (!x || id === x) ? 'page' : undefined)
  const leave = () => { if (!wide()) setOpen(false) }
  const mark = (group, key, value) =>
    setProgress((p) => ({ ...p, [group]: { ...p[group], [key]: typeof value === 'function' ? value(p[group]?.[key]) : value } }))

  const theCase = kind === 'case' && cases.find((c) => c.id === id)
  const domain = kind === 'domain' && cert.domains.find((d) => d.slug === id)

  return (
    <div className={`shell${open ? ' is-open' : ''}`}>
      <aside className="sidebar" hidden={!open}>
        <a className="switcher" href="#/" aria-label={`${cert.title}. Change certification`}>
          <Icon size={20} aria-hidden="true" />
          <span><small>{cert.examCode}</small><b>{cert.title}</b></span>
          <ChevronsUpDown size={13} aria-hidden="true" />
        </a>
        <nav aria-label="Study menu" onClick={(e) => e.target.closest('a') && leave()}>
          <h2>Getting started</h2>
          <a href={`${base}/how-to-use`} aria-current={at('how-to-use')}><BookOpen size={13} aria-hidden="true" /><span>How to Use</span></a>
          <a href={`${base}/scores`} aria-current={at('scores')}><ChartColumn size={13} aria-hidden="true" /><span>Score Dashboard</span></a>
          <h2>Cases</h2>
          {cases.map((c) => (
            <a key={c.id} href={`${base}/case/${c.id}`} aria-current={at('case', c.id)}>
              <span>{c.title}</span>
              {progress.designs?.[c.id] && <Check size={13} className="ok" aria-label="solved" />}
            </a>
          ))}
          <h2>Domains</h2>
          {cert.domains.map((d) => (
            <a key={d.slug} href={`${base}/domain/${d.slug}`} aria-current={at('domain', d.slug)} style={{ '--dot': d.color }}>
              <i className="dot" aria-hidden="true" /><span>{d.shortTitle}</span>
              <em title="Study weight">{d.weight}%</em>
              <Badge score={domainStats(progress, d.slug).score} />
            </a>
          ))}
        </nav>
        <div className="sidebar__foot"><ThemeButton theme={theme} toggle={toggle} /></div>
      </aside>
      {open && <button type="button" className="scrim" aria-label="Close menu" onClick={() => setOpen(false)} />}

      <div className="main">
        <div className="topbar">
          <button type="button" className="iconbtn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Menu size={18} /></button>
          <span>AWS Study</span>
        </div>
        {theCase ? (
          <>
            <Head back={base} title={theCase.title} />
            <div className="page page--case">
              <Board key={theCase.id} scenario={theCase} onPass={() => mark('designs', theCase.id, true)} />
            </div>
          </>
        ) : domain ? (
          <Domain key={domain.slug} {...{ domain, base, progress, mark }} />
        ) : kind === 'how-to-use' ? (
          <HowTo cert={cert} base={base} />
        ) : kind === 'scores' ? (
          <Scores {...{ cert, cases, base, progress, setProgress }} />
        ) : (
          <Overview {...{ cert, cases, base, progress }} />
        )}
      </div>
    </div>
  )
}

function Badge({ score }) {
  if (score === null) return <span className="badge">no attempts</span>
  return <span className={`badge badge--${score >= EXAM_READY ? 'good' : score >= 60 ? 'fair' : 'low'}`}>{score}%</span>
}

function Head({ back, title, color, children }) {
  return (
    <header className="head">
      <a className="iconbtn" href={back} aria-label="Back to overview"><ArrowLeft size={16} /></a>
      {color && <i className="dot" style={{ '--dot': color }} aria-hidden="true" />}
      <h1>{title}</h1>
      {children}
    </header>
  )
}

function Domain({ domain, base, progress, mark }) {
  const [tab, setTab] = useState('concepts')
  const [trap, setTrap] = useState(0)
  const { slug } = domain
  const stats = domainStats(progress, slug)
  const go = (t, n = 0) => { setTrap(n); setTab(t) }
  return (
    <>
      <Head back={base} title={domain.title} color={domain.color}>
        <span className="hint">{domain.weight}% study weight</span>
        <span className="head__score"><Badge score={stats.score} /></span>
      </Head>
      <div className="tabs" role="group" aria-label="Study mode" style={{ '--tab': domain.color }}>
        {domain.tabs.map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => go(t)}>{TABS[t]}</button>)}
      </div>
      <div className="page page--read">
        {tab === 'concepts' && <Concepts slug={slug} />}
        {tab === 'cards' && <Cards cards={cardsFor(slug)} seen={progress.cards ?? {}} mark={mark} />}
        {tab === 'scenarios' && (
          <Questions list={QUESTIONS[slug]} mark={mark} trapFor={(q) => trapIndexFor(slug, q)} openTrap={(n) => go('architecture-trap', n)} />
        )}
        {tab === 'architecture-trap' && <Traps key={trap} list={TRAPS[slug]} mark={mark} start={trap} />}
        {tab === 'lab' && <Lab lab={LABS[slug]} />}
      </div>
    </>
  )
}

function Overview({ cert, cases, base, progress }) {
  return (
    <div className="page page--read">
      <h1>{cert.title}</h1>
      <p className="lede">New here? <a href={`${base}/how-to-use`}>See how it works</a>, or open a case and start designing.</p>
      <h2 className="group">Cases</h2>
      <div className="tiles tiles--cases">
        {cases.map((c) => (
          <a key={c.id} className="tile" href={`${base}/case/${c.id}`}>
            <b>{c.title}</b><span>{c.brief}</span>
            {progress.designs?.[c.id] && <span className="badge badge--good">Solved</span>}
          </a>
        ))}
      </div>
      <h2 className="group">Domains</h2>
      <div className="tiles">
        {cert.domains.map((d) => (
          <a key={d.slug} className="tile tile--domain" href={`${base}/domain/${d.slug}`} style={{ '--dot': d.color }}>
            <b><i className="dot" aria-hidden="true" />{d.title}</b>
            <span className="tile__row"><em>{d.weight}% study weight</em><Badge score={domainStats(progress, d.slug).score} /></span>
          </a>
        ))}
      </div>
    </div>
  )
}

function Scores({ cert, cases, base, progress, setProgress }) {
  const rows = cert.domains.map((d) => ({ d, s: domainStats(progress, d.slug) }))
  const answered = rows.reduce((n, r) => n + r.s.answered, 0)
  const right = rows.reduce((n, r) => n + r.s.right, 0)
  const weak = rows.filter((r) => r.s.score !== null && r.s.score < 60)
  const [sure, setSure] = useState(false)
  const reset = () => { setProgress({}); setSure(false) }
  return (
    <div className="page page--read">
      <h1>Score Dashboard</h1>
      <p className="lede">
        {answered
          ? `${Math.round((right / answered) * 100)}% right across ${answered} answered questions. Aim for ${EXAM_READY}% in every domain.`
          : `Answer a few scenario questions and your scores appear here. Aim for ${EXAM_READY}% in every domain.`}
      </p>
      {weak.length > 0 && <p className="note">Practice next: {weak.map((r) => r.d.title).join(', ')}.</p>}
      <div className="tablewrap">
        <table>
          <thead><tr><th>Domain</th><th>Score</th><th>Questions</th><th>Cards known</th><th>Traps solved</th></tr></thead>
          <tbody>
            {rows.map(({ d, s }) => (
              <tr key={d.slug}>
                <th scope="row"><a href={`${base}/domain/${d.slug}`}>{d.title}</a></th>
                <td><Badge score={s.score} /></td>
                <td>{s.answered} of {s.total}</td>
                <td>{s.cards} of {s.cardsTotal}</td>
                <td>{s.trapsTotal ? `${s.traps} of ${s.trapsTotal}` : 'None here'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>Cases solved: {cases.filter((c) => progress.designs?.[c.id]).length} of {cases.length}</p>
      <p className="hint">Progress is saved in this browser only.</p>
      <div className="row">
        {sure ? (
          <><span>Clear all saved progress for both certifications?</span><button type="button" onClick={reset}>Clear progress</button><button type="button" onClick={() => setSure(false)}>Keep it</button></>
        ) : <button type="button" onClick={() => setSure(true)}>Reset progress</button>}
      </div>
    </div>
  )
}
