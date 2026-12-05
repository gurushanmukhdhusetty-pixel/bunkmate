import { useEffect, useState } from 'react'
import { FileText, Plus, Pencil, Trash2, Save, X, FolderOpen, BookOpen, ScrollText, FileSignature, ClipboardList, History, Lock, Send, ShieldCheck, KeyRound } from 'lucide-react'
import { useDB, useLookup } from '../store'
import type { Doc, Grant } from '../data/types'
import { Avatar, Badge, Confirm, DataTable, EmptyState, FormModal, PageHeader, Tabs } from '../components/ui'
import { activeGrant, canReadDoc, DURATIONS, isLead } from '../lib/access'
import type { Field } from '../components/ui'
import { clock, fmtDate, today, uid } from '../lib/utils'
import { setQuery, useRoute } from '../lib/router'

const TYPES: Doc['type'][] = ['SOP', 'Policy', 'Template', 'Guide', 'Contract']
const typeIcon = (t: Doc['type']) => ({ SOP: <ClipboardList size={14} />, Policy: <ScrollText size={14} />, Template: <FileText size={14} />, Guide: <BookOpen size={14} />, Contract: <FileSignature size={14} /> }[t])
const bump = (v: string) => { const [a, b] = v.split('.').map(Number); return `${a || 1}.${(b || 0) + 1}` }

export default function Documents() {
  const { db, add, update, remove, toast, me, role, requestAccess, revokeGrant } = useDB()
  const L = useLookup()
  const route = useRoute()
  const [type, setType] = useState<string>('')
  const [dept, setDept] = useState('')
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<string | null>(db.docs[0]?.id ?? null)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({ title: '', body: '' })
  const [creating, setCreating] = useState(false)
  const [del, setDel] = useState<Doc | null>(null)
  const [meta, setMeta] = useState<Doc | null>(null)
  const [tab, setTab] = useState<'library' | 'audit'>(route.query.get('tab') === 'audit' && isLead(role) ? 'audit' : 'library')
  const [dur, setDur] = useState('1d')
  const [reason, setReason] = useState('')
  const readable = (d: Doc) => canReadDoc(db, role, me, d)

  useEffect(() => {
    if (route.query.get('new') === 'doc') setCreating(true)
    const d = route.query.get('doc'); if (d) { setSel(d); setEditing(false) }
  }, [route.query.toString()]) // eslint-disable-line react-hooks/exhaustive-deps

  const docs = db.docs.filter(d => (!type || d.type === type) && (!dept || d.deptId === dept) && (!q || `${d.title} ${readable(d) ? d.body : ''}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => b.updated.localeCompare(a.updated))
  const doc = db.docs.find(d => d.id === sel)

  const open = doc ? readable(doc) : false
  const grant = doc ? activeGrant(db, doc.id, me) : undefined
  const pendingReq = doc ? db.approvals.find(a => a.kind === 'Access' && a.refId === doc.id && a.requestedBy === me && a.status === 'Pending') : undefined
  const startEdit = () => { if (doc && open) { setDraft({ title: doc.title, body: doc.body }); setEditing(true) } }
  const save = () => {
    if (!doc) return
    if (!draft.title.trim()) { toast('Title cannot be empty', 'error'); return }
    if (draft.title === doc.title && draft.body === doc.body) { setEditing(false); return }
    const v = bump(doc.version)
    update('docs', doc.id, { title: draft.title.trim(), body: draft.body, version: v, updated: today(), ownerId: doc.ownerId })
    setEditing(false)
    toast(`Saved as version ${v}`)
  }

  const fields: Field[] = [
    { name: 'title', label: 'Title', type: 'text', required: true },
    { name: 'type', label: 'Type', type: 'select', required: true, options: TYPES.map(t => ({ value: t, label: t })), third: true },
    { name: 'deptId', label: 'Department', type: 'select', required: true, options: L.deptOptions, third: true },
    { name: 'ownerId', label: 'Owner', type: 'select', required: true, options: L.empOptions, third: true },
    { name: 'clearance', label: 'Clearance', type: 'select', required: true, options: [{ value: 'All', label: 'Everyone' }, { value: 'Leads', label: 'Managers and above' }, { value: 'C-Suite', label: 'C-Suite only' }] },
    { name: 'body', label: 'Content', type: 'textarea', rows: 8, required: true },
  ]

  return (
    <div className="page">
      <PageHeader icon={<FileText size={18} />} title="Documents" sub="SOPs, policies, templates and contracts, versioned on every save"
        actions={<button className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={14} /> New document</button>} />
      {isLead(role) && <Tabs<'library' | 'audit'> value={tab} onChange={t => { setTab(t); setQuery('tab', t) }} tabs={[
        { value: 'library', label: <><FileText size={14} /> Library</> },
        { value: 'audit', label: <><ShieldCheck size={14} /> Access log</>, count: db.grants.filter(g => !g.revoked && (g.until === null || g.until > new Date().toISOString())).length },
      ]} />}
      {tab === 'audit' && isLead(role) ? <AccessLog onRevoke={revokeGrant} /> : <div className="docs">
        <aside className="docs-side card">
          <div className="docs-filters">
            <input placeholder="Search documents…" value={q} onChange={e => setQ(e.target.value)} />
            <div className="chip-row">
              <button className={`fchip ${!type ? 'on' : ''}`} onClick={() => setType('')}>All</button>
              {TYPES.map(t => <button key={t} className={`fchip ${type === t ? 'on' : ''}`} onClick={() => setType(type === t ? '' : t)}>{t} <span className="muted">{db.docs.filter(d => d.type === t).length}</span></button>)}
            </div>
            <select className="select-sm" value={dept} onChange={e => setDept(e.target.value)}><option value="">All departments</option>{db.departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
          </div>
          <div className="docs-list">
            {docs.length === 0 && <div className="muted small" style={{ padding: 16 }}>No documents match.</div>}
            {docs.map(d => (
              <button key={d.id} className={`doc-item ${sel === d.id ? 'on' : ''}`} onClick={() => { if (editing && sel !== d.id) setEditing(false); setSel(d.id); setQuery('doc', null) }}>
                <span className="doc-icon">{typeIcon(d.type)}</span>
                <span className="grow"><span className="strong small doc-title">{d.title}</span><span className="muted small">{d.type} · {L.deptName(d.deptId)} · v{d.version}</span></span>
                {!readable(d) && <span className="lock-chip"><Lock size={11} /></span>}
              </button>
            ))}
          </div>
        </aside>
        <section className="card doc-view">
          {!doc ? <EmptyState icon={<FolderOpen size={20} />} title="Select a document" text="Pick a document from the library to read or edit it." /> : (
            <>
              <header className="doc-head">
                <div className="grow">
                  <div className="row gap-8" style={{ marginBottom: 6 }}><Badge tone="blue">{doc.type}</Badge><Badge>v{doc.version}</Badge><span className="muted small">{L.deptName(doc.deptId)}</span>{doc.clearance && doc.clearance !== 'All' && <Badge tone="amber"><Lock size={11} /> {doc.clearance} only</Badge>}{grant && <Badge tone="green"><KeyRound size={11} /> Temporary access{grant.until ? ` until ${fmtDate(grant.until.slice(0, 10))} ${clock(grant.until)}` : ''}</Badge>}</div>
                  {editing ? <input className="doc-title-input" value={draft.title} onChange={e => setDraft(s => ({ ...s, title: e.target.value }))} /> : <h2>{doc.title}</h2>}
                  <div className="muted small row gap-8"><Avatar name={L.empName(doc.ownerId)} size={18} /> {L.empName(doc.ownerId)} · <History size={12} /> Updated {fmtDate(doc.updated)}</div>
                </div>
                <div className="row gap-8">
                  {editing ? <>
                    <button className="btn" onClick={() => setEditing(false)}><X size={14} /> Cancel</button>
                    <button className="btn btn-primary" onClick={save}><Save size={14} /> Save as v{bump(doc.version)}</button>
                  </> : open ? <>
                    {isLead(role) && <button className="btn" onClick={() => setMeta(doc)}>Details</button>}
                    <button className="btn" onClick={startEdit}><Pencil size={14} /> Edit</button>
                    {isLead(role) && <button className="icon-btn danger" onClick={() => setDel(doc)} aria-label="Delete document"><Trash2 size={16} /></button>}
                  </> : null}
                </div>
              </header>
              {!open ? (
                <div className="locked">
                  <span className="restricted-icon"><Lock size={22} /></span>
                  <h3>This file is blocked for {role}</h3>
                  <p className="muted small">Clearance required: {doc.clearance}. Request temporary or permanent access; Management and C-Suite are alerted instantly.</p>
                  {pendingReq ? <Badge tone="amber">Request pending approval · {DURATIONS.find(x => x.value === pendingReq.duration)?.label}</Badge> : (
                    <form className="locked-form" onSubmit={e => { e.preventDefault(); requestAccess(doc.id, dur, reason.trim()); setReason('') }}>
                      <select className="select-sm" value={dur} onChange={e => setDur(e.target.value)} aria-label="Duration">{DURATIONS.map(x => <option key={x.value} value={x.value}>{x.label}</option>)}</select>
                      <input placeholder="Reason (optional)" value={reason} onChange={e => setReason(e.target.value)} />
                      <button className="btn btn-primary btn-sm" type="submit"><Send size={14} /> Request access</button>
                    </form>
                  )}
                </div>
              ) : editing ? (
                <textarea className="doc-editor" value={draft.body} onChange={e => setDraft(s => ({ ...s, body: e.target.value }))}
                  onKeyDown={e => { if (e.key === 's' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save() } }} autoFocus />
              ) : (
                <article className="doc-body" onDoubleClick={startEdit}>
                  {doc.body.split('\n').map((line, i) => line.trim() ? <p key={i}>{line}</p> : <br key={i} />)}
                </article>
              )}
              {editing && <div className="muted small" style={{ padding: '0 24px 16px' }}>Ctrl + S to save. Each save bumps the version.</div>}
            </>
          )}
        </section>
      </div>}
      <FormModal open={creating} title="New document" fields={fields} initial={{ type: 'SOP', deptId: L.emp(me)?.deptId ?? 'ops', ownerId: L.emp(me) ? me : 'e2', body: '', clearance: 'All' }} width={640}
        onClose={() => { setCreating(false); setQuery('new', null) }} submitLabel="Create"
        onSubmit={v => { const id = uid('dc'); add('docs', { ...(v as Doc), id, version: '1.0', updated: today() }); setSel(id); toast(`Created "${v.title}" (v1.0)`) }} />
      <FormModal open={!!meta} title="Document details" fields={fields.filter(f => f.name !== 'body')} initial={meta ? { ...meta, clearance: meta.clearance ?? 'All' } : {}} onClose={() => setMeta(null)}
        onSubmit={v => { if (meta) { update('docs', meta.id, { title: v.title, type: v.type, deptId: v.deptId, ownerId: v.ownerId, clearance: v.clearance, updated: today() }); toast('Details updated') } }} />
      <Confirm open={!!del} onClose={() => setDel(null)} title="Delete document?" text={`"${del?.title}" will be permanently removed.`}
        onConfirm={() => { if (!del) return; remove('docs', del.id); setSel(db.docs.find(d => d.id !== del.id)?.id ?? null); toast('Document deleted', 'info') }} />
    </div>
  )
}

function AccessLog({ onRevoke }: { onRevoke: (id: string) => void }) {
  const { db } = useDB()
  const L = useLookup()
  const now = new Date().toISOString()
  const state = (g: Grant) => (g.revoked ? 'Revoked' : g.until && g.until <= now ? 'Expired' : 'Active')
  const reqs = db.approvals.filter(a => a.kind === 'Access' && a.refId && db.docs.some(d => d.id === a.refId))
  return (
    <div className="col gap-16">
      <div className="card">
        <DataTable<Grant>
          rows={db.grants}
          initialSort={{ key: 'at', dir: -1 }}
          search={g => `${L.empName(g.userId)} ${db.docs.find(d => d.id === g.docId)?.title}`}
          filters={[{ key: 'state', label: 'Status', options: ['Active', 'Expired', 'Revoked'].map(x => ({ value: x, label: x })), get: state }]}
          columns={[
            { key: 'doc', label: 'File', sort: g => db.docs.find(d => d.id === g.docId)?.title ?? '', render: g => <b>{db.docs.find(d => d.id === g.docId)?.title ?? 'Deleted file'}</b> },
            { key: 'user', label: 'Granted to', sort: g => L.empName(g.userId), render: g => <span className="row gap-8"><Avatar name={L.empName(g.userId)} size={22} />{L.empName(g.userId)}</span> },
            { key: 'by', label: 'Authorised by', sort: g => L.empName(g.approvedBy), render: g => L.empName(g.approvedBy) },
            { key: 'at', label: 'Granted', sort: g => g.at, render: g => `${fmtDate(g.at.slice(0, 10))} ${clock(g.at)}` },
            { key: 'until', label: 'Expires', sort: g => g.until ?? 'z', render: g => (g.until ? `${fmtDate(g.until.slice(0, 10))} ${clock(g.until)}` : 'Permanent') },
            { key: 'state', label: 'Status', sort: state, render: g => { const s = state(g); return <Badge tone={s === 'Active' ? 'green' : s === 'Expired' ? 'gray' : 'red'} dot>{s}</Badge> } },
          ]}
          actions={g => (state(g) === 'Active' ? <button className="btn btn-sm" onClick={() => onRevoke(g.id)}>Revoke</button> : null)}
        />
      </div>
      <div className="card">
        <div className="card-head"><div><h3 className="card-title">Request history</h3><div className="card-sub">Every file access request with its decision</div></div></div>
        <div style={{ marginTop: 12, borderTop: '1px solid var(--border)' }}>
          <DataTable
            rows={reqs}
            initialSort={{ key: 'created', dir: -1 }}
            columns={[
              { key: 'title', label: 'Request', render: a => <div><div className="strong">{a.title}</div>{a.reason && <div className="muted small">{a.reason}</div>}</div> },
              { key: 'by', label: 'Requested by', render: a => L.empName(a.requestedBy) },
              { key: 'created', label: 'Raised', sort: a => a.created, render: a => fmtDate(a.created) },
              { key: 'decided', label: 'Decided by', render: a => (a.decidedBy ? `${L.empName(a.decidedBy)} · ${clock(a.decidedAt!)}` : <span className="faint">—</span>) },
              { key: 'status', label: 'Status', render: a => <Badge tone={a.status === 'Approved' ? 'green' : a.status === 'Rejected' ? 'red' : 'amber'} dot>{a.status}</Badge> },
            ]}
          />
        </div>
      </div>
    </div>
  )
}
