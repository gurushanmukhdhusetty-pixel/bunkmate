import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays, Plus, ChevronLeft, ChevronRight, MapPin, Video, Users, Clock, ArrowLeft, CheckCircle2, XCircle, Pencil,
  Trash2, ListChecks, NotebookPen, ShieldCheck, AlertTriangle, Ban, Link2, User, Check, Monitor, Building2, ArrowRight, CalendarCheck, Wand2,
} from 'lucide-react'
import { isLead } from '../lib/access'
import { useDB, useLookup } from '../store'
import type { ActionItem, Meeting } from '../data/types'
import { Avatar, AvatarStack, Badge, Card, Confirm, EmptyState, Modal, PageHeader, PeoplePicker, Segmented, StatusBadge, StatCard } from '../components/ui'
import { addDays, daysFrom, fmtDate, fmtDateLong, nowMin, parseDate, relDay, toMin, today, uid, weekday, ymd } from '../lib/utils'
import { checkBooking, durationMin } from '../lib/meetings'
import { navigate, setQuery, useRoute } from '../lib/router'

type View = 'week' | 'agenda'
const HOUR0 = 8, HOUR1 = 20, ROW = 52

const mondayOf = (date: string) => { const t = parseDate(date); const wd = (t.getDay() + 6) % 7; t.setDate(t.getDate() - wd); return ymd(t) }
const modeIcon = (m: Meeting['mode'], s = 12) => m === 'Online' ? <Video size={s} /> : m === 'Hybrid' ? <Monitor size={s} /> : <Building2 size={s} />

export default function Meetings() {
  const route = useRoute()
  const id = route.path[1]
  return id ? <MeetingDetail id={id} /> : <MeetingsHome />
}

function MeetingsHome() {
  const { db, me, role } = useDB()
  const L = useLookup()
  const route = useRoute()
  const [view, setView] = useState<View>('week')
  const [weekStart, setWeekStart] = useState(mondayOf(today()))
  const [mine, setMine] = useState(!isLead(role))
  const [booking, setBooking] = useState<Partial<Meeting> | null>(null)

  useEffect(() => { setMine(!isLead(role)) }, [role])
  useEffect(() => {
    if (route.query.get('new')) setBooking(blankMeeting(me, route.query.get('date') ?? undefined, route.query.get('room') ?? undefined, route.query.get('start') ?? undefined))
  }, [route.query.toString()]) // eslint-disable-line react-hooks/exhaustive-deps

  const meetings = useMemo(() => db.meetings.filter(m => !mine || m.attendees.includes(me) || m.organiserId === me), [db.meetings, mine, me])
  const todays = meetings.filter(m => m.date === today() && m.status !== 'Cancelled').sort((a, b) => a.start.localeCompare(b.start))
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const weekMeetings = meetings.filter(m => m.date >= days[0] && m.date <= days[6] && m.status !== 'Cancelled')
  const weekHours = weekMeetings.reduce((a, m) => a + durationMin(m), 0) / 60
  const inPerson = weekMeetings.filter(m => m.mode !== 'Online').length
  const nm = nowMin()
  const next = todays.find(m => toMin(m.end) > nm && m.status === 'Scheduled')

  return (
    <div className="page">
      <PageHeader icon={<CalendarDays size={18} />} title="Meetings" sub="Book rooms, run meetings and turn decisions into tasks"
        actions={<button className="btn btn-primary" onClick={() => setBooking(blankMeeting(me))}><Plus size={14} /> Book meeting</button>} />

      <div className="stats-grid">
        <StatCard label="Today" value={todays.length} sub={next ? <>Next: <b>{next.title}</b> at {next.start}</> : 'Nothing else today'} icon={<CalendarCheck size={16} />} />
        <StatCard label="This week" value={weekMeetings.length} sub={`${weekHours.toFixed(1)} hours in meetings`} icon={<Clock size={16} />} tone="purple" />
        <StatCard label="In person / hybrid" value={inPerson} sub={`${weekMeetings.length - inPerson} online-only`} icon={<Building2 size={16} />} tone="teal" />
        <StatCard label="Open action items" value={db.meetings.flatMap(m => m.actions).filter(a => !a.taskId).length} sub="Not yet converted to tasks" icon={<ListChecks size={16} />} tone="amber" />
      </div>

      <div className="toolbar">
        <Segmented<View> value={view} onChange={setView} options={[{ value: 'week', label: 'Week' }, { value: 'agenda', label: 'Agenda' }]} />
        {view === 'week' && (
          <div className="row gap-4">
            <button className="icon-btn" onClick={() => setWeekStart(addDays(weekStart, -7))} aria-label="Previous week"><ChevronLeft size={16} /></button>
            <button className="btn btn-sm" onClick={() => setWeekStart(mondayOf(today()))}>This week</button>
            <button className="icon-btn" onClick={() => setWeekStart(addDays(weekStart, 7))} aria-label="Next week"><ChevronRight size={16} /></button>
            <span className="strong" style={{ marginLeft: 8 }}>{fmtDate(days[0])} – {fmtDate(days[6])}</span>
          </div>
        )}
        <button className={`btn btn-sm ${mine ? 'btn-toggle-on' : ''}`} onClick={() => setMine(m => !m)}><User size={14} /> My meetings{mine && <Check size={14} />}</button>
      </div>

      {view === 'week' ? (
        <div className="card cal-card">
          <div className="cal" style={{ ['--rows' as string]: HOUR1 - HOUR0 }}>
            <div className="cal-head">
              <div className="cal-gutter" />
              {days.map(d => (
                <div key={d} className={`cal-day-head ${d === today() ? 'today' : ''}`}>
                  <span>{weekday(d)}</span><b>{parseDate(d).getDate()}</b>
                </div>
              ))}
            </div>
            <div className="cal-body">
              <div className="cal-gutter">
                {Array.from({ length: HOUR1 - HOUR0 }, (_, i) => <div key={i} className="cal-hour" style={{ height: ROW }}>{String(HOUR0 + i).padStart(2, '0')}:00</div>)}
              </div>
              {days.map(d => (
                <div key={d} className={`cal-col ${d === today() ? 'today' : ''} ${parseDate(d).getDay() % 6 === 0 ? 'weekend' : ''}`}
                  onDoubleClick={e => {
                    const y = e.clientY - (e.currentTarget as HTMLElement).getBoundingClientRect().top
                    const h = Math.max(HOUR0, Math.min(HOUR1 - 1, HOUR0 + Math.floor(y / ROW)))
                    setBooking(blankMeeting(me, d, undefined, `${String(h).padStart(2, '0')}:00`))
                  }}>
                  {Array.from({ length: HOUR1 - HOUR0 }, (_, i) => <div key={i} className="cal-slot" style={{ height: ROW }} />)}
                  {d === today() && nm >= HOUR0 * 60 && nm <= HOUR1 * 60 && <div className="cal-now" style={{ top: ((nm - HOUR0 * 60) / 60) * ROW }} />}
                  {weekMeetings.filter(m => m.date === d).map(m => {
                    const top = ((toMin(m.start) - HOUR0 * 60) / 60) * ROW
                    const h = Math.max(22, (durationMin(m) / 60) * ROW - 2)
                    return (
                      <button key={m.id} className={`cal-event mode-${m.mode.replace(' ', '').toLowerCase()} ${m.status === 'Completed' ? 'completed' : ''}`} style={{ top, height: h }}
                        onClick={() => navigate('#/meetings/' + m.id)} title={`${m.title} · ${m.start}–${m.end}`}>
                        <span className="ce-title">{m.title}</span>
                        {h > 30 && <span className="ce-meta">{m.start}–{m.end} · {m.roomId !== 'r0' ? L.room(m.roomId)?.name : 'Online'}</span>}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
          <div className="cal-legend muted small">
            <span><i className="lg mode-inperson" /> In person</span><span><i className="lg mode-hybrid" /> Hybrid</span><span><i className="lg mode-online" /> Online</span>
            <span style={{ marginLeft: 'auto' }}>Double-click an empty slot to book</span>
          </div>
        </div>
      ) : (
        <Agenda meetings={meetings} />
      )}

      <BookingModal meeting={booking} onClose={() => { setBooking(null); setQuery('new', null) }} />
    </div>
  )
}

function Agenda({ meetings }: { meetings: Meeting[] }) {
  const L = useLookup()
  const upcoming = meetings.filter(m => m.date >= addDays(today(), -1)).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
  const groups = upcoming.reduce<Record<string, Meeting[]>>((acc, m) => { (acc[m.date] ||= []).push(m); return acc }, {})
  if (!upcoming.length) return <EmptyState icon={<CalendarDays size={20} />} title="No upcoming meetings" text="Book a meeting to see it here." />
  return (
    <div className="agenda">
      {Object.entries(groups).map(([date, ms]) => (
        <div key={date} className="agenda-day">
          <div className="agenda-date"><b>{relDay(date)}</b><span className="muted">{fmtDateLong(date)}</span></div>
          <div className="card">
            {ms.map(m => (
              <button key={m.id} className={`agenda-item ${m.status !== 'Scheduled' ? 'dim' : ''}`} onClick={() => navigate('#/meetings/' + m.id)}>
                <div className="agenda-time"><b>{m.start}</b><span className="muted small">{m.end}</span></div>
                <span className={`agenda-bar mode-${m.mode.replace(' ', '').toLowerCase()}`} />
                <div className="agenda-main">
                  <div className="strong">{m.title}</div>
                  <div className="muted small row gap-12 wrap">
                    <span className="row gap-4">{modeIcon(m.mode)} {m.mode}</span>
                    {m.roomId !== 'r0' && <span className="row gap-4"><MapPin size={12} /> {L.room(m.roomId)?.name}</span>}
                    <span className="row gap-4"><User size={12} /> {L.empName(m.organiserId)}</span>
                  </div>
                </div>
                <AvatarStack names={m.attendees.map(a => L.empName(a))} />
                <StatusBadge value={m.status} />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function blankMeeting(me: string, date = today(), roomId?: string, start?: string): Partial<Meeting> {
  let s = start
  if (!s) {
    const n = nowMin() + 60
    const h = Math.min(18, Math.max(9, Math.ceil(n / 60)))
    s = date === today() ? `${String(h).padStart(2, '0')}:00` : '10:00'
  }
  const e = `${String(Math.min(20, Number(s.slice(0, 2)) + 1)).padStart(2, '0')}:${s.slice(3)}`
  return { title: '', date, start: s, end: e, mode: 'In person', roomId: roomId ?? '', link: '', organiserId: me, attendees: [me], agenda: '', minutes: '', actions: [], status: 'Scheduled' }
}

export function BookingModal({ meeting, onClose }: { meeting: Partial<Meeting> | null; onClose: () => void }) {
  const { db, add, update, runAutomation, isOn, notify, toast } = useDB()
  const L = useLookup()
  const [m, setM] = useState<Partial<Meeting>>({})
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => { if (meeting) { setM(meeting); setErr(null) } }, [meeting])
  const set = <K extends keyof Meeting>(k: K, v: Meeting[K]) => setM(s => ({ ...s, [k]: v }))
  const chk = checkBooking(db, m, m.id)
  const clashOn = isOn('clash')
  const blocking = !!(chk.timeError || chk.roomRequired || chk.capacityIssue || (chk.roomClash && clashOn))
  const rooms = db.rooms.filter(r => r.id !== 'r0')
  const n = m.attendees?.length ?? 0

  const submit = () => {
    if (!m.title?.trim()) return setErr('Give the meeting a title.')
    if (!m.attendees?.length) return setErr('Add at least one attendee.')
    if (chk.timeError) return setErr(chk.timeError)
    if (chk.roomRequired) return setErr(chk.roomRequired)
    if (chk.capacityIssue) return setErr(`Over capacity: ${chk.capacityIssue}`)
    if (chk.roomClash && clashOn) {
      runAutomation('clash', `Blocked double-booking of ${L.room(m.roomId)?.name} on ${fmtDate(m.date!)} ${m.start}–${m.end} (clashes with "${chk.roomClash.title}")`)
      return setErr(`${L.room(m.roomId)?.name} is already booked ${chk.roomClash.start}–${chk.roomClash.end} for "${chk.roomClash.title}".`)
    }
    if (m.mode !== 'Online') runAutomation('clash', `Booking check passed: ${L.room(m.roomId)?.name}, ${fmtDate(m.date!)} ${m.start}–${m.end}`)
    const final = { ...m, roomId: m.mode === 'Online' ? 'r0' : m.roomId, link: m.mode === 'In person' ? '' : (m.link || `meet.morphius.demo/${(m.title || 'meeting').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}`) } as Meeting
    if (m.id) {
      update('meetings', m.id, final)
      toast('Meeting updated')
    } else {
      final.id = uid('m')
      add('meetings', final)
      notify(`Meeting booked: ${final.title}, ${relDay(final.date)} ${final.start}${final.roomId !== 'r0' ? ` in ${L.room(final.roomId)?.name}` : ''}`, 'success', { href: '#/meetings/' + final.id })
    }
    onClose()
  }

  return (
    <Modal open={!!meeting} onClose={onClose} title={m.id ? 'Edit meeting' : 'Book a meeting'} width={760}
      footer={<>
        <span className="kbd-hint">Ctrl + Enter</span>
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={submit} disabled={blocking}>{m.id ? 'Save changes' : 'Book meeting'}</button>
      </>}>
      <div className="booking" onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submit() } }}>
        <div className="booking-main">
          <div className="form-grid">
            <label className="field"><span className="field-label">Title<span className="req">*</span></span>
              <input value={m.title ?? ''} onChange={e => set('title', e.target.value)} placeholder="e.g. Client onboarding review" /></label>
            <label className="field third"><span className="field-label">Date</span><input type="date" value={m.date ?? ''} onChange={e => set('date', e.target.value)} /></label>
            <label className="field third"><span className="field-label">Start</span><input type="time" step={900} value={m.start ?? ''} onChange={e => set('start', e.target.value)} /></label>
            <label className="field third"><span className="field-label">End</span><input type="time" step={900} value={m.end ?? ''} onChange={e => set('end', e.target.value)} /></label>
            <div className="field"><span className="field-label">Mode</span>
              <Segmented<Meeting['mode']> value={m.mode ?? 'In person'} onChange={v => set('mode', v)} options={[
                { value: 'In person', label: <><Building2 size={14} /> In person</> },
                { value: 'Online', label: <><Video size={14} /> Online</> },
                { value: 'Hybrid', label: <><Monitor size={14} /> Hybrid</> },
              ]} />
            </div>
            {m.mode !== 'Online' && (
              <div className="field"><span className="field-label">Room<span className="req">*</span> <span className="muted">· {n} attendee{n === 1 ? '' : 's'}</span></span>
                <div className="room-pick">
                  {rooms.map(r => {
                    const busy = !chk.timeError && m.date && m.start && m.end ? checkBooking(db, { ...m, roomId: r.id }, m.id).roomClash : undefined
                    const small = n > r.capacity
                    return (
                      <button type="button" key={r.id} className={`room-opt ${m.roomId === r.id ? 'on' : ''} ${busy ? 'busy' : small ? 'small' : ''}`} onClick={() => set('roomId', r.id)}>
                        <div className="row between"><b>{r.name}</b><span className="row gap-4 small"><Users size={12} />{r.capacity}</span></div>
                        <div className="muted small">{r.floor} · {r.equipment}</div>
                        <div className="small room-state">{busy ? <><Ban size={12} /> Booked {busy.start}–{busy.end}</> : small ? <><AlertTriangle size={12} /> Too small for {n}</> : <><CheckCircle2 size={12} /> Available</>}</div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
            {m.mode !== 'In person' && (
              <label className="field"><span className="field-label">Video link</span>
                <input value={m.link ?? ''} onChange={e => set('link', e.target.value)} placeholder="Auto-generated if left blank" /></label>
            )}
            <div className="field"><span className="field-label">Attendees<span className="req">*</span></span>
              <PeoplePicker options={db.employees.map(e => ({ value: e.id, label: e.name, hint: e.title }))} value={m.attendees ?? []} onChange={v => set('attendees', v)} />
            </div>
            <label className="field"><span className="field-label">Agenda</span>
              <textarea rows={3} value={m.agenda ?? ''} onChange={e => set('agenda', e.target.value)} placeholder="One item per line" /></label>
          </div>
        </div>

        <aside className="booking-side">
          <div className="side-title"><ShieldCheck size={14} /> Booking checks</div>
          <CheckRow ok={!chk.timeError} label="Valid time slot" detail={chk.timeError ?? (m.start && m.end ? `${m.start}–${m.end} · ${durationMin(m as Meeting)} min` : undefined)} />
          {m.mode !== 'Online' && <>
            <CheckRow ok={!chk.roomRequired} label="Room selected" detail={chk.roomRequired ?? L.room(m.roomId)?.name} />
            <CheckRow ok={!chk.roomClash} warn={!!chk.roomClash && !clashOn} label="No room clash"
              detail={chk.roomClash ? `Clashes with "${chk.roomClash.title}" (${chk.roomClash.start}–${chk.roomClash.end})${clashOn ? '' : '. Clash rule is off, so this will be allowed.'}` : m.roomId ? 'Room is free for this slot' : undefined} />
            <CheckRow ok={!chk.capacityIssue} label="Room capacity" detail={chk.capacityIssue ?? (m.roomId ? `${n} of ${L.room(m.roomId)?.capacity} seats` : undefined)} />
          </>}
          <CheckRow ok={chk.peopleClashes.length === 0} warn label="Attendees free"
            detail={chk.peopleClashes.length ? chk.peopleClashes.map(c => `${L.empName(c.empId)} is in "${c.meeting.title}"`).join('; ') : 'No calendar conflicts'} />
          {(chk.roomClash || chk.capacityIssue || chk.roomRequired) && m.mode !== 'Online' && chk.freeRooms.length > 0 && (
            <div className="suggest">
              <div className="muted small">Free rooms for this slot</div>
              {chk.freeRooms.map(r => (
                <button key={r} type="button" className="btn btn-sm" onClick={() => set('roomId', r)}>{L.room(r)?.name} · {L.room(r)?.capacity} seats <ArrowRight size={12} /></button>
              ))}
            </div>
          )}
          <div className="muted small side-note">Clash rule is <b>{clashOn ? 'on' : 'off'}</b>. Manage it under Automation.</div>
          {err && <div className="form-error">{err}</div>}
        </aside>
      </div>
    </Modal>
  )
}

function CheckRow({ ok, warn, label, detail }: { ok: boolean; warn?: boolean; label: string; detail?: string }) {
  return (
    <div className={`check-row ${ok ? 'ok' : warn ? 'warn' : 'bad'}`}>
      {ok ? <CheckCircle2 size={14} /> : warn ? <AlertTriangle size={14} /> : <XCircle size={14} />}
      <div><div className="strong small">{label}</div>{detail && <div className="muted small">{detail}</div>}</div>
    </div>
  )
}

/* ------------------------- Detail ------------------------- */
function MeetingDetail({ id }: { id: string }) {
  const { db, update, remove, toast, completeMeeting, convertAction, isOn, me } = useDB()
  const L = useLookup()
  const m = db.meetings.find(x => x.id === id)
  const [editing, setEditing] = useState<Partial<Meeting> | null>(null)
  const [agenda, setAgenda] = useState(m?.agenda ?? '')
  const [minutes, setMinutes] = useState(m?.minutes ?? '')
  const [del, setDel] = useState(false)
  const [newAct, setNewAct] = useState<Partial<ActionItem>>({ text: '', ownerId: me, due: addDays(today(), 2) })

  useEffect(() => { setAgenda(m?.agenda ?? ''); setMinutes(m?.minutes ?? '') }, [m?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!m) return (
    <div className="page"><EmptyState title="Meeting not found" text="It may have been deleted." action={<a className="btn" href="#/meetings">Back to meetings</a>} /></div>
  )
  const room = L.room(m.roomId)
  const dirty = agenda !== m.agenda || minutes !== m.minutes
  const save = () => { update('meetings', m.id, { agenda, minutes }); toast('Notes saved') }
  const addAction = () => {
    if (!newAct.text?.trim()) return
    update('meetings', m.id, { actions: [...m.actions, { id: uid('a'), text: newAct.text.trim(), ownerId: newAct.ownerId!, due: newAct.due! }] })
    setNewAct({ text: '', ownerId: newAct.ownerId, due: newAct.due })
  }
  const pending = m.actions.filter(a => !a.taskId).length
  const extract = () => {
    const people = m.attendees.map(id => ({ id, first: L.empName(id).split(' ')[0].toLowerCase() }))
    const found: ActionItem[] = []
    for (const raw of minutes.split('\n')) {
      const mt = raw.trim().match(/^(?:[-*•]\s*)?(?:\[\s?\]\s*|action(?:\s*item)?\s*[:\-]\s*|todo\s*[:\-]?\s*|ai\s*[:\-]\s*)(.+)$/i)
      if (!mt) continue
      const text = mt[1].trim().replace(/^./, c => c.toUpperCase())
      if (!text || m.actions.some(a => a.text.toLowerCase() === text.toLowerCase()) || found.some(a => a.text === text)) continue
      const words = text.toLowerCase().match(/[a-z]+/g) ?? [] as string[]
      const owner = people.find(p => words.includes(p.first))?.id ?? m.organiserId
      const dm = text.match(/\bby\s+(\d{4}-\d{2}-\d{2})/i)
      found.push({ id: uid('a'), text, ownerId: owner, due: dm ? dm[1] : addDays(today(), 2) })
    }
    if (!found.length) { toast('No action lines found. Start lines with "Action:", "TODO" or "- [ ]"', 'error'); return }
    update('meetings', m.id, { minutes, actions: [...m.actions, ...found] })
    toast(`Extracted ${found.length} action item${found.length > 1 ? 's' : ''} from minutes`)
  }
  const d = daysFrom(m.date)

  return (
    <div className="page">
      <a href="#/meetings" className="back"><ArrowLeft size={14} /> All meetings</a>
      <div className="page-head">
        <div>
          <div className="row gap-8 wrap" style={{ marginBottom: 6 }}>
            <StatusBadge value={m.status} /><StatusBadge value={m.mode} />
            {d === 0 && m.status === 'Scheduled' && <Badge tone="blue">Today</Badge>}
          </div>
          <h1>{m.title}</h1>
          <p className="muted row gap-12 wrap">
            <span className="row gap-4"><CalendarDays size={14} /> {fmtDateLong(m.date)}</span>
            <span className="row gap-4"><Clock size={14} /> {m.start}–{m.end} ({durationMin(m)} min)</span>
            {room && room.id !== 'r0' && <span className="row gap-4"><MapPin size={14} /> {room.name}, {room.floor}</span>}
            {m.link && <span className="row gap-4"><Video size={14} /> {m.link}</span>}
          </p>
        </div>
        <div className="row gap-8 wrap">
          {m.status === 'Scheduled' && <>
            <button className="btn" onClick={() => setEditing(m)}><Pencil size={14} /> Edit</button>
            <button className="btn" onClick={() => { update('meetings', m.id, { status: 'Cancelled' }); toast('Meeting cancelled. Room released', 'info') }}><XCircle size={14} /> Cancel</button>
            <button className="btn btn-primary" onClick={() => { if (dirty) update('meetings', m.id, { agenda, minutes }); completeMeeting(m.id) }}><CheckCircle2 size={14} /> Mark complete</button>
          </>}
          {m.status !== 'Scheduled' && <button className="btn" onClick={() => { update('meetings', m.id, { status: 'Scheduled' }); toast('Meeting reopened') }}>Reopen</button>}
          <button className="icon-btn danger" onClick={() => setDel(true)} aria-label="Delete meeting"><Trash2 size={16} /></button>
        </div>
      </div>

      <div className="detail-grid">
        <div className="col gap-16">
          <Card title={<span className="row gap-8"><ListChecks size={16} /> Agenda</span>}>
            <textarea className="notes" rows={5} value={agenda} onChange={e => setAgenda(e.target.value)} placeholder="One item per line" />
          </Card>
          <Card title={<span className="row gap-8"><NotebookPen size={16} /> Minutes</span>}
            actions={<span className="row gap-8"><button className="btn btn-sm" onClick={extract} title='Parses lines starting with "Action:", "TODO" or "- [ ]"'><Wand2 size={12} /> Extract action items</button>{dirty ? <button className="btn btn-sm btn-primary" onClick={save}>Save notes</button> : <span className="muted small">Saved</span>}</span>}>
            <textarea className="notes" rows={6} value={minutes} onChange={e => setMinutes(e.target.value)} placeholder="Decisions, discussion points, open questions…" />
          </Card>
          <Card title={<span className="row gap-8"><CheckCircle2 size={16} /> Action items</span>}
            sub={isOn('actions') ? `${pending} pending · "Mark complete" converts them to tasks automatically` : 'Automation off: convert items manually'} pad={false}>
            <div className="actions-list">
              {m.actions.length === 0 && <div className="muted small" style={{ padding: 16 }}>No action items yet. Add one below.</div>}
              {m.actions.map(a => {
                const task = a.taskId ? db.tasks.find(t => t.id === a.taskId) : undefined
                return (
                  <div key={a.id} className="action-row">
                    <div className="grow">
                      <div className="strong">{a.text}</div>
                      <div className="muted small row gap-12"><span className="row gap-4"><Avatar name={L.empName(a.ownerId)} size={18} />{L.empName(a.ownerId)}</span><span>Due {fmtDate(a.due)}</span></div>
                    </div>
                    {a.taskId ? (
                      <a className="btn btn-sm" href={'#/projects?task=' + a.taskId}><Link2 size={12} /> Task{task ? ` · ${task.status}` : ' (deleted)'}</a>
                    ) : (
                      <button className="btn btn-sm" onClick={() => convertAction(m.id, a.id)}><ArrowRight size={12} /> Convert to task</button>
                    )}
                    <button className="icon-btn sm danger" aria-label="Remove action item" onClick={() => update('meetings', m.id, { actions: m.actions.filter(x => x.id !== a.id) })}><Trash2 size={14} /></button>
                  </div>
                )
              })}
              <form className="action-add" onSubmit={e => { e.preventDefault(); addAction() }}>
                <input placeholder="Add an action item…" value={newAct.text} onChange={e => setNewAct(s => ({ ...s, text: e.target.value }))} />
                <select value={newAct.ownerId} onChange={e => setNewAct(s => ({ ...s, ownerId: e.target.value }))}>
                  {db.employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
                <input type="date" value={newAct.due} onChange={e => setNewAct(s => ({ ...s, due: e.target.value }))} />
                <button className="btn btn-primary btn-sm" type="submit"><Plus size={14} /> Add</button>
              </form>
            </div>
          </Card>
        </div>
        <div className="col gap-16">
          <Card title="Details">
            <dl className="dl">
              <dt>Organiser</dt><dd className="row gap-8"><Avatar name={L.empName(m.organiserId)} size={22} />{L.empName(m.organiserId)}</dd>
              <dt>Mode</dt><dd className="row gap-4">{modeIcon(m.mode, 14)} {m.mode}</dd>
              {room && room.id !== 'r0' && <><dt>Room</dt><dd>{room.name} · {room.capacity} seats<div className="muted small">{room.equipment}</div></dd></>}
              {m.link && <><dt>Link</dt><dd className="mono small">{m.link}</dd></>}
            </dl>
          </Card>
          <Card title={`Attendees (${m.attendees.length})`}>
            <div className="people-list">
              {m.attendees.map(a => (
                <div key={a} className="row gap-8"><Avatar name={L.empName(a)} size={26} /><div><div className="strong small">{L.empName(a)}</div><div className="muted small">{L.emp(a)?.title}</div></div></div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <BookingModal meeting={editing} onClose={() => setEditing(null)} />
      <Confirm open={del} onClose={() => setDel(false)} title="Delete meeting?" text={`"${m.title}" will be removed and its room released.`}
        onConfirm={() => { remove('meetings', m.id); toast('Meeting deleted', 'info'); navigate('#/meetings') }} />
    </div>
  )
}
