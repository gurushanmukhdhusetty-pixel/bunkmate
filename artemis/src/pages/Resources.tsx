import { useState } from 'react'
import { DoorOpen, Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Users, AlertTriangle, Gauge } from 'lucide-react'
import { useDB, useLookup } from '../store'
import type { Room } from '../data/types'
import { Avatar, Badge, Card, Confirm, DataTable, FormModal, PageHeader, StatCard, Tabs } from '../components/ui'
import { addDays, fmtDateLong, nowMin, pct, toMin, today } from '../lib/utils'
import { durationMin } from '../lib/meetings'
import { navigate } from '../lib/router'
import { isOverdue } from './Projects'

type Tab = 'rooms' | 'workload'
const H0 = 8, H1 = 20

export default function Resources() {
  const [tab, setTab] = useState<Tab>('rooms')
  return (
    <div className="page">
      <PageHeader icon={<DoorOpen size={18} />} title="Resources" sub="Meeting rooms and team workload" />
      <Tabs<Tab> value={tab} onChange={setTab} tabs={[{ value: 'rooms', label: <><DoorOpen size={14} /> Meeting rooms</> }, { value: 'workload', label: <><Gauge size={14} /> Workload</> }]} />
      {tab === 'rooms' ? <Rooms /> : <Workload />}
    </div>
  )
}

function Rooms() {
  const { db, add, update, remove, toast } = useDB()
  const L = useLookup()
  const [day, setDay] = useState(today())
  const [edit, setEdit] = useState<Partial<Room> | null>(null)
  const [del, setDel] = useState<Room | null>(null)
  const rooms = db.rooms.filter(r => r.id !== 'r0')
  const dayMeetings = db.meetings.filter(m => m.date === day && m.status !== 'Cancelled' && m.roomId !== 'r0')
  const span = (H1 - H0) * 60
  const used = (rid: string) => dayMeetings.filter(m => m.roomId === rid).reduce((a, m) => a + durationMin(m), 0)
  const totalUtil = pct(rooms.reduce((a, r) => a + used(r.id), 0), rooms.length * 9 * 60)
  const nm = nowMin()
  const freeNow = rooms.filter(r => !dayMeetings.some(m => m.roomId === r.id && toMin(m.start) <= nm && toMin(m.end) > nm))

  return (
    <>
      <div className="stats-grid">
        <StatCard label="Rooms" value={rooms.length} sub={`${rooms.reduce((a, r) => a + r.capacity, 0)} seats total`} icon={<DoorOpen size={16} />} />
        <StatCard label="Bookings" value={dayMeetings.length} sub={day === today() ? 'Today' : fmtDateLong(day)} icon={<Users size={16} />} tone="purple" />
        <StatCard label="Utilisation" value={`${totalUtil}%`} sub="Of a 9-hour working day" icon={<Gauge size={16} />} tone="green" />
        <StatCard label="Free right now" value={day === today() ? freeNow.length : '—'} sub={day === today() ? freeNow.map(r => r.name).join(', ') || 'All rooms busy' : 'Viewing another day'} icon={<DoorOpen size={16} />} tone="teal" />
      </div>
      <Card title="Room timeline" sub="Click a free slot to book it; click a booking to open the meeting"
        actions={<div className="row gap-4">
          <button className="icon-btn" onClick={() => setDay(addDays(day, -1))} aria-label="Previous day"><ChevronLeft size={16} /></button>
          <button className="btn btn-sm" onClick={() => setDay(today())}>Today</button>
          <button className="icon-btn" onClick={() => setDay(addDays(day, 1))} aria-label="Next day"><ChevronRight size={16} /></button>
          <span className="strong small" style={{ marginLeft: 8, minWidth: 150 }}>{fmtDateLong(day)}</span>
        </div>}>
        <div className="timeline">
          <div className="tl-row tl-head">
            <div className="tl-label" />
            <div className="tl-track">
              {Array.from({ length: H1 - H0 }, (_, i) => <span key={i} className="tl-hour" style={{ left: `${(i * 60 / span) * 100}%` }}>{String(H0 + i).padStart(2, '0')}:00</span>)}
            </div>
          </div>
          {rooms.map(r => (
            <div key={r.id} className="tl-row">
              <div className="tl-label"><div className="strong small">{r.name}</div><div className="muted small">{r.capacity} seats · {pct(used(r.id), 9 * 60)}%</div></div>
              <div className="tl-track">
                {Array.from({ length: H1 - H0 }, (_, i) => (
                  <button key={i} className="tl-slot" style={{ left: `${(i * 60 / span) * 100}%`, width: `${(60 / span) * 100}%` }} aria-label={`Book ${r.name} at ${H0 + i}:00`}
                    onClick={() => navigate(`#/meetings?new=1&date=${day}&room=${r.id}&start=${String(H0 + i).padStart(2, '0')}:00`)} />
                ))}
                {day === today() && nm >= H0 * 60 && nm <= H1 * 60 && <span className="tl-now" style={{ left: `${((nm - H0 * 60) / span) * 100}%` }} />}
                {dayMeetings.filter(m => m.roomId === r.id).map(m => (
                  <button key={m.id} className={`tl-block mode-${m.mode.replace(' ', '').toLowerCase()} ${m.status === 'Completed' ? 'completed' : ''}`}
                    style={{ left: `${((toMin(m.start) - H0 * 60) / span) * 100}%`, width: `${(durationMin(m) / span) * 100}%` }}
                    onClick={() => navigate('#/meetings/' + m.id)} title={`${m.title} · ${m.start}–${m.end} · ${L.empName(m.organiserId)}`}>
                    <span>{m.title}</span><span className="tl-time">{m.start}–{m.end}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
      <div className="card">
        <DataTable<Room>
          rows={rooms}
          columns={[
            { key: 'name', label: 'Room', sort: r => r.name, render: r => <b>{r.name}</b> },
            { key: 'capacity', label: 'Seats', sort: r => r.capacity, align: 'right' },
            { key: 'floor', label: 'Floor', sort: r => r.floor },
            { key: 'equipment', label: 'Equipment', render: r => <span className="muted">{r.equipment}</span> },
            { key: 'upcoming', label: 'Upcoming bookings', sort: r => db.meetings.filter(m => m.roomId === r.id && m.date >= today() && m.status === 'Scheduled').length,
              render: r => db.meetings.filter(m => m.roomId === r.id && m.date >= today() && m.status === 'Scheduled').length },
          ]}
          toolbar={<button className="btn btn-sm btn-primary" onClick={() => setEdit({ capacity: 6, floor: '1st floor', equipment: 'TV' })}><Plus size={14} /> Add room</button>}
          actions={r => <>
            <button className="icon-btn sm" onClick={() => setEdit(r)} aria-label="Edit"><Pencil size={14} /></button>
            <button className="icon-btn sm danger" onClick={() => setDel(r)} aria-label="Delete"><Trash2 size={14} /></button>
          </>}
        />
      </div>
      <FormModal open={!!edit} title={edit?.id ? `Edit ${edit.name}` : 'Add room'} initial={edit ?? {}} onClose={() => setEdit(null)}
        fields={[
          { name: 'name', label: 'Room name', type: 'text', required: true },
          { name: 'capacity', label: 'Seats', type: 'number', required: true, min: 1, half: true },
          { name: 'floor', label: 'Floor', type: 'text', required: true, half: true },
          { name: 'equipment', label: 'Equipment', type: 'text', placeholder: 'TV, VC camera, whiteboard' },
        ]}
        onSubmit={v => {
          const r = { ...v, capacity: Number(v.capacity) } as Room
          if (r.capacity < 1) return 'Capacity must be at least 1'
          if (edit?.id) { update('rooms', edit.id, r); toast('Room updated') } else { add('rooms', { ...r, id: 'r' + Date.now().toString(36) }); toast(`${r.name} added`) }
        }} />
      <Confirm open={!!del} onClose={() => setDel(null)} title="Delete room?"
        text={`${del?.name} will be removed. ${del ? db.meetings.filter(m => m.roomId === del.id && m.date >= today() && m.status === 'Scheduled').length : 0} upcoming meetings will become online-only.`}
        onConfirm={() => {
          if (!del) return
          db.meetings.filter(m => m.roomId === del.id).forEach(m => update('meetings', m.id, { roomId: 'r0', mode: 'Online' }))
          remove('rooms', del.id); toast('Room deleted', 'info')
        }} />
    </>
  )
}

function Workload() {
  const { db, update, toast } = useDB()
  const L = useLookup()
  const [edit, setEdit] = useState<{ id: string; capacity: number; name: string } | null>(null)
  const rows = db.employees.map(e => {
    const open = db.tasks.filter(t => t.assigneeId === e.id && t.status !== 'Done')
    const weight = open.reduce((a, t) => a + (t.priority === 'Urgent' ? 2 : 1), 0)
    return { id: e.id, e, open: open.length, weight, overdue: open.filter(isOverdue).length, util: pct(weight, e.capacity) }
  })
  const over = rows.filter(r => r.weight > r.e.capacity)
  return (
    <>
      {over.length > 0 && <div className="banner warn"><AlertTriangle size={14} /> {over.length} {over.length === 1 ? 'person is' : 'people are'} over-allocated: {over.map(r => r.e.name).join(', ')}. Reassign tasks from the Projects board.</div>}
      <div className="card">
        <DataTable
          rows={rows}
          initialSort={{ key: 'util', dir: -1 }}
          search={r => `${r.e.name} ${r.e.title}`}
          filters={[
            { key: 'dept', label: 'Department', options: L.deptOptions, get: r => r.e.deptId },
            { key: 'state', label: 'Load', options: [{ value: 'over', label: 'Over-allocated' }, { value: 'high', label: 'High (75%+)' }, { value: 'ok', label: 'Healthy' }], get: r => (r.weight > r.e.capacity ? 'over' : r.util >= 75 ? 'high' : 'ok') },
          ]}
          rowClass={r => (r.weight > r.e.capacity ? 'row-overdue' : '')}
          columns={[
            { key: 'name', label: 'Employee', sort: r => r.e.name, render: r => <span className="row gap-8"><Avatar name={r.e.name} size={26} /><span><div className="strong">{r.e.name}</div><div className="muted small">{r.e.title}</div></span></span> },
            { key: 'dept', label: 'Department', sort: r => L.deptName(r.e.deptId), render: r => <span className="muted">{L.deptName(r.e.deptId)}</span> },
            { key: 'open', label: 'Open tasks', align: 'right', sort: r => r.open, render: r => <a className="link" href={`#/projects?view=list`} onClick={e => e.stopPropagation()}>{r.open}</a> },
            { key: 'overdue', label: 'Overdue', align: 'right', sort: r => r.overdue, render: r => r.overdue ? <span className="text-red strong">{r.overdue}</span> : <span className="faint">0</span> },
            { key: 'util', label: 'Load vs capacity', sort: r => r.util, width: 260, render: r => (
              <div className="load">
                <div className="load-track"><div className={`load-fill ${r.weight > r.e.capacity ? 'over' : r.util >= 75 ? 'warn' : ''}`} style={{ width: `${Math.min(100, r.util)}%` }} /></div>
                <span className="small">{r.weight}/{r.e.capacity}</span>
              </div>) },
            { key: 'flag', label: '', render: r => r.weight > r.e.capacity ? <Badge tone="red">Over-allocated</Badge> : r.util >= 75 ? <Badge tone="amber">High</Badge> : <Badge tone="green">OK</Badge> },
          ]}
          actions={r => <button className="icon-btn sm" onClick={() => setEdit({ id: r.id, capacity: r.e.capacity, name: r.e.name })} aria-label="Edit capacity"><Pencil size={14} /></button>}
        />
        <div className="muted small" style={{ padding: '8px 16px 14px' }}>Load counts open tasks; urgent tasks count double. Capacity is set per person.</div>
      </div>
      <FormModal open={!!edit} title={`Capacity: ${edit?.name}`} initial={edit ?? {}} onClose={() => setEdit(null)} width={400}
        fields={[{ name: 'capacity', label: 'Task capacity', type: 'number', required: true, min: 1 }]}
        onSubmit={v => { if (!edit) return; if (Number(v.capacity) < 1) return 'Capacity must be at least 1'; update('employees', edit.id, { capacity: Number(v.capacity) }); toast('Capacity updated') }} />
    </>
  )
}
