import { useEffect, useMemo, useState } from 'react'
import { FolderKanban, Plus, LayoutGrid, List, Briefcase, Pencil, Trash2, CalendarClock, AlertCircle, Link2, Check, User } from 'lucide-react'
import { assignError, isLead } from '../lib/access'
import { healthClass, projectHealth } from '../lib/health'
import { useDB, useLookup } from '../store'
import type { Project, Task, TaskStatus } from '../data/types'
import { Avatar, Badge, Confirm, DataTable, EmptyState, FormModal, PageHeader, Progress, Segmented, StatusBadge } from '../components/ui'
import type { Field, Values } from '../components/ui'
import { daysFrom, fmtDate, inr, pct, relDay, today, uid, addDays } from '../lib/utils'
import { useRoute, setQuery } from '../lib/router'

const COLS: TaskStatus[] = ['To do', 'In progress', 'Review', 'Done']
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'] as const
type View = 'board' | 'list' | 'projects'

export const isOverdue = (t: Task) => t.status !== 'Done' && daysFrom(t.due) < 0

export function useTaskFields(): Field[] {
  const L = useLookup()
  return [
    { name: 'title', label: 'Title', type: 'text', required: true, placeholder: 'What needs to be done?' },
    { name: 'projectId', label: 'Project', type: 'select', required: true, options: L.projOptions, half: true },
    { name: 'assigneeId', label: 'Assignee', type: 'select', required: true, options: L.empOptions, half: true },
    { name: 'status', label: 'Status', type: 'select', required: true, options: COLS.map(c => ({ value: c, label: c })), third: true },
    { name: 'priority', label: 'Priority', type: 'select', required: true, options: PRIORITIES.map(c => ({ value: c, label: c })), third: true },
    { name: 'due', label: 'Due date', type: 'date', required: true, third: true },
    { name: 'notes', label: 'Notes', type: 'textarea', rows: 3, placeholder: 'Context, links, acceptance criteria…' },
  ]
}

export default function Projects() {
  const { db, add, update, remove, me, role, toast, taskTouched } = useDB()
  const L = useLookup()
  const route = useRoute()
  const taskFields = useTaskFields()
  const [view, setView] = useState<View>((route.query.get('view') as View) || 'board')
  const [mine, setMine] = useState(!isLead(role))
  const [projectId, setProjectId] = useState(route.query.get('project') ?? '')
  const [editing, setEditing] = useState<Partial<Task> | null>(null)
  const [projEdit, setProjEdit] = useState<Partial<Project> | null>(null)
  const [delTask, setDelTask] = useState<Task | null>(null)
  const [delProj, setDelProj] = useState<Project | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [overCol, setOverCol] = useState<TaskStatus | null>(null)

  useEffect(() => { setMine(!isLead(role)) }, [role])

  // deep links: ?task=, ?new=task, ?project=, ?view=
  useEffect(() => {
    const t = route.query.get('task')
    if (t) { const task = db.tasks.find(x => x.id === t); if (task) setEditing(task) }
    if (route.query.get('new') === 'task') newTask()
    const p = route.query.get('project'); if (p) { setProjectId(p); setView(v => (v === 'projects' ? 'board' : v)) }
    const v = route.query.get('view') as View | null; if (v) setView(v)
  }, [route.query.toString()]) // eslint-disable-line react-hooks/exhaustive-deps

  const newTask = (status: TaskStatus = 'To do') => setEditing({ status, priority: 'Medium', due: addDays(today(), 3), assigneeId: me, projectId: projectId || db.projects[0]?.id, notes: '' })
  const closeTask = () => { setEditing(null); setQuery('task', null); setQuery('new', null) }

  const tasks = useMemo(() => db.tasks.filter(t => (!mine || t.assigneeId === me) && (!projectId || t.projectId === projectId)), [db.tasks, mine, me, projectId])
  const overdueCount = tasks.filter(isOverdue).length

  const saveTask = (v: Values) => {
    const t = { ...editing, ...v } as Task
    if (!editing?.id || editing.assigneeId !== t.assigneeId) { const err = assignError(db, role, me, t.assigneeId); if (err) return err }
    if (editing?.id) {
      update('tasks', t.id, t)
      toast('Task updated')
    } else {
      t.id = uid('t'); t.created = today()
      add('tasks', t)
      toast(`Task created: ${t.title}`)
    }
    taskTouched(t)
  }

  const move = (id: string, status: TaskStatus) => {
    const t = db.tasks.find(x => x.id === id)
    if (!t || t.status === status) return
    update('tasks', id, { status })
    toast(status === 'Done' ? `Completed: ${t.title}` : `Moved to ${status}`)
  }

  const projStats = (p: Project) => {
    const ts = db.tasks.filter(t => t.projectId === p.id)
    const done = ts.filter(t => t.status === 'Done').length
    return { total: ts.length, done, pct: pct(done, ts.length), overdue: ts.filter(isOverdue).length }
  }

  const projectFields: Field[] = [
    { name: 'name', label: 'Project name', type: 'text', required: true },
    { name: 'client', label: 'Client', type: 'text', required: true, half: true, placeholder: 'Internal' },
    { name: 'ownerId', label: 'Owner', type: 'select', required: true, options: L.empOptions, half: true },
    { name: 'deptId', label: 'Department', type: 'select', required: true, options: L.deptOptions, half: true },
    { name: 'status', label: 'Status', type: 'select', required: true, options: ['Planning', 'Sandbox', 'Client Review', 'Live', 'On hold'].map(s => ({ value: s, label: s })), half: true },
    { name: 'start', label: 'Start', type: 'date', required: true, third: true },
    { name: 'due', label: 'Due', type: 'date', required: true, third: true },
    { name: 'budget', label: 'Budget (₹)', type: 'number', required: true, min: 0, third: true },
  ]

  const proj = projectId ? L.proj(projectId) : undefined

  return (
    <div className="page">
      <PageHeader icon={<FolderKanban size={18} />} title={proj ? proj.name : 'Projects & tasks'}
        sub={proj ? `${proj.client} · owned by ${L.empName(proj.ownerId)} · due ${fmtDate(proj.due)}` : `${db.projects.length} projects · ${db.tasks.filter(t => t.status !== 'Done').length} open tasks`}
        actions={<>
          <button className="btn" onClick={() => setProjEdit({ status: 'Planning', start: today(), due: addDays(today(), 30), budget: 50000, ownerId: me, client: 'Internal', deptId: L.emp(me)?.deptId })}><Briefcase size={14} /> New project</button>
          <button className="btn btn-primary" onClick={() => newTask()}><Plus size={14} /> New task</button>
        </>} />

      <div className="toolbar">
        <Segmented<View> value={view} onChange={v => { setView(v); setQuery('view', v) }} options={[
          { value: 'board', label: <><LayoutGrid size={14} /> Board</> },
          { value: 'list', label: <><List size={14} /> List</> },
          { value: 'projects', label: <><Briefcase size={14} /> Projects</> },
        ]} />
        {view !== 'projects' && <>
          <select className="select-sm" value={projectId} onChange={e => { setProjectId(e.target.value); setQuery('project', e.target.value || null) }}>
            <option value="">All projects</option>
            {db.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button className={`btn btn-sm ${mine ? 'btn-toggle-on' : ''}`} onClick={() => setMine(m => !m)}>
            <User size={14} /> My tasks{mine && <Check size={14} />}
          </button>
          {overdueCount > 0 && <Badge tone="red"><AlertCircle size={12} /> {overdueCount} overdue</Badge>}
        </>}
      </div>

      {view === 'board' && (
        <div className="kanban">
          {COLS.map(col => {
            const items = tasks.filter(t => t.status === col).sort((a, b) => a.due.localeCompare(b.due))
            return (
              <div key={col} className={`kcol ${overCol === col ? 'drop' : ''}`}
                onDragOver={e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (overCol !== col) setOverCol(col) }}
                onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverCol(null) }}
                onDrop={e => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain') || dragId; if (id) move(id, col); setOverCol(null); setDragId(null) }}>
                <div className="kcol-head">
                  <span className={`kdot s-${col.replace(' ', '').toLowerCase()}`} />
                  <span className="kcol-title">{col}</span>
                  <span className="kcol-count">{items.length}</span>
                  <button className="icon-btn sm" style={{ marginLeft: 'auto' }} onClick={() => newTask(col)} aria-label={`Add task to ${col}`}><Plus size={14} /></button>
                </div>
                <div className="kcol-body">
                  {items.map(t => {
                    const od = isOverdue(t)
                    return (
                      <div key={t.id} className={`kcard ${dragId === t.id ? 'dragging' : ''} ${od ? 'overdue' : ''}`} draggable tabIndex={0}
                        onDragStart={e => { e.dataTransfer.setData('text/plain', t.id); e.dataTransfer.effectAllowed = 'move'; setDragId(t.id) }}
                        onDragEnd={() => { setDragId(null); setOverCol(null) }}
                        onClick={() => setEditing(t)} onKeyDown={e => { if (e.key === 'Enter') setEditing(t) }}>
                        <div className="kcard-top">
                          <span className="kcard-proj">{L.proj(t.projectId)?.name ?? '—'}</span>
                          <PriorityFlag p={t.priority} />
                        </div>
                        <div className={`kcard-title ${t.status === 'Done' ? 'done' : ''}`}>{t.title}</div>
                        {t.source && <div className="kcard-src"><Link2 size={11} /> {t.source}</div>}
                        <div className="kcard-foot">
                          <span className={`due ${od ? 'od' : daysFrom(t.due) <= 1 && t.status !== 'Done' ? 'soon' : ''}`}><CalendarClock size={12} /> {od ? `${-daysFrom(t.due)}d overdue` : relDay(t.due)}</span>
                          <Avatar name={L.empName(t.assigneeId)} size={22} />
                        </div>
                      </div>
                    )
                  })}
                  {items.length === 0 && <div className="kempty">Drop tasks here</div>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {view === 'list' && (
        <div className="card">
          <DataTable<Task>
            key={route.query.get('filter') ?? 'all'}
            rows={route.query.get('filter') === 'overdue' ? tasks.filter(isOverdue) : tasks}
            search={t => `${t.title} ${L.empName(t.assigneeId)} ${L.proj(t.projectId)?.name}`}
            rowClass={t => (isOverdue(t) ? 'row-overdue' : '')}
            onRowClick={t => setEditing(t)}
            initialSort={{ key: 'due', dir: 1 }}
            toolbar={route.query.get('filter') === 'overdue' ? <button className="btn btn-sm" onClick={() => setQuery('filter', null)}>Showing overdue only ✕</button> : undefined}
            filters={[
              { key: 'status', label: 'Status', options: COLS.map(c => ({ value: c, label: c })), get: t => t.status },
              { key: 'priority', label: 'Priority', options: PRIORITIES.map(c => ({ value: c, label: c })), get: t => t.priority },
              { key: 'assignee', label: 'Assignee', options: L.empOptions, get: t => t.assigneeId },
            ]}
            columns={[
              { key: 'done', label: '', width: 32, render: t => (
                <button className={`check ${t.status === 'Done' ? 'on' : ''}`} aria-label="Toggle done" onClick={e => { e.stopPropagation(); move(t.id, t.status === 'Done' ? 'To do' : 'Done') }}>{t.status === 'Done' && <Check size={12} />}</button>
              ) },
              { key: 'title', label: 'Task', sort: t => t.title, render: t => <div><div className={`strong ${t.status === 'Done' ? 'done' : ''}`}>{t.title}</div>{t.source && <div className="muted small"><Link2 size={11} /> {t.source}</div>}</div> },
              { key: 'project', label: 'Project', sort: t => L.proj(t.projectId)?.name ?? '', render: t => <span className="muted">{L.proj(t.projectId)?.name}</span> },
              { key: 'assignee', label: 'Assignee', sort: t => L.empName(t.assigneeId), render: t => <span className="row gap-8"><Avatar name={L.empName(t.assigneeId)} size={22} />{L.empName(t.assigneeId)}</span> },
              { key: 'status', label: 'Status', sort: t => COLS.indexOf(t.status), render: t => <StatusBadge value={t.status} /> },
              { key: 'priority', label: 'Priority', sort: t => PRIORITIES.indexOf(t.priority), render: t => <PriorityFlag p={t.priority} label /> },
              { key: 'due', label: 'Due', sort: t => t.due, render: t => <span className={isOverdue(t) ? 'text-red strong' : ''}>{fmtDate(t.due)}{isOverdue(t) && ` · ${-daysFrom(t.due)}d late`}</span> },
            ]}
            actions={t => <>
              <button className="icon-btn sm" onClick={() => setEditing(t)} aria-label="Edit"><Pencil size={14} /></button>
              <button className="icon-btn sm danger" onClick={() => setDelTask(t)} aria-label="Delete"><Trash2 size={14} /></button>
            </>}
          />
        </div>
      )}

      {view === 'projects' && (
        db.projects.length === 0 ? <EmptyState title="No projects" text="Create your first project to start tracking work." /> :
        <div className="grid-cards">
          {db.projects.map(p => {
            const s = projStats(p)
            const late = p.status !== 'Live' && daysFrom(p.due) < 0
            return (
              <div key={p.id} className="card proj-card">
                <div className="row between">
                  <span className="row gap-8"><StatusBadge value={p.status} />{(() => { const h = projectHealth(db, p); return <span className={'health ' + healthClass(h.health)} title={`${h.progress}% done vs ${h.expected}% of timeline elapsed`}>{h.health}</span> })()}</span>
                  <div className="row gap-4">
                    <button className="icon-btn sm" onClick={() => setProjEdit(p)} aria-label="Edit project"><Pencil size={14} /></button>
                    <button className="icon-btn sm danger" onClick={() => setDelProj(p)} aria-label="Delete project"><Trash2 size={14} /></button>
                  </div>
                </div>
                <button className="proj-name" onClick={() => { setProjectId(p.id); setView('board'); setQuery('project', p.id) }}>{p.name}</button>
                <div className="muted small">{p.client} · {L.deptName(p.deptId)}</div>
                <div className="proj-progress">
                  <div className="row between small"><span className="muted">{s.done}/{s.total} tasks done</span><b>{s.pct}%</b></div>
                  <Progress value={s.pct} tone={s.pct === 100 ? 'green' : 'blue'} />
                </div>
                <div className="proj-meta">
                  <span className="row gap-8"><Avatar name={L.empName(p.ownerId)} size={22} /> {L.empName(p.ownerId)}</span>
                  <span className={late ? 'text-red' : 'muted'}>Due {fmtDate(p.due)}</span>
                </div>
                <div className="row between small proj-foot">
                  <span className="muted">Budget {inr(p.budget)}</span>
                  {s.overdue > 0 ? <Badge tone="red">{s.overdue} overdue</Badge> : <Badge tone="green">On track</Badge>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <FormModal drawer open={!!editing} title={editing?.id ? 'Edit task' : 'New task'} fields={taskFields} initial={editing ?? {}}
        onClose={closeTask} onSubmit={saveTask} submitLabel={editing?.id ? 'Save changes' : 'Create task'}
        onDelete={editing?.id ? () => { remove('tasks', editing.id!); toast('Task deleted', 'info') } : undefined}>
        {v => editing?.id ? (
          <div className="task-meta">
            {editing.source && <div><Link2 size={12} /> Created from <b>{editing.source}</b></div>}
            <div>Created {fmtDate(editing.created ?? '')} · ID {editing.id}</div>
            {v.due && v.status !== 'Done' && daysFrom(v.due) < 0 && <div className="text-red"><AlertCircle size={12} /> Overdue by {-daysFrom(v.due)} day(s); escalated to the Chief Manager by automation.</div>}
          </div>
        ) : null}
      </FormModal>

      <FormModal open={!!projEdit} title={projEdit?.id ? 'Edit project' : 'New project'} fields={projectFields} initial={projEdit ?? {}}
        onClose={() => setProjEdit(null)} submitLabel={projEdit?.id ? 'Save' : 'Create project'}
        validate={v => (v.due && v.start && v.due < v.start ? 'Due date must be after the start date' : null)}
        onSubmit={v => {
          if (projEdit?.id) { update('projects', projEdit.id, v as Partial<Project>); toast('Project updated') }
          else { add('projects', { ...(v as Project), id: uid('p') }); toast(`Project created: ${v.name}`) }
        }} />

      <Confirm open={!!delTask} onClose={() => setDelTask(null)} title="Delete task?" text={`"${delTask?.title}" will be permanently removed.`}
        onConfirm={() => { if (delTask) { remove('tasks', delTask.id); toast('Task deleted', 'info') } }} />
      <Confirm open={!!delProj} onClose={() => setDelProj(null)} title="Delete project?"
        text={`"${delProj?.name}" and its ${delProj ? db.tasks.filter(t => t.projectId === delProj.id).length : 0} tasks will be permanently removed.`}
        onConfirm={() => {
          if (!delProj) return
          db.tasks.filter(t => t.projectId === delProj.id).forEach(t => remove('tasks', t.id))
          remove('projects', delProj.id)
          if (projectId === delProj.id) setProjectId('')
          toast('Project deleted', 'info')
        }} />
    </div>
  )
}

export function PriorityFlag({ p, label }: { p: Task['priority']; label?: boolean }) {
  return <span className={`prio prio-${p.toLowerCase()}`} title={`${p} priority`}><span className="prio-bars"><i /><i /><i /></span>{label && p}</span>
}
