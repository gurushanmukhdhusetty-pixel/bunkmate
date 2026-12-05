import { useEffect, useState } from 'react'
import { FileText, Plus, Pencil, Trash2, Save, X, FolderOpen, BookOpen, ScrollText, FileSignature, ClipboardList, History } from 'lucide-react'
import { useDB, useLookup } from '../store'
import type { Doc } from '../data/types'
import { Avatar, Badge, Confirm, EmptyState, FormModal, PageHeader } from '../components/ui'
import type { Field } from '../components/ui'
import { fmtDate, today, uid } from '../lib/utils'
import { setQuery, useRoute } from '../lib/router'

const TYPES: Doc['type'][] = ['SOP', 'Policy', 'Template', 'Guide', 'Contract']
const typeIcon = (t: Doc['type']) => ({ SOP: <ClipboardList size={14} />, Policy: <ScrollText size={14} />, Template: <FileText size={14} />, Guide: <BookOpen size={14} />, Contract: <FileSignature size={14} /> }[t])
const bump = (v: string) => { const [a, b] = v.split('.').map(Number); return `${a || 1}.${(b || 0) + 1}` }

export default function Documents() {
  const { db, add, update, remove, toast, me } = useDB()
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

  useEffect(() => {
    if (route.query.get('new') === 'doc') setCreating(true)
    const d = route.query.get('doc'); if (d) { setSel(d); setEditing(false) }
  }, [route.query.toString()]) // eslint-disable-line react-hooks/exhaustive-deps

  const docs = db.docs.filter(d => (!type || d.type === type) && (!dept || d.deptId === dept) && (!q || `${d.title} ${d.body}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => b.updated.localeCompare(a.updated))
  const doc = db.docs.find(d => d.id === sel)

  const startEdit = () => { if (doc) { setDraft({ title: doc.title, body: doc.body }); setEditing(true) } }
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
    { name: 'body', label: 'Content', type: 'textarea', rows: 8, required: true },
  ]

  return (
    <div className="page">
      <PageHeader icon={<FileText size={18} />} title="Documents" sub="SOPs, policies, templates and contracts, versioned on every save"
        actions={<button className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={14} /> New document</button>} />
      <div className="docs">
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
              </button>
            ))}
          </div>
        </aside>
        <section className="card doc-view">
          {!doc ? <EmptyState icon={<FolderOpen size={20} />} title="Select a document" text="Pick a document from the library to read or edit it." /> : (
            <>
              <header className="doc-head">
                <div className="grow">
                  <div className="row gap-8" style={{ marginBottom: 6 }}><Badge tone="blue">{doc.type}</Badge><Badge>v{doc.version}</Badge><span className="muted small">{L.deptName(doc.deptId)}</span></div>
                  {editing ? <input className="doc-title-input" value={draft.title} onChange={e => setDraft(s => ({ ...s, title: e.target.value }))} /> : <h2>{doc.title}</h2>}
                  <div className="muted small row gap-8"><Avatar name={L.empName(doc.ownerId)} size={18} /> {L.empName(doc.ownerId)} · <History size={12} /> Updated {fmtDate(doc.updated)}</div>
                </div>
                <div className="row gap-8">
                  {editing ? <>
                    <button className="btn" onClick={() => setEditing(false)}><X size={14} /> Cancel</button>
                    <button className="btn btn-primary" onClick={save}><Save size={14} /> Save as v{bump(doc.version)}</button>
                  </> : <>
                    <button className="btn" onClick={() => setMeta(doc)}>Details</button>
                    <button className="btn" onClick={startEdit}><Pencil size={14} /> Edit</button>
                    <button className="icon-btn danger" onClick={() => setDel(doc)} aria-label="Delete document"><Trash2 size={16} /></button>
                  </>}
                </div>
              </header>
              {editing ? (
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
      </div>
      <FormModal open={creating} title="New document" fields={fields} initial={{ type: 'SOP', deptId: L.emp(me)?.deptId, ownerId: me, body: '' }} width={640}
        onClose={() => { setCreating(false); setQuery('new', null) }} submitLabel="Create"
        onSubmit={v => { const id = uid('dc'); add('docs', { ...(v as Doc), id, version: '1.0', updated: today() }); setSel(id); toast(`Created "${v.title}" (v1.0)`) }} />
      <FormModal open={!!meta} title="Document details" fields={fields.filter(f => f.name !== 'body')} initial={meta ?? {}} onClose={() => setMeta(null)}
        onSubmit={v => { if (meta) { update('docs', meta.id, { title: v.title, type: v.type, deptId: v.deptId, ownerId: v.ownerId, updated: today() }); toast('Details updated') } }} />
      <Confirm open={!!del} onClose={() => setDel(null)} title="Delete document?" text={`"${del?.title}" will be permanently removed.`}
        onConfirm={() => { if (!del) return; remove('docs', del.id); setSel(db.docs.find(d => d.id !== del.id)?.id ?? null); toast('Document deleted', 'info') }} />
    </div>
  )
}
