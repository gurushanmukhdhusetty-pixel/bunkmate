import type { DB, Doc, Role } from '../data/types'

/** Hierarchy from the M-OS pitch. Lower rank = more authority. */
export const ROLES: { role: Role; user: string; rank: number; desc: string }[] = [
  { role: 'C-Suite', user: 'e1', rank: 0, desc: 'Master read/write across the system' },
  { role: 'Management', user: 'e2', rank: 1, desc: 'Operations, dashboards, reports, workforce' },
  { role: 'Manager', user: 'e4', rank: 2, desc: 'Project assignment, timelines, scheduling' },
  { role: 'Developer', user: 'e5', rank: 3, desc: 'Development tasks and docs only' },
  { role: 'Intern', user: 'e21', rank: 4, desc: 'Assigned task board and templates' },
  { role: 'Partner', user: 'x1', rank: 5, desc: 'Sandboxed brand and partner workspace' },
  { role: 'Client', user: 'x2', rank: 6, desc: 'Client project milestones only' },
]

export const ROLE_USER = Object.fromEntries(ROLES.map(r => [r.role, r.user])) as Record<Role, string>
export const rankOf = (role: Role) => ROLES.find(r => r.role === role)?.rank ?? 9
export const isLead = (role: Role) => rankOf(role) <= 2

/** External (non-employee) demo users. */
export const EXTERNAL: Record<string, { name: string; title: string; client?: string }> = {
  x1: { name: 'Vivek Arora', title: 'Creative Partner (Affiliate)' },
  x2: { name: 'Rohan Kapoor', title: 'Client, Northwind Retail', client: 'Northwind Retail' },
}

/** Which sidebar pages each level can open. */
const ALL = ['dashboard', 'projects', 'meetings', 'decisions', 'inbox', 'organisation', 'hr', 'crm', 'finance', 'resources', 'documents', 'automation', 'it', 'analytics']
export const PAGE_ACCESS: Record<Role, string[]> = {
  'C-Suite': ALL,
  Management: ALL.filter(p => p !== 'it'),
  Manager: ['dashboard', 'projects', 'meetings', 'decisions', 'inbox', 'organisation', 'hr', 'resources', 'documents', 'analytics'],
  Developer: ['dashboard', 'projects', 'meetings', 'decisions', 'inbox', 'documents'],
  Intern: ['dashboard', 'projects', 'meetings', 'decisions', 'inbox', 'documents'],
  Partner: ['dashboard', 'inbox', 'documents'],
  Client: ['dashboard', 'projects', 'meetings'],
}
export const canOpen = (role: Role, page: string) => PAGE_ACCESS[role].includes(page)

/** Rank of an employee, derived from the org: C-Suite, Management, dept heads, staff, interns. */
export function empRank(db: DB, id: string) {
  if (id.startsWith('x')) return 5
  const e = db.employees.find(x => x.id === id)
  if (!e) return 3
  if (e.deptId === 'lead') return 0
  if (e.title === 'Chief Manager') return 1
  if (/intern/i.test(e.title)) return 4
  if (db.departments.some(d => d.headId === id) || db.employees.some(x => x.managerId === id)) return 2
  return 3
}
export const RANK_LABEL = ['C-Suite', 'Management', 'Manager', 'Developer', 'Intern', 'Partner']

/** Top-down assignment: C-Suite and Management assign anyone; others only at or below their own level. */
export function assignError(db: DB, role: Role, me: string, assigneeId: string): string | null {
  const r = rankOf(role)
  if (r <= 1 || assigneeId === me) return null
  if (r >= 5) return `${role}s cannot assign internal tasks.`
  const target = empRank(db, assigneeId)
  if (target < r) return `Up-assignment blocked: a ${role} cannot assign work to a ${RANK_LABEL[target]}. Ask a manager or C-Suite to authorise it.`
  return null
}

const CLEAR_RANK = { All: 9, Leads: 2, 'C-Suite': 0 }
export function activeGrant(db: DB, docId: string, user: string) {
  const now = new Date().toISOString()
  return db.grants.find(g => g.docId === docId && g.userId === user && !g.revoked && (g.until === null || g.until > now))
}
export function canReadDoc(db: DB, role: Role, me: string, doc: Doc) {
  const need = CLEAR_RANK[doc.clearance ?? 'All']
  if (role === 'Partner' && !['Template', 'Guide'].includes(doc.type) && doc.clearance !== 'All') return !!activeGrant(db, doc.id, me)
  return rankOf(role) <= need || !!activeGrant(db, doc.id, me)
}

export const DURATIONS: { value: string; label: string; ms: number | null }[] = [
  { value: '1h', label: '1 hour', ms: 3600000 },
  { value: '1d', label: '1 day', ms: 86400000 },
  { value: '7d', label: '7 days', ms: 7 * 86400000 },
  { value: 'perm', label: 'Permanent', ms: null },
]
