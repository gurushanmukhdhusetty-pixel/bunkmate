import { useEffect } from 'react'
import { useRoute } from './lib/router'
import { Layout, NAV } from './components/Layout'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import Meetings from './pages/Meetings'
import InboxPage from './pages/Inbox'
import Organisation from './pages/Organisation'
import HR from './pages/HR'
import CRM from './pages/CRM'
import Finance from './pages/Finance'
import Resources from './pages/Resources'
import Documents from './pages/Documents'
import Automation from './pages/Automation'
import ITAdmin from './pages/ITAdmin'
import Analytics from './pages/Analytics'
import Restricted from './pages/Restricted'
import Decisions from './pages/Decisions'
import { useDB } from './store'
import { canOpen } from './lib/access'

const PAGES: Record<string, () => React.JSX.Element> = {
  dashboard: Dashboard, projects: Projects, meetings: Meetings, decisions: Decisions, inbox: InboxPage, organisation: Organisation, hr: HR,
  crm: CRM, finance: Finance, resources: Resources, documents: Documents, automation: Automation, it: ITAdmin, analytics: Analytics,
}

export default function App() {
  const route = useRoute()
  const page = PAGES[route.path[0] ?? ''] ? route.path[0] : 'dashboard'
  const { role } = useDB()
  const Page = canOpen(role, page) ? PAGES[page] : Restricted
  useEffect(() => {
    const label = NAV.flatMap(g => g.items).find(i => i.id === page)?.label
    document.title = `${label ?? 'Dashboard'} · M-OS`
  }, [page])
  useEffect(() => { document.querySelector('.content')?.scrollTo(0, 0) }, [page])
  return (
    <Layout page={page}>
      <Page key={page + role} />
    </Layout>
  )
}
