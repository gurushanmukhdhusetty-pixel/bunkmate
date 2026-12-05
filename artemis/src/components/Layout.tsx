import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  Scale,
  LayoutDashboard, FolderKanban, CalendarDays, Inbox, Network, Users, Handshake, Wallet, DoorOpen, FileText,
  Workflow, MonitorCog, BarChart3, Search, Bell, Plus, ChevronDown, RotateCcw, CheckCircle2, AlertTriangle, Info, XCircle,
  X, Menu as MenuIcon, CheckSquare, UserPlus, Receipt, Target, PlaneTakeoff, FilePlus2, Lock,
} from 'lucide-react'
import { isLead, canOpen, ROLES, EXTERNAL } from '../lib/access'
import { useDB, useLookup } from '../store'
import type { Role } from '../data/types'
import { navigate } from '../lib/router'
import { Avatar, Dropdown, Confirm } from './ui'
import { Logo } from './Logo'
import { relDay, timeAgo } from '../lib/utils'

export const NAV: { group: string; items: { id: string; label: string; icon: ReactNode }[] }[] = [
  { group: 'Workspace', items: [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
    { id: 'projects', label: 'Projects', icon: <FolderKanban size={16} /> },
    { id: 'meetings', label: 'Meetings', icon: <CalendarDays size={16} /> },
    { id: 'decisions', label: 'Decision Ledger', icon: <Scale size={16} /> },
    { id: 'inbox', label: 'Inbox & Approvals', icon: <Inbox size={16} /> },
  ] },
  { group: 'People', items: [
    { id: 'organisation', label: 'Organisation', icon: <Network size={16} /> },
    { id: 'hr', label: 'HR & ATS', icon: <Users size={16} /> },
  ] },
  { group: 'Business', items: [
    { id: 'crm', label: 'Client Codex', icon: <Handshake size={16} /> },
    { id: 'finance', label: 'Finance', icon: <Wallet size={16} /> },
  ] },
  { group: 'Operations', items: [
    { id: 'resources', label: 'Resources', icon: <DoorOpen size={16} /> },
    { id: 'documents', label: 'Documents', icon: <FileText size={16} /> },
    { id: 'automation', label: 'Automation', icon: <Workflow size={16} /> },
    { id: 'it', label: 'IT Admin', icon: <MonitorCog size={16} /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={16} /> },
  ] },
]

export function Layout({ page, children }: { page: string; children: ReactNode }) {
  const { db, role } = useDB()
  const [mobileNav, setMobileNav] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const { reset } = useDB()
  const pendingApprovals = db.approvals.filter(a => a.status === 'Pending').length
  const badge: Record<string, number> = { inbox: !isLead(role) ? 0 : pendingApprovals }

  useEffect(() => { setMobileNav(false) }, [page])

  return (
    <div className={`app ${mobileNav ? 'nav-open' : ''}`}>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-logo"><Logo size={34} /></span>
          <div>
            <div className="brand-name">M-OS</div>
            <div className="brand-sub">Morphius Unified OS</div>
          </div>
        </div>
        <nav className="nav">
          {NAV.filter(g => g.items.some(it => canOpen(role, it.id))).map(g => (
            <div key={g.group} className="nav-group">
              <div className="nav-group-label">{g.group}</div>
              {g.items.filter(it => canOpen(role, it.id)).map(it => (
                <a key={it.id} href={`#/${it.id}`} className={`nav-item ${page === it.id ? 'active' : ''}`}>
                  {it.icon}<span>{it.label}</span>
                  {badge[it.id] ? <span className="nav-badge">{badge[it.id]}</span> : null}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="access-note"><Lock size={12} /> {NAV.flatMap(g => g.items).filter(i => !canOpen(role, i.id)).length} modules hidden for {role}</div>
          <button className="btn btn-sm btn-ghost w-full" onClick={() => setConfirmReset(true)}><RotateCcw size={14} /> Reset demo data</button>
        </div>
      </aside>
      <div className="scrim" onClick={() => setMobileNav(false)} />
      <div className="main">
        <Topbar onMenu={() => setMobileNav(true)} />
        <main className="content">{children}</main>
      </div>
      <Toasts />
      <Confirm open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset demo data?" label="Reset"
        text="All changes made in this browser (tasks, meetings, messages, approvals…) will be replaced with the original demo data." onConfirm={reset} />
    </div>
  )
}


function Topbar({ onMenu }: { onMenu: () => void }) {
  const { role, setRole, me, notifications, markAllRead, clearNotifications } = useDB()
  const L = useLookup()
  const unread = notifications.filter(n => !n.read).length
  const meEmp = L.emp(me) ?? EXTERNAL[me]

  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open navigation"><MenuIcon size={18} /></button>
      <GlobalSearch />
      <div className="topbar-right">
        <Dropdown width={200} trigger={(_o, t) => (
          <button className="btn btn-primary btn-sm" onClick={t}><Plus size={14} /> New <ChevronDown size={14} /></button>
        )}>
          {close => (
            <div className="menu-list">
              {[
                { l: 'Task', i: <CheckSquare size={14} />, to: '#/projects?new=task' },
                { l: 'Meeting', i: <CalendarDays size={14} />, to: '#/meetings?new=1' },
                { l: 'Leave request', i: <PlaneTakeoff size={14} />, to: '#/hr?tab=leave&new=leave' },
                { l: 'Expense', i: <Receipt size={14} />, to: '#/finance?tab=expenses&new=expense' },
                { l: 'Lead', i: <Target size={14} />, to: '#/crm?new=lead' },
                { l: 'Candidate', i: <UserPlus size={14} />, to: '#/hr?tab=ats&new=candidate' },
                { l: 'Document', i: <FilePlus2 size={14} />, to: '#/documents?new=doc' },
              ].map(x => (
                <button key={x.l} className="menu-item" onClick={() => { close(); navigate(x.to) }}>{x.i}{x.l}</button>
              ))}
            </div>
          )}
        </Dropdown>

        <Dropdown width={360} trigger={(open, t) => (
          <button className={`icon-btn bell ${open ? 'on' : ''}`} onClick={() => { t(); }} aria-label="Notifications">
            <Bell size={18} />{unread > 0 && <span className="bell-dot">{unread > 9 ? '9+' : unread}</span>}
          </button>
        )}>
          {close => (
            <div className="notif">
              <div className="notif-head">
                <b>Notifications</b>
                <div className="row gap-8">
                  <button className="link" onClick={markAllRead}>Mark all read</button>
                  <button className="link" onClick={clearNotifications}>Clear</button>
                </div>
              </div>
              <div className="notif-list">
                {notifications.length === 0 && <div className="muted small" style={{ padding: 24, textAlign: 'center' }}>You're all caught up.</div>}
                {notifications.map(n => (
                  <button key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`} onClick={() => { if (n.href) { navigate(n.href); close() } }}>
                    <span className={`notif-icon k-${n.kind}`}>{kindIcon(n.kind)}</span>
                    <span className="notif-text">
                      <span>{n.text}</span>
                      <span className="muted small">{timeAgo(n.at)}{n.to ? ` · for ${L.empName(n.to)}` : ''}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </Dropdown>

        <Dropdown width={330} trigger={(_o, t) => (
          <button className="role-btn" onClick={t}>
            <Avatar name={meEmp?.name ?? role} size={26} />
            <span className="role-meta"><span className="role-name">{meEmp?.name}</span><span className="role-role">{role}</span></span>
            <ChevronDown size={14} />
          </button>
        )}>
          {close => (
            <div className="menu-list">
              <div className="menu-label">Access level (demo)</div>
              {ROLES.map(({ role: r, user, desc }) => {
                const e = L.emp(user) ?? EXTERNAL[user]
                return (
                  <button key={r} className={`menu-item ${r === role ? 'on' : ''}`} onClick={() => { setRole(r as Role); close(); navigate('#/dashboard') }}>
                    <Avatar name={e?.name ?? r} size={22} />
                    <span className="col"><span><b>{r}</b> · {e?.name}</span><span className="muted small">{desc}</span></span>
                  </button>
                )
              })}
            </div>
          )}
        </Dropdown>
      </div>
    </header>
  )
}

const kindIcon = (k: string) => k === 'success' ? <CheckCircle2 size={14} /> : k === 'warn' ? <AlertTriangle size={14} /> : k === 'error' ? <XCircle size={14} /> : <Info size={14} />

function GlobalSearch() {
  const { db } = useDB()
  const L = useLookup()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [sel, setSel] = useState(0)
  const ref = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !(e.target as HTMLElement).matches('input,textarea,select'))) {
        e.preventDefault(); ref.current?.focus()
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 2) return []
    const out: { type: string; label: string; sub: string; to: string }[] = []
    const m = (x: string) => x.toLowerCase().includes(s)
    db.tasks.filter(t => m(t.title)).forEach(t => out.push({ type: 'Task', label: t.title, sub: `${L.empName(t.assigneeId)} · ${t.status}`, to: '#/projects?task=' + t.id }))
    db.projects.filter(p => m(p.name) || m(p.client)).forEach(p => out.push({ type: 'Project', label: p.name, sub: p.client, to: '#/projects?project=' + p.id }))
    db.meetings.filter(x => m(x.title)).forEach(x => out.push({ type: 'Meeting', label: x.title, sub: `${relDay(x.date)} · ${x.start}–${x.end}`, to: '#/meetings/' + x.id }))
    db.employees.filter(e => m(e.name) || m(e.title)).forEach(e => out.push({ type: 'Person', label: e.name, sub: e.title, to: '#/organisation?emp=' + e.id }))
    db.docs.filter(x => m(x.title)).forEach(x => out.push({ type: 'Document', label: x.title, sub: `${x.type} · v${x.version}`, to: '#/documents?doc=' + x.id }))
    db.leads.filter(x => m(x.company) || m(x.contact)).forEach(x => out.push({ type: 'Lead', label: x.company, sub: x.stage, to: '#/crm?lead=' + x.id }))
    db.candidates.filter(x => m(x.name) || m(x.role)).forEach(x => out.push({ type: 'Candidate', label: x.name, sub: `${x.role} · ${x.stage}`, to: '#/hr?tab=ats&candidate=' + x.id }))
    db.rooms.filter(x => x.id !== 'r0' && m(x.name)).forEach(x => out.push({ type: 'Room', label: x.name, sub: `Seats ${x.capacity} · ${x.floor}`, to: '#/resources' }))
    return out.slice(0, 12)
  }, [q, db, L])

  const go = (to: string) => { navigate(to); setQ(''); setOpen(false); ref.current?.blur() }

  return (
    <div className="gsearch">
      <Search size={15} className="gsearch-icon" />
      <input ref={ref} value={q} placeholder="Search tasks, meetings, people, docs…" onChange={e => { setQ(e.target.value); setOpen(true); setSel(0) }}
        onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={e => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(results.length - 1, s + 1)) }
          if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(0, s - 1)) }
          if (e.key === 'Enter' && results[sel]) go(results[sel].to)
          if (e.key === 'Escape') { setQ(''); (e.target as HTMLInputElement).blur() }
        }} />
      {q ? <button className="gsearch-clear" onClick={() => setQ('')} aria-label="Clear"><X size={14} /></button> : <span className="kbd">Ctrl K</span>}
      {open && q.trim().length >= 2 && (
        <div className="gsearch-pop">
          {results.length === 0 && <div className="muted small" style={{ padding: 16 }}>No results for “{q}”</div>}
          {results.map((r, i) => (
            <button key={i} className={`gs-item ${i === sel ? 'on' : ''}`} onMouseEnter={() => setSel(i)} onMouseDown={e => { e.preventDefault(); go(r.to) }}>
              <span className="gs-type">{r.type}</span>
              <span className="gs-label">{r.label}</span>
              <span className="muted small gs-sub">{r.sub}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Toasts() {
  const { toasts, dismissToast } = useDB()
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className={`toast k-${t.kind}`}>
          <span className={`notif-icon k-${t.kind}`}>{kindIcon(t.kind)}</span>
          <span>{t.text}</span>
          <button className="icon-btn" onClick={() => dismissToast(t.id)} aria-label="Dismiss"><X size={14} /></button>
        </div>
      ))}
    </div>
  )
}
