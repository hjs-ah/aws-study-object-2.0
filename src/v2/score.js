// Every number on screen is worked out here from the saved answers.
import { CARDS } from './data/cards.js'
import { TRAPS } from './data/traps.js'
import { SCENARIOS } from './data/scenarios.js'

const files = import.meta.glob('./data/questions/*.json', { eager: true, import: 'default' })
export const QUESTIONS = Object.fromEntries(
  Object.entries(files).map(([path, list]) => [
    path.match(/([^/]+)\.json$/)[1],
    list.map((q) => ({ ...q, correct: q.correct ?? q.answer })),
  ]),
)
export const cardsFor = (slug) => CARDS[slug].map((c) => ({ ...c, key: `${slug}/${c.topic}` }))
export const casesFor = (cert) => SCENARIOS.filter((s) => s.cert === cert)

export const EXAM_READY = 80

export function domainStats(progress, slug) {
  const seen = QUESTIONS[slug].filter((q) => q.id in (progress.questions ?? {}))
  const right = seen.filter((q) => progress.questions[q.id]).length
  const cards = cardsFor(slug)
  const traps = TRAPS[slug] ?? []
  return {
    answered: seen.length,
    right,
    total: QUESTIONS[slug].length,
    score: seen.length ? Math.round((right / seen.length) * 100) : null,
    cards: cards.filter((c) => progress.cards?.[c.key]?.level > 0).length,
    cardsTotal: cards.length,
    traps: traps.filter((t) => progress.traps?.[t.id]).length,
    trapsTotal: traps.length,
  }
}
