import type { DB, Project } from '../data/types'
import { daysFrom, parseDate, today } from './utils'

export type Health = 'On track' | 'At risk' | 'Off track'

/** Compare actual progress (tasks done) with expected progress (time elapsed). */
export function projectHealth(db: DB, p: Project): { health: Health; progress: number; expected: number; overdue: number } {
  const ts = db.tasks.filter(t => t.projectId === p.id)
  const done = ts.filter(t => t.status === 'Done').length
  const progress = ts.length ? done / ts.length : 0
  const span = Math.max(1, (parseDate(p.due).getTime() - parseDate(p.start).getTime()) / 86400000)
  const expected = Math.min(1, Math.max(0, (parseDate(today()).getTime() - parseDate(p.start).getTime()) / 86400000 / span))
  const overdue = ts.filter(t => t.status !== 'Done' && daysFrom(t.due) < 0).length
  let health: Health = 'On track'
  const gap = expected - progress
  if (p.status !== 'Live' && p.status !== 'On hold') {
    if (gap > 0.45 || daysFrom(p.due) < 0) health = 'Off track'
    else if (gap > 0.2 || overdue > 0) health = 'At risk'
  }
  return { health, progress: Math.round(progress * 100), expected: Math.round(expected * 100), overdue }
}

export const healthClass = (h: Health) => (h === 'On track' ? 'h-on' : h === 'At risk' ? 'h-risk' : 'h-off')
