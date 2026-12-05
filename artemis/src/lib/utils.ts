import { ymd } from '../data/seed'
import type { Role } from '../data/types'

export { ymd }

export const today = () => ymd(new Date())

export const addDays = (date: string, n: number) => {
  const t = parseDate(date)
  t.setDate(t.getDate() + n)
  return ymd(t)
}

export const parseDate = (s: string) => {
  const [y, m, dd] = s.split('-').map(Number)
  return new Date(y, (m || 1) - 1, dd || 1)
}

/** Whole days from today to `date` (negative = past). */
export const daysFrom = (date: string) =>
  Math.round((parseDate(date).getTime() - parseDate(today()).getTime()) / 86400000)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export const fmtDate = (s: string) => {
  if (!s) return '—'
  const t = parseDate(s)
  return `${t.getDate()} ${MONTHS[t.getMonth()]}`
}

export const fmtDateLong = (s: string) => {
  if (!s) return '—'
  const t = parseDate(s)
  return `${DAYS[t.getDay()]}, ${t.getDate()} ${MONTHS[t.getMonth()]} ${t.getFullYear()}`
}

export const weekday = (s: string) => DAYS[parseDate(s).getDay()]

export const relDay = (s: string) => {
  const n = daysFrom(s)
  if (n === 0) return 'Today'
  if (n === 1) return 'Tomorrow'
  if (n === -1) return 'Yesterday'
  return fmtDate(s)
}

export const timeAgo = (iso: string) => {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const h = Math.round(mins / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.round(h / 24)}d ago`
}

export const clock = (iso: string) => {
  const t = new Date(iso)
  return `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`
}

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')

/** Compact INR: ₹12.0L, ₹1.2Cr, ₹45K */
export const inrShort = (n: number) => {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(1)}Cr`
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)}L`
  if (n >= 1e3) return `₹${Math.round(n / 1e3)}K`
  return inr(n)
}

export const uid = (prefix: string) =>
  prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export const fromMin = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

export const nowMin = () => {
  const t = new Date()
  return t.getHours() * 60 + t.getMinutes()
}

export const overlaps = (aS: string, aE: string, bS: string, bE: string) =>
  toMin(aS) < toMin(bE) && toMin(bS) < toMin(aE)

export const ROLE_USER: Record<Role, string> = { CEO: 'e1', 'Chief Manager': 'e2', Employee: 'e5' }

export const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase()

export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)

export function downloadCSV(filename: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => {
    const s = String(v ?? '')
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const csv = rows.map(r => r.map(esc).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Categorical series colours, fixed order (slot 1 is the brand accent). */
export const SERIES = ['#1F6FEB', '#F47230', '#00B894', '#F2A600', '#EE7FAC', '#008A17', '#7C5CDB', '#8A8F98']
