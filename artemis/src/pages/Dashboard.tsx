import { AlertCircle, ArrowRight, CalendarDays, Check, CheckCircle2, ClipboardCheck, DoorOpen, IndianRupee, LogIn, MapPin, Target, TrendingUp, Users, Video, X, Clock } from 'lucide-react'
import { useDB, useLookup } from '../store'
import type { Meeting, Task } from '../data/types'
import { Avatar, Badge, Card, EmptyState, Progress, StatCard, StatusBadge } from '../components/ui'
import { BarChart, Donut, MeterRow } from '../components/charts'
import { daysFrom, fmtDate, fmtDateLong, inrShort, nowMin, pct, relDay, toMin, today, clock, SERIES } from '../lib/utils'
import { isOverdue, PriorityFlag } from './Projects'
import { navigate } from '../lib/router'
import { healthClass, projectHealth } from '../lib/health'
import { durationMin } from '../lib/meetings'

export default function Dashboard() {
  const { role, me } = useDB()
  const L = useLookup()
  const h = new Date().getHours()
  const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="muted small">{fmtDateLong(today())}</p>
          <h1>{greet}, {L.empName(me).split(' ')[0]}</h1>
          <p className="muted">{role === 'C-Suite' ? 'Company overview across projects, revenue, people and spend.' : role === 'Management' || role === 'Manager' ? 'Operations: approvals, overdue work, rooms and attendance.' : 'Your tasks and meetings for today.'}</p>
        </div>
      </div>
      {role === 'C-Suite' ? <CeoDash /> : role === 'Management' || role === 'Manager' ? <ManagerDash /> : <EmployeeDash />}
    </div>
  )
}

function TodayMeetings({ list }: { list: Meeting[] }) {
  const L = useLookup()
  const nm = nowMin()
  if (!list.length) return <EmptyState icon={<CalendarDays size={20} />} title="No meetings today" text="Enjoy the focus time." />
  return (
    <div className="mini-list">
      {list.map(m => {
        const live = toMin(m.start) <= nm && toMin(m.end) > nm && m.status === 'Scheduled'
        return (
          <button key={m.id} className="mini-item" onClick={() => navigate('#/meetings/' + m.id)}>
            <div className="mini-time"><b>{m.start}</b><span className="muted small">{durationMin(m)}m</span></div>
            <div className="grow">
              <div className="strong">{m.title}</div>
              <div className="muted small row gap-8">{m.roomId !== 'r0' ? <><MapPin size={12} />{L.room(m.roomId)?.name}</> : <><Video size={12} />Online</>}<span>· {m.attendees.length} people</span></div>
            </div>
            {live ? <Badge tone="green" dot>Live</Badge> : <StatusBadge value={m.status} />}
          </button>
        )
      })}
    </div>
  )
}

function TaskMini({ tasks, showAssignee }: { tasks: Task[]; showAssignee?: boolean }) {
  const { update, toast } = useDB()
  const L = useLookup()
  if (!tasks.length) return <EmptyState icon={<CheckCircle2 size={20} />} title="All clear" text="No open tasks here." />
  return (
    <div className="mini-list">
      {tasks.map(t => (
        <div key={t.id} className="mini-item" onClick={() => navigate('#/projects?task=' + t.id)} role="button" tabIndex={0}>
          <button className={`check ${t.status === 'Done' ? 'on' : ''}`} aria-label="Mark done" onClick={e => { e.stopPropagation(); update('tasks', t.id, { status: 'Done' }); toast(`Completed: ${t.title}`) }}>{t.status === 'Done' && <Check size={12} />}</button>
          <div className="grow">
            <div className="strong">{t.title}</div>
            <div className="muted small">{L.proj(t.projectId)?.name}{showAssignee && ` · ${L.empName(t.assigneeId)}`}</div>
          </div>
          <PriorityFlag p={t.priority} />
          <span className={`small ${isOverdue(t) ? 'text-red strong' : daysFrom(t.due) <= 1 ? 'text-amber' : 'muted'}`} style={{ minWidth: 72, textAlign: 'right' }}>{isOverdue(t) ? `${-daysFrom(t.due)}d late` : relDay(t.due)}</span>
        </div>
      ))}
    </div>
  )
}

function CeoDash() {
  const { db } = useDB()
  const L = useLookup()
  const open = db.tasks.filter(t => t.status !== 'Done')
  const overdue = db.tasks.filter(isOverdue)
  const pipeline = db.leads.filter(l => !['Won', 'Lost'].includes(l.stage)).reduce((a, l) => a + l.value, 0)
  const won = db.leads.filter(l => l.stage === 'Won').reduce((a, l) => a + l.value, 0)
  const budget = db.budgets.reduce((a, b) => a + b.amount, 0)
  const spend = db.expenses.filter(x => x.status === 'Approved' || x.status === 'Paid').reduce((a, x) => a + x.amount, 0)
  const present = db.attendance.filter(a => a.date === today() && a.mode !== 'Leave').length
  const todays = db.meetings.filter(m => m.date === today() && m.status !== 'Cancelled').sort((a, b) => a.start.localeCompare(b.start))
  const statusData = (['To do', 'In progress', 'Review', 'Done'] as const).map((s, i) => ({ label: s, value: db.tasks.filter(t => t.status === s).length, color: [SERIES[7], SERIES[0], SERIES[3], SERIES[2]][i] }))
  const stageData = ['New', 'Contacted', 'Proposal', 'Negotiation'].map(s => ({ label: s, value: db.leads.filter(l => l.stage === s).reduce((a, l) => a + l.value, 0) }))

  return (
    <>
      <div className="stats-grid">
        <StatCard label="Open pipeline" value={inrShort(pipeline)} sub={<>{inrShort(won)} won this quarter</>} icon={<TrendingUp size={16} />} onClick={() => navigate('#/crm')} />
        <StatCard label="Open tasks" value={open.length} sub={<span className={overdue.length ? 'text-red' : ''}>{overdue.length} overdue</span>} icon={<ClipboardCheck size={16} />} tone="purple" onClick={() => navigate('#/projects?view=list')} />
        <StatCard label="Spend vs budget" value={`${pct(spend, budget)}%`} sub={`${inrShort(spend)} of ${inrShort(budget)}`} icon={<IndianRupee size={16} />} tone="green" onClick={() => navigate('#/finance')} />
        <StatCard label="In today" value={`${present}/${db.employees.length}`} sub={`${db.attendance.filter(a => a.date === today() && a.mode === 'WFH').length} working from home`} icon={<Users size={16} />} tone="amber" onClick={() => navigate('#/hr')} />
      </div>
      <div className="grid-2-1">
        <Card title="Project health" actions={<a className="link" href="#/projects?view=projects">All projects <ArrowRight size={12} /></a>}>
          <div className="col gap-16">
            {db.projects.map(p => {
              const ts = db.tasks.filter(t => t.projectId === p.id)
              const done = ts.filter(t => t.status === 'Done').length
              const od = ts.filter(isOverdue).length
              return (
                <a key={p.id} className="proj-row" href={'#/projects?project=' + p.id}>
                  <div className="row between">
                    <span className="row gap-8"><span className="strong">{p.name}</span>{(() => { const h = projectHealth(db, p).health; return <span className={'health ' + healthClass(h)}>{h}</span> })()}</span>
                    <span className="row gap-8 small">{od > 0 && <Badge tone="red">{od} overdue</Badge>}<span className="muted">Due {fmtDate(p.due)}</span><b>{pct(done, ts.length)}%</b></span>
                  </div>
                  <Progress value={pct(done, ts.length)} tone={od ? 'amber' : 'blue'} />
                </a>
              )
            })}
          </div>
        </Card>
        <Card title="Tasks by status">
          <Donut data={statusData} center={db.tasks.length} sub="tasks" />
        </Card>
      </div>
      <div className="grid-2">
        <Card title="Pipeline by stage" sub="Open deals, ₹ value">
          <BarChart data={stageData} format={inrShort} height={200} />
        </Card>
        <Card title="Today's meetings" actions={<a className="link" href="#/meetings">Calendar <ArrowRight size={12} /></a>}>
          <TodayMeetings list={todays} />
        </Card>
      </div>
      {overdue.length > 0 && (
        <Card title={<span className="row gap-8 text-red"><AlertCircle size={16} /> Overdue work</span>} sub={`Owned by ${new Set(overdue.map(t => t.assigneeId)).size} people`}>
          <TaskMini tasks={overdue} showAssignee />
        </Card>
      )}
      <div className="muted small" style={{ textAlign: 'right' }}>Headcount {db.employees.length} across {db.departments.length} departments · Leads owned by {new Set(db.leads.map(l => L.empName(l.ownerId))).size} people</div>
    </>
  )
}

function ManagerDash() {
  const { db, decideApproval } = useDB()
  const L = useLookup()
  const pending = db.approvals.filter(a => a.status === 'Pending')
  const overdue = db.tasks.filter(isOverdue)
  const todays = db.meetings.filter(m => m.date === today() && m.status !== 'Cancelled').sort((a, b) => a.start.localeCompare(b.start))
  const att = db.attendance.filter(a => a.date === today())
  const rooms = db.rooms.filter(r => r.id !== 'r0')
  const bookedMin = (rid: string) => todays.filter(m => m.roomId === rid).reduce((a, m) => a + durationMin(m), 0)
  return (
    <>
      <div className="stats-grid">
        <StatCard label="Pending approvals" value={pending.length} sub="Leave, expenses, access" icon={<ClipboardCheck size={16} />} tone="amber" onClick={() => navigate('#/inbox?tab=approvals')} />
        <StatCard label="Overdue tasks" value={overdue.length} sub="Escalated to you" icon={<AlertCircle size={16} />} tone="red" onClick={() => navigate('#/projects?view=list&filter=overdue')} />
        <StatCard label="Meetings today" value={todays.length} sub={`${todays.filter(m => m.roomId !== 'r0').length} need a room`} icon={<CalendarDays size={16} />} onClick={() => navigate('#/meetings')} />
        <StatCard label="Attendance" value={`${att.filter(a => a.mode !== 'Leave').length}/${db.employees.length}`} sub={`${att.filter(a => a.mode === 'Office').length} office · ${att.filter(a => a.mode === 'WFH').length} WFH · ${att.filter(a => a.mode === 'Leave').length} leave`} icon={<Users size={16} />} tone="purple" onClick={() => navigate('#/hr')} />
      </div>
      <div className="grid-2">
        <Card title="Approvals queue" actions={<a className="link" href="#/inbox?tab=approvals">Open inbox <ArrowRight size={12} /></a>} pad={false}>
          {pending.length === 0 ? <EmptyState icon={<CheckCircle2 size={20} />} title="Nothing to approve" /> : (
            <div className="mini-list pad">
              {pending.slice(0, 6).map(a => (
                <div key={a.id} className="mini-item static">
                  <Avatar name={L.empName(a.requestedBy)} size={28} />
                  <div className="grow"><div className="strong">{a.title}</div><div className="muted small">{a.kind} · {L.empName(a.requestedBy)}{a.amount ? ` · ₹${a.amount.toLocaleString('en-IN')}` : ''}</div></div>
                  <button className="icon-btn sm ok" onClick={() => decideApproval(a.id, 'Approved')} aria-label="Approve" title="Approve"><Check size={14} /></button>
                  <button className="icon-btn sm danger" onClick={() => decideApproval(a.id, 'Rejected')} aria-label="Reject" title="Reject"><X size={14} /></button>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card title="Overdue escalations" actions={<a className="link" href="#/projects?view=list&filter=overdue">View all <ArrowRight size={12} /></a>}>
          <TaskMini tasks={overdue} showAssignee />
        </Card>
      </div>
      <div className="grid-2">
        <Card title="Room usage today" actions={<a className="link" href="#/resources">Timeline <ArrowRight size={12} /></a>}>
          <div className="col gap-16">
            {rooms.map(r => <MeterRow key={r.id} label={<span className="row gap-8"><DoorOpen size={14} />{r.name} <span className="muted small">· {r.capacity} seats</span></span>} value={bookedMin(r.id) / 60} target={9} format={n => `${n.toFixed(1)}h`} />)}
          </div>
        </Card>
        <Card title="Today's meetings">
          <TodayMeetings list={todays} />
        </Card>
      </div>
    </>
  )
}

function EmployeeDash() {
  const { db, me, add, update, toast } = useDB()
  const mine = db.tasks.filter(t => t.assigneeId === me && t.status !== 'Done').sort((a, b) => a.due.localeCompare(b.due))
  const doneWeek = db.tasks.filter(t => t.assigneeId === me && t.status === 'Done').length
  const meetings = db.meetings.filter(m => m.date === today() && m.status !== 'Cancelled' && m.attendees.includes(me)).sort((a, b) => a.start.localeCompare(b.start))
  const att = db.attendance.find(a => a.employeeId === me && a.date === today())
  const myLeaves = db.leaves.filter(l => l.employeeId === me)
  const checkIn = (mode: 'Office' | 'WFH') => {
    const t = clock(new Date().toISOString())
    if (att) update('attendance', att.id, { mode, checkIn: att.checkIn || t })
    else add('attendance', { id: 'at-' + me + today(), employeeId: me, date: today(), mode, checkIn: t })
    toast(`Checked in (${mode}) at ${att?.checkIn || t}`)
  }
  return (
    <>
      <div className="stats-grid">
        <StatCard label="My open tasks" value={mine.length} sub={<span className={mine.filter(isOverdue).length ? 'text-red' : ''}>{mine.filter(isOverdue).length} overdue</span>} icon={<ClipboardCheck size={16} />} onClick={() => navigate('#/projects')} />
        <StatCard label="Due within 24h" value={mine.filter(t => daysFrom(t.due) >= 0 && daysFrom(t.due) <= 1).length} sub="Reminders sent automatically" icon={<Clock size={16} />} tone="amber" />
        <StatCard label="Meetings today" value={meetings.length} sub={`${meetings.reduce((a, m) => a + durationMin(m), 0)} min`} icon={<CalendarDays size={16} />} tone="purple" onClick={() => navigate('#/meetings')} />
        <StatCard label="Completed" value={doneWeek} sub="Tasks done" icon={<Target size={16} />} tone="green" />
      </div>
      <div className="grid-2-1">
        <Card title="My tasks" actions={<a className="link" href="#/projects?new=task">+ Add task</a>}>
          <TaskMini tasks={mine} />
        </Card>
        <div className="col gap-16">
          <Card title="Attendance">
            {att && att.mode !== 'Leave' && att.checkIn ? (
              <div className="checked-in"><CheckCircle2 size={18} /><div><div className="strong">Checked in at {att.checkIn}</div><div className="muted small">{att.mode === 'WFH' ? 'Working from home' : 'In office'}</div></div></div>
            ) : att?.mode === 'Leave' ? <div className="muted">You're on leave today.</div> : (
              <div className="col gap-8">
                <div className="muted small">You haven't checked in yet today.</div>
                <div className="row gap-8"><button className="btn btn-primary" onClick={() => checkIn('Office')}><LogIn size={14} /> Office</button><button className="btn" onClick={() => checkIn('WFH')}>WFH</button></div>
              </div>
            )}
          </Card>
          <Card title="My meetings today"><TodayMeetings list={meetings} /></Card>
          <Card title="My leave" actions={<a className="link" href="#/hr?tab=leave&new=leave">Request</a>}>
            {myLeaves.length === 0 ? <div className="muted small">No leave requests.</div> : myLeaves.map(l => (
              <div key={l.id} className="row between small" style={{ padding: '4px 0' }}><span>{l.type} · {fmtDate(l.from)}–{fmtDate(l.to)}</span><StatusBadge value={l.status} /></div>
            ))}
          </Card>
        </div>
      </div>
    </>
  )
}
