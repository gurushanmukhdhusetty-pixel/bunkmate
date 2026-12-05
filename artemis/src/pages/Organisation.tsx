import { useEffect, useState } from 'react'
import { Network, Plus, Pencil, Trash2, Users, Building2, ChevronDown, ChevronRight, Mail, ListTree, LayoutGrid } from 'lucide-react'
import { useDB, useLookup } from '../store'
import type { Department, Employee } from '../data/types'
import { Avatar, Confirm, DataTable, FormModal, PageHeader, StatusBadge, Tabs } from '../components/ui'
import type { Field } from '../components/ui'
import { fmtDate, inrShort, today, uid } from '../lib/utils'
import { setQuery, useRoute } from '../lib/router'

type Tab = 'departments' | 'chart' | 'directory'
const COLORS = ['#1F6FEB', '#0E9F8E', '#D9480F', '#7C5CDB', '#C2255C', '#5C7CFA', '#2B8A3E', '#E67700']

export default function Organisation() {
  const { db, add, update, remove, toast } = useDB()
  const L = useLookup()
  const route = useRoute()
  const [tab, setTab] = useState<Tab>('departments')
  const [emp, setEmp] = useState<Partial<Employee> | null>(null)
  const [dept, setDept] = useState<Partial<Department> | null>(null)
  const [delEmp, setDelEmp] = useState<Employee | null>(null)
  const [delDept, setDelDept] = useState<Department | null>(null)
  const [deptFilter, setDeptFilter] = useState('')

  useEffect(() => {
    const id = route.query.get('emp')
    if (id) { const e = db.employees.find(x => x.id === id); if (e) { setTab('directory'); setEmp(e) } }
  }, [route.query.toString()]) // eslint-disable-line react-hooks/exhaustive-deps

  const empFields: Field[] = [
    { name: 'name', label: 'Full name', type: 'text', required: true, half: true },
    { name: 'title', label: 'Job title', type: 'text', required: true, half: true },
    { name: 'email', label: 'Email', type: 'email', required: true, half: true },
    { name: 'deptId', label: 'Department', type: 'select', required: true, options: L.deptOptions, half: true },
    { name: 'managerId', label: 'Reports to', type: 'select', options: db.employees.filter(e => e.id !== emp?.id).map(e => ({ value: e.id, label: `${e.name} (${e.title})` })), half: true },
    { name: 'status', label: 'Status', type: 'select', required: true, options: ['Active', 'On notice', 'Inactive'].map(s => ({ value: s, label: s })), half: true },
    { name: 'joined', label: 'Joined', type: 'date', required: true, half: true },
    { name: 'capacity', label: 'Task capacity', type: 'number', required: true, min: 1, half: true, hint: 'Max open tasks before flagged over-allocated' },
  ]
  const deptFields: Field[] = [
    { name: 'name', label: 'Department name', type: 'text', required: true },
    { name: 'headId', label: 'Head', type: 'select', required: true, options: L.empOptions, half: true },
    { name: 'color', label: 'Colour', type: 'select', required: true, half: true, options: COLORS.map((c, i) => ({ value: c, label: ['Blue', 'Teal', 'Rust', 'Violet', 'Rose', 'Indigo', 'Green', 'Amber'][i] })) },
  ]

  const closeEmp = () => { setEmp(null); setQuery('emp', null) }

  return (
    <div className="page">
      <PageHeader icon={<Network size={18} />} title="Organisation" sub={`${db.employees.length} people · ${db.departments.length} departments`}
        actions={<>
          <button className="btn" onClick={() => setDept({ color: COLORS[db.departments.length % COLORS.length], headId: 'e1' })}><Building2 size={14} /> New department</button>
          <button className="btn btn-primary" onClick={() => setEmp({ status: 'Active', joined: today(), capacity: 8, deptId: db.departments[0]?.id, managerId: 'e1' })}><Plus size={14} /> Add employee</button>
        </>} />
      <Tabs<Tab> value={tab} onChange={setTab} tabs={[
        { value: 'departments', label: <><LayoutGrid size={14} /> Departments</>, count: db.departments.length },
        { value: 'chart', label: <><ListTree size={14} /> Org chart</> },
        { value: 'directory', label: <><Users size={14} /> Directory</>, count: db.employees.length },
      ]} />

      {tab === 'departments' && (
        <div className="grid-cards">
          {db.departments.map(d => {
            const people = db.employees.filter(e => e.deptId === d.id)
            const open = db.tasks.filter(t => t.status !== 'Done' && people.some(p => p.id === t.assigneeId)).length
            const budget = db.budgets.find(b => b.deptId === d.id)?.amount ?? 0
            return (
              <div key={d.id} className="card dept-card" style={{ ['--dc' as string]: d.color }}>
                <div className="row between">
                  <span className="dept-chip" />
                  <div className="row gap-4">
                    <button className="icon-btn sm" onClick={() => setDept(d)} aria-label="Edit department"><Pencil size={14} /></button>
                    <button className="icon-btn sm danger" onClick={() => setDelDept(d)} aria-label="Delete department"><Trash2 size={14} /></button>
                  </div>
                </div>
                <div className="strong" style={{ fontSize: 15 }}>{d.name}</div>
                <div className="row gap-8 small"><Avatar name={L.empName(d.headId)} size={22} /><span>{L.empName(d.headId)}</span><span className="muted">· Head</span></div>
                <div className="dept-stats">
                  <div><b>{people.length}</b><span>People</span></div>
                  <div><b>{open}</b><span>Open tasks</span></div>
                  <div><b>{inrShort(budget)}</b><span>Budget</span></div>
                </div>
                <div className="row between">
                  <div className="avatar-stack">{people.slice(0, 5).map(p => <Avatar key={p.id} name={p.name} size={24} />)}</div>
                  <button className="link small" onClick={() => { setDeptFilter(d.id); setTab('directory') }}>View people</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {tab === 'chart' && (
        <div className="card org-card">
          <div className="org">
            {db.employees.filter(e => !e.managerId || !db.employees.some(m => m.id === e.managerId)).map(root => <OrgNode key={root.id} e={root} onOpen={setEmp} depth={0} />)}
          </div>
        </div>
      )}

      {tab === 'directory' && (
        <div className="card">
          <DataTable<Employee>
            key={deptFilter}
            rows={deptFilter ? db.employees.filter(e => e.deptId === deptFilter) : db.employees}
            search={e => `${e.name} ${e.title} ${e.email}`}
            toolbar={deptFilter ? <button className="btn btn-sm" onClick={() => setDeptFilter('')}>{L.deptName(deptFilter)} ✕</button> : undefined}
            filters={[
              { key: 'dept', label: 'Department', options: L.deptOptions, get: e => e.deptId },
              { key: 'status', label: 'Status', options: ['Active', 'On notice', 'Inactive'].map(s => ({ value: s, label: s })), get: e => e.status },
            ]}
            onRowClick={e => setEmp(e)}
            columns={[
              { key: 'name', label: 'Name', sort: e => e.name, render: e => <span className="row gap-8"><Avatar name={e.name} size={28} /><span><div className="strong">{e.name}</div><div className="muted small">{e.email}</div></span></span> },
              { key: 'title', label: 'Title', sort: e => e.title },
              { key: 'dept', label: 'Department', sort: e => L.deptName(e.deptId), render: e => <span className="row gap-8"><span className="dot" style={{ background: L.dept(e.deptId)?.color }} />{L.deptName(e.deptId)}</span> },
              { key: 'mgr', label: 'Reports to', sort: e => L.empName(e.managerId ?? undefined), render: e => e.managerId ? L.empName(e.managerId) : <span className="faint">—</span> },
              { key: 'joined', label: 'Joined', sort: e => e.joined, render: e => fmtDate(e.joined) },
              { key: 'status', label: 'Status', sort: e => e.status, render: e => <StatusBadge value={e.status} /> },
            ]}
            actions={e => <>
              <a className="icon-btn sm" href={`mailto:${e.email}`} aria-label="Email"><Mail size={14} /></a>
              <button className="icon-btn sm" onClick={() => setEmp(e)} aria-label="Edit"><Pencil size={14} /></button>
              <button className="icon-btn sm danger" onClick={() => setDelEmp(e)} aria-label="Delete"><Trash2 size={14} /></button>
            </>}
          />
        </div>
      )}

      <FormModal drawer open={!!emp} title={emp?.id ? emp.name ?? 'Employee' : 'Add employee'} fields={empFields} initial={emp ?? {}} onClose={closeEmp}
        submitLabel={emp?.id ? 'Save changes' : 'Add employee'}
        onSubmit={v => {
          const patch = { ...v, managerId: v.managerId || null, capacity: Number(v.capacity) } as Employee
          if (emp?.id) {
            if (patch.managerId === emp.id) return 'An employee cannot report to themselves'
            update('employees', emp.id, patch); toast('Employee updated')
          } else { add('employees', { ...patch, id: uid('e') }); toast(`${v.name} added to ${L.deptName(v.deptId)}`) }
        }}>
        {() => emp?.id ? (
          <div className="task-meta">
            <div>{db.tasks.filter(t => t.assigneeId === emp.id && t.status !== 'Done').length} open tasks · {db.employees.filter(x => x.managerId === emp.id).length} direct reports</div>
          </div>
        ) : null}
      </FormModal>
      <FormModal open={!!dept} title={dept?.id ? 'Edit department' : 'New department'} fields={deptFields} initial={dept ?? {}} onClose={() => setDept(null)}
        onSubmit={v => {
          if (dept?.id) { update('departments', dept.id, v as Partial<Department>); toast('Department updated') }
          else { const id = uid('d'); add('departments', { ...(v as Department), id }); add('budgets', { id: uid('b'), deptId: id, amount: 0 }); toast(`${v.name} created`) }
        }} />
      <Confirm open={!!delEmp} onClose={() => setDelEmp(null)} title="Remove employee?"
        text={`${delEmp?.name} will be removed. Their direct reports will move to ${delEmp?.managerId ? L.empName(delEmp.managerId) : 'no manager'}.`}
        onConfirm={() => {
          if (!delEmp) return
          if (['e1', 'e2', 'e5'].includes(delEmp.id)) { toast('This person is a demo role user and cannot be removed', 'error'); return }
          db.employees.filter(e => e.managerId === delEmp.id).forEach(e => update('employees', e.id, { managerId: delEmp.managerId }))
          remove('employees', delEmp.id); toast(`${delEmp.name} removed`, 'info')
        }} />
      <Confirm open={!!delDept} onClose={() => setDelDept(null)} title="Delete department?"
        text={db.employees.some(e => e.deptId === delDept?.id) ? `${delDept?.name} still has people. Move them to another department first.` : `${delDept?.name} will be removed.`}
        label={db.employees.some(e => e.deptId === delDept?.id) ? 'OK' : 'Delete'}
        onConfirm={() => {
          if (!delDept || db.employees.some(e => e.deptId === delDept.id)) return
          remove('departments', delDept.id); toast('Department deleted', 'info')
        }} />
    </div>
  )
}

function OrgNode({ e, onOpen, depth }: { e: Employee; onOpen: (e: Employee) => void; depth: number }) {
  const { db } = useDB()
  const L = useLookup()
  const [open, setOpen] = useState(depth < 2)
  const reports = db.employees.filter(x => x.managerId === e.id)
  const d = L.dept(e.deptId)
  return (
    <div className="org-node">
      <div className="org-card-item" style={{ ['--dc' as string]: d?.color }}>
        {reports.length > 0 ? (
          <button className="icon-btn sm" onClick={() => setOpen(o => !o)} aria-label={open ? 'Collapse' : 'Expand'}>{open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</button>
        ) : <span style={{ width: 24 }} />}
        <button className="org-person" onClick={() => onOpen(e)}>
          <Avatar name={e.name} size={32} />
          <span><span className="strong">{e.name}</span><span className="muted small">{e.title}</span></span>
        </button>
        <span className="org-dept small">{d?.name}</span>
        {reports.length > 0 && <span className="muted small">{reports.length} report{reports.length > 1 ? 's' : ''}</span>}
      </div>
      {open && reports.length > 0 && (
        <div className="org-children">
          {reports.map(r => <OrgNode key={r.id} e={r} onOpen={onOpen} depth={depth + 1} />)}
        </div>
      )}
    </div>
  )
}
