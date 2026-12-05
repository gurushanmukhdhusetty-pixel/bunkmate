import { useMemo, useState } from 'react'
import { Scale, Plus, Vote, Gavel, ShieldCheck, ShieldAlert, History, GitBranch, Undo2, Lock, CalendarDays, FolderKanban, Check } from 'lucide-react'
import { useDB, useLookup } from '../store'
import type { Decision } from '../data/types'
import { Avatar, AvatarStack, Badge, Drawer, EmptyState, FormModal, PageHeader, Progress, Segmented, StatCard, StatusBadge } from '../components/ui'
import type { Field, Values } from '../components/ui'
import { addDays, clock, daysFrom, fmtDate, relDay, today, uid } from '../lib/utils'
import { rankOf } from '../lib/access'
import { sealOf, tally, verified } from '../lib/ledger'
import { setQuery, useRoute } from '../lib/router'

type Filter = 'Open' | 'Decided' | 'All'
const IMPACT_TONE = { Low: 'gray', Medium: 'amber', High: 'red' } as const

export default function Decisions() {
  const { db, add, me, role, notify, toast, runAutomation } = useDB()
  const L = useLookup()
  const route = useRoute()
  const [filter, setFilter] = useState<Filter>('Open')
  const [draft, setDraft] = useState<Values | null>(null)
  const selId = route.query.get('d')
  const sel = db.decisions.find(x => x.id === selId) ?? null
  const canPropose = rankOf(role) <= 3

  const list = useMemo(() => [...db.decisions]
    .filter(x => filter === 'All' || (filter === 'Open' ? x.status === 'Open' : x.status !== 'Open'))
    .sort((a, b) => (a.status === 'Open' && b.status === 'Open' ? a.deadline.localeCompare(b.deadline) : (b.decidedAt ?? b.created).localeCompare(a.decidedAt ?? a.created))), [db.decisions, filter])

  const open = db.decisions.filter(x => x.status === 'Open')
  const awaitingMe = open.filter(x => x.voters.includes(me) && !x.votes[me])
  const decided = db.decisions.filter(x => x.status === 'Decided' || x.status === 'Superseded')
  const turnout = decided.length ? Math.round(decided.reduce((s, x) => s + tally(x).turnout, 0) / decided.length) : 0

  const fields: Field[] = [
    { name: 'title', label: 'Decision to make', type: 'text', required: true, placeholder: 'e.g. Choose the Q1 hiring budget' },
    { name: 'context', label: 'Context', type: 'textarea', rows: 3, required: true, placeholder: 'What is the problem and why does it need a decision now?' },
    { name: 'options', label: 'Options (one per line)', type: 'textarea', rows: 3, required: true, hint: 'At least two options' },
    { name: 'voters', label: 'Voters', type: 'people', options: L.empOptions, required: true },
    { name: 'deadline', label: 'Voting closes', type: 'date', required: true, half: true },
    { name: 'impact', label: 'Impact', type: 'select', required: true, half: true, options: ['Low', 'Medium', 'High'].map(x => ({ value: x, label: x })) },
    { name: 'projectId', label: 'Linked project', type: 'select', half: true, options: [{ value: '', label: 'None' }, ...L.projOptions] },
    { name: 'meetingId', label: 'Decided in meeting', type: 'select', half: true, options: [{ value: '', label: 'None' }, ...db.meetings.map(m => ({ value: m.id, label: `${m.title} · ${fmtDate(m.date)}` }))] },
  ]

  const propose = (v: Values) => {
    const options = String(v.options).split('\n').map(s => s.trim()).filter(Boolean)
    if (options.length < 2) return 'Add at least two options, one per line.'
    if (!v.voters?.length) return 'Pick at least one voter.'
    const now = new Date().toISOString()
    const x: Decision = {
      id: uid('dl'), title: v.title, context: v.context, options, impact: v.impact, proposedBy: me, created: today(), deadline: v.deadline,
      voters: v.voters, votes: {}, status: 'Open', projectId: v.projectId || undefined, meetingId: v.meetingId || undefined,
      supersedes: v.supersedes || undefined, trail: [{ at: now, by: me, text: `Proposed with ${options.length} options; ${v.voters.length} voters invited` }],
    }
    add('decisions', x)
    if (runAutomation('decision', `Vote request sent to ${x.voters.length} voters: "${x.title}"`)) {
      x.voters.filter(u => u !== me).forEach(u => notify(`Your vote is needed: ${x.title} (closes ${fmtDate(x.deadline)})`, 'info', { to: u, href: '#/decisions?d=' + x.id, silent: true }))
    }
    toast('Proposal added to the ledger')
    setFilter('Open'); setQuery('d', x.id)
  }

  return (
    <div className="page">
      <PageHeader title="Decision Ledger" icon={<Scale size={18} />}
        sub="Every company decision with its options, votes, owner and rationale. Decided records are sealed and cannot be edited, only superseded."
        actions={canPropose ? <button className="btn btn-primary" onClick={() => setDraft({ deadline: addDays(today(), 3), impact: 'Medium', voters: [me], options: '' })}><Plus size={14} /> New proposal</button> : undefined} />

      <div className="stats-grid">
        <StatCard label="Open for voting" value={open.length} sub={`${open.filter(x => daysFrom(x.deadline) <= 1).length} closing within a day`} icon={<Vote size={16} />} />
        <StatCard label="Awaiting my vote" value={awaitingMe.length} sub={awaitingMe[0]?.title ?? 'You are all caught up'} icon={<Gavel size={16} />} tone="amber" onClick={() => setFilter('Open')} />
        <StatCard label="Decisions recorded" value={decided.length} sub={`${db.decisions.filter(x => x.status === 'Superseded').length} later superseded`} icon={<ShieldCheck size={16} />} tone="green" />
        <StatCard label="Average turnout" value={`${turnout}%`} sub="Voters who voted on decided items" icon={<History size={16} />} tone="purple" />
      </div>

      <div className="row between" style={{ margin: '16px 0 12px' }}>
        <Segmented<Filter> value={filter} onChange={setFilter} options={[{ value: 'Open', label: `Open (${open.length})` }, { value: 'Decided', label: 'Decided' }, { value: 'All', label: 'All' }]} />
      </div>

      {list.length === 0 ? <EmptyState icon={<Scale size={20} />} title="Nothing here" text={filter === 'Open' ? 'No decisions are open for voting.' : 'No decisions recorded yet.'} /> : (
        <div className="ledger-list">
          {list.map(x => {
            const t = tally(x)
            const d = daysFrom(x.deadline)
            return (
              <button key={x.id} className="card ledger-item" onClick={() => setQuery('d', x.id)}>
                <div className="row between">
                  <span className="row gap-8"><StatusBadge value={x.status} /><Badge tone={IMPACT_TONE[x.impact]}>{x.impact} impact</Badge>{x.voters.includes(me) && !x.votes[me] && x.status === 'Open' && <Badge tone="blue" dot>Your vote needed</Badge>}</span>
                  <span className="muted small">{x.status === 'Open' ? (d < 0 ? 'Voting overdue' : `Closes ${relDay(x.deadline)}`) : x.decidedAt ? `Decided ${fmtDate(x.decidedAt.slice(0, 10))}` : fmtDate(x.created)}</span>
                </div>
                <div className="strong ledger-title">{x.title}</div>
                {x.outcome && <div className="small"><Check size={12} /> <b>{x.outcome}</b></div>}
                <div className="row between small">
                  <span className="row gap-8 muted"><Avatar name={L.empName(x.proposedBy)} size={20} />{L.empName(x.proposedBy)}{x.projectId && <> · {L.proj(x.projectId)?.name}</>}</span>
                  <span className="row gap-8"><AvatarStack names={Object.keys(x.votes).map(L.empName)} max={4} /><span className="muted">{t.cast}/{x.voters.length} voted</span></span>
                </div>
                <Progress value={t.turnout} tone={x.status === 'Open' ? 'blue' : 'green'} height={4} />
              </button>
            )
          })}
        </div>
      )}

      <Detail x={sel} onClose={() => setQuery('d', null)} onSupersede={x => setDraft({ title: x.title + ' (revised)', context: `Revisits: ${x.title}\n`, options: x.options.join('\n'), voters: x.voters, deadline: addDays(today(), 3), impact: x.impact, projectId: x.projectId ?? '', supersedes: x.id })} />
      <FormModal open={!!draft} title={draft?.supersedes ? 'Supersede decision' : 'New proposal'} fields={fields} initial={draft ?? {}} drawer
        onClose={() => setDraft(null)} onSubmit={propose} submitLabel="Add to ledger" />
    </div>
  )
}

function Detail({ x, onClose, onSupersede }: { x: Decision | null; onClose: () => void; onSupersede: (x: Decision) => void }) {
  const { db, update, me, role, toast, notify } = useDB()
  const L = useLookup()
  const [rationale, setRationale] = useState('')
  const [pick, setPick] = useState('')
  if (!x) return <Drawer open={false} onClose={onClose} title=""><span /></Drawer>
  const t = tally(x)
  const isOpen = x.status === 'Open'
  const canClose = isOpen && (x.proposedBy === me || rankOf(role) <= 1)
  const now = () => new Date().toISOString()
  const log = (text: string) => [...x.trail, { at: now(), by: me, text }]
  const choice = pick || t.leader || ''
  const vote = (o: string) => {
    update('decisions', x.id, { votes: { ...x.votes, [me]: o }, trail: log(x.votes[me] ? 'Changed their vote' : 'Cast a vote') })
    toast(`Vote recorded: ${o}`)
  }
  const close = () => {
    if (!choice) return toast('Pick the winning option first (votes are tied)', 'error')
    const decidedAt = now()
    const rec: Decision = { ...x, status: 'Decided', outcome: choice, rationale: rationale.trim() || undefined, decidedBy: me, decidedAt, trail: [...x.trail, { at: decidedAt, by: me, text: `Decided: ${choice}` }] }
    rec.seal = sealOf(rec)
    update('decisions', x.id, rec)
    const old = x.supersedes && db.decisions.find(d => d.id === x.supersedes)
    if (old) update('decisions', old.id, { status: 'Superseded', supersededBy: x.id, trail: [...old.trail, { at: decidedAt, by: me, text: 'Superseded by a newer decision' }] })
    x.voters.filter(u => u !== me).forEach(u => notify(`Decision recorded: ${x.title} → ${choice}`, 'success', { to: u, href: '#/decisions?d=' + x.id, silent: true }))
    toast('Decision sealed on the ledger')
    setRationale(''); setPick('')
  }
  const sealed = x.status === 'Decided' || x.status === 'Superseded'
  const ok = sealed && verified(x)
  const rel = (id?: string) => (id ? db.decisions.find(d => d.id === id) : undefined)

  return (
    <Drawer open onClose={onClose} width={600} title={<span className="row gap-8"><Scale size={16} /> Decision record</span>}
      footer={isOpen && x.proposedBy === me ? <button className="btn" onClick={() => { update('decisions', x.id, { status: 'Withdrawn', trail: log('Withdrawn by proposer') }); toast('Proposal withdrawn', 'info') }}><Undo2 size={14} /> Withdraw proposal</button>
        : x.status === 'Decided' && rankOf(role) <= 2 ? <button className="btn" onClick={() => { onClose(); onSupersede(x) }}><GitBranch size={14} /> Supersede with a new decision</button> : undefined}>
      <div className="col gap-16">
        <div className="col gap-8">
          <span className="row gap-8"><StatusBadge value={x.status} /><Badge tone={IMPACT_TONE[x.impact]}>{x.impact} impact</Badge></span>
          <h2 style={{ margin: 0, fontSize: 18 }}>{x.title}</h2>
          <div className="muted small row gap-8 wrap">
            <span className="row gap-4"><Avatar name={L.empName(x.proposedBy)} size={18} /> Proposed by {L.empName(x.proposedBy)} · {fmtDate(x.created)}</span>
            <span className="row gap-4"><CalendarDays size={12} /> Voting closes {fmtDate(x.deadline)}</span>
            {x.projectId && <a className="link row gap-4" href={'#/projects?project=' + x.projectId}><FolderKanban size={12} /> {L.proj(x.projectId)?.name}</a>}
            {x.meetingId && <a className="link" href={'#/meetings/' + x.meetingId}>Meeting: {db.meetings.find(m => m.id === x.meetingId)?.title}</a>}
          </div>
        </div>

        {sealed && (
          <div className={'seal ' + (ok ? 'seal-ok' : 'seal-bad')}>
            {ok ? <ShieldCheck size={18} /> : <ShieldAlert size={18} />}
            <div className="grow">
              <div className="strong">{ok ? 'Sealed record verified' : 'Seal mismatch: record was altered'}</div>
              <div className="small muted">Record #{x.seal} · decided by {L.empName(x.decidedBy!)} on {fmtDate(x.decidedAt!.slice(0, 10))} {clock(x.decidedAt!)}</div>
            </div>
            <Lock size={14} />
          </div>
        )}
        {rel(x.supersededBy) && <div className="small">Superseded by <a className="link" href={'#/decisions?d=' + x.supersededBy}>{rel(x.supersededBy)!.title}</a></div>}
        {rel(x.supersedes) && <div className="small">Supersedes <a className="link" href={'#/decisions?d=' + x.supersedes}>{rel(x.supersedes)!.title}</a></div>}

        <div><div className="label-sm">Context</div><p className="small" style={{ whiteSpace: 'pre-wrap', margin: '4px 0 0' }}>{x.context}</p></div>

        <div>
          <div className="label-sm">Options and votes · {t.cast}/{x.voters.length} voted ({t.turnout}% turnout)</div>
          <div className="col gap-8" style={{ marginTop: 8 }}>
            {t.counts.map(c => {
              const mine = x.votes[me] === c.option
              const win = x.outcome === c.option
              return (
                <div key={c.option} className={'opt' + (win ? ' opt-win' : '') + (mine ? ' opt-mine' : '')}>
                  <div className="row between">
                    <span className="strong small row gap-8">{win && <Check size={14} />}{c.option}{mine && <Badge tone="blue">Your vote</Badge>}</span>
                    <span className="row gap-8"><AvatarStack names={c.votes.map(L.empName)} max={5} /><b className="small">{c.votes.length}</b></span>
                  </div>
                  <Progress value={x.voters.length ? (c.votes.length / x.voters.length) * 100 : 0} tone={win ? 'green' : 'blue'} height={4} />
                  {isOpen && x.voters.includes(me) && !mine && <button className="btn btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => vote(c.option)}><Vote size={12} /> Vote</button>}
                </div>
              )
            })}
          </div>
          {isOpen && !x.voters.includes(me) && <p className="muted small">You are not on the voter list for this decision.</p>}
          {isOpen && <p className="muted small">Not voted yet: {x.voters.filter(u => !x.votes[u]).map(L.empName).join(', ') || 'none'}</p>}
        </div>

        {x.rationale && <div><div className="label-sm">Rationale</div><p className="small" style={{ margin: '4px 0 0' }}>{x.rationale}</p></div>}

        {canClose && (
          <div className="card" style={{ padding: 12 }}>
            <div className="strong small" style={{ marginBottom: 8 }}>Close voting and record the decision</div>
            <div className="col gap-8">
              <select className="select-sm" value={choice} onChange={e => setPick(e.target.value)} aria-label="Outcome">
                {!t.leader && !pick && <option value="">Tie: pick the outcome…</option>}
                {x.options.map(o => <option key={o} value={o}>{o}{o === t.leader ? ' (leading)' : ''}</option>)}
              </select>
              <textarea className="notes" rows={2} placeholder="Rationale: why this option?" value={rationale} onChange={e => setRationale(e.target.value)} />
              <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={close}><Gavel size={14} /> Seal decision</button>
            </div>
          </div>
        )}

        <div>
          <div className="label-sm">Audit trail</div>
          <div className="trail">
            {[...x.trail].reverse().map((e, i) => (
              <div key={i} className="trail-row small"><span className="trail-dot" /><span className="grow"><b>{L.empName(e.by)}</b> {e.text.charAt(0).toLowerCase() + e.text.slice(1)}</span><span className="faint">{fmtDate(e.at.slice(0, 10))} {clock(e.at)}</span></div>
            ))}
          </div>
        </div>
      </div>
    </Drawer>
  )
}
