import { useState } from 'react'
import { MonitorCog, Plus, Pencil, Trash2, KeyRound, Laptop, AlertTriangle, IndianRupee, UserPlus, Undo2 } from 'lucide-react'
import { useDB, useLookup } from '../store'
import type { Asset, Software } from '../data/types'
import { Avatar, Badge, Confirm, DataTable, FormModal, PageHeader, StatCard, StatusBadge, Tabs } from '../components/ui'
import { addDays, daysFrom, fmtDate, inr, today, uid } from '../lib/utils'

type Tab = 'licences' | 'assets'
export const renewalDue = (s: Software) => daysFrom(s.renewal) <= 14

export default function ITAdmin() {
  const { db } = useDB()
  const [tab, setTab] = useState<Tab>('licences')
  const monthly = db.software.reduce((a, s) => a + s.seats * s.costPerSeat, 0)
  const due = db.software.filter(renewalDue)
  return (
    <div className="page">
      <PageHeader icon={<MonitorCog size={18} />} title="IT admin" sub="Software licences and hardware assets" />
      <div className="stats-grid">
        <StatCard label="Monthly licence cost" value={inr(monthly)} sub={`${inr(monthly * 12)} per year`} icon={<IndianRupee size={16} />} />
        <StatCard label="Licences" value={db.software.length} sub={`${db.software.reduce((a, s) => a + s.seats, 0)} seats`} icon={<KeyRound size={16} />} tone="purple" />
        <StatCard label="Renewals due" value={due.length} sub="Within 14 days or lapsed" icon={<AlertTriangle size={16} />} tone="amber" onClick={() => setTab('licences')} />
        <StatCard label="Assets" value={db.assets.length} sub={`${db.assets.filter(a => a.status === 'Spare').length} spare · ${db.assets.filter(a => a.status === 'Repair').length} in repair`} icon={<Laptop size={16} />} tone="teal" onClick={() => setTab('assets')} />
      </div>
      <Tabs<Tab> value={tab} onChange={setTab} tabs={[{ value: 'licences', label: <><KeyRound size={14} /> Software licences</>, count: due.length }, { value: 'assets', label: <><Laptop size={14} /> Asset register</> }]} />
      {tab === 'licences' ? <Licences /> : <Assets />}
    </div>
  )
}

function Licences() {
  const { db, add, update, remove, toast } = useDB()
  const L = useLookup()
  const [edit, setEdit] = useState<Partial<Software> | null>(null)
  const [del, setDel] = useState<Software | null>(null)
  const monthly = db.software.reduce((a, s) => a + s.seats * s.costPerSeat, 0)
  return (
    <div className="card">
      <DataTable<Software>
        rows={db.software}
        initialSort={{ key: 'renewal', dir: 1 }}
        search={s => `${s.name} ${s.category}`}
        filters={[{ key: 'cat', label: 'Category', options: [...new Set(db.software.map(s => s.category))].map(c => ({ value: c, label: c })), get: s => s.category }]}
        rowClass={s => (daysFrom(s.renewal) < 0 ? 'row-overdue' : '')}
        toolbar={<button className="btn btn-sm btn-primary" onClick={() => setEdit({ seats: 1, costPerSeat: 500, renewal: addDays(today(), 30), category: 'Productivity', ownerId: 'e17' })}><Plus size={14} /> Add licence</button>}
        columns={[
          { key: 'name', label: 'Software', sort: s => s.name, render: s => <div><div className="strong">{s.name}</div><div className="muted small">{s.category}</div></div> },
          { key: 'seats', label: 'Seats', align: 'right', sort: s => s.seats },
          { key: 'cps', label: 'Cost / seat', align: 'right', sort: s => s.costPerSeat, render: s => inr(s.costPerSeat) },
          { key: 'total', label: 'Monthly', align: 'right', sort: s => s.seats * s.costPerSeat, render: s => <b>{inr(s.seats * s.costPerSeat)}</b> },
          { key: 'owner', label: 'Owner', sort: s => L.empName(s.ownerId), render: s => <span className="row gap-8"><Avatar name={L.empName(s.ownerId)} size={22} />{L.empName(s.ownerId)}</span> },
          { key: 'renewal', label: 'Renewal', sort: s => s.renewal, render: s => {
            const n = daysFrom(s.renewal)
            return <span className="row gap-8">{fmtDate(s.renewal)}{n < 0 ? <Badge tone="red">Lapsed {-n}d</Badge> : n <= 14 ? <Badge tone="amber">Renewal due · {n}d</Badge> : null}</span>
          } },
        ]}
        actions={s => <>
          {renewalDue(s) && <button className="btn btn-sm" onClick={() => { update('software', s.id, { renewal: addDays(s.renewal < today() ? today() : s.renewal, 365) }); toast(`${s.name} renewed for 12 months`) }}>Renew</button>}
          <button className="icon-btn sm" onClick={() => setEdit(s)} aria-label="Edit"><Pencil size={14} /></button>
          <button className="icon-btn sm danger" onClick={() => setDel(s)} aria-label="Delete"><Trash2 size={14} /></button>
        </>}
      />
      <div className="table-total"><span>Monthly total</span><b>{inr(monthly)}</b></div>
      <FormModal open={!!edit} title={edit?.id ? `Edit ${edit.name}` : 'Add licence'} initial={edit ?? {}} onClose={() => setEdit(null)}
        fields={[
          { name: 'name', label: 'Software', type: 'text', required: true, half: true },
          { name: 'category', label: 'Category', type: 'select', required: true, half: true, options: ['Productivity', 'Communication', 'Design', 'Engineering', 'Recruitment', 'Finance', 'Security'].map(c => ({ value: c, label: c })) },
          { name: 'seats', label: 'Seats', type: 'number', required: true, min: 1, third: true },
          { name: 'costPerSeat', label: 'Cost / seat / month (₹)', type: 'number', required: true, min: 0, third: true },
          { name: 'renewal', label: 'Renewal date', type: 'date', required: true, third: true },
          { name: 'ownerId', label: 'Owner', type: 'select', required: true, options: L.empOptions },
        ]}
        onSubmit={v => {
          const s = { ...v, seats: Number(v.seats), costPerSeat: Number(v.costPerSeat) } as Software
          if (edit?.id) { update('software', edit.id, s); toast('Licence updated') } else { add('software', { ...s, id: uid('s') }); toast(`${s.name} added`) }
        }}>
        {v => <div className="muted small" style={{ marginTop: 8 }}>Monthly cost: <b>{inr((Number(v.seats) || 0) * (Number(v.costPerSeat) || 0))}</b></div>}
      </FormModal>
      <Confirm open={!!del} onClose={() => setDel(null)} title="Remove licence?" text={`${del?.name} will be removed from the register.`} onConfirm={() => { if (del) { remove('software', del.id); toast('Licence removed', 'info') } }} />
    </div>
  )
}

function Assets() {
  const { db, add, update, remove, toast } = useDB()
  const L = useLookup()
  const [edit, setEdit] = useState<Partial<Asset> | null>(null)
  const [assign, setAssign] = useState<Asset | null>(null)
  const [del, setDel] = useState<Asset | null>(null)
  const nextTag = (type: string) => `ART-${(type || 'XX').slice(0, 2).toUpperCase()}-${String(db.assets.length + 1).padStart(3, '0')}`
  return (
    <div className="card">
      <DataTable<Asset>
        rows={db.assets}
        search={a => `${a.tag} ${a.model} ${a.type} ${L.empName(a.assignedTo || undefined)}`}
        filters={[
          { key: 'status', label: 'Status', options: ['In use', 'Spare', 'Repair', 'Retired'].map(s => ({ value: s, label: s })), get: a => a.status },
          { key: 'type', label: 'Type', options: [...new Set(db.assets.map(a => a.type))].map(t => ({ value: t, label: t })), get: a => a.type },
        ]}
        toolbar={<button className="btn btn-sm btn-primary" onClick={() => setEdit({ type: 'Laptop', status: 'Spare', purchased: today(), assignedTo: '' })}><Plus size={14} /> Add asset</button>}
        columns={[
          { key: 'tag', label: 'Tag', sort: a => a.tag, render: a => <span className="mono strong">{a.tag}</span> },
          { key: 'type', label: 'Asset', sort: a => a.type, render: a => <div><div className="strong">{a.model}</div><div className="muted small">{a.type}</div></div> },
          { key: 'assigned', label: 'Assigned to', sort: a => (a.assignedTo ? L.empName(a.assignedTo) : 'zz'), render: a => a.assignedTo ? <span className="row gap-8"><Avatar name={L.empName(a.assignedTo)} size={22} />{L.empName(a.assignedTo)}</span> : <span className="faint">Unassigned</span> },
          { key: 'purchased', label: 'Purchased', sort: a => a.purchased, render: a => fmtDate(a.purchased) },
          { key: 'status', label: 'Status', sort: a => a.status, render: a => <StatusBadge value={a.status} /> },
        ]}
        actions={a => <>
          {a.assignedTo ? (
            <button className="btn btn-sm" onClick={() => { update('assets', a.id, { assignedTo: '', status: 'Spare' }); toast(`${a.tag} returned to IT`) }}><Undo2 size={14} /> Return</button>
          ) : a.status !== 'Retired' && a.status !== 'Repair' ? (
            <button className="btn btn-sm" onClick={() => setAssign(a)}><UserPlus size={14} /> Assign</button>
          ) : null}
          <button className="icon-btn sm" onClick={() => setEdit(a)} aria-label="Edit"><Pencil size={14} /></button>
          <button className="icon-btn sm danger" onClick={() => setDel(a)} aria-label="Delete"><Trash2 size={14} /></button>
        </>}
      />
      <FormModal open={!!edit} title={edit?.id ? `Edit ${edit.tag}` : 'Add asset'} initial={edit ?? {}} onClose={() => setEdit(null)}
        fields={[
          { name: 'type', label: 'Type', type: 'select', required: true, half: true, options: ['Laptop', 'Monitor', 'Phone', 'VC camera', 'Tablet', 'Printer'].map(t => ({ value: t, label: t })) },
          { name: 'model', label: 'Model', type: 'text', required: true, half: true },
          { name: 'tag', label: 'Asset tag', type: 'text', half: true, placeholder: 'Auto-generated if blank' },
          { name: 'purchased', label: 'Purchased', type: 'date', required: true, half: true },
          { name: 'status', label: 'Status', type: 'select', required: true, half: true, options: ['In use', 'Spare', 'Repair', 'Retired'].map(s => ({ value: s, label: s })) },
          { name: 'assignedTo', label: 'Assigned to', type: 'select', half: true, options: L.empOptions },
        ]}
        validate={v => (v.status === 'In use' && !v.assignedTo ? 'An asset that is "In use" must be assigned to someone' : null)}
        onSubmit={v => {
          const a = { ...v, assignedTo: v.assignedTo || '', status: v.assignedTo && v.status === 'Spare' ? 'In use' : v.status, tag: v.tag || nextTag(v.type) } as Asset
          if (edit?.id) { update('assets', edit.id, a); toast('Asset updated') } else { add('assets', { ...a, id: uid('as') }); toast(`${a.tag} added`) }
        }} />
      <FormModal open={!!assign} title={`Assign ${assign?.tag}`} initial={{ to: '' }} onClose={() => setAssign(null)} width={420} submitLabel="Assign"
        fields={[{ name: 'to', label: 'Employee', type: 'select', required: true, options: L.empOptions }]}
        onSubmit={v => { if (!assign) return; update('assets', assign.id, { assignedTo: v.to, status: 'In use' }); toast(`${assign.tag} assigned to ${L.empName(v.to)}`) }} />
      <Confirm open={!!del} onClose={() => setDel(null)} title="Delete asset?" text={`${del?.tag} (${del?.model}) will be removed from the register.`} onConfirm={() => { if (del) { remove('assets', del.id); toast('Asset deleted', 'info') } }} />
    </div>
  )
}
