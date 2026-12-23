// v3: one case, start to finish, packaged for an LMS. The learner picks the case.
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import Board, { Diagram } from '../v2/Board.jsx'
import { CASES, PASS, SCALE, STANDARD, STEPS, SURVEY } from './content.js'
import * as scorm from './scorm.js'

const LETTERS = 'abcd'
// Kept short on purpose: this whole object is the SCORM resume data
const FRESH = { v: 1, c: null, s: 0, far: 0, pre: [], post: [], tries: 0, best: null, built: 0, m: [], t: null, sv: [], cm: '', sent: 0 }
const percent = (answers, check) => Math.round((answers.filter((a, i) => a === check[i].answer).length / check.length) * 100)

export default function App({ saved }) {
  const [st, setSt] = useState(saved?.v === 1 ? { ...FRESH, ...saved } : FRESH)
  const [closed, setClosed] = useState(false)
  const latest = useRef(st)
  latest.current = st
  const theCase = CASES.find((c) => c.id === st.c)
  const step = theCase ? STEPS[st.s][0] : 'choose'
  const patch = (p) => setSt((x) => ({ ...x, ...(typeof p === 'function' ? p(x) : p) }))
  const go = (s) => patch((x) => ({ s, far: Math.max(x.far, s) }))
  const next = () => go(st.s + 1)

  useEffect(() => { if (!closed) scorm.saveState(st, theCase ? `${theCase.id}/${step}` : 'choose') }, [st])
  useEffect(() => {
    const end = () => scorm.finish(STEPS[latest.current.s][0] === 'results' && latest.current.best >= PASS)
    window.addEventListener('pagehide', end)
    return () => window.removeEventListener('pagehide', end)
  }, [])
  const top = useRef(null)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    window.scrollTo(0, 0)
    top.current?.querySelector('h1')?.focus()
  }, [step])

  if (closed) return <main className="m__page"><h1>Your progress is saved</h1><p className="lede">You can close this window. The module opens where you left off.</p></main>

  return (
    <div className="m">
      <header className="m__bar">
        <b>Design on AWS</b><span className="tag">{STANDARD}</span>
        {!scorm.inLms() && <span className="hint">Web preview. Nothing is sent to an LMS.</span>}
        {scorm.inLms() && <button type="button" className="btn btn--sm" onClick={() => { scorm.finish(st.best >= PASS && step === 'results'); setClosed(true) }}>Save and exit</button>}
      </header>
      {theCase && (
        <nav className="m__steps" aria-label="Module steps">
          <ol>
            {STEPS.map(([id, name], i) => (
              <li key={id}>
                <button type="button" disabled={i > st.far} aria-current={i === st.s ? 'step' : undefined} onClick={() => go(i)}>
                  {i < st.far && i !== st.s && <Check size={12} aria-label="done" />}{name}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}
      <main className="m__page" ref={top} key={step}>
        {step === 'choose' && <Choose onPick={(c) => setSt({ ...FRESH, c })} />}
        {step === 'before' && (
          <Quiz title="Before you start" lede="Five questions to see where you stand. They do not count toward your score, and you will see them again at the end."
            check={theCase.check} saved={st.pre} button="Save my answers"
            onSubmit={(pre) => { send(theCase, pre, 'before'); patch({ pre }) }}
            done={<p className="note note--plain">Saved. Your starting point is {percent(st.pre, theCase.check)}%.</p>} onNext={next} />
        )}
        {step === 'walk' && <Walk theCase={theCase} onNext={next} />}
        {step === 'build' && <Build theCase={theCase} built={st.built} onPass={() => patch({ built: 1 })} onNext={next} />}
        {step === 'cards' && <Recall theCase={theCase} known={st.m} setKnown={(m) => patch({ m })} onNext={next} />}
        {step === 'after' && (
          <After key={st.tries} theCase={theCase} st={st} onNext={next}
            onSubmit={(post) => {
              send(theCase, post, 'after')
              const best = Math.max(st.best ?? 0, percent(post, theCase.check))
              scorm.reportScore(best, best >= PASS)
              patch({ post, best })
            }}
            onRetry={() => patch((x) => ({ post: [], tries: x.tries + 1 }))} />
        )}
        {step === 'transfer' && <Transfer trap={theCase.transfer} saved={st.t} onAnswer={(t, right) => {
          scorm.record({ id: `${theCase.id}_transfer`, type: 'choice', response: LETTERS[t], correct: LETTERS[theCase.transfer.diagram.findIndex((n) => n.wrong)], result: right ? 'correct' : 'wrong' })
          patch({ t })
        }} onNext={next} />}
        {step === 'survey' && <Survey st={st} onSend={(sv, cm) => {
          sv.forEach((n, i) => scorm.record({ id: `${theCase.id}_survey_${i + 1}`, type: 'likert', response: String(n + 1), result: 'neutral' }))
          if (cm) scorm.record({ id: `${theCase.id}_survey_comment`, type: 'fill-in', response: cm, result: 'neutral' })
          patch({ sv, cm, sent: 1 })
        }} onNext={next} />}
        {step === 'results' && <Results theCase={theCase} st={st} onRetry={() => { patch((x) => ({ post: [], tries: x.tries + 1 })); go(4) }} onOther={() => setSt({ ...FRESH, best: null })} />}
      </main>
    </div>
  )
}

function send(theCase, answers, when) {
  answers.forEach((a, i) => scorm.record({
    id: `${theCase.id}_${when}_${i + 1}`, type: 'choice', response: LETTERS[a], correct: LETTERS[theCase.check[i].answer],
    result: a === theCase.check[i].answer ? 'correct' : 'wrong',
  }))
}

const H = ({ children }) => <h1 tabIndex={-1}>{children}</h1>
const Next = ({ onClick, children = 'Continue' }) => <button type="button" className="btn primary" onClick={onClick}>{children}<ArrowRight size={16} aria-hidden="true" /></button>

function Choose({ onPick }) {
  const name = scorm.learner().split(',').reverse().join(' ').trim()
  return (
    <>
      <H>Choose one case</H>
      <p className="lede">{name && `Welcome, ${name}. `}You take one business problem from question to working design. It takes about 20 minutes, and {PASS}% on the final check passes.</p>
      <div className="tiles tiles--cases">
        {CASES.map((c) => (
          <button key={c.id} type="button" className="tile" onClick={() => onPick(c.id)}><b>{c.title}</b><span>{c.brief}</span></button>
        ))}
      </div>
    </>
  )
}

function Quiz({ title, lede, check, saved, button, onSubmit, done, onNext, reveal }) {
  const [picks, setPicks] = useState(saved.length ? saved : check.map(() => null))
  const [missing, setMissing] = useState(false)
  const locked = saved.length > 0
  const submit = (e) => {
    e.preventDefault()
    if (picks.includes(null)) return setMissing(true)
    onSubmit(picks)
  }
  return (
    <form onSubmit={submit}>
      <H>{title}</H>
      <p className="lede">{lede}</p>
      {check.map((q, i) => (
        <fieldset key={q.q} disabled={locked}>
          <legend>{i + 1}. {q.q}</legend>
          {q.options.map((o, n) => {
            const mark = locked && reveal ? (n === q.answer ? ' is-right' : n === picks[i] ? ' is-wrong' : '') : ''
            return (
              <label key={o} className={`opt${mark}`}>
                <input type="radio" name={`q${i}`} checked={picks[i] === n} onChange={() => { setPicks(picks.map((p, k) => (k === i ? n : p))); setMissing(false) }} />
                <span>{o}{mark === ' is-right' && <em> Right answer</em>}{mark === ' is-wrong' && <em> Your answer</em>}</span>
              </label>
            )
          })}
          {locked && reveal && <p className="why">{q.why}</p>}
        </fieldset>
      ))}
      <div aria-live="polite">
        {missing && <p className="note">Answer every question first. Still open: {picks.map((p, i) => (p === null ? i + 1 : null)).filter(Boolean).join(', ')}.</p>}
        {locked && done}
      </div>
      <div className="row">{locked ? onNext && <Next onClick={onNext} /> : <button type="submit" className="btn primary">{button}</button>}</div>
    </form>
  )
}

function Walk({ theCase, onNext }) {
  // Parts appear in the order the connections introduce them
  const order = [...new Set(theCase.links.flatMap(([a, b]) => [a, b]))]
  const wrong = theCase.parts.filter((p) => !p.zone)
  const [i, setI] = useState(0)
  const last = i === order.length
  const part = theCase.parts.find((p) => p.id === order[i])
  const newLinks = last ? [] : theCase.links.filter(([a, b]) => [a, b].includes(order[i]) && order.indexOf(a) <= i && order.indexOf(b) <= i)
  return (
    <>
      <H>How this design comes together</H>
      <p className="lede">{theCase.brief}</p>
      <div className="walk">
        <Diagram scenario={theCase} show={order.slice(0, i + 1)} active={last ? null : order[i]} />
        <div className="walk__text">
          <div aria-live="polite">
            {last ? (
              <><h2>What to leave out</h2>{wrong.map((p) => <p key={p.id}><b>{p.name}.</b> {p.whyNot}</p>)}</>
            ) : (
              <><h2>{part.name}</h2><p>{part.why}</p>{newLinks.map((l) => <p key={l[2]} className="hint">{l[2]}</p>)}</>
            )}
          </div>
          <p className="hint">Part {i + 1} of {order.length + 1}</p>
          <div className="row">
            <button type="button" disabled={i === 0} onClick={() => setI(i - 1)}><ArrowLeft size={16} aria-hidden="true" />Back</button>
            {last ? <Next onClick={onNext}>Now build it</Next> : <button type="button" className="primary" onClick={() => setI(i + 1)}>Next part<ArrowRight size={16} aria-hidden="true" /></button>}
          </div>
        </div>
      </div>
    </>
  )
}

function Build({ theCase, built, onPass, onNext }) {
  return (
    <>
      <H>Build it from memory</H>
      <p className="lede">Place and connect the services, then check your design. This step is practice and does not affect your score.</p>
      <div className="page--case page--flush"><Board scenario={theCase} onPass={onPass} /></div>
      <div className="row">{built ? <Next onClick={onNext} /> : <button type="button" onClick={onNext}>Continue without solving it</button>}</div>
    </>
  )
}

function Recall({ theCase, known, setKnown, onNext }) {
  const parts = theCase.parts
  const [queue, setQueue] = useState(() => parts.map((_, i) => i).filter((i) => !known.includes(i)))
  const [open, setOpen] = useState(false)
  const p = parts[queue[0]]
  const answer = (knew) => {
    if (knew) setKnown([...known, queue[0]])
    setQueue(([f, ...rest]) => (knew ? rest : [...rest, f]))
    setOpen(false)
  }
  return (
    <>
      <H>Flash cards</H>
      <p className="lede">Say your answer before you turn the card. Some services on these cards do not belong in the design.</p>
      {p ? (
        <div className="cards">
          <button type="button" className={`card${open ? ' is-flipped' : ''}`} onClick={() => setOpen(!open)}>
            <span className="card__in">
              <span className="card__face" aria-hidden={open}><b>{p.name}</b><em>Does it belong in this design, and why?</em></span>
              <span className="card__face card__back" aria-hidden={!open}><small>{p.zone ? `${p.name} belongs` : `${p.name} does not belong`}</small><span>{p.why ?? p.whyNot}</span></span>
            </span>
          </button>
          <div className="row">
            {open ? <><button type="button" onClick={() => answer(false)}>Show again</button><button type="button" className="primary" onClick={() => answer(true)}>I knew it</button></>
              : <button type="button" className="primary" onClick={() => setOpen(true)}>Turn the card</button>}
            <span className="hint">{queue.length} left</span>
          </div>
        </div>
      ) : <p className="note note--plain">You know all {parts.length} cards.</p>}
      <div className="row row--pager"><span />{p ? <button type="button" onClick={onNext}>Go to the final check</button> : <Next onClick={onNext}>Go to the final check</Next>}</div>
    </>
  )
}

function After({ theCase, st, onSubmit, onRetry, onNext }) {
  const now = st.post.length ? percent(st.post, theCase.check) : null
  const pass = now >= PASS
  return (
    <>
      <Quiz title="Final check" lede={`The same five questions. You need ${PASS}% to pass, which is four of five.`} check={theCase.check} saved={st.post} button="Submit my answers" reveal onSubmit={onSubmit}
        done={<p className={`note ${pass ? 'note--good' : ''}`}>{pass ? `You passed with ${now}%.` : `You scored ${now}%, and you need ${PASS}%. Read the reasons above, then try again.`}</p>} />
      {now !== null && <div className="row">{!pass && <button type="button" className="btn" onClick={onRetry}>Try again</button>}<Next onClick={onNext} /></div>}
    </>
  )
}

function Transfer({ trap, saved, onAnswer, onNext }) {
  const answer = trap.diagram.findIndex((n) => n.wrong)
  return (
    <>
      <H>A new situation</H>
      <p className="lede">Use the same thinking on a problem you have not seen. It does not affect your score.</p>
      <p className="ask">{trap.scenario}</p>
      <p className="hint">Select the part that is wrong.</p>
      <div className="options">
        {trap.diagram.map((n, i) => (
          <button key={n.id} type="button" aria-disabled={saved !== null} className={saved === null ? '' : i === answer ? 'is-right' : i === saved ? 'is-wrong' : 'is-off'} onClick={() => saved === null && onAnswer(i, i === answer)}>{n.label}</button>
        ))}
      </div>
      <div aria-live="polite">
        {saved !== null && <div className="explain"><h2 className={saved === answer ? 'pass' : 'fail'}>{saved === answer ? 'You found it' : 'Not that one'}</h2><p>{trap.explanation}</p><p><b>The fix: </b>{trap.fix}</p></div>}
      </div>
      {saved !== null && <div className="row"><Next onClick={onNext} /></div>}
    </>
  )
}

function Survey({ st, onSend, onNext }) {
  const [sv, setSv] = useState(st.sv.length ? st.sv : SURVEY.map(() => null))
  const [cm, setCm] = useState(st.cm)
  const [missing, setMissing] = useState(false)
  if (st.sent) return <><H>Thank you</H><p className="lede">Your answers are saved.</p><div className="row"><Next onClick={onNext}>See my results</Next></div></>
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (sv.includes(null)) return setMissing(true); onSend(sv, cm.trim()) }}>
      <H>How was it?</H>
      <p className="lede">Three ratings and an optional comment.</p>
      {SURVEY.map((q, i) => (
        <fieldset key={q}><legend>{q}</legend><div className="scale">
          {SCALE.map((o, n) => <label key={o} className="opt"><input type="radio" name={`s${i}`} checked={sv[i] === n} onChange={() => { setSv(sv.map((x, k) => (k === i ? n : x))); setMissing(false) }} /><span>{o}</span></label>)}
        </div></fieldset>
      ))}
      <label className="comment">What would you change? (optional)<textarea rows={3} maxLength={250} value={cm} onChange={(e) => setCm(e.target.value)} /></label>
      <div aria-live="polite">{missing && <p className="note">Rate all three statements first.</p>}</div>
      <div className="row"><button type="submit" className="btn primary">Send my answers</button></div>
    </form>
  )
}

function Results({ theCase, st, onRetry, onOther }) {
  const pre = percent(st.pre, theCase.check)
  const pass = st.best >= PASS
  const gain = (st.best ?? 0) - pre
  const right = theCase.transfer.diagram[st.t]?.wrong
  return (
    <>
      <H>{pass ? 'You passed' : 'Not passed yet'}</H>
      <p className="lede">{theCase.title}</p>
      <div className="bars">
        {[['Before', pre], ['Best final check', st.best ?? 0]].map(([n, v]) => (
          <div key={n}><span>{n}</span><i><u style={{ width: `${v}%` }} /></i><b>{v}%</b></div>
        ))}
        <p className="hint">{gain > 0 ? `You gained ${gain} points.` : pre === 100 ? 'You already knew this one.' : 'No gain yet.'} The passing score is {PASS}%.</p>
      </div>
      <ul className="plain">
        <li>Design: {st.built ? 'built and working' : 'not solved'}</li>
        <li>New situation: {right ? 'right the first time' : 'missed'}</li>
        <li>Flash cards known: {st.m.length} of {theCase.parts.length}</li>
      </ul>
      <p className="hint">{scorm.inLms() ? `Your score, answers and survey were sent to your LMS (${STANDARD}).` : `In an LMS, your score, answers and survey are reported through ${STANDARD}.`}</p>
      <div className="row">
        {!pass && <button type="button" className="primary" onClick={onRetry}>Retake the final check</button>}
        {!scorm.inLms() && <button type="button" onClick={onOther}>Choose another case</button>}
      </div>
    </>
  )
}
