/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown, Inbox, Search, X, Check } from 'lucide-react'
import { initials } from '../lib/utils'

/* ---------------- Badge ---------------- */
export type Tone = 'gray' | 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'teal'
export function Badge({ tone = 'gray', children, dot }: { tone?: Tone; children: ReactNode; dot?: boolean }) {
  return <span className={`badge badge-${tone}`}>{dot && <span className="badge-dot" />}{children}</span>
}

const TONES: Record<string, Tone> = {
  'To do': 'gray', 'In progress': 'blue', Review: 'amber', Done: 'green',
  Low: 'gray', Medium: 'blue', High: 'amber', Urgent: 'red',
  Planning: 'purple', Active: 'blue', Sandbox: 'teal', 'Client Review': 'amber', Live: 'green', 'On hold': 'gray', Completed: 'green', Decided: 'green', Open: 'blue', Superseded: 'gray', Withdrawn: 'gray',
  Scheduled: 'blue', Cancelled: 'gray',
  Pending: 'amber', Approved: 'green', Rejected: 'red',
  Submitted: 'amber', Paid: 'green', Draft: 'gray', Sent: 'blue', Overdue: 'red',
  Office: 'blue', WFH: 'purple', Leave: 'amber',
  Applied: 'gray', Screening: 'blue', Interview: 'purple', Offer: 'amber', Hired: 'green',
  New: 'gray', Contacted: 'blue', Proposal: 'purple', Negotiation: 'amber', Won: 'green', Lost: 'red',
  'In use': 'blue', Spare: 'green', Repair: 'amber', Retired: 'gray',
  'In person': 'teal', Online: 'purple', Hybrid: 'blue',
}
export const StatusBadge = ({ value }: { value: string }) => <Badge tone={TONES[value] ?? 'gray'} dot>{value}</Badge>

/* ---------------- Avatar ---------------- */
const AV_COLORS = ['#4F46E5', '#0E9F8E', '#D9480F', '#7C5CDB', '#C2255C', '#5C7CFA', '#2B8A3E', '#E67700']
export function Avatar({ name, size = 28, title }: { name: string; size?: number; title?: string }) {
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return (
    <span className="avatar" title={title ?? name} style={{ width: size, height: size, fontSize: Math.max(10, size * 0.38), background: AV_COLORS[h % AV_COLORS.length] }}>
      {initials(name)}
    </span>
  )
}
export function AvatarStack({ names, max = 4 }: { names: string[]; max?: number }) {
  return (
    <span className="avatar-stack">
      {names.slice(0, max).map((n, i) => <Avatar key={i} name={n} size={24} />)}
      {names.length > max && <span className="avatar avatar-more" style={{ width: 24, height: 24 }}>+{names.length - max}</span>}
    </span>
  )
}

/* ---------------- StatCard ---------------- */
export function StatCard({ label, value, sub, icon, tone = 'blue', onClick }: { label: string; value: ReactNode; sub?: ReactNode; icon?: ReactNode; tone?: Tone; onClick?: () => void }) {
  return (
    <div className={`stat ${onClick ? 'clickable' : ''}`} onClick={onClick} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined}
      onKeyDown={e => { if (onClick && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onClick() } }}>
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        {icon && <span className={`stat-icon tone-${tone}`}>{icon}</span>}
      </div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  )
}

/* ---------------- EmptyState ---------------- */
export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon ?? <Inbox size={20} />}</div>
      <div className="empty-title">{title}</div>
      {text && <div className="empty-text">{text}</div>}
      {action && <div style={{ marginTop: 12 }}>{action}</div>}
    </div>
  )
}

/* ---------------- Card / Section ---------------- */
export function Card({ title, actions, children, className = '', pad = true, sub }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; pad?: boolean; sub?: ReactNode }) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <header className="card-head">
          <div>
            <h3 className="card-title">{title}</h3>
            {sub && <div className="card-sub">{sub}</div>}
          </div>
          {actions && <div className="row gap-8">{actions}</div>}
        </header>
      )}
      <div className={pad ? 'card-body' : ''}>{children}</div>
    </section>
  )
}

export function PageHeader({ title, sub, actions, icon }: { title: string; sub?: string; actions?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="page-head">
      <div className="row gap-12">
        {icon && <span className="page-icon">{icon}</span>}
        <div>
          <h1>{title}</h1>
          {sub && <p className="muted">{sub}</p>}
        </div>
      </div>
      {actions && <div className="row gap-8 wrap">{actions}</div>}
    </div>
  )
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { value: T; label: ReactNode; count?: number }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map(t => (
        <button key={t.value} role="tab" aria-selected={value === t.value} className={`tab ${value === t.value ? 'active' : ''}`} onClick={() => onChange(t.value)}>
          {t.label}{t.count !== undefined && <span className="tab-count">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: ReactNode }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="segmented">
      {options.map(o => (
        <button key={o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)} type="button">{o.label}</button>
      ))}
    </div>
  )
}

export function Progress({ value, tone = 'blue', height = 6 }: { value: number; tone?: Tone; height?: number }) {
  return (
    <div className="progress" style={{ height }}>
      <div className={`progress-bar tone-bg-${tone}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  )
}

/* ---------------- Modal & Drawer ---------------- */
function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
}

function useFocusFirst(open: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const t = setTimeout(() => {
      const el = ref.current?.querySelector<HTMLElement>('input:not([type=checkbox]), textarea, select, button.btn-primary')
      el?.focus()
    }, 30)
    return () => { clearTimeout(t); prev?.focus?.() }
  }, [open])
  return ref
}

export function Modal({ open, onClose, title, children, footer, width = 560 }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; width?: number }) {
  useEscape(open, onClose)
  const ref = useFocusFirst(open)
  if (!open) return null
  return (
    <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" role="dialog" aria-modal="true" ref={ref} style={{ maxWidth: width }}>
        <header className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-foot">{footer}</footer>}
      </div>
    </div>
  )
}

export function Drawer({ open, onClose, title, children, footer, width = 520 }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; width?: number }) {
  useEscape(open, onClose)
  const ref = useFocusFirst(open)
  if (!open) return null
  return (
    <div className="overlay overlay-drawer" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <aside className="drawer" role="dialog" aria-modal="true" ref={ref} style={{ width }}>
        <header className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </header>
        <div className="drawer-body">{children}</div>
        {footer && <footer className="modal-foot">{footer}</footer>}
      </aside>
    </div>
  )
}

export function Confirm({ open, title, text, onConfirm, onClose, danger = true, label = 'Delete' }: { open: boolean; title: string; text: string; onConfirm: () => void; onClose: () => void; danger?: boolean; label?: string }) {
  return (
    <Modal open={open} onClose={onClose} title={title} width={420}
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={() => { onConfirm(); onClose() }}>{label}</button></>}>
      <p className="muted">{text}</p>
    </Modal>
  )
}

/* ---------------- Schema-driven form ---------------- */
export type Opt = { value: string; label: string; hint?: string }
export interface Field {
  name: string
  label: string
  type: 'text' | 'textarea' | 'number' | 'date' | 'time' | 'select' | 'people' | 'checkbox' | 'email'
  options?: Opt[]
  required?: boolean
  placeholder?: string
  half?: boolean
  third?: boolean
  min?: number
  hint?: string
  rows?: number
  hidden?: (v: Values) => boolean
}
export type Values = Record<string, any>

export function FormFields({ fields, values, set }: { fields: Field[]; values: Values; set: (name: string, v: any) => void }) {
  return (
    <div className="form-grid">
      {fields.filter(f => !f.hidden?.(values)).map(f => { const Tag = f.type === 'people' ? 'div' : 'label'; return (
        <Tag key={f.name} className={`field ${f.half ? 'half' : ''} ${f.third ? 'third' : ''} ${f.type === 'checkbox' ? 'field-check' : ''}`}>
          {f.type !== 'checkbox' && <span className="field-label">{f.label}{f.required && <span className="req">*</span>}</span>}
          {f.type === 'textarea' ? (
            <textarea rows={f.rows ?? 4} value={values[f.name] ?? ''} placeholder={f.placeholder} onChange={e => set(f.name, e.target.value)} />
          ) : f.type === 'select' ? (
            <select value={values[f.name] ?? ''} onChange={e => set(f.name, e.target.value)}>
              {!f.required ? <option value="">—</option> : !values[f.name] && <option value="" disabled>Select…</option>}
              {f.options?.map(o => <option key={o.value} value={o.value}>{o.label}{o.hint ? ` · ${o.hint}` : ''}</option>)}
            </select>
          ) : f.type === 'people' ? (
            <PeoplePicker options={f.options ?? []} value={values[f.name] ?? []} onChange={v => set(f.name, v)} />
          ) : f.type === 'checkbox' ? (
            <><input type="checkbox" checked={!!values[f.name]} onChange={e => set(f.name, e.target.checked)} /><span>{f.label}</span></>
          ) : (
            <input type={f.type} value={values[f.name] ?? ''} placeholder={f.placeholder} min={f.min}
              onChange={e => set(f.name, f.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)} />
          )}
          {f.hint && <span className="field-hint">{f.hint}</span>}
        </Tag>
      ) })}
    </div>
  )
}

export function PeoplePicker({ options, value, onChange }: { options: Opt[]; value: string[]; onChange: (v: string[]) => void }) {
  const [q, setQ] = useState('')
  const list = options.filter(o => o.label.toLowerCase().includes(q.toLowerCase()))
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter(x => x !== id) : [...value, id])
  return (
    <div className="people-picker">
      <div className="chips">
        {value.length === 0 && <span className="muted small">No one selected</span>}
        {value.map(id => {
          const o = options.find(x => x.value === id)
          return <span className="chip" key={id}>{o?.label ?? id}<button type="button" onClick={() => toggle(id)} aria-label="Remove"><X size={12} /></button></span>
        })}
      </div>
      <input placeholder="Search people…" value={q} onChange={e => setQ(e.target.value)} />
      <div className="pp-list">
        {list.map(o => (
          <button type="button" key={o.value} className={`pp-item ${value.includes(o.value) ? 'on' : ''}`} onClick={() => toggle(o.value)}>
            <span className="pp-check">{value.includes(o.value) && <Check size={12} />}</span>
            <Avatar name={o.label} size={20} /> <span>{o.label}</span>{o.hint && <span className="muted small" style={{ marginLeft: 'auto' }}>{o.hint}</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

export function FormModal({ open, title, fields, initial, onSubmit, onClose, submitLabel = 'Save', onDelete, children, validate, width, drawer }: {
  open: boolean; title: string; fields: Field[]; initial: Values; onSubmit: (v: Values) => void | string
  onClose: () => void; submitLabel?: string; onDelete?: () => void; children?: (v: Values) => ReactNode
  validate?: (v: Values) => string | null; width?: number; drawer?: boolean
}) {
  const [values, setValues] = useState<Values>(initial)
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => { if (open) { setValues(initial); setErr(null) } }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = (name: string, v: any) => setValues(s => ({ ...s, [name]: v }))
  const live = validate?.(values) ?? null
  const submit = () => {
    for (const f of fields) {
      if (f.required && !f.hidden?.(values)) {
        const v = values[f.name]
        if (v === undefined || v === '' || (Array.isArray(v) && v.length === 0)) { setErr(`${f.label} is required`); return }
      }
    }
    if (live) { setErr(live); return }
    const r = onSubmit(values)
    if (typeof r === 'string') { setErr(r); return }
    onClose()
  }
  const footer = (
    <>
      {onDelete && <button className="btn btn-ghost-danger" style={{ marginRight: 'auto' }} onClick={() => { onDelete(); onClose() }}>Delete</button>}
      <span className="kbd-hint">Ctrl + Enter</span>
      <button className="btn" onClick={onClose}>Cancel</button>
      <button className="btn btn-primary" onClick={submit}>{submitLabel}</button>
    </>
  )
  const body = (
    <form onSubmit={e => { e.preventDefault(); submit() }} onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submit() } }}>
      <FormFields fields={fields} values={values} set={set} />
      {children?.(values)}
      {err && <div className="form-error">{err}</div>}
      <button type="submit" hidden />
    </form>
  )
  return drawer
    ? <Drawer open={open} onClose={onClose} title={title} footer={footer} width={width}>{body}</Drawer>
    : <Modal open={open} onClose={onClose} title={title} footer={footer} width={width}>{body}</Modal>
}

/* ---------------- DataTable ---------------- */
export interface Column<T> {
  key: string
  label: string
  render?: (r: T) => ReactNode
  sort?: (r: T) => string | number
  align?: 'left' | 'right' | 'center'
  width?: number | string
}
export interface TableFilter<T> { key: string; label: string; options: Opt[]; get: (r: T) => string }

export function DataTable<T extends { id: string }>({ rows, columns, search, filters = [], actions, onRowClick, empty, toolbar, rowClass, initialSort, pageSize = 25 }: {
  rows: T[]; columns: Column<T>[]; search?: (r: T) => string; filters?: TableFilter<T>[]
  actions?: (r: T) => ReactNode; onRowClick?: (r: T) => void; empty?: ReactNode; toolbar?: ReactNode
  rowClass?: (r: T) => string; initialSort?: { key: string; dir: 1 | -1 }; pageSize?: number
}) {
  const [q, setQ] = useState('')
  const [fv, setFv] = useState<Record<string, string>>({})
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(initialSort ?? null)
  const [limit, setLimit] = useState(pageSize)

  const view = useMemo(() => {
    let r = rows
    if (q && search) { const s = q.toLowerCase(); r = r.filter(x => search(x).toLowerCase().includes(s)) }
    for (const f of filters) if (fv[f.key]) r = r.filter(x => f.get(x) === fv[f.key])
    if (sort) {
      const col = columns.find(c => c.key === sort.key)
      if (col?.sort) {
        const g = col.sort
        r = [...r].sort((a, b) => { const A = g(a), B = g(b); return (A < B ? -1 : A > B ? 1 : 0) * sort.dir })
      }
    }
    return r
  }, [rows, q, fv, sort, columns, filters, search])

  const toggleSort = (key: string) => setSort(s => (s?.key === key ? (s.dir === 1 ? { key, dir: -1 } : null) : { key, dir: 1 }))
  const active = Object.values(fv).filter(Boolean).length + (q ? 1 : 0)

  return (
    <div className="dt">
      {(search || filters.length > 0 || toolbar) && (
        <div className="dt-toolbar">
          {search && (
            <div className="input-icon">
              <Search size={14} />
              <input placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} />
            </div>
          )}
          {filters.map(f => (
            <select key={f.key} className={`select-sm ${fv[f.key] ? 'on' : ''}`} value={fv[f.key] ?? ''} onChange={e => setFv(s => ({ ...s, [f.key]: e.target.value }))}>
              <option value="">{f.label}: All</option>
              {f.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          ))}
          {active > 0 && <button className="btn btn-sm btn-ghost" onClick={() => { setQ(''); setFv({}) }}>Clear</button>}
          <div className="dt-count muted small">{view.length} of {rows.length}</div>
          {toolbar}
        </div>
      )}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              {columns.map(c => (
                <th key={c.key} style={{ textAlign: c.align, width: c.width }} className={c.sort ? 'sortable' : ''} onClick={() => c.sort && toggleSort(c.key)}>
                  <span className="th-inner">{c.label}
                    {c.sort && (sort?.key === c.key ? (sort.dir === 1 ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : <ChevronsUpDown size={12} className="faint" />)}
                  </span>
                </th>
              ))}
              {actions && <th style={{ width: 1 }} />}
            </tr>
          </thead>
          <tbody>
            {view.slice(0, limit).map(r => (
              <tr key={r.id} className={`${onRowClick ? 'clickable' : ''} ${rowClass?.(r) ?? ''}`} onClick={() => onRowClick?.(r)}>
                {columns.map(c => <td key={c.key} style={{ textAlign: c.align }}>{c.render ? c.render(r) : String((r as any)[c.key] ?? '')}</td>)}
                {actions && <td className="row-actions" onClick={e => e.stopPropagation()}>{actions(r)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        {view.length === 0 && (empty ?? <EmptyState title={rows.length ? 'No matches' : 'Nothing here yet'} text={rows.length ? 'Try clearing filters or changing your search.' : undefined} />)}
        {view.length > limit && <div className="dt-more"><button className="btn btn-sm" onClick={() => setLimit(l => l + pageSize)}>Show more ({view.length - limit})</button></div>}
      </div>
    </div>
  )
}

/* ---------------- Dropdown menu ---------------- */
export function Dropdown({ trigger, children, align = 'right', width = 220 }: { trigger: (open: boolean, toggle: () => void) => ReactNode; children: (close: () => void) => ReactNode; align?: 'left' | 'right'; width?: number }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', h)
    document.addEventListener('keydown', k)
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k) }
  }, [open])
  return (
    <div className="dropdown" ref={ref}>
      {trigger(open, () => setOpen(o => !o))}
      {open && <div className={`menu menu-${align}`} style={{ width }}>{children(() => setOpen(false))}</div>}
    </div>
  )
}
