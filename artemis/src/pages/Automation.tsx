import { useState } from 'react'
import { Workflow, Play, Zap, Pencil, Trash2, Plus, ArrowRight, Activity, Bell, AlertTriangle, ListChecks, Ban, CalendarClock, PlaneTakeoff, Receipt, Mail } from 'lucide-react'
import { useDB } from '../store'
import type { Automation as Rule } from '../data/types'
import { Card, Confirm, EmptyState, FormModal, PageHeader, StatCard } from '../components/ui'
import { clock, timeAgo, uid } from '../lib/utils'

const KEYS: Record<string, { label: string; icon: React.ReactNode; how: string; scan?: boolean }> = {
  remind: { label: 'Deadline reminder', icon: <Bell size={16} />, how: 'Runs on load, every 5 min, and when a task is saved with a due date within 24h.', scan: true },
  escalate: { label: 'Overdue escalation', icon: <AlertTriangle size={16} />, how: 'Daily scan: overdue tasks are escalated to the Chief Manager.', scan: true },
  actions: { label: 'Action items to tasks', icon: <ListChecks size={16} />, how: 'Fires when a meeting is marked complete.' },
  clash: { label: 'Room clash check', icon: <Ban size={16} />, how: 'Fires on every in-person or hybrid booking; blocks double-booking.' },
  meetingRemind: { label: 'Meeting reminder', icon: <CalendarClock size={16} />, how: 'Scan: meetings starting within 60 minutes notify attendees.', scan: true },
  leave: { label: 'Leave approval routing', icon: <PlaneTakeoff size={16} />, how: 'Fires on a new leave request; creates an item in Approvals.' },
  expense: { label: 'Expense approval', icon: <Receipt size={16} />, how: 'Fires on a new expense; creates an item in Approvals.' },
  weekly: { label: 'Weekly CEO report', icon: <Mail size={16} />, how: 'Run now to send a KPI summary notification to the CEO.', scan: true },
}

export default function Automation() {
  const { db, update, add, remove, log, scan, toast, isOn } = useDB()
  const [edit, setEdit] = useState<Partial<Rule> | null>(null)
  const [del, setDel] = useState<Rule | null>(null)
  const [filter, setFilter] = useState('')
  const enabled = db.automations.filter(a => a.enabled).length
  const totalRuns = db.automations.reduce((a, r) => a + r.runs, 0)
  const lastRun = (key: string) => log.find(l => l.key === key)
  const entries = log.filter(l => !filter || l.key === filter)

  const runNow = (r: Rule) => {
    if (!r.enabled) { toast('Turn the rule on first', 'warn'); return }
    if (r.key === 'weekly') { const n = scan(true); toast(n ? 'Weekly report sent' : 'Nothing to send', n ? 'success' : 'info'); return }
    const n = scan(true)
    toast(n ? `Scan complete: ${n} rule run${n > 1 ? 's' : ''}` : `${r.name}: nothing matched right now`, n ? 'success' : 'info')
  }

  return (
    <div className="page">
      <PageHeader icon={<Workflow size={18} />} title="Workflow automation" sub="Rules that run on real events in the workspace"
        actions={<>
          <button className="btn" onClick={() => { const n = scan(true); toast(n ? `Scan complete: ${n} rule run${n > 1 ? 's' : ''}` : 'Nothing matched right now', n ? 'success' : 'info') }}><Play size={14} /> Run all scans</button>
          <button className="btn btn-primary" onClick={() => setEdit({ key: 'remind', enabled: true, runs: 0 })}><Plus size={14} /> New rule</button>
        </>} />
      <div className="stats-grid">
        <StatCard label="Active rules" value={`${enabled}/${db.automations.length}`} icon={<Zap size={16} />} />
        <StatCard label="Total runs" value={totalRuns.toLocaleString('en-IN')} icon={<Activity size={16} />} tone="purple" />
        <StatCard label="Runs this session" value={log.length} sub="See activity log" icon={<Play size={16} />} tone="green" />
        <StatCard label="Room clash rule" value={isOn('clash') ? 'On' : 'Off'} sub={isOn('clash') ? 'Double-booking blocked' : 'Double-booking allowed'} icon={<Ban size={16} />} tone={isOn('clash') ? 'teal' : 'red'} />
      </div>
      <div className="grid-2-1">
        <div className="rules">
          {db.automations.map(r => {
            const meta = KEYS[r.key]
            const lr = lastRun(r.key)
            return (
              <div key={r.id} className={`card rule ${r.enabled ? '' : 'off'}`}>
                <span className="rule-icon">{meta?.icon ?? <Zap size={16} />}</span>
                <div className="grow">
                  <div className="row gap-8 wrap"><b>{r.name}</b><span className="muted small">· {r.runs} runs{lr ? ` · last ${timeAgo(lr.at)}` : ''}</span></div>
                  <div className="rule-flow"><span className="rule-pill when">When</span>{r.trigger}<ArrowRight size={12} /><span className="rule-pill then">Then</span>{r.action}</div>
                  {meta && <div className="muted small">{meta.how}</div>}
                </div>
                <div className="row gap-4">
                  {meta?.scan && <button className="icon-btn sm" onClick={() => runNow(r)} aria-label="Run now" title="Run now"><Play size={14} /></button>}
                  <button className="icon-btn sm" onClick={() => setEdit(r)} aria-label="Edit"><Pencil size={14} /></button>
                  <button className="icon-btn sm danger" onClick={() => setDel(r)} aria-label="Delete"><Trash2 size={14} /></button>
                  <label className="switch" title={r.enabled ? 'On' : 'Off'}>
                    <input type="checkbox" checked={r.enabled} onChange={e => { update('automations', r.id, { enabled: e.target.checked }); toast(`${r.name} ${e.target.checked ? 'enabled' : 'disabled'}`, 'info') }} />
                    <span />
                  </label>
                </div>
              </div>
            )
          })}
        </div>
        <Card title={<span className="row gap-8"><Activity size={16} /> Activity log</span>}
          actions={<select className="select-sm" value={filter} onChange={e => setFilter(e.target.value)}><option value="">All rules</option>{db.automations.map(a => <option key={a.id} value={a.key}>{a.name}</option>)}</select>} pad={false}>
          {entries.length === 0 ? <EmptyState icon={<Activity size={20} />} title="No runs yet" text="Book a meeting, complete one, submit leave or an expense, or press Run all scans." /> : (
            <ul className="log">
              {entries.slice(0, 60).map(l => (
                <li key={l.id}>
                  <span className="log-icon">{KEYS[l.key]?.icon ?? <Zap size={14} />}</span>
                  <div className="grow"><div className="small">{l.text}</div><div className="muted small">{db.automations.find(a => a.key === l.key)?.name} · {clock(l.at)} · {timeAgo(l.at)}</div></div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <FormModal open={!!edit} title={edit?.id ? 'Edit rule' : 'New rule'} initial={edit ?? {}} onClose={() => setEdit(null)}
        fields={[
          { name: 'key', label: 'Behaviour', type: 'select', required: true, options: Object.entries(KEYS).map(([k, v]) => ({ value: k, label: v.label })), hint: 'The engine event this rule hooks into' },
          { name: 'name', label: 'Rule name', type: 'text', required: true },
          { name: 'trigger', label: 'When…', type: 'text', required: true, half: true },
          { name: 'action', label: 'Then…', type: 'text', required: true, half: true },
          { name: 'enabled', label: 'Enabled', type: 'checkbox' },
        ]}
        onSubmit={v => {
          if (edit?.id) { update('automations', edit.id, v as Partial<Rule>); toast('Rule updated') }
          else {
            if (db.automations.some(a => a.key === v.key)) return `A rule for "${KEYS[v.key]?.label}" already exists. Edit that one instead.`
            add('automations', { ...(v as Rule), id: uid('au'), runs: 0, enabled: !!v.enabled }); toast('Rule created')
          }
        }} />
      <Confirm open={!!del} onClose={() => setDel(null)} title="Delete rule?" text={`"${del?.name}" will stop running. You can recreate it later from New rule.`}
        onConfirm={() => { if (del) { remove('automations', del.id); toast('Rule deleted', 'info') } }} />
    </div>
  )
}
