import { useEffect, useRef, useState } from 'react'
import { Inbox as InboxIcon, Hash, Plus, Send, Pencil, Trash2, Check, X, MessageSquare, ClipboardCheck } from 'lucide-react'
import { isLead } from '../lib/access'
import { useDB, useLookup } from '../store'
import type { Approval, Channel, Message } from '../data/types'
import { Avatar, Badge, Confirm, DataTable, EmptyState, FormModal, PageHeader, StatusBadge, Tabs } from '../components/ui'
import { clock, fmtDate, inr, relDay, today, uid, ymd } from '../lib/utils'
import { setQuery, useRoute } from '../lib/router'

type Tab = 'channels' | 'approvals'

export default function InboxPage() {
  const { db, role, me } = useDB()
  const route = useRoute()
  const [tab, setTab] = useState<Tab>((route.query.get('tab') as Tab) || 'channels')
  useEffect(() => { const t = route.query.get('tab') as Tab | null; if (t) setTab(t) }, [route.query])
  const pending = db.approvals.filter(a => a.status === 'Pending' && (isLead(role) || a.requestedBy === me)).length
  return (
    <div className="page">
      <PageHeader icon={<InboxIcon size={18} />} title="Inbox & approvals" sub="Team channels and everything waiting on a decision" />
      <Tabs<Tab> value={tab} onChange={t => { setTab(t); setQuery('tab', t) }} tabs={[
        { value: 'channels', label: <><MessageSquare size={14} /> Channels</> },
        { value: 'approvals', label: <><ClipboardCheck size={14} /> Approvals</>, count: pending },
      ]} />
      {tab === 'channels' ? <Channels /> : <Approvals />}
    </div>
  )
}

function Channels() {
  const { db, add, update, remove, me, toast } = useDB()
  const L = useLookup()
  const [active, setActive] = useState(db.channels[0]?.id ?? '')
  const [text, setText] = useState('')
  const [editCh, setEditCh] = useState<Partial<Channel> | null>(null)
  const [delCh, setDelCh] = useState<Channel | null>(null)
  const [editMsg, setEditMsg] = useState<{ id: string; text: string } | null>(null)
  const feedRef = useRef<HTMLDivElement>(null)
  const ch = db.channels.find(c => c.id === active) ?? db.channels[0]
  const msgs = db.messages.filter(m => m.channelId === ch?.id).sort((a, b) => a.at.localeCompare(b.at))

  useEffect(() => { feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight }) }, [msgs.length, ch?.id])

  const send = () => {
    if (!text.trim() || !ch) return
    add('messages', { id: uid('ms'), channelId: ch.id, authorId: me, text: text.trim(), at: new Date().toISOString() })
    setText('')
  }

  let lastDay = ''
  return (
    <div className="chat card">
      <aside className="chat-side">
        <div className="row between chat-side-head"><span className="muted small strong">CHANNELS</span>
          <button className="icon-btn sm" onClick={() => setEditCh({ name: '', topic: '' })} aria-label="New channel"><Plus size={14} /></button></div>
        {db.channels.map(c => {
          const count = db.messages.filter(m => m.channelId === c.id).length
          return (
            <button key={c.id} className={`chat-ch ${ch?.id === c.id ? 'on' : ''}`} onClick={() => setActive(c.id)}>
              <Hash size={14} /><span className="grow">{c.name}</span><span className="muted small">{count}</span>
            </button>
          )
        })}
      </aside>
      {ch ? (
        <section className="chat-main">
          <header className="chat-head">
            <div><div className="strong row gap-4"><Hash size={14} />{ch.name}</div><div className="muted small">{ch.topic}</div></div>
            <div className="row gap-4">
              <button className="icon-btn sm" onClick={() => setEditCh(ch)} aria-label="Edit channel"><Pencil size={14} /></button>
              <button className="icon-btn sm danger" onClick={() => setDelCh(ch)} aria-label="Delete channel"><Trash2 size={14} /></button>
            </div>
          </header>
          <div className="chat-feed" ref={feedRef}>
            {msgs.length === 0 && <EmptyState icon={<MessageSquare size={20} />} title={`Start the conversation in #${ch.name}`} text="Messages are saved and visible to everyone in this demo." />}
            {msgs.map((m: Message) => {
              const day = ymd(new Date(m.at))
              const sep = day !== lastDay
              lastDay = day
              return (
                <div key={m.id}>
                  {sep && <div className="chat-sep"><span>{relDay(day)}</span></div>}
                  <div className="msg">
                    <Avatar name={L.empName(m.authorId)} size={32} />
                    <div className="grow">
                      <div className="row gap-8"><b>{L.empName(m.authorId)}</b><span className="muted small">{L.emp(m.authorId)?.title} · {clock(m.at)}</span></div>
                      {editMsg?.id === m.id ? (
                        <form className="row gap-8" onSubmit={e => { e.preventDefault(); if (editMsg.text.trim()) { update('messages', m.id, { text: editMsg.text.trim() }); setEditMsg(null) } }}>
                          <input className="grow" autoFocus value={editMsg.text} onChange={e => setEditMsg({ id: m.id, text: e.target.value })} onKeyDown={e => { if (e.key === 'Escape') setEditMsg(null) }} />
                          <button className="icon-btn sm ok" type="submit" aria-label="Save"><Check size={14} /></button>
                          <button className="icon-btn sm" type="button" onClick={() => setEditMsg(null)} aria-label="Cancel"><X size={14} /></button>
                        </form>
                      ) : <div className="msg-text">{m.text}</div>}
                    </div>
                    {m.authorId === me && editMsg?.id !== m.id && (
                      <div className="msg-actions">
                        <button className="icon-btn sm" onClick={() => setEditMsg({ id: m.id, text: m.text })} aria-label="Edit message"><Pencil size={13} /></button>
                        <button className="icon-btn sm danger" onClick={() => { remove('messages', m.id); toast('Message deleted', 'info') }} aria-label="Delete message"><Trash2 size={13} /></button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          <form className="composer" onSubmit={e => { e.preventDefault(); send() }}>
            <Avatar name={L.empName(me)} size={28} />
            <textarea rows={1} value={text} placeholder={`Message #${ch.name}`} onChange={e => setText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }} />
            <button className="btn btn-primary" type="submit" disabled={!text.trim()}><Send size={14} /> Send</button>
          </form>
        </section>
      ) : <EmptyState title="No channels" text="Create a channel to start." />}

      <FormModal open={!!editCh} title={editCh?.id ? 'Edit channel' : 'New channel'} initial={editCh ?? {}} onClose={() => setEditCh(null)}
        fields={[{ name: 'name', label: 'Name', type: 'text', required: true, placeholder: 'e.g. design-reviews' }, { name: 'topic', label: 'Topic', type: 'text', placeholder: 'What is this channel about?' }]}
        onSubmit={v => {
          const name = String(v.name).toLowerCase().trim().replace(/\s+/g, '-').replace(/^#/, '')
          if (db.channels.some(c => c.name === name && c.id !== editCh?.id)) return `#${name} already exists`
          if (editCh?.id) { update('channels', editCh.id, { name, topic: v.topic }); toast('Channel updated') }
          else { const id = uid('ch'); add('channels', { id, name, topic: v.topic ?? '' }); setActive(id); toast(`#${name} created`) }
        }} />
      <Confirm open={!!delCh} onClose={() => setDelCh(null)} title="Delete channel?" text={`#${delCh?.name} and all its messages will be removed.`}
        onConfirm={() => { if (!delCh) return; db.messages.filter(m => m.channelId === delCh.id).forEach(m => remove('messages', m.id)); remove('channels', delCh.id); setActive(db.channels.find(c => c.id !== delCh.id)?.id ?? ''); toast('Channel deleted', 'info') }} />
    </div>
  )
}

function Approvals() {
  const { db, role, me, add, remove, decideApproval, toast } = useDB()
  const L = useLookup()
  const [creating, setCreating] = useState(false)
  const [del, setDel] = useState<Approval | null>(null)
  const canDecide = isLead(role)
  const rows = db.approvals.filter(a => canDecide || a.requestedBy === me).sort((a, b) => (a.status === 'Pending' ? 0 : 1) - (b.status === 'Pending' ? 0 : 1) || b.created.localeCompare(a.created))
  return (
    <>
      {!canDecide && <div className="banner">You're viewing as an Employee, so you see your own requests. Switch to CEO or Chief Manager to approve.</div>}
      <div className="card">
        <DataTable<Approval>
          rows={rows}
          search={a => `${a.title} ${L.empName(a.requestedBy)} ${a.kind}`}
          filters={[
            { key: 'kind', label: 'Type', options: ['Expense', 'Leave', 'Access', 'Purchase'].map(x => ({ value: x, label: x })), get: a => a.kind },
            { key: 'status', label: 'Status', options: ['Pending', 'Approved', 'Rejected'].map(x => ({ value: x, label: x })), get: a => a.status },
          ]}
          toolbar={<button className="btn btn-sm btn-primary" onClick={() => setCreating(true)}><Plus size={14} /> New request</button>}
          columns={[
            { key: 'title', label: 'Request', sort: a => a.title, render: a => <div><div className="strong">{a.title}</div><div className="muted small">{a.refId ? 'Routed by automation' : 'Manual request'}</div></div> },
            { key: 'kind', label: 'Type', sort: a => a.kind, render: a => <Badge tone={a.kind === 'Expense' ? 'green' : a.kind === 'Leave' ? 'purple' : a.kind === 'Access' ? 'blue' : 'amber'}>{a.kind}</Badge> },
            { key: 'by', label: 'Requested by', sort: a => L.empName(a.requestedBy), render: a => <span className="row gap-8"><Avatar name={L.empName(a.requestedBy)} size={22} />{L.empName(a.requestedBy)}</span> },
            { key: 'amount', label: 'Amount', align: 'right', sort: a => a.amount ?? 0, render: a => (a.amount ? inr(a.amount) : <span className="faint">—</span>) },
            { key: 'created', label: 'Raised', sort: a => a.created, render: a => fmtDate(a.created) },
            { key: 'status', label: 'Status', sort: a => a.status, render: a => <StatusBadge value={a.status} /> },
          ]}
          actions={a => <>
            {a.status === 'Pending' && canDecide && <>
              <button className="btn btn-sm btn-ok" onClick={() => decideApproval(a.id, 'Approved')}><Check size={14} /> Approve</button>
              <button className="btn btn-sm" onClick={() => decideApproval(a.id, 'Rejected')}><X size={14} /> Reject</button>
            </>}
            <button className="icon-btn sm danger" onClick={() => setDel(a)} aria-label="Delete"><Trash2 size={14} /></button>
          </>}
        />
      </div>
      <FormModal open={creating} title="New request" initial={{ kind: 'Access', requestedBy: me }} onClose={() => setCreating(false)}
        fields={[
          { name: 'kind', label: 'Type', type: 'select', required: true, half: true, options: [{ value: 'Access', label: 'Access' }, { value: 'Purchase', label: 'Purchase' }] },
          { name: 'requestedBy', label: 'Requested by', type: 'select', required: true, half: true, options: L.empOptions },
          { name: 'title', label: 'What do you need?', type: 'text', required: true, placeholder: 'e.g. Figma seat for new designer' },
          { name: 'amount', label: 'Amount (₹)', type: 'number', min: 0, hidden: v => v.kind !== 'Purchase' },
        ]}
        onSubmit={v => {
          add('approvals', { id: uid('ap'), kind: v.kind, title: v.title, requestedBy: v.requestedBy, amount: v.amount ? Number(v.amount) : undefined, status: 'Pending', created: today() })
          toast('Request sent for approval')
        }}>
        {() => <div className="muted small" style={{ marginTop: 8 }}>Leave and expense requests are raised from HR and Finance and routed here automatically.</div>}
      </FormModal>
      <Confirm open={!!del} onClose={() => setDel(null)} title="Delete request?" text={`"${del?.title}" will be removed from the queue.`} onConfirm={() => { if (del) { remove('approvals', del.id); toast('Request deleted', 'info') } }} />
    </>
  )
}
