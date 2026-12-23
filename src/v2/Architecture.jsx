// Drag services onto the canvas, connect them, get a verdict.
// Every drag action also works by click or tap, and by keyboard.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Archive, ArrowUpRight, Check, Clock, Copy, Database, DoorOpen, Globe, Inbox, KeyRound, Layers,
  MapPin, Megaphone, Route, Server, Split, Trash2, Waypoints, Zap,
} from 'lucide-react'
import { SCENARIOS } from './data/scenarios.js'
import { grade, solve, zoneAt } from './grade.js'

const ICONS = { Archive, ArrowUpRight, Clock, Copy, Database, DoorOpen, Globe, Inbox, KeyRound, Layers, MapPin, Megaphone, Route, Server, Split, Zap }
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const pairKey = (a, b) => [a, b].sort().join('|')

// Where the line from `from` meets the edge of the box around `to`
function edgePoint(from, to, w, h) {
  const dx = from.x - to.x
  const dy = from.y - to.y
  if (!dx && !dy) return to
  const k = Math.min(dx ? (w / 2 + 5) / Math.abs(dx) : Infinity, dy ? (h / 2 + 5) / Math.abs(dy) : Infinity)
  return { x: to.x + dx * Math.min(k, 1), y: to.y + dy * Math.min(k, 1) }
}

export default function Architecture({ progress, setProgress }) {
  const [index, setIndex] = useState(0)
  const scenario = SCENARIOS[index]
  return (
    <main className="design">
      <div className="picker" role="group" aria-label="Scenario">
        {SCENARIOS.map((s, i) => (
          <button key={s.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
            {s.title}
            {progress.designs?.[s.id] && <Check size={16} aria-label="solved" />}
          </button>
        ))}
      </div>
      <Board
        key={scenario.id}
        scenario={scenario}
        onPass={() => setProgress((p) => ({ ...p, designs: { ...p.designs, [scenario.id]: true } }))}
      />
    </main>
  )
}

function Board({ scenario, onPass }) {
  const [placed, setPlaced] = useState({})
  const [links, setLinks] = useState([])
  const [selected, setSelected] = useState(null) // a part on the canvas
  const [armed, setArmed] = useState(null) // a part picked in the tray, waiting for a spot
  const [linkFrom, setLinkFrom] = useState(null) // the part a new connection starts from
  const [drag, setDrag] = useState(null) // { id, kind: 'tray' | 'node' | 'link', x, y } in page pixels
  const [verdict, setVerdict] = useState(null)
  const [say, setSay] = useState('')
  const [size, setSize] = useState({ w: 800, h: 560 })
  const canvas = useRef(null)
  const verdictRef = useRef(null)

  useLayoutEffect(() => {
    const el = canvas.current
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const node = size.w < 560 ? { w: 104, h: 50 } : { w: 158, h: 48 }
  const part = (id) => scenario.parts.find((p) => p.id === id)
  const changed = () => setVerdict(null)

  const place = (id, x, y) => {
    const mx = node.w / 2 / size.w
    const my = node.h / 2 / size.h
    const at = { x: clamp(x, mx, 1 - mx), y: clamp(y, my, 1 - my) }
    setPlaced((p) => ({ ...p, [id]: at }))
    setSay(`${part(id).name} is in ${zoneAt(scenario, at.y).name}.`)
    changed()
  }
  const remove = (id) => {
    setPlaced(({ [id]: _, ...rest }) => rest)
    setLinks((l) => l.filter(([a, b]) => a !== id && b !== id))
    setSelected(null)
    setLinkFrom(null)
    setSay(`${part(id).name} removed.`)
    changed()
  }
  const connect = (a, b) => {
    setLinkFrom(null)
    if (!a || !b || a === b) return
    const has = links.some((l) => pairKey(...l) === pairKey(a, b))
    setLinks((l) => (has ? l.filter((x) => pairKey(...x) !== pairKey(a, b)) : [...l, [a, b]]))
    setSay(`${part(a).name} and ${part(b).name} ${has ? 'disconnected' : 'connected'}.`)
    changed()
  }
  // Put a part in a band next to whatever is already there
  const placeInZone = (id, zoneIndex) => {
    const row = Object.entries(placed).filter(([k, v]) => k !== id && zoneAt(scenario, v.y) === scenario.zones[zoneIndex])
    const slots = size.w < 560 ? [0.25, 0.7, 0.48] : [0.3, 0.6, 0.85, 0.45]
    const x = slots.find((s) => row.every(([, v]) => Math.abs(v.x - s) > 0.14)) ?? 0.5
    place(id, x, (zoneIndex + 0.58) / scenario.zones.length)
    setArmed(null)
    setSelected(id)
  }

  const inCanvas = (px, py) => {
    const r = canvas.current.getBoundingClientRect()
    return { x: (px - r.left) / r.width, y: (py - r.top) / r.height, inside: px >= r.left && px <= r.right && py >= r.top && py <= r.bottom }
  }

  // One drag handler for the tray, the nodes and the connection handles
  const startDrag = (e, id, kind) => {
    if (e.button > 0) return
    // A leftover text selection makes the browser start its own drag and cancel ours
    window.getSelection()?.removeAllRanges()
    document.body.classList.add('is-dragging')
    const start = { x: e.clientX, y: e.clientY }
    const at = placed[id]
    let moved = false
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 5) return
      moved = true
      setArmed(null)
      setDrag({ id, kind, x: ev.clientX, y: ev.clientY })
      if (kind === 'node') place(id, at.x + (ev.clientX - start.x) / size.w, at.y + (ev.clientY - start.y) / size.h)
    }
    const end = (ev) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      document.body.classList.remove('is-dragging')
      setDrag(null)
      if (!moved || ev.type === 'pointercancel') return
      // The click that follows a drag must not also select or arm something
      const swallow = (c) => { c.stopPropagation(); c.preventDefault() }
      window.addEventListener('click', swallow, { capture: true, once: true })
      setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 50)
      const p = inCanvas(ev.clientX, ev.clientY)
      if (kind === 'tray' && p.inside) { place(id, p.x, p.y); setSelected(id) }
      if (kind === 'node' && !p.inside) remove(id)
      if (kind === 'link') {
        const hit = document.elementsFromPoint(ev.clientX, ev.clientY).find((n) => n.dataset?.part)
        connect(id, hit?.dataset.part)
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
  }

  const onNodeClick = (id) => {
    if (linkFrom) connect(linkFrom, id)
    else setSelected(selected === id ? null : id)
  }
  const onNodeKey = (e, id) => {
    const step = { ArrowLeft: [-0.03, 0], ArrowRight: [0.03, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[e.key]
    if (step) { e.preventDefault(); place(id, placed[id].x + step[0], placed[id].y + step[1]) }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(id) }
    if (e.key === 'Escape') { setLinkFrom(null); setSelected(null) }
  }

  const check = () => {
    const v = grade(scenario, placed, links)
    setVerdict(v)
    if (v.pass) onPass()
  }
  useEffect(() => {
    if (verdict) verdictRef.current?.focus({ preventScroll: window.innerWidth > 1000 })
  }, [verdict])

  const reset = () => { setPlaced({}); setLinks([]); setSelected(null); setLinkFrom(null); setArmed(null); setVerdict(null); setSay('Canvas cleared.') }
  const reveal = () => { const s = solve(scenario); setPlaced(s.placed); setLinks(s.links); setSelected(null); setLinkFrom(null); setVerdict({ ...grade(scenario, s.placed, s.links), shown: true }) }

  const px = (id) => ({ x: placed[id].x * size.w, y: placed[id].y * size.h })
  const tray = scenario.parts.filter((p) => !placed[p.id])
  const badLinks = new Set(verdict ? links.filter((l) => !scenario.links.some((s) => pairKey(s[0], s[1]) === pairKey(...l))).map((l) => pairKey(...l)) : [])
  const state = (id) => (!verdict ? '' : verdict.right.some((r) => r.id === id) ? ' is-right' : ' is-wrong')
  const target = drag?.kind === 'tray' || drag?.kind === 'node' ? inCanvas(drag.x, drag.y) : null
  const overZone = target?.inside ? zoneAt(scenario, target.y).id : null

  return (
    <div className="board" onDragStart={(e) => e.preventDefault()}>
      <section className="brief" aria-labelledby="brief-h">
        <h1 id="brief-h">{scenario.title}</h1>
        <p>{scenario.brief}</p>
        <ul>{scenario.needs.map((n) => <li key={n}>{n}</li>)}</ul>
      </section>

      <section className="tray" aria-label="Services">
        <p className="hint">
          {armed ? `Now choose where ${part(armed).name} goes.` : 'Drag a service onto the canvas. You can also select it, then choose a layer. Not every service belongs.'}
        </p>
        <div className="tray__list">
          {tray.map((p) => {
            const Icon = ICONS[p.icon]
            return (
              <button
                key={p.id} type="button" className="chipnode" aria-pressed={armed === p.id}
                onPointerDown={(e) => startDrag(e, p.id, 'tray')}
                onClick={() => { setLinkFrom(null); setSelected(null); setArmed(armed === p.id ? null : p.id) }}
              >
                <Icon size={18} aria-hidden="true" />{p.name}
              </button>
            )
          })}
          {tray.length === 0 && <p className="hint">Every service is on the canvas.</p>}
        </div>
      </section>

      <section className="stage" aria-label="Canvas">
        <div className="canvas" ref={canvas} onClick={(e) => { if (e.target.dataset.bg) { setSelected(null); setLinkFrom(null) } }}>
          {scenario.zones.map((z, i) => (
            <div key={z.id} data-bg="1" className={`zone${overZone === z.id ? ' is-over' : ''}`}>
              <span data-bg="1" className="zone__name">{z.name}</span>
              {armed && (
                <button type="button" className="zone__drop" onClick={() => placeInZone(armed, i)}>
                  Place {part(armed).name} in {z.name}
                </button>
              )}
            </div>
          ))}
          <svg className="links" width={size.w} height={size.h} aria-hidden="true">
            <defs>
              {['', '-bad'].map((k) => (
                <marker key={k} id={`tip${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse" className={`tip${k}`}>
                  <path d="M0 0 10 5 0 10z" />
                </marker>
              ))}
            </defs>
            {links.map(([a, b]) => {
              const A = edgePoint(px(b), px(a), node.w, node.h)
              const B = edgePoint(px(a), px(b), node.w, node.h)
              const bad = badLinks.has(pairKey(a, b))
              return <line key={pairKey(a, b)} className={bad ? 'bad' : ''} x1={A.x} y1={A.y} x2={B.x} y2={B.y} markerEnd={`url(#tip${bad ? '-bad' : ''})`} />
            })}
            {drag?.kind === 'link' && (() => {
              const p = inCanvas(drag.x, drag.y)
              const A = edgePoint({ x: p.x * size.w, y: p.y * size.h }, px(drag.id), node.w, node.h)
              return <line className="ghost" x1={A.x} y1={A.y} x2={p.x * size.w} y2={p.y * size.h} />
            })()}
          </svg>
          {Object.keys(placed).map((id) => {
            const p = part(id)
            const Icon = ICONS[p.icon]
            const at = px(id)
            return (
              <div
                key={id} data-part={id}
                className={`node${selected === id ? ' is-selected' : ''}${linkFrom === id ? ' is-source' : ''}${state(id)}`}
                style={{ width: node.w, height: node.h, transform: `translate(${at.x - node.w / 2}px, ${at.y - node.h / 2}px)` }}
              >
                <button
                  type="button" className="node__body" data-part={id}
                  aria-label={`${p.name}, in ${zoneAt(scenario, placed[id].y).name}. Arrow keys move it.`}
                  aria-pressed={selected === id}
                  onPointerDown={(e) => startDrag(e, id, 'node')}
                  onClick={() => onNodeClick(id)} onKeyDown={(e) => onNodeKey(e, id)}
                >
                  <Icon size={18} aria-hidden="true" /><span>{p.name}</span>
                </button>
                <span className="node__handle" title="Drag to another service to connect" onPointerDown={(e) => { e.stopPropagation(); startDrag(e, id, 'link') }} />
              </div>
            )
          })}
          {Object.keys(placed).length === 0 && !armed && !drag && <p className="empty" data-bg="1">Drop the first service here</p>}
        </div>

        <div className="tools">
          {selected && !linkFrom && (
            <>
              <button type="button" onClick={() => setLinkFrom(selected)}><Waypoints size={16} aria-hidden="true" />Connect {part(selected).name}</button>
              <button type="button" onClick={() => remove(selected)}><Trash2 size={16} aria-hidden="true" />Remove</button>
            </>
          )}
          {linkFrom && (
            <>
              <span className="hint">Select the service that {part(linkFrom).name} connects to.</span>
              <button type="button" onClick={() => setLinkFrom(null)}>Cancel</button>
            </>
          )}
          {!selected && !linkFrom && <span className="hint">Drag the dot on a service to another service to connect them.</span>}
        </div>
        <p className="sr-only" aria-live="polite">{say}</p>
      </section>

      <section className="verdict" aria-label="Verdict">
        <div className="verdict__actions">
          <button type="button" className="primary" onClick={check} disabled={Object.keys(placed).length === 0}>Check my design</button>
          <button type="button" onClick={reset}>Clear</button>
          <button type="button" onClick={reveal}>Show a working design</button>
        </div>
        {verdict ? (
          <div ref={verdictRef} tabIndex={-1} className="verdict__body">
            <h2 className={verdict.pass ? 'pass' : 'fail'}>
              {verdict.shown ? 'A working design' : verdict.pass ? 'This design works' : `${verdict.problems.length} ${verdict.problems.length === 1 ? 'thing' : 'things'} to fix`}
            </h2>
            {verdict.problems.length > 0 && <Findings items={verdict.problems} onPick={setSelected} />}
            {verdict.right.length > 0 && (
              <>
                <h3>{verdict.pass ? 'Why each part belongs' : 'What is already right'}</h3>
                <Findings items={verdict.right} onPick={setSelected} right />
              </>
            )}
          </div>
        ) : (
          <p className="hint">Place and connect the services, then check your design. You get a reason for every part, right or wrong.</p>
        )}
      </section>

      {drag?.kind === 'tray' && (
        <div className="ghostnode" style={{ transform: `translate(${drag.x - 79}px, ${drag.y - 24}px)` }} aria-hidden="true">{part(drag.id).name}</div>
      )}
    </div>
  )
}

function Findings({ items, onPick, right }) {
  return (
    <ul className={`findings${right ? ' findings--right' : ''}`}>
      {items.map((f) => (
        <li key={f.title}>
          {f.id ? <button type="button" onClick={() => onPick(f.id)}>{f.title}</button> : <strong>{f.title}</strong>}
          <p>{f.text}</p>
        </li>
      ))}
    </ul>
  )
}
