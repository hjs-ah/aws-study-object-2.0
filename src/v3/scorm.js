// SCORM 1.2 runtime wrapper. With no LMS (the web preview) it saves to this browser instead.
// Limits come from the SCORM 1.2 data model: suspend_data 4096 characters, lesson_location 255.
const LOCAL = 'aws-study-v3'
let api = null
let started = 0
let open = false
let nextInteraction = 0

function findApi(win) {
  for (let i = 0; win && i < 12; i++) {
    try { if (win.API) return win.API } catch { return null } // parent on another site: not an LMS we can reach
    if (win.parent === win) return null
    win = win.parent
  }
  return null
}

const get = (k) => String(api.LMSGetValue(k) ?? '')
const set = (k, v) => {
  const ok = String(api.LMSSetValue(k, String(v))) === 'true'
  if (!ok) console.warn('SCORM: the LMS refused', k)
  return ok
}
const pad = (n, w = 2) => String(n).padStart(w, '0')
export const timespan = (ms) => {
  const s = Math.floor(ms / 1000)
  return `${pad(Math.floor(s / 3600), 4)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}.${pad(Math.floor((ms % 1000) / 10))}`
}
const clock = () => new Date().toTimeString().slice(0, 8)

export function start() {
  try { api = findApi(window) ?? findApi(window.opener) } catch { api = null }
  if (api) open = String(api.LMSInitialize('')) === 'true'
  if (!open) {
    api = null
    try { return JSON.parse(localStorage.getItem(LOCAL)) } catch { return null }
  }
  started = Date.now()
  nextInteraction = Number(get('cmi.interactions._count')) || 0
  const status = get('cmi.core.lesson_status')
  if (status === 'not attempted' || status === '') set('cmi.core.lesson_status', 'incomplete')
  set('cmi.core.exit', 'suspend')
  api.LMSCommit('')
  try { return JSON.parse(get('cmi.suspend_data')) } catch { return null }
}

export const inLms = () => open
export const learner = () => (open ? get('cmi.core.student_name') : '')

export function saveState(state, location) {
  const text = JSON.stringify(state)
  if (!open) {
    try { localStorage.setItem(LOCAL, text) } catch { /* private window */ }
    return
  }
  if (text.length > 4096) return console.error('SCORM: resume data is over 4096 characters and was not saved')
  set('cmi.suspend_data', text)
  set('cmi.core.lesson_location', location.slice(0, 255))
  api.LMSCommit('')
}

// type: choice, likert or fill-in. result: correct, wrong or neutral
export function record({ id, type, response, correct, result }) {
  if (!open) return
  const k = `cmi.interactions.${nextInteraction++}`
  set(`${k}.id`, id)
  set(`${k}.type`, type)
  set(`${k}.time`, clock())
  if (correct) set(`${k}.correct_responses.0.pattern`, correct)
  set(`${k}.student_response`, response.slice(0, 255))
  set(`${k}.result`, result)
}

export function reportScore(best, passed) {
  if (!open) return
  set('cmi.core.score.min', 0)
  set('cmi.core.score.max', 100)
  set('cmi.core.score.raw', best)
  set('cmi.core.lesson_status', passed ? 'passed' : 'failed')
  api.LMSCommit('')
}

// Always suspended, never cleared, so a learner can come back for another case
export function finish() {
  if (!open) return
  set('cmi.core.session_time', timespan(Date.now() - started))
  set('cmi.core.exit', 'suspend')
  api.LMSCommit('')
  api.LMSFinish('')
  open = false
}
