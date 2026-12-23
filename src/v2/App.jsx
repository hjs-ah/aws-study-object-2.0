import { useEffect, useState } from 'react'
import { load, save } from './store.js'
import Architecture from './Architecture.jsx'
import Study from './Study.jsx'

export default function App() {
  const [view, setView] = useState(window.location.hash === '#study' ? 'study' : 'design')
  const [progress, setProgress] = useState(load)
  useEffect(() => save(progress), [progress])

  const show = (v) => {
    setView(v)
    history.replaceState(null, '', v === 'study' ? '#study' : window.location.pathname)
  }

  return (
    <div className="app">
      <header className="top">
        <p className="brand">AWS Study</p>
        <nav aria-label="Main">
          <button type="button" aria-current={view === 'design' ? 'page' : undefined} onClick={() => show('design')}>
            Design
          </button>
          <button type="button" aria-current={view === 'study' ? 'page' : undefined} onClick={() => show('study')}>
            Study
          </button>
        </nav>
      </header>
      {view === 'design' ? (
        <Architecture progress={progress} setProgress={setProgress} />
      ) : (
        <Study progress={progress} setProgress={setProgress} />
      )}
    </div>
  )
}
