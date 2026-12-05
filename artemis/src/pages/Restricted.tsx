import { Lock, Send } from 'lucide-react'
import { useDB } from '../store'
import { useRoute } from '../lib/router'
import { NAV } from '../components/Layout'
import { PAGE_ACCESS, ROLES } from '../lib/access'
import { today, uid } from '../lib/utils'

export default function Restricted() {
  const { role, me, db, add, notify } = useDB()
  const route = useRoute()
  const page = route.path[0] ?? ''
  const label = NAV.flatMap(g => g.items).find(i => i.id === page)?.label ?? page
  const allowed = ROLES.filter(r => PAGE_ACCESS[r.role].includes(page)).map(r => r.role)
  const title = `Module access: ${label}`
  const pending = db.approvals.some(a => a.title === title && a.requestedBy === me && a.status === 'Pending')
  return (
    <div className="page">
      <div className="card restricted">
        <span className="restricted-icon"><Lock size={22} /></span>
        <h2>{label} is restricted for {role}</h2>
        <p className="muted">Workspace isolation: this module is visible to {allowed.join(', ')}. You can request access; Management and C-Suite are alerted instantly.</p>
        <button className="btn btn-primary" disabled={pending} onClick={() => {
          add('approvals', { id: uid('ap'), kind: 'Access', title, requestedBy: me, status: 'Pending', created: today(), duration: '1d' })
          notify(`Access request sent for ${label}. Managers alerted`, 'info', { to: 'e2' })
        }}><Send size={14} /> {pending ? 'Request pending' : 'Request access'}</button>
        <a className="link" href="#/dashboard">Back to dashboard</a>
      </div>
    </div>
  )
}
