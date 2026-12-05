import type { Decision } from '../data/types'

/** Tamper-evident seal: a hash of the fields that define the decided record. */
export function sealOf(x: Decision) {
  const body = JSON.stringify([x.id, x.title, x.context, x.options, x.votes, x.outcome, x.rationale, x.decidedBy, x.decidedAt])
  let h = 5381
  for (let i = 0; i < body.length; i++) h = ((h << 5) + h + body.charCodeAt(i)) >>> 0
  let h2 = 52711
  for (let i = body.length - 1; i >= 0; i--) h2 = ((h2 << 5) + h2 + body.charCodeAt(i)) >>> 0
  return (h.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).toUpperCase()
}
export const verified = (x: Decision) => !!x.seal && x.seal === sealOf(x)

export function tally(x: Decision) {
  const counts = x.options.map(o => ({ option: o, votes: Object.entries(x.votes).filter(([, v]) => v === o).map(([u]) => u) }))
  const cast = Object.keys(x.votes).length
  const leader = [...counts].sort((a, b) => b.votes.length - a.votes.length)[0]
  const tie = counts.filter(c => c.votes.length === leader?.votes.length).length > 1
  return { counts, cast, leader: tie ? undefined : leader?.option, turnout: x.voters.length ? Math.round((cast / x.voters.length) * 100) : 0 }
}
