import { useEffect, useState } from 'react'
import { Wallet, Plus, Pencil, Trash2, Check, X, Banknote, Receipt, FileText, PieChart, AlertTriangle, Send, IndianRupee, Clock } from 'lucide-react'
import { isLead } from '../lib/access'
import { useDB, useLookup } from '../store'
import type { Expense, Invoice } from '../data/types'
import { Avatar, Badge, Card, Confirm, DataTable, FormModal, PageHeader, StatCard, StatusBadge, Tabs } from '../components/ui'
import type { Field } from '../components/ui'
import { MeterRow, Donut } from '../components/charts'
import { addDays, daysFrom, fmtDate, inr, inrShort, pct, today, uid, SERIES } from '../lib/utils'
import { setQuery, useRoute } from '../lib/router'

type Tab = 'budget' | 'expenses' | 'invoices'
export const invoiceStatus = (i: Invoice): Invoice['status'] => (i.status === 'Sent' && daysFrom(i.due) < 0 ? 'Overdue' : i.status)
export const spent = (x: Expense) => x.status === 'Approved' || x.status === 'Paid'

export default function Finance() {
  const route = useRoute()
  const { db } = useDB()
  const [tab, setTab] = useState<Tab>((route.query.get('tab') as Tab) || 'budget')
  useEffect(() => { const t = route.query.get('tab') as Tab | null; if (t) setTab(t) }, [route.query])
  const budget = db.budgets.reduce((a, b) => a + b.amount, 0)
  const spend = db.expenses.filter(spent).reduce((a, x) => a + x.amount, 0)
  const pendingX = db.expenses.filter(x => x.status === 'Submitted')
  const receivable = db.invoices.filter(i => i.status !== 'Paid' && i.status !== 'Draft').reduce((a, i) => a + i.amount, 0)
  const overdue = db.invoices.filter(i => invoiceStatus(i) === 'Overdue')
  return (
    <div className="page">
      <PageHeader icon={<Wallet size={18} />} title="Finance" sub="Budgets, expenses and receivables in ₹" />
      <div className="stats-grid">
        <StatCard label="Spend vs budget" value={`${pct(spend, budget)}%`} sub={`${inrShort(spend)} of ${inrShort(budget)}`} icon={<PieChart size={16} />} />
        <StatCard label="Awaiting approval" value={inrShort(pendingX.reduce((a, x) => a + x.amount, 0))} sub={`${pendingX.length} expense claims`} icon={<Clock size={16} />} tone="amber" onClick={() => { setTab('expenses'); setQuery('tab', 'expenses') }} />
        <StatCard label="Receivables" value={inrShort(receivable)} sub="Sent and overdue invoices" icon={<IndianRupee size={16} />} tone="green" onClick={() => { setTab('invoices'); setQuery('tab', 'invoices') }} />
        <StatCard label="Overdue invoices" value={overdue.length} sub={inr(overdue.reduce((a, i) => a + i.amount, 0))} icon={<AlertTriangle size={16} />} tone="red" onClick={() => { setTab('invoices'); setQuery('tab', 'invoices') }} />
      </div>
      <Tabs<Tab> value={tab} onChange={t => { setTab(t); setQuery('tab', t) }} tabs={[
        { value: 'budget', label: <><PieChart size={14} /> Budget vs spend</> },
        { value: 'expenses', label: <><Receipt size={14} /> Expenses</>, count: pendingX.length },
        { value: 'invoices', label: <><FileText size={14} /> Invoices</>, count: overdue.length },
      ]} />
      {tab === 'budget' && <BudgetTab />}
      {tab === 'expenses' && <ExpensesTab />}
      {tab === 'invoices' && <InvoicesTab />}
    </div>
  )
}

function BudgetTab() {
  const { db, update, toast } = useDB()
  const L = useLookup()
  const [edit, setEdit] = useState<{ id: string; deptId: string; amount: number } | null>(null)
  const rows = db.budgets.map(b => {
    const s = db.expenses.filter(x => x.deptId === b.deptId && spent(x)).reduce((a, x) => a + x.amount, 0)
    const p = db.expenses.filter(x => x.deptId === b.deptId && x.status === 'Submitted').reduce((a, x) => a + x.amount, 0)
    return { ...b, spend: s, pending: p }
  }).sort((a, b) => b.spend / (b.amount || 1) - a.spend / (a.amount || 1))
  const cats = Object.entries(db.expenses.filter(spent).reduce<Record<string, number>>((acc, x) => { acc[x.category] = (acc[x.category] ?? 0) + x.amount; return acc }, {}))
    .sort((a, b) => b[1] - a[1])
  const top = cats.slice(0, 5)
  const other = cats.slice(5).reduce((a, c) => a + c[1], 0)
  const donut = [...top.map(([label, value], i) => ({ label, value, color: SERIES[i] })), ...(other ? [{ label: 'Other', value: other, color: SERIES[7] }] : [])]
  return (
    <div className="grid-2-1">
      <Card title="Budget vs spend by department" sub="Approved and paid expenses against the monthly budget">
        <div className="col gap-16">
          {rows.map(r => (
            <div key={r.id} className="row gap-8 budget-row">
              <div className="grow">
                <MeterRow label={<span className="row gap-8"><span className="dot" style={{ background: L.dept(r.deptId)?.color }} />{L.deptName(r.deptId)}</span>}
                  value={r.spend} target={r.amount} format={inrShort}
                  sub={<>{r.spend > r.amount ? <span className="text-red strong">Over budget by {inr(r.spend - r.amount)}</span> : <span>{inr(r.amount - r.spend)} left</span>}{r.pending > 0 && <span className="muted"> · {inr(r.pending)} pending approval</span>}</>} />
              </div>
              <button className="icon-btn sm" onClick={() => setEdit(r)} aria-label="Edit budget"><Pencil size={14} /></button>
            </div>
          ))}
        </div>
      </Card>
      <Card title="Spend by category">
        <Donut data={donut} format={inrShort} center={inrShort(donut.reduce((a, d) => a + d.value, 0))} sub="total spend" />
      </Card>
      <FormModal open={!!edit} title={`Budget: ${L.deptName(edit?.deptId)}`} initial={edit ?? {}} onClose={() => setEdit(null)} width={400}
        fields={[{ name: 'amount', label: 'Monthly budget (₹)', type: 'number', required: true, min: 0 }]}
        onSubmit={v => { if (edit) { update('budgets', edit.id, { amount: Number(v.amount) }); toast('Budget updated') } }} />
    </div>
  )
}

function ExpensesTab() {
  const { db, me, role, update, remove, submitExpense, setExpenseStatus, toast } = useDB()
  const L = useLookup()
  const route = useRoute()
  const [edit, setEdit] = useState<Partial<Expense> | null>(null)
  const [del, setDel] = useState<Expense | null>(null)
  const canDecide = isLead(role)
  const blank = (): Partial<Expense> => ({ date: today(), deptId: L.emp(me)?.deptId, category: 'Travel', submittedBy: me, amount: 0 })
  useEffect(() => { if (route.query.get('new') === 'expense') setEdit(blank()) }, [route.query.toString()]) // eslint-disable-line react-hooks/exhaustive-deps
  const fields: Field[] = [
    { name: 'description', label: 'Description', type: 'text', required: true },
    { name: 'amount', label: 'Amount (₹)', type: 'number', required: true, min: 1, half: true },
    { name: 'date', label: 'Date', type: 'date', required: true, half: true },
    { name: 'category', label: 'Category', type: 'select', required: true, options: ['Travel', 'Cloud', 'Software', 'Ads', 'Job boards', 'Office', 'Events', 'Meals', 'Other'].map(c => ({ value: c, label: c })), half: true },
    { name: 'deptId', label: 'Department', type: 'select', required: true, options: L.deptOptions, half: true },
    { name: 'submittedBy', label: 'Submitted by', type: 'select', required: true, options: L.empOptions, half: true },
  ]
  return (
    <div className="card">
      <DataTable<Expense>
        rows={db.expenses}
        initialSort={{ key: 'date', dir: -1 }}
        search={x => `${x.description} ${x.category} ${L.empName(x.submittedBy)}`}
        filters={[
          { key: 'status', label: 'Status', options: ['Submitted', 'Approved', 'Rejected', 'Paid'].map(s => ({ value: s, label: s })), get: x => x.status },
          { key: 'dept', label: 'Department', options: L.deptOptions, get: x => x.deptId },
        ]}
        toolbar={<button className="btn btn-sm btn-primary" onClick={() => setEdit(blank())}><Plus size={14} /> Submit expense</button>}
        columns={[
          { key: 'date', label: 'Date', sort: x => x.date, render: x => fmtDate(x.date) },
          { key: 'desc', label: 'Description', sort: x => x.description, render: x => <div><div className="strong">{x.description}</div><div className="muted small">{x.category} · {L.deptName(x.deptId)}</div></div> },
          { key: 'by', label: 'Submitted by', sort: x => L.empName(x.submittedBy), render: x => <span className="row gap-8"><Avatar name={L.empName(x.submittedBy)} size={22} />{L.empName(x.submittedBy)}</span> },
          { key: 'amount', label: 'Amount', align: 'right', sort: x => x.amount, render: x => <b>{inr(x.amount)}</b> },
          { key: 'status', label: 'Status', sort: x => ['Submitted', 'Approved', 'Paid', 'Rejected'].indexOf(x.status), render: x => <FlowSteps status={x.status} /> },
        ]}
        actions={x => <>
          {x.status === 'Submitted' && canDecide && <>
            <button className="btn btn-sm btn-ok" onClick={() => setExpenseStatus(x.id, 'Approved')}><Check size={14} /> Approve</button>
            <button className="btn btn-sm" onClick={() => setExpenseStatus(x.id, 'Rejected')}><X size={14} /></button>
          </>}
          {x.status === 'Approved' && canDecide && <button className="btn btn-sm" onClick={() => setExpenseStatus(x.id, 'Paid')}><Banknote size={14} /> Mark paid</button>}
          <button className="icon-btn sm" onClick={() => setEdit(x)} aria-label="Edit"><Pencil size={14} /></button>
          <button className="icon-btn sm danger" onClick={() => setDel(x)} aria-label="Delete"><Trash2 size={14} /></button>
        </>}
      />
      <FormModal open={!!edit} title={edit?.id ? 'Edit expense' : 'Submit expense'} fields={fields} initial={edit ?? {}} onClose={() => { setEdit(null); setQuery('new', null) }}
        submitLabel={edit?.id ? 'Save' : 'Submit'}
        onSubmit={v => {
          const x = { ...v, amount: Number(v.amount) } as Expense
          if (x.amount <= 0) return 'Amount must be greater than zero'
          if (edit?.id) { update('expenses', edit.id, x); toast('Expense updated') }
          else submitExpense({ ...x, id: uid('x'), status: 'Submitted' })
        }}>
        {() => !edit?.id ? <div className="muted small" style={{ marginTop: 8 }}>Submitted expenses are routed to Approvals. Flow: Submitted → Approved → Paid.</div> : null}
      </FormModal>
      <Confirm open={!!del} onClose={() => setDel(null)} title="Delete expense?" text={`"${del?.description}" (${del ? inr(del.amount) : ''}) will be removed.`}
        onConfirm={() => { if (!del) return; db.approvals.filter(a => a.refId === del.id).forEach(a => remove('approvals', a.id)); remove('expenses', del.id); toast('Expense deleted', 'info') }} />
    </div>
  )
}

function FlowSteps({ status }: { status: Expense['status'] }) {
  if (status === 'Rejected') return <StatusBadge value="Rejected" />
  const steps = ['Submitted', 'Approved', 'Paid']
  const at = steps.indexOf(status)
  return (
    <span className="flow" title={status}>
      {steps.map((s, i) => <span key={s} className={`flow-step ${i <= at ? 'on' : ''} ${i === at ? 'cur' : ''}`}>{s}</span>)}
    </span>
  )
}

function InvoicesTab() {
  const { db, add, update, remove, toast } = useDB()
  const [edit, setEdit] = useState<Partial<Invoice> | null>(null)
  const [del, setDel] = useState<Invoice | null>(null)
  const nextNo = () => `INV-${new Date().getFullYear()}-${String(41 + db.invoices.length).padStart(3, '0')}`
  const fields: Field[] = [
    { name: 'number', label: 'Invoice #', type: 'text', required: true, half: true },
    { name: 'client', label: 'Client', type: 'text', required: true, half: true },
    { name: 'amount', label: 'Amount (₹)', type: 'number', required: true, min: 1, half: true },
    { name: 'status', label: 'Status', type: 'select', required: true, options: ['Draft', 'Sent', 'Paid'].map(s => ({ value: s, label: s })), half: true, hint: 'Sent invoices past their due date show as Overdue automatically' },
    { name: 'issued', label: 'Issued', type: 'date', required: true, half: true },
    { name: 'due', label: 'Due', type: 'date', required: true, half: true },
  ]
  return (
    <div className="card">
      <DataTable<Invoice>
        rows={db.invoices}
        initialSort={{ key: 'due', dir: 1 }}
        search={i => `${i.number} ${i.client}`}
        rowClass={i => (invoiceStatus(i) === 'Overdue' ? 'row-overdue' : '')}
        filters={[{ key: 'status', label: 'Status', options: ['Draft', 'Sent', 'Overdue', 'Paid'].map(s => ({ value: s, label: s })), get: i => invoiceStatus(i) }]}
        toolbar={<button className="btn btn-sm btn-primary" onClick={() => setEdit({ number: nextNo(), status: 'Draft', issued: today(), due: addDays(today(), 15) })}><Plus size={14} /> New invoice</button>}
        columns={[
          { key: 'number', label: 'Invoice', sort: i => i.number, render: i => <span className="mono strong">{i.number}</span> },
          { key: 'client', label: 'Client', sort: i => i.client },
          { key: 'issued', label: 'Issued', sort: i => i.issued, render: i => fmtDate(i.issued) },
          { key: 'due', label: 'Due', sort: i => i.due, render: i => { const s = invoiceStatus(i); return <span className={s === 'Overdue' ? 'text-red strong' : ''}>{fmtDate(i.due)}{s === 'Overdue' && ` · ${-daysFrom(i.due)}d late`}</span> } },
          { key: 'amount', label: 'Amount', align: 'right', sort: i => i.amount, render: i => <b>{inr(i.amount)}</b> },
          { key: 'status', label: 'Status', sort: i => invoiceStatus(i), render: i => <StatusBadge value={invoiceStatus(i)} /> },
        ]}
        actions={i => <>
          {i.status === 'Draft' && <button className="btn btn-sm" onClick={() => { update('invoices', i.id, { status: 'Sent', issued: today() }); toast(`${i.number} sent to ${i.client}`) }}><Send size={14} /> Send</button>}
          {(i.status === 'Sent' || i.status === 'Overdue') && <button className="btn btn-sm btn-ok" onClick={() => { update('invoices', i.id, { status: 'Paid' }); toast(`${i.number} marked paid`) }}><Check size={14} /> Mark paid</button>}
          {invoiceStatus(i) === 'Overdue' && <Badge tone="red">Chase</Badge>}
          <button className="icon-btn sm" onClick={() => setEdit(i)} aria-label="Edit"><Pencil size={14} /></button>
          <button className="icon-btn sm danger" onClick={() => setDel(i)} aria-label="Delete"><Trash2 size={14} /></button>
        </>}
      />
      <FormModal open={!!edit} title={edit?.id ? `Edit ${edit.number}` : 'New invoice'} fields={fields} initial={edit ? { ...edit, status: edit.status === 'Overdue' ? 'Sent' : edit.status } : {}} onClose={() => setEdit(null)}
        validate={v => (v.due && v.issued && v.due < v.issued ? 'Due date must be after the issue date' : null)}
        onSubmit={v => {
          const inv = { ...v, amount: Number(v.amount) } as Invoice
          if (edit?.id) { update('invoices', edit.id, inv); toast('Invoice updated') }
          else { add('invoices', { ...inv, id: uid('i') }); toast(`${inv.number} created`) }
        }} />
      <Confirm open={!!del} onClose={() => setDel(null)} title="Delete invoice?" text={`${del?.number} will be removed.`} onConfirm={() => { if (del) { remove('invoices', del.id); toast('Invoice deleted', 'info') } }} />
    </div>
  )
}
