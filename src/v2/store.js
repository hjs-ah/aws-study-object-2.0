// The only place v2 saves progress. Today it writes to this browser.
// v3 replaces these two functions with SCORM calls (cmi.suspend_data) and nothing else changes.
const KEY = 'aws-study-v2'
export function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {}
  } catch {
    return {}
  }
}
export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage is blocked (private window). Progress lasts until the page closes.
  }
}
