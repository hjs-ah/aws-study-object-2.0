// The grader. Plain rules, no AI: the same design always gets the same verdict.
// placed: { partId: { x, y } } with y from 0 to 1. links: [[a, b]]
export const zoneAt = (scenario, y) =>
  scenario.zones[Math.min(scenario.zones.length - 1, Math.max(0, Math.floor(y * scenario.zones.length)))]

const same = (a, b) => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0])

export function grade(scenario, placed, links) {
  const part = (id) => scenario.parts.find((p) => p.id === id)
  const zoneName = (id) => scenario.zones.find((z) => z.id === id).name
  const problems = []
  const right = []
  for (const p of scenario.parts) {
    const at = placed[p.id]
    if (!p.zone) {
      if (at) problems.push({ id: p.id, title: `Remove ${p.name}`, text: p.whyNot })
    } else if (!at) {
      problems.push({ id: null, title: `Add ${p.name}`, text: p.why })
    } else if (zoneAt(scenario, at.y).id !== p.zone) {
      problems.push({ id: p.id, title: `Move ${p.name} to ${zoneName(p.zone)}`, text: p.why })
    } else {
      right.push({ id: p.id, title: p.name, text: p.why })
    }
  }
  for (const [a, b, why] of scenario.links) {
    if (placed[a] && placed[b] && !links.some((l) => same(l, [a, b])))
      problems.push({ id: a, title: `Connect ${part(a).name} and ${part(b).name}`, text: why })
  }
  for (const l of links) {
    if (part(l[0]).zone && part(l[1]).zone && !scenario.links.some((s) => same(s, l)))
      problems.push({ id: l[0], title: `Remove the link between ${part(l[0]).name} and ${part(l[1]).name}`, text: 'This design does not need that connection.' })
  }
  return { pass: problems.length === 0, problems, right }
}

// A working layout, used by "Show a working design" and by the tests
export function solve(scenario) {
  const placed = {}
  scenario.zones.forEach((z, row) => {
    const inZone = scenario.parts.filter((p) => p.zone === z.id)
    inZone.forEach((p, i) => {
      placed[p.id] = { x: (i + 1) / (inZone.length + 1), y: (row + 0.58) / scenario.zones.length }
    })
  })
  return { placed, links: scenario.links.map(([a, b]) => [a, b]) }
}
