import { casesFor } from './score.js'

export default function HowTo({ cert, base }) {
  const first = casesFor(cert.slug)[0]
  const top = [...cert.domains].sort((a, b) => b.weight - a.weight)[0]
  const traps = cert.domains.some((d) => d.tabs.includes('architecture-trap'))
  const steps = [
    ['Start with a case', 'Read what the business needs. Drag services onto the canvas, or select a service and then a layer. Some services do not belong.'],
    ['Connect the services', 'Drag the orange dot on one service to another. You can also select a service and choose Connect. Arrow keys move a selected service, and Delete removes it.'],
    ['Check your design', 'You get a reason for every part, right or wrong. Fix it and check again, or open a working design to compare.'],
    ['Open a domain', `The percentage beside each one is its study weight. ${top.title} carries the most for ${cert.examCode}.`],
    ['Learn, then recall', 'Use the Concept Map to learn each service. Then turn the Flash Cards. Cards you know come back after one, three and seven days.'],
    ['Test yourself', `Scenario Q's feed your score.${traps ? ' Architecture Trap shows a design with a flaw to find.' : ''} The Lab Guide takes you into the AWS console, so check its cost note first.`],
    ['Watch your scores', 'The Score Dashboard shows each domain. Aim for 80% or more in all of them before you book the exam.'],
  ]
  return (
    <div className="page page--read">
      <h1>How to Use</h1>
      <p className="lede">Seven steps, in the order that works best the first time.</p>
      <ol className="howto">{steps.map(([t, d]) => <li key={t}><b>{t}</b><p>{d}</p></li>)}</ol>
      <a className="btn primary" href={`${base}/case/${first.id}`}>Open the first case</a>
    </div>
  )
}
