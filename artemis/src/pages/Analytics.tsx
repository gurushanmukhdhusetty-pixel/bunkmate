import { useState } from 'react'
import { BarChart3, Download, CheckCircle2, AlertCircle, Timer, CalendarClock, DoorOpen, TrendingUp, Wallet, UserCheck } from 'lucide-react'
import { useDB, useLookup } from '../store'
import { Card, StatCard } from '../components/ui'
import { BarChart, Donut, Funnel, LineChart, MeterRow } from '../components/charts'
import { addDays, downloadCSV, fmtDate, inr, inrShort, parseDate, pct, today, weekday, ymd, SERIES } from '../lib/utils'
import { durationMin } from '../lib/meetings'
import { isOverdue } from './Projects'
import { spent } from './Finance'

const mondayOf = (date: string) => { const t = parseDate(date); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return ymd(t) }

export default function Analytics() {
  const { db } = useDB()
  const L = useLookup()
  const [report, setReport] = useState('kpi')

  const wk0 = mondayOf(today()), wk1 = addDays(wk0, 6)
  const done = db.tasks.filter(t => t.status === 'Done')
  const doneAt = (t: typeof done[number]) => t.doneAt ?? t.due
  const doneWeek = done.filter(t => doneAt(t) >= wk0 && doneAt(t) <= wk1).length
  const overdue = db.tasks.filter(isOverdue)
  const onTime = pct(done.filter(t => doneAt(t) <= t.due).length, done.length)
  const weekMeetings = db.meetings.filter(m => m.date >= wk0 && m.date <= wk1 && m.status !== 'Cancelled')
  const meetingHours = weekMeetings.reduce((a, m) => a + durationMin(m), 0) / 60
  const rooms = db.rooms.filter(r => r.id !== 'r0')
  const roomMin = weekMeetings.filter(m => m.roomId !== 'r0').reduce((a, m) => a + durationMin(m), 0)
  const roomUtil = pct(roomMin, rooms.length * 5 * 9 * 60)
  const openLeads = db.leads.filter(l => !['Won', 'Lost'].includes(l.stage))
  const pipeline = openLeads.reduce((a, l) => a + l.value, 0)
  const budget = db.budgets.reduce((a, b) => a + b.amount, 0)
  const spend = db.expenses.filter(spent).reduce((a, x) => a + x.amount, 0)
  const stages = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired'] as const
  const funnel = stages.map((s, i) => ({ label: s, value: db.candidates.filter(c => c.stage !== 'Rejected' && stages.indexOf(c.stage as typeof stages[number]) >= i).length }))

  const due14 = Array.from({ length: 14 }, (_, i) => { const d = addDays(today(), i - 3); return { full: d, value: db.tasks.filter(t => t.due === d && t.status !== 'Done').length } })
  const byDept = db.departments.map(d => ({ label: d.name.split(' ')[0], value: db.tasks.filter(t => t.status !== 'Done' && L.emp(t.assigneeId)?.deptId === d.id).length })).filter(x => x.value > 0)
  const meetDays = Array.from({ length: 7 }, (_, i) => { const d = addDays(wk0, i); return { label: weekday(d), value: Math.round(weekMeetings.filter(m => m.date === d).reduce((a, m) => a + durationMin(m), 0) / 6) / 10 } })
  const leadStages = ['New', 'Contacted', 'Proposal', 'Negotiation'].map((s, i) => ({ label: s, value: db.leads.filter(l => l.stage === s).reduce((a, l) => a + l.value, 0), color: SERIES[i] }))

  const kpis: [string, string | number][] = [
    ['Tasks done this week', doneWeek], ['Overdue tasks', overdue.length], ['On-time completion %', onTime],
    ['Meeting hours this week', meetingHours.toFixed(1)], ['Room utilisation % (this week)', roomUtil], ['Open pipeline (INR)', pipeline],
    ['Spend (INR)', spend], ['Budget (INR)', budget], ['Spend vs budget %', pct(spend, budget)],
    ...funnel.map(f => [`Hiring funnel: ${f.label}`, f.value] as [string, number]),
  ]

  const exportCSV = () => {
    const d = today()
    if (report === 'kpi') downloadCSV(`artemis-kpis-${d}.csv`, [['Metric', 'Value'], ...kpis])
    if (report === 'tasks') downloadCSV(`artemis-tasks-${d}.csv`, [['ID', 'Title', 'Project', 'Assignee', 'Status', 'Priority', 'Due', 'Overdue', 'Source'],
      ...db.tasks.map(t => [t.id, t.title, L.proj(t.projectId)?.name ?? '', L.empName(t.assigneeId), t.status, t.priority, t.due, isOverdue(t) ? 'Yes' : 'No', t.source ?? ''])])
    if (report === 'meetings') downloadCSV(`artemis-meetings-${d}.csv`, [['Title', 'Date', 'Start', 'End', 'Mode', 'Room', 'Organiser', 'Attendees', 'Status', 'Action items'],
      ...db.meetings.map(m => [m.title, m.date, m.start, m.end, m.mode, L.room(m.roomId)?.name ?? '', L.empName(m.organiserId), m.attendees.length, m.status, m.actions.length])])
    if (report === 'finance') downloadCSV(`artemis-expenses-${d}.csv`, [['Date', 'Description', 'Category', 'Department', 'Submitted by', 'Amount (INR)', 'Status'],
      ...db.expenses.map(x => [x.date, x.description, x.category, L.deptName(x.deptId), L.empName(x.submittedBy), x.amount, x.status])])
    if (report === 'crm') downloadCSV(`artemis-leads-${d}.csv`, [['Company', 'Contact', 'Stage', 'Value (INR)', 'Owner', 'Next follow-up', 'Source'],
      ...db.leads.map(l => [l.company, l.contact, l.stage, l.value, L.empName(l.ownerId), l.next, l.source])])
    if (report === 'workload') downloadCSV(`artemis-workload-${d}.csv`, [['Employee', 'Department', 'Open tasks', 'Overdue', 'Capacity'],
      ...db.employees.map(e => { const o = db.tasks.filter(t => t.assigneeId === e.id && t.status !== 'Done'); return [e.name, L.deptName(e.deptId), o.length, o.filter(isOverdue).length, e.capacity] })])
  }

  return (
    <div className="page">
      <div className="page-head">
        <div className="row gap-12">
          <span className="page-icon"><BarChart3 size={18} /></span>
          <div><h1>Analytics & reporting</h1><p className="muted">Week of {fmtDate(wk0)} – {fmtDate(wk1)} · live from workspace data</p></div>
        </div>
        <div className="row gap-8">
          <select className="select-sm" value={report} onChange={e => setReport(e.target.value)} aria-label="Report">
            <option value="kpi">KPI summary</option><option value="tasks">All tasks</option><option value="meetings">Meetings</option>
            <option value="finance">Expenses</option><option value="crm">CRM leads</option><option value="workload">Workload</option>
          </select>
          <button className="btn btn-primary" onClick={exportCSV}><Download size={14} /> Download CSV</button>
        </div>
      </div>

      <div className="stats-grid stats-4">
        <StatCard label="Tasks done this week" value={doneWeek} sub={`${done.length} done in total`} icon={<CheckCircle2 size={16} />} tone="green" />
        <StatCard label="Overdue" value={overdue.length} sub={`${pct(overdue.length, db.tasks.filter(t => t.status !== 'Done').length)}% of open tasks`} icon={<AlertCircle size={16} />} tone="red" />
        <StatCard label="On-time completion" value={`${onTime}%`} sub="Done on or before due date" icon={<Timer size={16} />} />
        <StatCard label="Meeting hours" value={meetingHours.toFixed(1)} sub={`${weekMeetings.length} meetings this week`} icon={<CalendarClock size={16} />} tone="purple" />
        <StatCard label="Room utilisation" value={`${roomUtil}%`} sub={`${(roomMin / 60).toFixed(1)}h booked of ${rooms.length * 45}h`} icon={<DoorOpen size={16} />} tone="teal" />
        <StatCard label="Pipeline value" value={inrShort(pipeline)} sub={`${openLeads.length} open deals`} icon={<TrendingUp size={16} />} />
        <StatCard label="Spend vs budget" value={`${pct(spend, budget)}%`} sub={`${inrShort(spend)} of ${inrShort(budget)}`} icon={<Wallet size={16} />} tone="amber" />
        <StatCard label="Hiring funnel" value={`${funnel[4].value}/${funnel[0].value}`} sub={`Hired of ${funnel[0].value} applicants (Aptiva)`} icon={<UserCheck size={16} />} tone="green" />
      </div>

      <div className="grid-2">
        <Card title="Open tasks due by day" sub="3 days back to 10 days ahead">
          <LineChart data={due14.map(d => ({ label: fmtDate(d.full), value: d.value }))} height={220} />
        </Card>
        <Card title="Open tasks by department">
          <BarChart data={byDept} height={220} />
        </Card>
      </div>
      <div className="grid-3">
        <Card title="Meeting hours this week"><BarChart data={meetDays} height={200} format={n => `${n}h`} highlight={(parseDate(today()).getDay() + 6) % 7} /></Card>
        <Card title="Pipeline by stage"><Donut data={leadStages} format={inrShort} center={inrShort(pipeline)} sub="open pipeline" size={130} /></Card>
        <Card title="Hiring funnel · Aptiva"><Funnel data={funnel} /><div className="muted small" style={{ marginTop: 12 }}>Conversion applied → hired: <b>{pct(funnel[4].value, funnel[0].value)}%</b></div></Card>
      </div>
      <Card title="Budget utilisation by department">
        <div className="grid-2 tight">
          {db.budgets.map(b => {
            const s = db.expenses.filter(x => x.deptId === b.deptId && spent(x)).reduce((a, x) => a + x.amount, 0)
            return <MeterRow key={b.id} label={L.deptName(b.deptId)} value={s} target={b.amount} format={inrShort} />
          })}
        </div>
      </Card>
      <div className="muted small" style={{ textAlign: 'right' }}>All figures in ₹ · Spend counts approved and paid expenses · Total spend {inr(spend)} · Data as of {fmtDate(today())}</div>
    </div>
  )
}
