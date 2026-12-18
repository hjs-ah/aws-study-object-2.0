import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { VERSIONS, FIGMA } from './versions.js'
import { BUILT_WITH } from './icons.js'

function HomeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Loader({ leaving }) {
  return (
    <div className={`loader ${leaving ? 'loader--out' : ''}`} role="status">
      <span className="sr-only">Loading AWS Study</span>
      <p className="loader__word" aria-hidden="true">
        {[...'AWS STUDY'].map((ch, i) => (
          <span key={i} style={{ '--i': i }}>
            {ch === ' ' ? '\u00a0' : ch}
          </span>
        ))}
      </p>
      <span className="loader__bar" aria-hidden="true" />
    </div>
  )
}

function Nav({ active, onSelect, onHome }) {
  const navRef = useRef(null)
  const barRef = useRef(null)

  // Slide the underline under whichever item is current, and keep it there on resize or font load
  useLayoutEffect(() => {
    const nav = navRef.current
    const place = () => {
      const cur = nav.querySelector('[aria-current="page"]')
      if (cur) barRef.current.style.transform = `translateX(${cur.offsetLeft + 12}px) scaleX(${cur.offsetWidth - 24})`
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(nav)
    document.fonts?.ready.then(place)
    return () => ro.disconnect()
  }, [active])

  return (
    <div className={`navbar ${active ? 'navbar--top' : 'navbar--center'}`}>
    <nav ref={navRef} className="nav" aria-label="Versions">
      <button
        type="button"
        className="nav__home"
        onClick={onHome}
        aria-label="Home"
        aria-current={active ? undefined : 'page'}
      >
        <HomeIcon />
      </button>
      {VERSIONS.map((v) => (
        <button
          key={v.id}
          type="button"
          className="nav__item"
          onClick={() => onSelect(v.id)}
          aria-current={active === v.id ? 'page' : undefined}
        >
          <span className="nav__label">{v.label}</span>
          <span className="nav__name">{v.name}</span>
        </button>
      ))}
      <span ref={barRef} className="nav__underline" aria-hidden="true" />
    </nav>
    </div>
  )
}

function BuiltWith() {
  return (
    <div className="built">
      <p className="built__label">Built with</p>
      <ul className="built__icons">
        {BUILT_WITH.map((i) => (
          <li key={i.id} title={i.name}>
            <svg viewBox="0 0 24 24" width="22" height="22" role="img" aria-label={i.name} fill="currentColor">
              <path d={i.path} />
            </svg>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Thumb({ version, index, onOpen }) {
  return (
    <button
      type="button"
      className="thumb"
      style={{ animationDelay: `${300 + index * 140}ms` }}
      onClick={() => onOpen(version.id)}
      aria-label={`Open ${version.label}: ${version.name}`}
    >
      <span className="thumb__frame">
        {version.url ? (
          <iframe
            className="thumb__iframe"
            src={version.url}
            title=""
            tabIndex={-1}
            loading="lazy"
            aria-hidden="true"
          />
        ) : (
          <span className="thumb__placeholder" aria-hidden="true">
            {version.label}
          </span>
        )}
      </span>
      <span className="thumb__meta">
        <span className="thumb__title">
          {version.label} · {version.name}
        </span>
        <span className="chip">{version.status}</span>
      </span>
      <span className="thumb__tag">{version.tagline}</span>
    </button>
  )
}

function Frame({ version }) {
  return (
    <div className="frame">
      <div className="frame__bar" aria-hidden="true">
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
        <span className="frame__url">{version.url ?? `${version.label} · ${version.status}`}</span>
      </div>
      {version.url ? (
        <iframe
          className="frame__body"
          src={version.url}
          title={`${version.label}: ${version.name}`}
        />
      ) : (
        <div className="frame__body frame__empty">
          <p className="frame__big">{version.label}</p>
          <p>{version.name}</p>
          <p className="muted">{version.status}. This version is not built yet.</p>
        </div>
      )}
    </div>
  )
}

function FigmaPlan({ version }) {
  const node = version.figmaNode ?? FIGMA.planNode
  const share = `https://www.figma.com/design/${FIGMA.fileKey}/${FIGMA.fileName}?node-id=${node}`
  const embed = `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(share)}`
  return (
    <div className="figma">
      <div className="frame">
        <div className="frame__bar" aria-hidden="true">
          <span className="dot" />
          <span className="dot" />
          <span className="dot" />
          <span className="frame__url">figma.com · View only · The Plan, {version.label}</span>
        </div>
        <iframe
          className="frame__body figma__body"
          src={embed}
          title={`The Plan for ${version.label}, shown in Figma (view only)`}
          loading="lazy"
          allowFullScreen
        />
      </div>
      <p className="figma__note">
        Can't see it?{' '}
        <a href={share} target="_blank" rel="noreferrer">
          Open it in Figma
        </a>
        .
      </p>
    </div>
  )
}

function Plan({ version }) {
  const [mode, setMode] = useState('figma')
  return (
    <div className="planwrap">
      <div className="seg" role="group" aria-label="Plan format">
        <button type="button" aria-pressed={mode === 'figma'} onClick={() => setMode('figma')}>
          View in Figma
        </button>
        <button type="button" aria-pressed={mode === 'text'} onClick={() => setMode('text')}>
          Plain text
        </button>
      </div>
      {mode === 'figma' ? <FigmaPlan version={version} /> : <PlanText version={version} />}
    </div>
  )
}

function PlanText({ version }) {
  const { plan } = version
  return (
    <article className="plan">
      {plan.draft && (
        <p className="draft-banner" role="note">
          Draft text. The plan for this version has not been written yet.
        </p>
      )}
      <h2>The Plan: {version.label}</h2>
      <section>
        <h3>The mindset</h3>
        <p>{plan.mindset}</p>
      </section>
      <section>
        <h3>What I did</h3>
        <ul>
          {plan.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
      <section>
        <h3>What it shows</h3>
        <p>{plan.outcome}</p>
        <p className="chips">
          {version.shows.map((s) => (
            <span className="chip" key={s}>
              {s}
            </span>
          ))}
        </p>
      </section>
    </article>
  )
}

export default function App() {
  const [active, setActive] = useState(null)
  const [view, setView] = useState('build')
  // Intro word plays once, then the thumbnails blur in. Skipped under reduced motion.
  const [intro, setIntro] = useState(() => (reduceMotion() ? 'done' : 'in'))

  useEffect(() => {
    if (intro === 'done') return
    const out = setTimeout(() => setIntro('out'), 1400)
    const done = setTimeout(() => setIntro('done'), 1800)
    return () => {
      clearTimeout(out)
      clearTimeout(done)
    }
  }, [])

  // Keep the address in step so a version can be linked to: #v1, #v2, #v3
  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.replace('#', '')
      setActive(VERSIONS.some((v) => v.id === id) ? id : null)
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [])

  const open = (id) => {
    setView('build')
    window.location.hash = id
  }
  const home = () => {
    history.pushState(null, '', window.location.pathname)
    setActive(null)
  }

  const version = VERSIONS.find((v) => v.id === active)

  if (intro !== 'done') return <Loader leaving={intro === 'out'} />

  return (
    <div className={`page ${active ? 'page--open' : 'page--home'}`}>
      <a className="skip" href="#main">
        Skip to content
      </a>

      {!active && (
        <header className="hero">
          <p className="eyebrow">Evolving learning with AI</p>
          <h1>Study Tools for AWS Certs</h1>
          <p className="lede">
            Free for all users. The same tool, built three ways: fully prompted, skills-built, and
            standards-compliant.
          </p>
          <BuiltWith />
        </header>
      )}

      <Nav active={active} onSelect={open} onHome={home} />
      <p className="curated">Curated by Antone Holmes</p>

      <main id="main" className="main">
        {!active && (
          <div className="thumbs">
            {VERSIONS.map((v, i) => (
              <Thumb key={v.id} version={v} index={i} onOpen={open} />
            ))}
          </div>
        )}

        {version && (
          <section className="stage" key={version.id} aria-label={`${version.label} ${version.name}`}>
            <div className="stage__head">
              <h1>
                {version.label} · {version.name}
              </h1>
              <div className="tabs" role="tablist" aria-label="View">
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === 'build'}
                  onClick={() => setView('build')}
                >
                  The build
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === 'plan'}
                  onClick={() => setView('plan')}
                >
                  The Plan
                </button>
              </div>
            </div>
            {view === 'build' ? <Frame version={version} /> : <Plan version={version} />}
          </section>
        )}
      </main>
    </div>
  )
}
