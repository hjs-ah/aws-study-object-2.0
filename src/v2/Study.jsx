// The study modes: flash cards, scenario questions, architecture traps and labs.
import { useEffect, useMemo, useState } from 'react'

const DAY = 86400000
// Days to wait before a card comes back, by how many times in a row it was known
const WAIT = [0, 1, 3, 7]

export function Cards({ cards, seen, mark }) {
  const isDue = (c) => {
    const s = seen[c.key]
    return !s || Date.now() >= s.at + WAIT[s.level] * DAY
  }
  // The round is fixed when it starts, so answering a card does not reshuffle it
  const [queue, setQueue] = useState(() => cards.filter(isDue).map((c) => c.key))
  const [flipped, setFlipped] = useState(false)
  const card = cards.find((c) => c.key === queue[0])

  const answer = (knew) => {
    mark('cards', card.key, (s) => ({ level: knew ? Math.min((s?.level ?? 0) + 1, WAIT.length - 1) : 0, at: Date.now() }))
    setQueue(([first, ...rest]) => (knew ? rest : [...rest, first]))
    setFlipped(false)
  }
  if (!card)
    return (
      <div className="done">
        <h2>No cards due</h2>
        <p>Cards you know come back after one, three and then seven days.</p>
        <button type="button" onClick={() => setQueue(cards.map((c) => c.key))}>Review all {cards.length} anyway</button>
      </div>
    )
  return (
    <div className="cards">
      <p className="hint">{queue.length} left in this round</p>
      <button type="button" className={`card${flipped ? ' is-flipped' : ''}`} onClick={() => setFlipped(!flipped)}>
        <span className="card__in">
          <span className="card__face" aria-hidden={flipped}><b>{card.topic}</b><em>What do you need to know for the exam?</em></span>
          <span className="card__face card__back" aria-hidden={!flipped}><small>{card.topic}</small><span>{card.text}</span>{card.trap && <span className="card__trap"><b>Watch for: </b>{card.trap}</span>}</span>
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

export function Questions({ list, mark, trapFor, openTrap }) {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState(null)
  const q = list[i]
  const go = (n) => { setI(n); setPick(null) }
  const choose = (n) => { if (pick !== null) return; setPick(n); mark('questions', q.id, n === q.correct) }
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
            {trapFor?.(q.id) >= 0 && <p><button type="button" className="btn" onClick={() => openTrap(trapFor(q.id))}>Open the related trap</button></p>}
          </div>
        )}
      </div>
      <Pager i={i} n={list.length} set={go} name="Question" />
    </div>
  )
}

export function Traps({ list, mark, start = 0 }) {
  const [i, setI] = useState(start)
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

export function Lab({ lab }) {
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
