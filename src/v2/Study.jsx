// Flash cards, practice questions, trap scenarios and labs for each study area.
import { useEffect, useMemo, useState } from 'react'
import { DOMAINS } from './data/domains.js'
import { CARDS } from './data/cards.js'
import { TRAPS } from './data/traps.js'
import { LABS } from './data/labs.js'

const files = import.meta.glob('./data/questions/*.json', { eager: true, import: 'default' })
const QUESTIONS = Object.fromEntries(DOMAINS.map((d) => [d.slug, files[`./data/questions/${d.slug}.json`]]))
const MODES = [
  ['cards', 'Flash cards'],
  ['questions', 'Questions'],
  ['traps', 'Spot the flaw'],
  ['lab', 'Lab'],
]
const DAY = 86400000
// Days to wait before a card comes back, by how many times in a row it was known
const WAIT = [0, 1, 3, 7]
const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0)

export default function Study({ progress, setProgress }) {
  const [slug, setSlug] = useState('vpc')
  const [mode, setMode] = useState('cards')
  const mark = (kind, id, value) =>
    setProgress((p) => ({ ...p, [kind]: { ...p[kind], [id]: typeof value === 'function' ? value(p[kind]?.[id]) : value } }))

  const score = (s) => {
    const cards = CARDS[s].filter((c) => progress.cards?.[c.topic]?.level > 0).length
    const right = QUESTIONS[s].filter((q) => progress.questions?.[q.id]).length
    const traps = TRAPS[s].filter((t) => progress.traps?.[t.id]).length
    return pct(cards + right + traps, CARDS[s].length + QUESTIONS[s].length + TRAPS[s].length)
  }

  return (
    <main className="study">
      <nav className="areas" aria-label="Study areas">
        {DOMAINS.map((d) => {
          const n = score(d.slug)
          return (
            <button key={d.slug} type="button" aria-current={slug === d.slug ? 'true' : undefined} onClick={() => setSlug(d.slug)}>
              <span>{d.title}</span>
              <span className="areas__n">{n}%</span>
              <span className="areas__bar" aria-hidden="true"><i style={{ width: `${n}%` }} /></span>
            </button>
          )
        })}
        <p className="hint">Progress is saved in this browser only.</p>
      </nav>
      <div className="panel">
        <h1>{DOMAINS.find((d) => d.slug === slug).title}</h1>
        <div className="modes" role="group" aria-label="Study mode">
          {MODES.map(([id, name]) => (
            <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}>{name}</button>
          ))}
        </div>
        {mode === 'cards' && <Cards key={slug} cards={CARDS[slug]} seen={progress.cards ?? {}} mark={mark} />}
        {mode === 'questions' && <Questions key={slug} list={QUESTIONS[slug]} mark={mark} />}
        {mode === 'traps' && <Traps key={slug} list={TRAPS[slug]} mark={mark} />}
        {mode === 'lab' && <Lab lab={LABS[slug]} />}
      </div>
    </main>
  )
}

function Cards({ cards, seen, mark }) {
  const isDue = (c) => {
    const s = seen[c.topic]
    return !s || Date.now() >= s.at + WAIT[s.level] * DAY
  }
  // The round is fixed when it starts, so answering a card does not reshuffle it
  const [queue, setQueue] = useState(() => cards.filter(isDue).map((c) => c.topic))
  const [flipped, setFlipped] = useState(false)
  const card = cards.find((c) => c.topic === queue[0])

  const answer = (knew) => {
    mark('cards', card.topic, (s) => ({ level: knew ? Math.min((s?.level ?? 0) + 1, WAIT.length - 1) : 0, at: Date.now() }))
    setQueue(([first, ...rest]) => (knew ? rest : [...rest, first]))
    setFlipped(false)
  }
  if (!card)
    return (
      <div className="done">
        <h2>No cards due</h2>
        <p>Cards you know come back after one, three and then seven days.</p>
        <button type="button" onClick={() => setQueue(cards.map((c) => c.topic))}>Review all {cards.length} anyway</button>
      </div>
    )
  return (
    <div className="cards">
      <p className="hint">{queue.length} left in this round</p>
      <button type="button" className={`card${flipped ? ' is-flipped' : ''}`} onClick={() => setFlipped(!flipped)}>
        <span className="card__in">
          <span className="card__face" aria-hidden={flipped}><b>{card.topic}</b><em>What do you need to know for the exam?</em></span>
          <span className="card__face card__back" aria-hidden={!flipped}><small>{card.topic}</small>{card.text}</span>
        </span>
      </button>
      <div className="row">
        {flipped ? (
          <>
            <button type="button" onClick={() => answer(false)}>Show again</button>
            <button type="button" className="primary" onClick={() => answer(true)}>I knew it</button>
          </>
        ) : (
          <button type="button" className="primary" onClick={() => setFlipped(true)}>Turn the card</button>
        )}
      </div>
    </div>
  )
}

function Pager({ i, n, set, name }) {
  return (
    <div className="row row--pager">
      <button type="button" disabled={i === 0} onClick={() => set(i - 1)}>Previous</button>
      <span className="hint">{name} {i + 1} of {n}</span>
      <button type="button" disabled={i === n - 1} onClick={() => set(i + 1)}>Next</button>
    </div>
  )
}

function Questions({ list, mark }) {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState(null)
  const q = list[i]
  const go = (n) => { setI(n); setPick(null) }
  const choose = (n) => { if (pick !== null) return; setPick(n); mark('questions', q.id, (was) => was || n === q.correct) }
  return (
    <div>
      <p className="ask">{q.question}</p>
      <div className="options">
        {q.options.map((o, n) => (
          <button
            key={o} type="button" aria-disabled={pick !== null} onClick={() => choose(n)}
            className={pick === null ? '' : n === q.correct ? 'is-right' : n === pick ? 'is-wrong' : 'is-off'}
          >{o}</button>
        ))}
      </div>
      <div aria-live="polite">
        {pick !== null && (
          <div className="explain">
            <h2 className={pick === q.correct ? 'pass' : 'fail'}>{pick === q.correct ? 'Correct' : 'Not this one'}</h2>
            <p>{q.explanation}</p>
            {q.trap && <p><b>Watch for: </b>{q.trap}</p>}
          </div>
        )}
      </div>
      <Pager i={i} n={list.length} set={go} name="Question" />
    </div>
  )
}

function Traps({ list, mark }) {
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState([])
  const [shown, setShown] = useState(false)
  const t = list[i]
  const go = (n) => { setI(n); setPicked([]); setShown(false) }
  const solved = useMemo(() => picked.length === t.wrongIds.length && t.wrongIds.every((w) => picked.includes(w)), [picked, t])
  useEffect(() => { if (shown && solved) mark('traps', t.id, true) }, [shown])
  return (
    <div>
      <h2>{t.title}</h2>
      <p className="ask">{t.scenario}</p>
      <p className="hint">Select every part that is wrong. If the design is sound, select nothing.</p>
      <div className="options">
        {t.diagram.map((n) => {
          const on = picked.includes(n.id)
          const cls = shown ? (t.wrongIds.includes(n.id) ? 'is-wrong' : 'is-right') : ''
          return (
            <button key={n.id} type="button" aria-pressed={on} aria-disabled={shown} className={cls}
              onClick={() => !shown && setPicked(on ? picked.filter((x) => x !== n.id) : [...picked, n.id])}>{n.label}</button>
          )
        })}
      </div>
      {!shown && <button type="button" className="primary" onClick={() => setShown(true)}>Check my answer</button>}
      <div aria-live="polite">
        {shown && (
          <div className="explain">
            <h2 className={solved ? 'pass' : 'fail'}>{solved ? 'You found it' : t.isCorrect ? 'This design is sound' : 'Not quite'}</h2>
            <p>{t.explanation}</p>
            <p><b>{t.isCorrect ? 'Good to know: ' : 'The fix: '}</b>{t.fix}</p>
          </div>
        )}
      </div>
      <Pager i={i} n={list.length} set={go} name="Scenario" />
    </div>
  )
}

function Lab({ lab }) {
  return (
    <article className="lab">
      <h2>{lab.title}</h2>
      <p>{lab.goal}</p>
      <p className="cost">{lab.cost}</p>
      <h3>Steps</h3>
      <ul>{lab.steps.map((s) => <li key={s}>{s}</li>)}</ul>
      <h3>Clean up</h3>
      <ul>{lab.cleanup.map((s) => <li key={s}>{s}</li>)}</ul>
      <p className="source">Source: <a href={lab.source.url} target="_blank" rel="noreferrer">{lab.source.title}</a>. Condensed from this guide; open it for full detail.</p>
    </article>
  )
}
