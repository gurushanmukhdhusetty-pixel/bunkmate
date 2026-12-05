import { useEffect, useState } from 'react'
import { Handshake, Plus, TrendingUp, Trophy, XCircle, Percent, CalendarClock, Phone } from 'lucide-react'
import { useDB, useLookup } from '../store'
import type { Lead } from '../data/types'
import { Avatar, Card, Confirm, FormModal, PageHeader, StatCard, StatusBadge } from '../components/ui'
import type { Field } from '../components/ui'
import { addDays, daysFrom, inr, inrShort, pct, relDay, today, uid } from '../lib/utils'
import { setQuery, useRoute } from '../lib/router'

type LStage = Lead['stage']
const STAGES: LStage[] = ['New', 'Contacted', 'Proposal', 'Negotiation', 'Won', 'Lost']

export default function CRM() {
  const { db, add, update, remove, toast, me } = useDB()
  const L = useLookup()
  const route = useRoute()
  const [edit, setEdit] = useState<Partial<Lead> | null>(null)
  const [del, setDel] = useState<Lead | null>(null)
  const [drag, setDrag] = useState<string | null>(null)
  const [over, setOver] = useState<LStage | null>(null)
  const [owner, setOwner] = useState('')

  useEffect(() => {
    if (route.query.get('new') === 'lead') setEdit(blank())
    const id = route.query.get('lead'); if (id) { const l = db.leads.find(x => x.id === id); if (l) setEdit(l) }
  }, [route.query.toString()]) // eslint-disable-line react-hooks/exhaustive-deps

  const blank = (): Partial<Lead> => ({ stage: 'New', value: 100000, ownerId: db.employees.find(e => e.deptId === 'sales')?.id ?? me, next: addDays(today(), 2), source: 'LinkedIn' })
  const leads = db.leads.filter(l => !owner || l.ownerId === owner)
  const sum = (ls: Lead[]) => ls.reduce((a, l) => a + l.value, 0)
  const open = leads.filter(l => !['Won', 'Lost'].includes(l.stage))
  const won = leads.filter(l => l.stage === 'Won'), lost = leads.filter(l => l.stage === 'Lost')
  const followUps = open.slice().sort((a, b) => a.next.localeCompare(b.next))

  const fields: Field[] = [
    { name: 'company', label: 'Company', type: 'text', required: true, half: true },
    { name: 'contact', label: 'Contact person', type: 'text', required: true, half: true },
    { name: 'stage', label: 'Stage', type: 'select', required: true, options: STAGES.map(s => ({ value: s, label: s })), half: true },
    { name: 'value', label: 'Deal value (₹)', type: 'number', required: true, min: 0, half: true },
    { name: 'ownerId', label: 'Owner', type: 'select', required: true, options: L.empOptions, half: true },
    { name: 'source', label: 'Source', type: 'select', required: true, options: ['Referral', 'Event', 'LinkedIn', 'Partner', 'Website', 'Cold email'].map(s => ({ value: s, label: s })), half: true },
    { name: 'next', label: 'Next follow-up', type: 'date', required: true, half: true },
  ]

  const moveTo = (id: string, stage: LStage) => {
    const l = db.leads.find(x => x.id === id)
    if (!l || l.stage === stage) return
    update('leads', id, { stage })
    toast(stage === 'Won' ? `Deal won: ${l.company} (${inr(l.value)})` : `${l.company} moved to ${stage}`, stage === 'Lost' ? 'warn' : 'success')
  }

  return (
    <div className="page">
      <PageHeader icon={<Handshake size={18} />} title="CRM" sub="Lead pipeline, deal values and follow-ups"
        actions={<>
          <select className="select-sm" value={owner} onChange={e => setOwner(e.target.value)}><option value="">All owners</option>
            {[...new Set(db.leads.map(l => l.ownerId))].map(o => <option key={o} value={o}>{L.empName(o)}</option>)}</select>
          <button className="btn btn-primary" onClick={() => setEdit(blank())}><Plus size={14} /> New lead</button>
        </>} />
      <div className="stats-grid">
        <StatCard label="Open pipeline" value={inrShort(sum(open))} sub={`${open.length} active deals`} icon={<TrendingUp size={16} />} />
        <StatCard label="Won" value={inrShort(sum(won))} sub={`${won.length} deal${won.length === 1 ? '' : 's'}`} icon={<Trophy size={16} />} tone="green" />
        <StatCard label="Lost" value={inrShort(sum(lost))} sub={`${lost.length} deal${lost.length === 1 ? '' : 's'}`} icon={<XCircle size={16} />} tone="red" />
        <StatCard label="Win rate" value={`${pct(won.length, won.length + lost.length)}%`} sub="Of closed deals" icon={<Percent size={16} />} tone="purple" />
      </div>
      <div className="kanban kanban-6">
        {STAGES.map(s => {
          const items = leads.filter(l => l.stage === s)
          return (
            <div key={s} className={`kcol ${over === s ? 'drop' : ''}`}
              onDragOver={e => { e.preventDefault(); if (over !== s) setOver(s) }}
              onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null) }}
              onDrop={e => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain') || drag; if (id) moveTo(id, s); setOver(null); setDrag(null) }}>
              <div className="kcol-head"><StatusBadge value={s} /><span className="kcol-count">{items.length}</span><span className="kcol-sum">{inrShort(sum(items))}</span></div>
              <div className="kcol-body">
                {items.map(l => {
                  const n = daysFrom(l.next)
                  const closed = l.stage === 'Won' || l.stage === 'Lost'
                  return (
                    <div key={l.id} className={`kcard ${drag === l.id ? 'dragging' : ''}`} draggable tabIndex={0}
                      onDragStart={e => { e.dataTransfer.setData('text/plain', l.id); setDrag(l.id) }} onDragEnd={() => { setDrag(null); setOver(null) }}
                      onClick={() => setEdit(l)} onKeyDown={e => { if (e.key === 'Enter') setEdit(l) }}>
                      <div className="kcard-title">{l.company}</div>
                      <div className="muted small">{l.contact} · {l.source}</div>
                      <div className="deal-value">{inr(l.value)}</div>
                      <div className="kcard-foot">
                        {closed ? <span className="muted small">Closed</span> :
                          <span className={`due ${n < 0 ? 'od' : n <= 1 ? 'soon' : ''}`}><CalendarClock size={12} /> {n < 0 ? `Follow-up ${-n}d late` : relDay(l.next)}</span>}
                        <Avatar name={L.empName(l.ownerId)} size={20} />
                      </div>
                    </div>
                  )
                })}
                {items.length === 0 && <div className="kempty">Drop deals here</div>}
              </div>
            </div>
          )
        })}
      </div>
      <Card title={<span className="row gap-8"><Phone size={16} /> Upcoming follow-ups</span>} pad={false}>
        <div className="mini-list pad">
          {followUps.map(l => {
            const n = daysFrom(l.next)
            return (
              <button key={l.id} className="mini-item" onClick={() => setEdit(l)}>
                <div className="mini-time"><b className={n < 0 ? 'text-red' : n === 0 ? 'text-amber' : ''}>{relDay(l.next)}</b></div>
                <div className="grow"><div className="strong">{l.company}</div><div className="muted small">Call {l.contact} · owned by {L.empName(l.ownerId)}</div></div>
                <StatusBadge value={l.stage} />
                <b style={{ minWidth: 100, textAlign: 'right' }}>{inr(l.value)}</b>
              </button>
            )
          })}
        </div>
      </Card>
      <FormModal open={!!edit} title={edit?.id ? edit.company ?? 'Lead' : 'New lead'} fields={fields} initial={edit ?? {}} onClose={() => { setEdit(null); setQuery('new', null); setQuery('lead', null) }}
        onDelete={edit?.id ? () => setDel(edit as Lead) : undefined} submitLabel={edit?.id ? 'Save' : 'Create lead'}
        onSubmit={v => {
          const l = { ...v, value: Number(v.value) } as Lead
          if (edit?.id) { update('leads', edit.id, l); toast('Lead updated') }
          else { add('leads', { ...l, id: uid('ld') }); toast(`Lead created: ${l.company}`) }
        }} />
      <Confirm open={!!del} onClose={() => setDel(null)} title="Delete lead?" text={`${del?.company} will be removed from the pipeline.`} onConfirm={() => { if (del) { remove('leads', del.id); toast('Lead deleted', 'info') } }} />
    </div>
  )
}
