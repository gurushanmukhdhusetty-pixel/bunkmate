import { useEffect, useState } from 'react'
import { Users, Plus, LogIn, Building2, Home, PlaneTakeoff, UserX, Check, X, Pencil, Trash2, Star, UserPlus, CalendarCheck, Briefcase } from 'lucide-react'
import { isLead } from '../lib/access'
import { useDB, useLookup } from '../store'
import type { Attendance, Candidate, Leave, Stage } from '../data/types'
import { Avatar, Confirm, DataTable, FormModal, PageHeader, StatCard, StatusBadge, Tabs } from '../components/ui'
import type { Field } from '../components/ui'
import { addDays, clock, daysFrom, fmtDate, parseDate, today, uid } from '../lib/utils'
import { setQuery, useRoute } from '../lib/router'

type Tab = 'attendance' | 'leave' | 'ats'
const STAGES: Stage[] = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected']

export default function HR() {
  const route = useRoute()
  const { db, role, me } = useDB()
  const [tab, setTab] = useState<Tab>((route.query.get('tab') as Tab) || 'attendance')
  useEffect(() => { const t = route.query.get('tab') as Tab | null; if (t) setTab(t) }, [route.query])
  const pendingLeave = db.leaves.filter(l => l.status === 'Pending' && (isLead(role) || l.employeeId === me)).length
  return (
    <div className="page">
      <PageHeader icon={<Users size={18} />} title="HR & ATS" sub="Attendance, leave and the Lumora hiring pipeline" />
      <Tabs<Tab> value={tab} onChange={t => { setTab(t); setQuery('tab', t) }} tabs={[
        { value: 'attendance', label: <><CalendarCheck size={14} /> Attendance</> },
        { value: 'leave', label: <><PlaneTakeoff size={14} /> Leave</>, count: pendingLeave },
        { value: 'ats', label: <><Briefcase size={14} /> Hiring pipeline</>, count: db.candidates.filter(c => !['Hired', 'Rejected'].includes(c.stage)).length },
      ]} />
      {tab === 'attendance' && <AttendanceTab />}
      {tab === 'leave' && <LeaveTab />}
      {tab === 'ats' && <AtsTab />}
    </div>
  )
}

function AttendanceTab() {
  const { db, add, update, remove, me, toast } = useDB()
  const L = useLookup()
  const day = today()
  const recs = db.attendance.filter(a => a.date === day)
  const byEmp = new Map(recs.map(r => [r.employeeId, r]))
  const mine = byEmp.get(me)
  const rows = db.employees.map(e => ({ id: e.id, e, a: byEmp.get(e.id) }))
  const count = (m: Attendance['mode']) => recs.filter(r => r.mode === m).length

  const mark = (empId: string, mode: Attendance['mode']) => {
    const r = byEmp.get(empId)
    const t = mode === 'Leave' ? '' : clock(new Date().toISOString())
    if (r) update('attendance', r.id, { mode, checkIn: mode === 'Leave' ? '' : r.checkIn || t })
    else add('attendance', { id: uid('at'), employeeId: empId, date: day, mode, checkIn: t })
    toast(`${L.empName(empId)}: ${mode}${mode !== 'Leave' ? ` at ${r?.checkIn || t}` : ''}`)
  }

  return (
    <>
      <div className="stats-grid">
        <StatCard label="In office" value={count('Office')} icon={<Building2 size={16} />} />
        <StatCard label="Working from home" value={count('WFH')} icon={<Home size={16} />} tone="purple" />
        <StatCard label="On leave" value={count('Leave')} icon={<PlaneTakeoff size={16} />} tone="amber" />
        <StatCard label="Not checked in" value={db.employees.length - recs.length} icon={<UserX size={16} />} tone="red" />
      </div>
      <div className="card checkin-bar">
        <Avatar name={L.empName(me)} size={36} />
        <div className="grow">
          <div className="strong">{L.empName(me)}</div>
          <div className="muted small">{mine ? (mine.mode === 'Leave' ? 'On leave today' : `Checked in at ${mine.checkIn} · ${mine.mode === 'WFH' ? 'Working from home' : 'In office'}`) : "You haven't checked in today"}</div>
        </div>
        {(!mine || mine.mode === 'Leave') ? <>
          <button className="btn btn-primary" onClick={() => mark(me, 'Office')}><LogIn size={14} /> Check in: Office</button>
          <button className="btn" onClick={() => mark(me, 'WFH')}><Home size={14} /> Check in: WFH</button>
        </> : <button className="btn" onClick={() => mark(me, mine.mode === 'Office' ? 'WFH' : 'Office')}>Switch to {mine.mode === 'Office' ? 'WFH' : 'Office'}</button>}
      </div>
      <div className="card">
        <DataTable
          rows={rows}
          search={r => `${r.e.name} ${r.e.title}`}
          filters={[
            { key: 'mode', label: 'Status', options: [{ value: 'Office', label: 'Office' }, { value: 'WFH', label: 'WFH' }, { value: 'Leave', label: 'Leave' }, { value: 'none', label: 'Not checked in' }], get: r => r.a?.mode ?? 'none' },
            { key: 'dept', label: 'Department', options: L.deptOptions, get: r => r.e.deptId },
          ]}
          columns={[
            { key: 'name', label: 'Employee', sort: r => r.e.name, render: r => <span className="row gap-8"><Avatar name={r.e.name} size={26} /><span><div className="strong">{r.e.name}</div><div className="muted small">{r.e.title}</div></span></span> },
            { key: 'dept', label: 'Department', sort: r => L.deptName(r.e.deptId), render: r => <span className="muted">{L.deptName(r.e.deptId)}</span> },
            { key: 'mode', label: 'Today', sort: r => r.a?.mode ?? 'zz', render: r => r.a ? <StatusBadge value={r.a.mode} /> : <span className="badge badge-gray">Not checked in</span> },
            { key: 'in', label: 'Check-in', sort: r => r.a?.checkIn || 'zz', render: r => r.a?.checkIn ? <span className={r.a.checkIn > '09:30' ? 'text-amber' : ''}>{r.a.checkIn}{r.a.checkIn > '09:30' ? ' · late' : ''}</span> : <span className="faint">—</span> },
          ]}
          actions={r => <>
            <select className="select-sm" value={r.a?.mode ?? ''} onChange={e => e.target.value && mark(r.id, e.target.value as Attendance['mode'])} aria-label="Set attendance">
              <option value="" disabled>Mark…</option><option value="Office">Office</option><option value="WFH">WFH</option><option value="Leave">Leave</option>
            </select>
            {r.a && <button className="icon-btn sm danger" onClick={() => { remove('attendance', r.a!.id); toast('Attendance record cleared', 'info') }} aria-label="Clear"><Trash2 size={14} /></button>}
          </>}
        />
      </div>
    </>
  )
}

function LeaveTab() {
  const { db, role, me, update, remove, submitLeave, setLeaveStatus, toast } = useDB()
  const L = useLookup()
  const route = useRoute()
  const [edit, setEdit] = useState<Partial<Leave> | null>(null)
  const [del, setDel] = useState<Leave | null>(null)
  const canDecide = isLead(role)
  useEffect(() => { if (route.query.get('new') === 'leave') setEdit({ employeeId: me, type: 'Casual', from: addDays(today(), 3), to: addDays(today(), 3) }) }, [route.query.toString()]) // eslint-disable-line react-hooks/exhaustive-deps
  const rows = db.leaves.filter(l => canDecide || l.employeeId === me)
  const days = (l: Leave) => Math.round((parseDate(l.to).getTime() - parseDate(l.from).getTime()) / 86400000) + 1
  const fields: Field[] = [
    { name: 'employeeId', label: 'Employee', type: 'select', required: true, options: canDecide ? L.empOptions : L.empOptions.filter(o => o.value === me), half: true },
    { name: 'type', label: 'Leave type', type: 'select', required: true, options: ['Casual', 'Sick', 'Earned', 'Comp off'].map(x => ({ value: x, label: x })), half: true },
    { name: 'from', label: 'From', type: 'date', required: true, half: true },
    { name: 'to', label: 'To', type: 'date', required: true, half: true },
    { name: 'reason', label: 'Reason', type: 'textarea', rows: 2, required: true },
  ]
  return (
    <>
      <div className="card">
        <DataTable<Leave>
          rows={rows}
          initialSort={{ key: 'from', dir: -1 }}
          search={l => `${L.empName(l.employeeId)} ${l.reason} ${l.type}`}
          filters={[
            { key: 'status', label: 'Status', options: ['Pending', 'Approved', 'Rejected'].map(x => ({ value: x, label: x })), get: l => l.status },
            { key: 'type', label: 'Type', options: ['Casual', 'Sick', 'Earned', 'Comp off'].map(x => ({ value: x, label: x })), get: l => l.type },
          ]}
          toolbar={<button className="btn btn-sm btn-primary" onClick={() => setEdit({ employeeId: me, type: 'Casual', from: addDays(today(), 3), to: addDays(today(), 3) })}><Plus size={14} /> Request leave</button>}
          columns={[
            { key: 'emp', label: 'Employee', sort: l => L.empName(l.employeeId), render: l => <span className="row gap-8"><Avatar name={L.empName(l.employeeId)} size={24} />{L.empName(l.employeeId)}</span> },
            { key: 'type', label: 'Type', sort: l => l.type },
            { key: 'from', label: 'Dates', sort: l => l.from, render: l => <span>{fmtDate(l.from)}{l.to !== l.from && ` – ${fmtDate(l.to)}`} <span className="muted">· {days(l)}d</span></span> },
            { key: 'reason', label: 'Reason', render: l => <span className="muted">{l.reason}</span> },
            { key: 'status', label: 'Status', sort: l => l.status, render: l => <StatusBadge value={l.status} /> },
          ]}
          actions={l => <>
            {l.status === 'Pending' && canDecide && <>
              <button className="btn btn-sm btn-ok" onClick={() => setLeaveStatus(l.id, 'Approved')}><Check size={14} /> Approve</button>
              <button className="btn btn-sm" onClick={() => setLeaveStatus(l.id, 'Rejected')}><X size={14} /> Reject</button>
            </>}
            <button className="icon-btn sm" onClick={() => setEdit(l)} aria-label="Edit"><Pencil size={14} /></button>
            <button className="icon-btn sm danger" onClick={() => setDel(l)} aria-label="Delete"><Trash2 size={14} /></button>
          </>}
        />
      </div>
      <FormModal open={!!edit} title={edit?.id ? 'Edit leave request' : 'Request leave'} fields={fields} initial={edit ?? {}}
        onClose={() => { setEdit(null); setQuery('new', null) }} submitLabel={edit?.id ? 'Save' : 'Submit request'}
        validate={v => (v.from && v.to && v.to < v.from ? 'End date must be on or after the start date' : null)}
        onSubmit={v => {
          if (edit?.id) { update('leaves', edit.id, v as Partial<Leave>); toast('Leave request updated') }
          else submitLeave({ ...(v as Leave), id: uid('l'), status: 'Pending' })
        }}>
        {v => !edit?.id ? <div className="muted small" style={{ marginTop: 8 }}>{v.from && daysFrom(v.from) < 3 && v.type !== 'Sick' ? 'Policy: planned leave should be applied at least 3 days in advance. ' : ''}Requests are routed to Approvals automatically.</div> : null}
      </FormModal>
      <Confirm open={!!del} onClose={() => setDel(null)} title="Delete leave request?" text="This request and its approval entry will be removed."
        onConfirm={() => { if (!del) return; db.approvals.filter(a => a.refId === del.id).forEach(a => remove('approvals', a.id)); remove('leaves', del.id); toast('Leave request deleted', 'info') }} />
    </>
  )
}

function AtsTab() {
  const { db, add, update, remove, toast, me } = useDB()
  const L = useLookup()
  const route = useRoute()
  const [edit, setEdit] = useState<Partial<Candidate> | null>(null)
  const [del, setDel] = useState<Candidate | null>(null)
  const [drag, setDrag] = useState<string | null>(null)
  const [over, setOver] = useState<Stage | null>(null)
  const [roleF, setRoleF] = useState('')
  useEffect(() => {
    if (route.query.get('new') === 'candidate') setEdit({ stage: 'Applied', client: 'Lumora Technologies', applied: today(), rating: 0, recruiterId: me, source: 'LinkedIn' })
    const c = route.query.get('candidate'); if (c) { const x = db.candidates.find(y => y.id === c); if (x) setEdit(x) }
  }, [route.query.toString()]) // eslint-disable-line react-hooks/exhaustive-deps
  const roles = [...new Set(db.candidates.map(c => c.role))]
  const list = db.candidates.filter(c => !roleF || c.role === roleF)
  const recruiters = db.employees.filter(e => e.deptId === 'ta' || e.id === me)
  const fields: Field[] = [
    { name: 'name', label: 'Candidate name', type: 'text', required: true, half: true },
    { name: 'role', label: 'Role', type: 'text', required: true, half: true, placeholder: 'e.g. Java Developer' },
    { name: 'client', label: 'Hiring client', type: 'text', required: true, half: true },
    { name: 'stage', label: 'Stage', type: 'select', required: true, options: STAGES.map(s => ({ value: s, label: s })), half: true },
    { name: 'source', label: 'Source', type: 'select', required: true, options: ['LinkedIn', 'Naukri', 'Indeed', 'Referral', 'Careers page'].map(s => ({ value: s, label: s })), third: true },
    { name: 'recruiterId', label: 'Recruiter', type: 'select', required: true, options: recruiters.map(e => ({ value: e.id, label: e.name })), third: true },
    { name: 'rating', label: 'Rating (0–5)', type: 'number', min: 0, third: true },
    { name: 'applied', label: 'Applied on', type: 'date', required: true, half: true },
  ]
  const moveTo = (id: string, stage: Stage) => {
    const c = db.candidates.find(x => x.id === id)
    if (!c || c.stage === stage) return
    update('candidates', id, { stage })
    toast(stage === 'Hired' ? `${c.name} hired for ${c.role}` : `${c.name} moved to ${stage}`, stage === 'Rejected' ? 'warn' : 'success')
  }
  return (
    <>
      <div className="toolbar">
        <div className="funnel-inline">
          {STAGES.slice(0, 5).map((s, i) => (
            <span key={s} className="fi-step"><b>{db.candidates.filter(c => STAGES.indexOf(c.stage) >= i && c.stage !== 'Rejected').length}</b> {s}{i < 4 && <span className="fi-arrow">›</span>}</span>
          ))}
        </div>
        <select className="select-sm" value={roleF} onChange={e => setRoleF(e.target.value)}><option value="">All roles</option>{roles.map(r => <option key={r}>{r}</option>)}</select>
        <button className="btn btn-primary btn-sm" style={{ marginLeft: 'auto' }} onClick={() => setEdit({ stage: 'Applied', client: 'Lumora Technologies', applied: today(), rating: 0, recruiterId: recruiters[0]?.id, source: 'LinkedIn' })}><UserPlus size={14} /> Add candidate</button>
      </div>
      <div className="kanban kanban-6">
        {STAGES.map(s => {
          const items = list.filter(c => c.stage === s)
          return (
            <div key={s} className={`kcol ${over === s ? 'drop' : ''}`}
              onDragOver={e => { e.preventDefault(); if (over !== s) setOver(s) }}
              onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null) }}
              onDrop={e => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain') || drag; if (id) moveTo(id, s); setOver(null); setDrag(null) }}>
              <div className="kcol-head"><StatusBadge value={s} /><span className="kcol-count">{items.length}</span></div>
              <div className="kcol-body">
                {items.map(c => (
                  <div key={c.id} className={`kcard ${drag === c.id ? 'dragging' : ''}`} draggable tabIndex={0}
                    onDragStart={e => { e.dataTransfer.setData('text/plain', c.id); setDrag(c.id) }} onDragEnd={() => { setDrag(null); setOver(null) }}
                    onClick={() => setEdit(c)} onKeyDown={e => { if (e.key === 'Enter') setEdit(c) }}>
                    <div className="row gap-8"><Avatar name={c.name} size={26} /><div className="grow"><div className="kcard-title">{c.name}</div><div className="muted small">{c.role}</div></div></div>
                    <div className="stars" aria-label={`Rating ${c.rating} of 5`}>{[1, 2, 3, 4, 5].map(i => <Star key={i} size={12} className={i <= c.rating ? 'on' : ''} />)}</div>
                    <div className="kcard-foot"><span className="muted small">{c.source} · {-daysFrom(c.applied)}d ago</span><Avatar name={L.empName(c.recruiterId)} size={20} /></div>
                  </div>
                ))}
                {items.length === 0 && <div className="kempty">No candidates</div>}
              </div>
            </div>
          )
        })}
      </div>
      <FormModal open={!!edit} title={edit?.id ? edit.name ?? 'Candidate' : 'Add candidate'} fields={fields} initial={edit ?? {}} onClose={() => { setEdit(null); setQuery('new', null); setQuery('candidate', null) }}
        onDelete={edit?.id ? () => setDel(edit as Candidate) : undefined} submitLabel={edit?.id ? 'Save' : 'Add candidate'}
        validate={v => (Number(v.rating) < 0 || Number(v.rating) > 5 ? 'Rating must be between 0 and 5' : null)}
        onSubmit={v => {
          const c = { ...v, rating: Number(v.rating) || 0 } as Candidate
          if (edit?.id) { update('candidates', edit.id, c); toast('Candidate updated') }
          else { add('candidates', { ...c, id: uid('c') }); toast(`${c.name} added to ${c.stage}`) }
        }} />
      <Confirm open={!!del} onClose={() => setDel(null)} title="Remove candidate?" text={`${del?.name} will be removed from the pipeline.`} onConfirm={() => { if (del) { remove('candidates', del.id); toast('Candidate removed', 'info') } }} />
    </>
  )
}
