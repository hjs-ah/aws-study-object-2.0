import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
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

function Loader({ stage, lineRef, startY }) {
  const wiping = stage === 'wipe'
  const moving = stage === 'move'
  return (
    <>
      <div
        className={`loader ${stage === 'out' ? 'loader--out' : ''} ${wiping || moving ? 'loader--bare' : ''}`}
        role="status"
      >
        <span className="sr-only">Loading Learn the Cloud</span>
        {!wiping && !moving && (
          <p className="loader__word" aria-hidden="true">
            {[...'LEARN THE CLOUD'].map((ch, i) => (
              <span key={i} style={{ '--i': i }}>
                {ch === ' ' ? '\u00a0' : ch}
              </span>
            ))}
          </p>
        )}
      </div>
      {(wiping || moving) && (
        <span
          ref={lineRef}
          className={`introline ${wiping ? 'introline--wipe' : ''}`}
          style={{ transform: `translateY(${startY}px)` }}
          aria-hidden="true"
        />
      )}
    </>
  )
}

function Nav({ active, onSelect, onHome, wrapRef }) {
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
    <div ref={wrapRef} className={`navbar ${active ? 'navbar--top' : 'navbar--center'}`}>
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
        <span className="thumb__zoom">
        {version.url ? (
          <iframe
            className="thumb__iframe"
            scrolling="no"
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

const ZOOM = { min: 50, max: 150, step: 10 }

// v2 and v3 are ours, so the frame can zoom them. The page inside gets more or less room, like browser zoom.
function Frame({ version }) {
  const [zoom, setZoom] = useState(100)
  const ours = version.url?.startsWith('/')
  const z = ours ? zoom / 100 : 1
  const set = (n) => setZoom(Math.min(ZOOM.max, Math.max(ZOOM.min, n)))
  return (
    <div className="frame">
      {ours && <div className="frame__bar">
        {version.standard && <span className="frame__tag">{version.standard}</span>}
        {ours && (
          <div className="zoom" role="group" aria-label="Zoom">
            <button type="button" aria-label="Zoom out" disabled={zoom <= ZOOM.min} onClick={() => set(zoom - ZOOM.step)}>−</button>
            <input type="range" aria-label="Zoom level" min={ZOOM.min} max={ZOOM.max} step={ZOOM.step} value={zoom} onChange={(e) => set(Number(e.target.value))} />
            <button type="button" aria-label="Zoom in" disabled={zoom >= ZOOM.max} onClick={() => set(zoom + ZOOM.step)}>+</button>
            <button type="button" className="zoom__n" aria-label={`Zoom is ${zoom}%. Reset to 100%`} onClick={() => set(100)}>{zoom}%</button>
            <a href={version.url} target="_blank" rel="noreferrer">Full page</a>
          </div>
        )}
      </div>}
      {version.url ? (
        <div className="frame__view">
          <iframe
            className="frame__body"
            style={ours ? { width: `${100 / z}%`, height: `${100 / z}%`, transform: `scale(${z})` } : undefined}
            src={version.url}
            title={`${version.label}: ${version.name}`}
          />
        </div>
      ) : (
        <div className="frame__body frame__empty">
          <p className="frame__big">{version.label}</p>
          <p>{version.name}</p>
          <p className="muted">{version.status}. This version is not built yet.</p>
        </div>
      )}
      {version.download && (
        <p className="frame__foot"><a href={version.download.href} download>{version.download.label}</a> and upload it to any LMS.</p>
      )}
    </div>
  )
}

function Skills({ version }) {
  return (
    <section className="skills" aria-label={`Claude skills used in ${version.label}`}>
      <h2>Claude skills used</h2>
      {version.skills.length ? (
        <ul>
          {version.skills.map((s) => (
            <li key={s.name}>
              <b>{s.name}</b> {s.use}
            </li>
          ))}
        </ul>
      ) : (
        <p>{version.skillsNote}</p>
      )}
    </section>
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
                <span className="frame__url">The Plan, {version.label} · View only</span>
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
          Draft. This text is still being reviewed.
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
      {plan.differently && (
        <section>
          <h3>What I would do differently</h3>
          <p>{plan.differently}</p>
        </section>
      )}
    </article>
  )
}

// Timings for the home <-> version transition (ms). Each step waits for the one before it.
const T = { out: 380, slide: 720 }
// Opening sequence (ms): the word, its blur out, the line wiping from the middle, then the line moving into place
const INTRO = { word: 1700, out: 400, wipe: 800, move: 850 }
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'

export default function App() {
  // `current` is the version on screen (null = home). `stage` sequences the change:
  //   idle     everything settled
  //   leaving  the outgoing content blurs out
  //   moving   the nav slides; the incoming content is held back until it lands
  const [current, setCurrent] = useState(null)
  const [stage, setStage] = useState('idle')
  const [view, setView] = useState('build')
  // Intro word plays once, then the thumbnails blur in. Skipped under reduced motion.
  const [intro, setIntro] = useState(() => (reduceMotion() ? 'done' : 'word'))

  const currentRef = useRef(null)
  const booted = useRef(false)
  const timers = useRef([])
  const navRef = useRef(null)
  const curatedRef = useRef(null)
  const first = useRef(null)

  const lineRef = useRef(null)
  const startY = useRef(Math.round(window.innerHeight / 2))

  // word -> out -> wipe -> move -> done
  useEffect(() => {
    if (intro === 'done') return
    const t = INTRO.word + INTRO.out
    const ids = [
      setTimeout(() => setIntro('out'), INTRO.word),
      setTimeout(() => setIntro('wipe'), t),
      setTimeout(() => setIntro('move'), t + INTRO.wipe),
      setTimeout(() => setIntro('done'), t + INTRO.wipe + INTRO.move),
    ]
    return () => ids.forEach(clearTimeout)
  }, [])

  // The line glides from the middle of the screen to where the nav's line sits
  useLayoutEffect(() => {
    if (intro !== 'move') return
    const line = lineRef.current
    const bar = navRef.current
    if (!line || !bar) return
    const target = Math.round(bar.getBoundingClientRect().bottom) - 1
    line.animate(
      [
        { transform: `translateY(${startY.current}px)` },
        { transform: `translateY(${target}px)` },
      ],
      { duration: INTRO.move, easing: EASE, fill: 'forwards' },
    )
  }, [intro])

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  const commit = (id) => {
    currentRef.current = id
    setCurrent(id)
  }
  // Remember where the nav and the Curated line sit now, so they can glide to where they land
  const capture = () => {
    first.current = {
      nav: navRef.current?.getBoundingClientRect().top,
      cur: curatedRef.current?.getBoundingClientRect().top,
    }
  }

  const goTo = useCallback((id) => {
    const from = currentRef.current
    clearTimers()
    setView('build')
    const instant = !booted.current || reduceMotion() || (from && id) || from === id
    booted.current = true
    if (instant) {
      first.current = null
      commit(id)
      setStage('idle')
      return
    }
    if (from === null) {
      // Home -> version: home blurs out, the nav slides to the top, then the version blurs in
      setStage('leaving')
      later(() => {
        capture()
        commit(id)
        setStage('moving')
        later(() => setStage('idle'), T.slide)
      }, T.out)
    } else {
      // Version -> home: the version blurs out, the nav slides back, then home blurs in
      if (window.scrollY > 0) window.scrollTo(0, 0)
      setStage('leaving')
      later(() => {
        capture()
        commit(null)
        setStage('moving')
        later(() => setStage('idle'), T.slide)
      }, T.out)
    }
  }, [])

  // Slide the nav and its Curated line from where they were to where they are now, with easing
  useLayoutEffect(() => {
    const f = first.current
    if (!f || stage !== 'moving') return
    first.current = null
    const timing = { duration: T.slide, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' }
    for (const [el, from] of [
      [navRef.current, f.nav],
      [curatedRef.current, f.cur],
    ]) {
      if (!el || from == null) continue
      const dy = from - el.getBoundingClientRect().top
      if (Math.abs(dy) > 1) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0)' }], timing)
    }
  }, [stage, current])

  // Keep the address in step so a version can be linked to: #v1, #v2, #v3
  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.replace('#', '')
      goTo(VERSIONS.some((v) => v.id === id) ? id : null)
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => {
      window.removeEventListener('hashchange', fromHash)
      clearTimers()
    }
  }, [goTo])

  const open = (id) => {
    window.location.hash = id
  }
  const home = () => {
    history.pushState(null, '', window.location.pathname)
    goTo(null)
  }

  const version = VERSIONS.find((v) => v.id === current)
  const cls = stage === 'leaving' ? ' is-leaving' : stage === 'moving' ? ' is-hidden' : ''

  const showPage = intro === 'move' || intro === 'done'

  return (
    <>
      {intro !== 'done' && <Loader stage={intro} lineRef={lineRef} startY={startY.current} />}
      {showPage && (
    <div className={`page ${current ? 'page--open' : 'page--home'} ${intro === 'move' ? 'page--intro' : ''}`}>
      <a className="skip" href="#main">
        Skip to content
      </a>

      {!current && (
        <header className={`hero${cls}`}>
          <p className="eyebrow">Evolving learning with AI</p>
          <h1>Study Tools for AWS</h1>
          <p className="lede">
            Free for all users. The same tool, built three ways: fully prompted, skills-built, and
            standards-compliant.
          </p>
          <BuiltWith />
        </header>
      )}

      <Nav active={current} onSelect={open} onHome={home} wrapRef={navRef} />
      <p ref={curatedRef} className="curated">
        Developed by Antone Holmes
      </p>
      <p className="bestview">Best experienced on a desktop or laptop.</p>

      <main id="main" className="main">
        {!current && (
          <div className={`thumbs${cls}`}>
            {VERSIONS.map((v, i) => (
              <Thumb key={v.id} version={v} index={i} onOpen={open} />
            ))}
          </div>
        )}

        {version && stage !== 'moving' && (
          <section
            className={`stage${cls}`}
            key={version.id}
            aria-label={`${version.label} ${version.name}`}
          >
            <div className="stage__head">
              <h1>
                {version.label} · {version.name}
              </h1>
              {version.summary && <p className="stage__summary">{version.summary}</p>}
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
            <Skills version={version} />
          </section>
        )}
      </main>
    </div>
      )}
    </>
  )
}
