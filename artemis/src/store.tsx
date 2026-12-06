import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Approval, Collection, DB, Expense, Leave, Meeting, Role, Task } from './data/types'
import { seed } from './data/seed'
import { clock, daysFrom, nowMin, toMin, today, uid } from './lib/utils'
import { DURATIONS, EXTERNAL, ROLE_USER } from './lib/access'

export type NotifKind = 'info' | 'success' | 'warn' | 'error'
export interface Notif { id: string; text: string; at: string; read: boolean; kind: NotifKind; to?: string; href?: string }
export interface LogEntry { id: string; key: string; text: string; at: string }
export interface Toast { id: string; text: string; kind: NotifKind }

interface Persisted {
  db: DB
  role: Role
  notifications: Notif[]
  log: LogEntry[]
  /** dedupe keys for daily scans, e.g. "remind:t2:2026-12-05" */
  fired: string[]
}

type Item<K extends Collection> = DB[K][number]

const KEY = 'mos-v2'

/** Fill in approvals that the seed implies (pending leaves / submitted expenses). */
function normalise(db: DB): DB {
  const approvals = [...db.approvals]
  const has = (kind: Approval['kind'], ref: string) => approvals.some(a => a.kind === kind && a.refId === ref)
  for (const l of db.leaves) {
    if (l.status === 'Pending' && !has('Leave', l.id)) {
      const emp = db.employees.find(e => e.id === l.employeeId)
      approvals.push({ id: 'ap-' + l.id, kind: 'Leave', title: `${l.type} leave: ${emp?.name ?? ''}`, requestedBy: l.employeeId, status: 'Pending', created: l.from <= today() ? l.from : today(), refId: l.id })
    }
  }
  for (const x of db.expenses) {
    if (x.status === 'Submitted' && !has('Expense', x.id)) {
      approvals.push({ id: 'ap-' + x.id, kind: 'Expense', title: x.description, requestedBy: x.submittedBy, amount: x.amount, status: 'Pending', created: x.date, refId: x.id })
    }
  }
  return { ...db, approvals, grants: db.grants ?? [], decisions: db.decisions ?? [] }
}

function fresh(): Persisted {
  const now = new Date().toISOString()
  return {
    db: normalise(seed()),
    role: 'C-Suite',
    notifications: [
      { id: 'n0', text: 'Welcome to M-OS. Demo data is loaded and saved in this browser.', at: now, read: false, kind: 'info' },
    ],
    log: [],
    fired: [],
  }
}

function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const p = JSON.parse(raw) as Persisted
      if (p && p.db && Array.isArray(p.db.employees) && Array.isArray(p.db.tasks)) {
        return { ...fresh(), ...p }
      }
    }
  } catch {
    /* corrupted or unavailable storage: fall back to seed */
  }
  return fresh()
}

export interface Store {
  db: DB
  role: Role
  setRole: (r: Role) => void
  me: string
  add: <K extends Collection>(coll: K, item: Item<K>) => void
  update: <K extends Collection>(coll: K, id: string, patch: Partial<Item<K>>) => void
  remove: <K extends Collection>(coll: K, id: string) => void
  reset: () => void
  notify: (text: string, kind?: NotifKind, opts?: { to?: string; href?: string; silent?: boolean }) => void
  toast: (text: string, kind?: NotifKind) => void
  toasts: Toast[]
  dismissToast: (id: string) => void
  notifications: Notif[]
  markAllRead: () => void
  clearNotifications: () => void
  log: LogEntry[]
  isOn: (key: string) => boolean
  runAutomation: (key: string, text: string) => boolean
  // composite workflows
  submitLeave: (l: Leave) => void
  setLeaveStatus: (id: string, status: Leave['status']) => void
  submitExpense: (x: Expense) => void
  setExpenseStatus: (id: string, status: Expense['status']) => void
  decideApproval: (id: string, status: 'Approved' | 'Rejected') => void
  requestAccess: (docId: string, duration: string, reason: string) => void
  revokeGrant: (id: string) => void
  completeMeeting: (id: string) => void
  convertAction: (meetingId: string, actionId: string) => void
  taskTouched: (t: Task) => void
  scan: (force?: boolean) => number
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(load)
  const [toasts, setToasts] = useState<Toast[]>([])
  const ref = useRef(state)
  ref.current = state

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage full or blocked: keep running in memory */
    }
  }, [state])

  const setDB = useCallback((fn: (db: DB) => DB) => setState(s => ({ ...s, db: fn(s.db) })), [])

  const add = useCallback(<K extends Collection>(coll: K, item: Item<K>) => {
    setDB(db => ({ ...db, [coll]: [...(db[coll] as Item<K>[]), item] }))
  }, [setDB])

  const update = useCallback(<K extends Collection>(coll: K, id: string, patch: Partial<Item<K>>) => {
    let p = patch as Record<string, unknown>
    if (coll === 'tasks' && 'status' in p) p = { ...p, doneAt: p.status === 'Done' ? today() : undefined }
    setDB(db => ({ ...db, [coll]: (db[coll] as Item<K>[]).map(x => {
      if ((x as { id: string }).id !== id) return x
      if (coll === 'tasks' && 'status' in p && (x as unknown as Task).status === 'Done' && p.status === 'Done') return { ...x, ...p, doneAt: (x as unknown as Task).doneAt }
      return { ...x, ...p }
    }) }))
  }, [setDB])

  const remove = useCallback(<K extends Collection>(coll: K, id: string) => {
    setDB(db => ({ ...db, [coll]: (db[coll] as Item<K>[]).filter(x => (x as { id: string }).id !== id) }))
  }, [setDB])

  const dismissToast = useCallback((id: string) => setToasts(t => t.filter(x => x.id !== id)), [])

  const toast = useCallback((text: string, kind: NotifKind = 'success') => {
    const id = uid('t')
    setToasts(t => [...t.slice(-3), { id, text, kind }])
    setTimeout(() => dismissToast(id), 3600)
  }, [dismissToast])

  const notify = useCallback<Store['notify']>((text, kind = 'info', opts = {}) => {
    const n: Notif = { id: uid('n'), text, at: new Date().toISOString(), read: false, kind, to: opts.to, href: opts.href }
    setState(s => ({ ...s, notifications: [n, ...s.notifications].slice(0, 60) }))
    if (!opts.silent) toast(text, kind)
  }, [toast])

  const isOn = useCallback((key: string) => !!ref.current.db.automations.find(a => a.key === key)?.enabled, [])

  const runAutomation = useCallback((key: string, text: string) => {
    if (!isOn(key)) return false
    setState(s => ({
      ...s,
      db: { ...s.db, automations: s.db.automations.map(a => (a.key === key ? { ...a, runs: a.runs + 1 } : a)) },
      log: [{ id: uid('lg'), key, text, at: new Date().toISOString() }, ...s.log].slice(0, 200),
    }))
    return true
  }, [isOn])

  const name = (id: string) => ref.current.db.employees.find(e => e.id === id)?.name ?? EXTERNAL[id]?.name ?? 'Unknown'
  const nameRef = useRef(name)
  nameRef.current = name

  const submitLeave = useCallback((l: Leave) => {
    add('leaves', l)
    const who = nameRef.current(l.employeeId)
    if (runAutomation('leave', `Routed ${l.type.toLowerCase()} leave for ${who} to Approvals`)) {
      add('approvals', { id: uid('ap'), kind: 'Leave', title: `${l.type} leave: ${who}`, requestedBy: l.employeeId, status: 'Pending', created: today(), refId: l.id })
      notify(`Leave request from ${who} sent for approval`, 'info', { href: '#/inbox?tab=approvals' })
    } else toast('Leave request submitted')
  }, [add, runAutomation, notify, toast])

  const submitExpense = useCallback((x: Expense) => {
    add('expenses', x)
    if (runAutomation('expense', `Routed expense "${x.description}" to Finance for approval`)) {
      add('approvals', { id: uid('ap'), kind: 'Expense', title: x.description, requestedBy: x.submittedBy, amount: x.amount, status: 'Pending', created: today(), refId: x.id })
      notify(`Expense "${x.description}" routed to Approvals`, 'info', { href: '#/inbox?tab=approvals' })
    } else toast('Expense submitted')
  }, [add, runAutomation, notify, toast])

  const closeApprovalFor = useCallback((kind: Approval['kind'], refId: string, status: Approval['status']) => {
    setDB(db => ({ ...db, approvals: db.approvals.map(a => (a.kind === kind && a.refId === refId && a.status === 'Pending' ? { ...a, status } : a)) }))
  }, [setDB])

  const setLeaveStatus = useCallback((id: string, status: Leave['status']) => {
    update('leaves', id, { status })
    if (status !== 'Pending') closeApprovalFor('Leave', id, status)
    const l = ref.current.db.leaves.find(x => x.id === id)
    if (l) notify(`Leave for ${nameRef.current(l.employeeId)} ${status.toLowerCase()}`, status === 'Approved' ? 'success' : 'warn', { to: l.employeeId })
  }, [update, closeApprovalFor, notify])

  const setExpenseStatus = useCallback((id: string, status: Expense['status']) => {
    update('expenses', id, { status })
    if (status === 'Approved' || status === 'Rejected') closeApprovalFor('Expense', id, status)
    if (status === 'Paid') closeApprovalFor('Expense', id, 'Approved')
    const x = ref.current.db.expenses.find(e => e.id === id)
    if (x) toast(`"${x.description}" marked ${status.toLowerCase()}`, status === 'Rejected' ? 'warn' : 'success')
  }, [update, closeApprovalFor, toast])

  const decideApproval = useCallback((id: string, status: 'Approved' | 'Rejected') => {
    const ap = ref.current.db.approvals.find(a => a.id === id)
    if (!ap) return
    const by = ROLE_USER[ref.current.role]
    update('approvals', id, { status, decidedBy: by, decidedAt: new Date().toISOString() })
    if (ap.kind === 'Access' && ap.refId && status === 'Approved' && ref.current.db.docs.some(d => d.id === ap.refId)) {
      const ms = DURATIONS.find(x => x.value === ap.duration)?.ms
      add('grants', { id: uid('g'), docId: ap.refId, userId: ap.requestedBy, until: ms === undefined || ms === null ? null : new Date(Date.now() + ms).toISOString(), approvedBy: by, at: new Date().toISOString() })
    }
    if (ap.kind === 'Leave' && ap.refId) update('leaves', ap.refId, { status })
    if (ap.kind === 'Expense' && ap.refId) update('expenses', ap.refId, { status })
    notify(`${status}: ${ap.title}`, status === 'Approved' ? 'success' : 'warn', { to: ap.requestedBy })
  }, [update, notify, add])

  const requestAccess = useCallback((docId: string, duration: string, reason: string) => {
    const db = ref.current.db
    const who = ROLE_USER[ref.current.role]
    const doc = db.docs.find(d => d.id === docId)
    if (!doc) return
    const dur = DURATIONS.find(x => x.value === duration)?.label ?? duration
    add('approvals', { id: uid('ap'), kind: 'Access', title: `File access: ${doc.title} (${dur})`, requestedBy: who, status: 'Pending', created: today(), refId: docId, duration, reason })
    notify(`Access request: ${nameRef.current(who)} wants "${doc.title}" for ${dur.toLowerCase()}. Managers and C-Suite alerted`, 'info', { to: 'e2', href: '#/inbox?tab=approvals' })
  }, [add, notify])

  const revokeGrant = useCallback((id: string) => {
    update('grants', id, { revoked: true })
    toast('Access revoked', 'info')
  }, [update, toast])

  const projectFor = (m: Meeting) => {
    const db = ref.current.db
    const dept = db.employees.find(e => e.id === m.organiserId)?.deptId
    return (db.projects.find(p => p.deptId === dept && p.status !== 'Live') ?? db.projects[0])?.id ?? ''
  }
  const projectForRef = useRef(projectFor)
  projectForRef.current = projectFor

  const actionTask = (m: Meeting, a: Meeting['actions'][number]): Task => ({
    id: uid('t'), title: a.text, projectId: projectForRef.current(m), assigneeId: a.ownerId, status: 'To do',
    priority: 'Medium', due: a.due, created: today(), source: `Meeting: ${m.title}`, notes: `Action item from "${m.title}" on ${m.date}.`,
  })

  const convertAction = useCallback((meetingId: string, actionId: string) => {
    const m = ref.current.db.meetings.find(x => x.id === meetingId)
    const a = m?.actions.find(x => x.id === actionId)
    if (!m || !a || a.taskId) return
    const t = actionTask(m, a)
    add('tasks', t)
    update('meetings', m.id, { actions: m.actions.map(x => (x.id === a.id ? { ...x, taskId: t.id } : x)) })
    notify(`Task created for ${nameRef.current(a.ownerId)}: ${a.text}`, 'success', { to: a.ownerId, href: '#/projects?task=' + t.id })
  }, [add, update, notify])

  const completeMeeting = useCallback((id: string) => {
    const m = ref.current.db.meetings.find(x => x.id === id)
    if (!m) return
    const pending = m.actions.filter(a => !a.taskId && a.text.trim())
    if (pending.length && isOn('actions')) {
      const created = pending.map(a => ({ a, t: actionTask(m, a) }))
      created.forEach(c => add('tasks', c.t))
      update('meetings', id, {
        status: 'Completed',
        actions: m.actions.map(a => {
          const c = created.find(x => x.a.id === a.id)
          return c ? { ...a, taskId: c.t.id } : a
        }),
      })
      runAutomation('actions', `Created ${created.length} task${created.length > 1 ? 's' : ''} from "${m.title}"`)
      notify(`Meeting completed. ${created.length} action item${created.length > 1 ? 's' : ''} converted to tasks`, 'success', { href: '#/projects' })
    } else {
      update('meetings', id, { status: 'Completed' })
      toast(pending.length ? 'Meeting completed. Action-item automation is off' : 'Meeting marked complete')
    }
  }, [add, update, isOn, runAutomation, notify, toast])

  const fire = useCallback((key: string) => setState(s => ({ ...s, fired: [...s.fired.slice(-400), key] })), [])

  const taskTouched = useCallback((t: Task) => {
    if (t.status === 'Done') return
    const n = daysFrom(t.due)
    const k = `remind:${t.id}:${t.due}`
    if ((n === 0 || n === 1) && !ref.current.fired.includes(k)) {
      if (runAutomation('remind', `Reminded ${nameRef.current(t.assigneeId)}: "${t.title}" due ${n === 0 ? 'today' : 'tomorrow'}`)) {
        fire(k)
        notify(`Reminder to ${nameRef.current(t.assigneeId)}: "${t.title}" is due ${n === 0 ? 'today' : 'tomorrow'}`, 'info', { to: t.assigneeId, href: '#/projects?task=' + t.id })
      }
    }
  }, [runAutomation, fire, notify])

  /** Scan tasks & meetings for time-based rules. Returns number of rule runs. */
  const scan = useCallback((force = false) => {
    const s = ref.current
    const db = s.db
    const day = today()
    let count = 0
    const newKeys: string[] = []
    const seen = (k: string) => !force && (s.fired.includes(k) || newKeys.includes(k))
    const cm = db.employees.find(e => e.id === ROLE_USER['Management'])
    const open = db.tasks.filter(t => t.status !== 'Done')

    const dueSoon = open.filter(t => { const n = daysFrom(t.due); return n === 0 || n === 1 })
    const remindKeys = dueSoon.map(t => `remind:${t.id}:${t.due}`).filter(k => !seen(k))
    if (remindKeys.length && runAutomation('remind', `Sent ${remindKeys.length} deadline reminder${remindKeys.length > 1 ? 's' : ''} for tasks due within 24h`)) {
      dueSoon.filter(t => remindKeys.includes(`remind:${t.id}:${t.due}`)).forEach(t =>
        notify(`Reminder to ${nameRef.current(t.assigneeId)}: "${t.title}" is due ${daysFrom(t.due) === 0 ? 'today' : 'tomorrow'}`, 'info', { to: t.assigneeId, href: '#/projects?task=' + t.id, silent: true }))
      newKeys.push(...remindKeys); count++
    }

    const overdue = open.filter(t => daysFrom(t.due) < 0)
    const escKeys = overdue.map(t => `escalate:${t.id}:${day}`).filter(k => !seen(k))
    if (escKeys.length && runAutomation('escalate', `Escalated ${escKeys.length} overdue task${escKeys.length > 1 ? 's' : ''} to ${cm?.name ?? 'Management'}`)) {
      notify(`Escalation to ${cm?.name ?? 'Management'}: ${escKeys.length} task${escKeys.length > 1 ? 's are' : ' is'} overdue (${overdue.slice(0, 3).map(t => `"${t.title}"`).join(', ')}${overdue.length > 3 ? '…' : ''})`, 'warn', { to: cm?.id, href: '#/projects?view=list&filter=overdue', silent: true })
      newKeys.push(...escKeys); count++
    }

    const nm = nowMin()
    const soon = db.meetings.filter(m => m.status === 'Scheduled' && m.date === day && toMin(m.start) >= nm && toMin(m.start) - nm <= 60)
    soon.forEach(m => {
      const k = `meetingRemind:${m.id}:${day}`
      if (seen(k)) return
      if (runAutomation('meetingRemind', `Reminded ${m.attendees.length} attendees: "${m.title}" at ${m.start}`)) {
        notify(`Starting soon (${m.start}): ${m.title}`, 'info', { href: '#/meetings/' + m.id, silent: true })
        newKeys.push(k); count++
      }
    })

    const nowIso = new Date().toISOString()
    db.grants.filter(g => !g.revoked && g.until && g.until <= nowIso).forEach(g => {
      const k = `revoke:${g.id}`
      if (s.fired.includes(k) || newKeys.includes(k)) return
      const doc = db.docs.find(d => d.id === g.docId)
      if (runAutomation('revoke', `Revoked ${nameRef.current(g.userId)}'s access to "${doc?.title ?? 'file'}" (time limit expired)`)) {
        notify(`Access expired and revoked: ${nameRef.current(g.userId)} → "${doc?.title ?? 'file'}"`, 'warn', { silent: true, href: '#/documents?tab=audit' })
        newKeys.push(k); count++
      }
    })

    if (force && isOn('weekly')) {
      const done = db.tasks.filter(t => t.status === 'Done').length
      if (runAutomation('weekly', `KPI summary sent to CEO at ${clock(new Date().toISOString())}`)) {
        notify(`Weekly CEO report: ${done}/${db.tasks.length} tasks done, ${overdue.length} overdue, ${db.meetings.filter(m => m.status === 'Scheduled').length} meetings scheduled`, 'info', { to: 'e1', silent: true })
        count++
      }
    }
    if (newKeys.length) setState(st => ({ ...st, fired: [...st.fired.slice(-400), ...newKeys] }))
    return count
  }, [runAutomation, notify, isOn])

  // Run time-based rules once on load, then every 5 minutes.
  const scanned = useRef(false)
  useEffect(() => {
    if (scanned.current) return
    scanned.current = true
    const t0 = setTimeout(() => scan(), 800)
    const iv = setInterval(() => scan(), 5 * 60 * 1000)
    return () => { clearTimeout(t0); clearInterval(iv); scanned.current = false }
  }, [scan])

  const reset = useCallback(() => {
    const f = fresh()
    setState(s => ({ ...f, role: s.role }))
    setToasts([])
    try { localStorage.removeItem(KEY) } catch { /* ignore */ }
    toast('Demo data reset to the original seed', 'info')
    setTimeout(() => scan(), 300)
  }, [toast, scan])

  const value = useMemo<Store>(() => ({
    db: state.db,
    role: state.role,
    setRole: (role: Role) => setState(s => ({ ...s, role })),
    me: ROLE_USER[state.role],
    add, update, remove, reset, notify, toast, toasts, dismissToast,
    notifications: state.notifications,
    markAllRead: () => setState(s => ({ ...s, notifications: s.notifications.map(n => ({ ...n, read: true })) })),
    clearNotifications: () => setState(s => ({ ...s, notifications: [] })),
    log: state.log,
    isOn, runAutomation, submitLeave, setLeaveStatus, submitExpense, setExpenseStatus, decideApproval,
    completeMeeting, convertAction, taskTouched, scan, requestAccess, revokeGrant,
  }), [requestAccess, revokeGrant, state, add, update, remove, reset, notify, toast, toasts, dismissToast, isOn, runAutomation, submitLeave, setLeaveStatus, submitExpense, setExpenseStatus, decideApproval, completeMeeting, convertAction, taskTouched, scan])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useDB() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useDB must be used inside StoreProvider')
  return s
}

/** Small lookup helpers bound to the current DB. */
export function useLookup() {
  const { db } = useDB()
  return useMemo(() => {
    const emp = new Map(db.employees.map(e => [e.id, e]))
    const dept = new Map(db.departments.map(x => [x.id, x]))
    const proj = new Map(db.projects.map(x => [x.id, x]))
    const room = new Map(db.rooms.map(x => [x.id, x]))
    return {
      emp: (id?: string) => (id ? emp.get(id) : undefined),
      empName: (id?: string) => (id ? emp.get(id)?.name ?? EXTERNAL[id]?.name ?? 'Unknown' : 'Unassigned'),
      dept: (id?: string) => (id ? dept.get(id) : undefined),
      deptName: (id?: string) => (id ? dept.get(id)?.name ?? '—' : '—'),
      proj: (id?: string) => (id ? proj.get(id) : undefined),
      room: (id?: string) => (id ? room.get(id) : undefined),
      empOptions: db.employees.map(e => ({ value: e.id, label: e.name })),
      deptOptions: db.departments.map(x => ({ value: x.id, label: x.name })),
      projOptions: db.projects.map(x => ({ value: x.id, label: x.name })),
    }
  }, [db])
}
