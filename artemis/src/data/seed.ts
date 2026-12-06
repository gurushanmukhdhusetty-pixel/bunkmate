import type { DB } from './types'

const pad = (n: number) => String(n).padStart(2, '0')
export const ymd = (dt: Date) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`
export const d = (offset: number) => { const t = new Date(); t.setDate(t.getDate() + offset); return ymd(t) }

export function seed(): DB {
  const departments = [
    { id: 'lead', name: 'Leadership', headId: 'e1', color: '#4F46E5' },
    { id: 'eng', name: 'Product & Engineering', headId: 'e4', color: '#0E9F8E' },
    { id: 'des', name: 'Design', headId: 'e8', color: '#D9480F' },
    { id: 'sales', name: 'Sales & Partnerships', headId: 'e10', color: '#7C5CDB' },
    { id: 'ta', name: 'Talent Acquisition', headId: 'e13', color: '#C2255C' },
    { id: 'ops', name: 'Operations', headId: 'e2', color: '#5C7CFA' },
    { id: 'fin', name: 'Finance & Admin', headId: 'e16', color: '#2B8A3E' },
    { id: 'mkt', name: 'Marketing', headId: 'e18', color: '#E67700' },
  ]
  const E = (id: string, name: string, title: string, deptId: string, managerId: string | null, joinedOff: number, capacity = 8) => ({
    id, name, title, deptId, managerId, email: `${name.split(' ')[0].toLowerCase()}@morphius.demo`,
    joined: d(joinedOff), capacity, status: 'Active' as const,
  })
  const employees = [
    E('e1', 'Aditya Rao', 'Founder & CEO', 'lead', null, -700, 6),
    E('e2', 'Karthik Varma', 'Chief Manager', 'ops', 'e1', -620, 7),
    E('e3', 'Nikhil Reddy', 'Chief Strategy Officer', 'lead', 'e1', -500, 6),
    E('e4', 'Sneha Iyer', 'Engineering Lead', 'eng', 'e1', -560),
    E('e5', 'Rahul Menon', 'Full-stack Developer', 'eng', 'e4', -400),
    E('e6', 'Divya Nair', 'Frontend Developer', 'eng', 'e4', -300),
    E('e7', 'Vikram Shetty', 'QA Engineer', 'eng', 'e4', -210),
    E('e8', 'Ananya Ghosh', 'Product Designer', 'des', 'e4', -380),
    E('e9', 'Ishaan Kapoor', 'UI Designer', 'des', 'e8', -120),
    E('e10', 'Meera Pillai', 'Head of Partnerships', 'sales', 'e1', -450),
    E('e11', 'Arjun Das', 'Account Executive', 'sales', 'e10', -260),
    E('e12', 'Pooja Bansal', 'Business Development', 'sales', 'e10', -90),
    E('e13', 'Farhan Ali', 'Talent Acquisition Lead', 'ta', 'e2', -420),
    E('e14', 'Riya Sharma', 'Recruiter', 'ta', 'e13', -240),
    E('e15', 'Kabir Joshi', 'Recruiter', 'ta', 'e13', -150),
    E('e16', 'Lakshmi Rao', 'Finance Manager', 'fin', 'e2', -480),
    E('e17', 'Sameer Khan', 'Admin & IT Executive', 'fin', 'e16', -200),
    E('e18', 'Tanvi Desai', 'Marketing Lead', 'mkt', 'e3', -330),
    E('e19', 'Aman Gupta', 'Content Strategist', 'mkt', 'e18', -110),
    E('e20', 'Neha Kulkarni', 'Operations Executive', 'ops', 'e2', -170),
    E('e21', 'Sana Qureshi', 'Engineering Intern', 'eng', 'e4', -25, 4),
  ]
  const projects = [
    { id: 'p1', name: 'M-OS v1 build', client: 'Internal', ownerId: 'e4', deptId: 'eng', start: d(-60), due: d(25), status: 'Sandbox' as const, budget: 450000 },
    { id: 'p2', name: 'Lumora hiring drive: Q4', client: 'Lumora Technologies', ownerId: 'e13', deptId: 'ta', start: d(-30), due: d(18), status: 'Live' as const, budget: 120000 },
    { id: 'p3', name: 'Client onboarding revamp', client: 'Internal', ownerId: 'e2', deptId: 'ops', start: d(-20), due: d(10), status: 'Sandbox' as const, budget: 60000 },
    { id: 'p4', name: 'Brand & website refresh', client: 'Internal', ownerId: 'e18', deptId: 'mkt', start: d(-15), due: d(30), status: 'Planning' as const, budget: 90000 },
    { id: 'p5', name: 'Enterprise pilot: Northwind Retail', client: 'Northwind Retail', ownerId: 'e10', deptId: 'sales', start: d(-40), due: d(5), status: 'Client Review' as const, budget: 150000 },
  ]
  const T = (id: string, title: string, projectId: string, assigneeId: string, status: 'To do' | 'In progress' | 'Review' | 'Done', priority: 'Low' | 'Medium' | 'High' | 'Urgent', dueOff: number, createdOff = -10, source?: string) =>
    ({ id, title, projectId, assigneeId, status, priority, due: d(dueOff), created: d(createdOff), source, notes: '' })
  const tasks = [
    T('t1', 'Finalise task module data model', 'p1', 'e5', 'Done', 'High', -6, -20),
    T('t2', 'Build Kanban drag-and-drop', 'p1', 'e6', 'In progress', 'High', 1),
    T('t3', 'Meeting room booking API', 'p1', 'e5', 'In progress', 'Urgent', -2),
    T('t4', 'Regression test: attendance flow', 'p1', 'e7', 'To do', 'Medium', 3),
    T('t5', 'Dashboard wireframes', 'p1', 'e8', 'Review', 'Medium', 0),
    T('t6', 'Design system tokens', 'p1', 'e9', 'Done', 'Low', -4, -18),
    T('t7', 'Screen 40 CVs for Java developer roles', 'p2', 'e14', 'In progress', 'High', 0),
    T('t8', 'Schedule 12 technical interviews', 'p2', 'e15', 'To do', 'High', 2),
    T('t9', 'Send weekly pipeline report to Lumora', 'p2', 'e13', 'To do', 'Medium', -1),
    T('t10', 'Offer letters for 3 selected candidates', 'p2', 'e13', 'Review', 'Urgent', 1),
    T('t11', 'Map current onboarding steps', 'p3', 'e20', 'Done', 'Medium', -3, -15),
    T('t12', 'Create onboarding checklist SOP', 'p3', 'e2', 'In progress', 'Medium', 4),
    T('t13', 'Collect client feedback on onboarding', 'p3', 'e20', 'To do', 'Low', 6),
    T('t14', 'Homepage copy draft', 'p4', 'e19', 'To do', 'Medium', 7),
    T('t15', 'Competitor website audit', 'p4', 'e18', 'In progress', 'Low', 5),
    T('t16', 'Pilot success metrics sign-off', 'p5', 'e10', 'Review', 'High', -1),
    T('t17', 'Prepare pilot demo for Northwind', 'p5', 'e11', 'In progress', 'Urgent', 2),
    T('t18', 'Pricing proposal for Northwind', 'p5', 'e12', 'To do', 'High', 3),
    T('t19', 'Monthly MIS report for CEO', 'p3', 'e2', 'To do', 'High', 1),
    T('t20', 'Reconcile November vendor invoices', 'p3', 'e16', 'In progress', 'Medium', -3),
    T('t21', 'Set up local dev environment', 'p1', 'e21', 'Done', 'Low', -2, -6),
    T('t22', 'Write unit tests for leave module', 'p1', 'e21', 'In progress', 'Medium', 2),
  ]
  const rooms = [
    { id: 'r1', name: 'Board Room', capacity: 12, floor: '2nd floor', equipment: 'TV, VC camera, whiteboard' },
    { id: 'r2', name: 'Huddle Room A', capacity: 4, floor: '1st floor', equipment: 'TV' },
    { id: 'r3', name: 'Huddle Room B', capacity: 4, floor: '1st floor', equipment: 'Whiteboard' },
    { id: 'r4', name: 'Client Lounge', capacity: 8, floor: 'Ground floor', equipment: 'TV, coffee station' },
    { id: 'r0', name: 'No room (online)', capacity: 0, floor: '-', equipment: '-' },
  ]
  const meetings = [
    { id: 'm1', title: 'Weekly leadership review', date: d(0), start: '10:00', end: '11:00', mode: 'In person' as const, roomId: 'r1', link: '', organiserId: 'e1', attendees: ['e1', 'e2', 'e3', 'e4', 'e10'], agenda: 'Project status by department\nHiring pipeline for Lumora\nCash position', minutes: '', actions: [], status: 'Scheduled' as const },
    { id: 'm2', title: 'Sprint planning: M-OS', date: d(0), start: '14:00', end: '15:00', mode: 'Hybrid' as const, roomId: 'r2', link: 'meet.morphius.demo/sprint', organiserId: 'e4', attendees: ['e4', 'e5', 'e6', 'e7', 'e8'], agenda: 'Review last sprint\nPlan meeting-room module\nBug triage', minutes: '', actions: [], status: 'Scheduled' as const },
    { id: 'm3', title: 'Lumora pipeline sync', date: d(1), start: '11:30', end: '12:00', mode: 'Online' as const, roomId: 'r0', link: 'meet.morphius.demo/lumora', organiserId: 'e13', attendees: ['e13', 'e14', 'e15', 'e2'], agenda: 'Shortlist status\nInterview slots', minutes: '', actions: [], status: 'Scheduled' as const },
    { id: 'm4', title: 'Northwind pilot demo', date: d(2), start: '16:00', end: '17:00', mode: 'In person' as const, roomId: 'r4', link: '', organiserId: 'e10', attendees: ['e10', 'e11', 'e12', 'e1'], agenda: 'Live demo\nPricing discussion', minutes: '', actions: [], status: 'Scheduled' as const },
    { id: 'm5', title: 'Ops stand-up', date: d(-1), start: '09:30', end: '09:45', mode: 'In person' as const, roomId: 'r3', link: '', organiserId: 'e2', attendees: ['e2', 'e20', 'e16'], agenda: 'Blockers\nVendor payments', minutes: 'Vendor invoices pending reconciliation. Onboarding checklist draft due this week.', actions: [{ id: 'a1', text: 'Share vendor payment list with Finance', ownerId: 'e20', due: d(1) }, { id: 'a2', text: 'Review onboarding checklist draft', ownerId: 'e2', due: d(2), taskId: 't12' }], status: 'Completed' as const },
  ]
  const modes: ('Office' | 'WFH' | 'Leave')[] = ['Office', 'Office', 'WFH', 'Office', 'Office', 'WFH', 'Office', 'Office', 'Office', 'Leave', 'Office', 'WFH', 'Office', 'Office', 'Office', 'Office', 'WFH', 'Office']
  const attendance = employees.slice(0, 18).map((e, i) => ({ id: 'at' + i, employeeId: e.id, date: d(0), mode: modes[i], checkIn: modes[i] === 'Leave' ? '' : `09:${pad(5 + i * 3)}` }))
  const leaves = [
    { id: 'l1', employeeId: 'e10', type: 'Casual' as const, from: d(0), to: d(0), reason: 'Family function', status: 'Approved' as const },
    { id: 'l2', employeeId: 'e6', type: 'Sick' as const, from: d(1), to: d(2), reason: 'Fever', status: 'Pending' as const },
    { id: 'l3', employeeId: 'e14', type: 'Earned' as const, from: d(8), to: d(12), reason: 'Travel home', status: 'Pending' as const },
    { id: 'l4', employeeId: 'e19', type: 'Comp off' as const, from: d(-5), to: d(-5), reason: 'Weekend event work', status: 'Approved' as const },
  ]
  const C = (id: string, name: string, role: string, stage: 'Applied' | 'Screening' | 'Interview' | 'Offer' | 'Hired' | 'Rejected', source: string, recruiterId: string, off: number, rating: number) =>
    ({ id, name, role, client: 'Lumora Technologies', stage, source, recruiterId, applied: d(off), rating })
  const candidates = [
    C('c1', 'Harsha Vardhan', 'Java Developer', 'Applied', 'LinkedIn', 'e14', -2, 0),
    C('c2', 'Swathi Reddy', 'Java Developer', 'Screening', 'Naukri', 'e14', -6, 3),
    C('c3', 'Manoj Kumar', 'DevOps Engineer', 'Interview', 'Referral', 'e15', -12, 4),
    C('c4', 'Priyanka Jain', 'QA Analyst', 'Interview', 'LinkedIn', 'e15', -10, 3),
    C('c5', 'Rohit Singh', 'Java Developer', 'Offer', 'Naukri', 'e14', -20, 5),
    C('c6', 'Deepa Menon', 'Business Analyst', 'Hired', 'Referral', 'e13', -30, 5),
    C('c7', 'Suresh Babu', 'DevOps Engineer', 'Screening', 'Indeed', 'e15', -4, 2),
    C('c8', 'Kavya Rao', 'QA Analyst', 'Rejected', 'LinkedIn', 'e14', -15, 2),
    C('c9', 'Ajay Verma', 'Java Developer', 'Applied', 'Careers page', 'e15', -1, 0),
  ]
  const leads = [
    { id: 'ld1', company: 'Northwind Retail', contact: 'S. Kapoor', stage: 'Negotiation' as const, value: 1200000, ownerId: 'e10', next: d(2), source: 'Referral' },
    { id: 'ld2', company: 'Bluepeak Logistics', contact: 'R. Iyer', stage: 'Proposal' as const, value: 650000, ownerId: 'e11', next: d(4), source: 'Event' },
    { id: 'ld3', company: 'Greenleaf Foods', contact: 'M. Shah', stage: 'Contacted' as const, value: 300000, ownerId: 'e12', next: d(1), source: 'LinkedIn' },
    { id: 'ld4', company: 'Lumora Technologies', contact: 'Partner desk', stage: 'Won' as const, value: 900000, ownerId: 'e10', next: d(15), source: 'Partner' },
    { id: 'ld5', company: 'Orbit Clinics', contact: 'Dr. N. Rao', stage: 'New' as const, value: 250000, ownerId: 'e12', next: d(3), source: 'Website' },
    { id: 'ld6', company: 'Sterling Edu', contact: 'P. George', stage: 'Lost' as const, value: 400000, ownerId: 'e11', next: d(-10), source: 'Cold email' },
  ]
  const budgets = [
    { id: 'b1', deptId: 'eng', amount: 300000 }, { id: 'b2', deptId: 'ta', amount: 80000 }, { id: 'b3', deptId: 'sales', amount: 120000 },
    { id: 'b4', deptId: 'mkt', amount: 100000 }, { id: 'b5', deptId: 'ops', amount: 60000 }, { id: 'b6', deptId: 'fin', amount: 40000 },
    { id: 'b7', deptId: 'des', amount: 50000 }, { id: 'b8', deptId: 'lead', amount: 70000 },
  ]
  const X = (id: string, off: number, deptId: string, category: string, description: string, amount: number, status: 'Submitted' | 'Approved' | 'Rejected' | 'Paid', by: string) =>
    ({ id, date: d(off), deptId, category, description, amount, status, submittedBy: by })
  const expenses = [
    X('x1', -12, 'eng', 'Cloud', 'AWS hosting, November', 84000, 'Paid', 'e4'),
    X('x2', -9, 'mkt', 'Ads', 'LinkedIn campaign', 42000, 'Paid', 'e18'),
    X('x3', -7, 'ta', 'Job boards', 'Naukri resume database', 36000, 'Approved', 'e13'),
    X('x4', -4, 'sales', 'Travel', 'Client visit, Northwind', 18500, 'Submitted', 'e11'),
    X('x5', -3, 'ops', 'Office', 'Meeting room AV repair', 9500, 'Submitted', 'e20'),
    X('x6', -2, 'eng', 'Software', 'Figma seats', 22000, 'Approved', 'e8'),
    X('x7', -1, 'lead', 'Events', 'Founders meetup', 15000, 'Submitted', 'e3'),
  ]
  const invoices = [
    { id: 'i1', number: 'INV-2026-041', client: 'Lumora Technologies', amount: 225000, issued: d(-25), due: d(-10), status: 'Paid' as const },
    { id: 'i2', number: 'INV-2026-042', client: 'Lumora Technologies', amount: 180000, issued: d(-12), due: d(3), status: 'Sent' as const },
    { id: 'i3', number: 'INV-2026-043', client: 'Northwind Retail', amount: 150000, issued: d(-20), due: d(-5), status: 'Overdue' as const },
    { id: 'i4', number: 'INV-2026-044', client: 'Greenleaf Foods', amount: 60000, issued: d(0), due: d(15), status: 'Draft' as const },
  ]
  const channels = [
    { id: 'ch1', name: 'general', topic: 'Company-wide updates' },
    { id: 'ch2', name: 'leadership', topic: 'Decisions and weekly review' },
    { id: 'ch3', name: 'lumora-hiring', topic: 'Hiring drive for Lumora' },
    { id: 'ch4', name: 'product', topic: 'M-OS OS build' },
  ]
  const M = (id: string, channelId: string, authorId: string, text: string, minsAgo: number) => {
    const t = new Date(Date.now() - minsAgo * 60000); return { id, channelId, authorId, text, at: t.toISOString() }
  }
  const messages = [
    M('ms1', 'ch1', 'e2', 'Reminder: leadership review moves to the Board Room at 10:00 today.', 180),
    M('ms2', 'ch1', 'e17', 'Wi-Fi in Huddle Room B is fixed.', 120),
    M('ms3', 'ch3', 'e14', '40 CVs in the Java pipeline, screening by end of day.', 90),
    M('ms4', 'ch3', 'e13', 'Rohit Singh accepted verbally, offer letter in review.', 45),
    M('ms5', 'ch4', 'e5', 'Room booking API conflict check is live on staging.', 30),
    M('ms6', 'ch2', 'e1', 'Please keep project status updated in M-OS before Monday review.', 15),
  ]
  const docs = [
    { id: 'dc1', title: 'Employee onboarding SOP', type: 'SOP' as const, deptId: 'ops', ownerId: 'e2', updated: d(-3), version: '1.2', body: '1. Send offer and joining kit\n2. Create accounts (email, M-OS, Slack)\n3. Assign laptop from IT assets\n4. Day-1 orientation\n5. 30-day check-in' },
    { id: 'dc2', title: 'Meeting room booking policy', type: 'Policy' as const, deptId: 'ops', ownerId: 'e2', updated: d(-8), version: '1.0', body: 'Book rooms in M-OS only. Max 2 hours per booking. Release rooms 15 minutes before if not needed. Client meetings get priority for the Client Lounge.' },
    { id: 'dc3', title: 'Leave policy 2026', type: 'Policy' as const, deptId: 'fin', ownerId: 'e16', updated: d(-40), version: '2.0', clearance: 'All' as const, body: '12 casual, 8 sick and 15 earned leaves per year. Apply in M-OS at least 3 days in advance for planned leave.' },
    { id: 'dc4', title: 'Lumora candidate evaluation template', type: 'Template' as const, deptId: 'ta', ownerId: 'e13', updated: d(-6), version: '1.1', body: 'Technical skills (1-5)\nCommunication (1-5)\nCulture fit (1-5)\nRecommendation' },
    { id: 'dc5', title: 'Expense reimbursement guide', type: 'Guide' as const, deptId: 'fin', ownerId: 'e16', updated: d(-20), version: '1.0', clearance: 'Leads' as const, body: 'Submit within 30 days with bills. Approval by department head, payment in the next payroll cycle.' },
    { id: 'dc6', title: 'Lumora partnership agreement', type: 'Contract' as const, deptId: 'lead', ownerId: 'e1', updated: d(-90), version: '1.0', clearance: 'C-Suite' as const, body: 'Recruitment services agreement between Morphius AI and Lumora Technologies.\nScope: end-to-end hiring for Java, DevOps and QA roles.\nFees: 8.33% of annual CTC per hire, payable within 30 days of joining.\nLiability: Morphius AI accepts unlimited liability for candidate data breaches.\nTermination: Lumora may terminate without notice; Morphius AI must give 90 days notice.\nConfidential: do not share outside leadership.' },
    { id: 'dc7', title: 'Q1 2027 pricing and margin model', type: 'Policy' as const, deptId: 'fin', ownerId: 'e16', updated: d(-2), version: '0.3', clearance: 'C-Suite' as const, body: 'Base platform fee: Rs 45,000 per month per client.\nTarget gross margin: 62%.\nEnterprise discount ceiling: 18%.\nPartner revenue share: 15% for channel-sourced deals.' },
    { id: 'dc8', title: 'Developer onboarding playbook', type: 'Guide' as const, deptId: 'eng', ownerId: 'e4', updated: d(-5), version: '1.4', clearance: 'All' as const, body: '1. Get repository access via Inbox → Approvals (Access request)\n2. Clone the M-OS monorepo and run the sandbox build\n3. Read the architecture map in the Legacy Context Playbook\n4. Pick a starter task tagged Intern on the board\n5. Daily stand-up at 09:30 in Huddle Room B' },
    { id: 'dc9', title: 'Partner brand kit and templates', type: 'Template' as const, deptId: 'mkt', ownerId: 'e18', updated: d(-12), version: '2.1', clearance: 'All' as const, body: 'Logo usage: primary mark on white, minimum 24px.\nColours: Morphius Blue #4F46E5, Graphite #16191F.\nPublic templates: one-pager, case study, social post.' },
  ]
  const automations = [
    { id: 'au1', name: 'Deadline reminder', trigger: 'Task due within 24 hours', action: 'Notify assignee', enabled: true, key: 'remind', runs: 42 },
    { id: 'au2', name: 'Overdue escalation', trigger: 'Task overdue', action: 'Escalate to Chief Manager', enabled: true, key: 'escalate', runs: 17 },
    { id: 'au3', name: 'Meeting action items to tasks', trigger: 'Meeting marked complete', action: 'Create a task for each action item', enabled: true, key: 'actions', runs: 9 },
    { id: 'au4', name: 'Room clash check', trigger: 'Meeting booked', action: 'Block double-booking of a room', enabled: true, key: 'clash', runs: 31 },
    { id: 'au5', name: 'Meeting reminder', trigger: 'Meeting starts within 60 minutes', action: 'Notify attendees', enabled: true, key: 'meetingRemind', runs: 58 },
    { id: 'au6', name: 'Leave approval routing', trigger: 'Leave request submitted', action: 'Send to manager for approval', enabled: true, key: 'leave', runs: 12 },
    { id: 'au7', name: 'Expense approval', trigger: 'Expense submitted', action: 'Route to Finance Manager', enabled: true, key: 'expense', runs: 20 },
    { id: 'au10', name: 'Decision vote request', trigger: 'Decision proposed', action: 'Notify voters and record on the ledger', enabled: true, key: 'decision', runs: 14 },
    { id: 'au9', name: 'Time-bound access revocation', trigger: 'Access grant expires', action: 'Revoke file access and log it', enabled: true, key: 'revoke', runs: 6 },
    { id: 'au8', name: 'Weekly CEO report', trigger: 'Every Monday 9:00', action: 'Email KPI summary to CEO', enabled: false, key: 'weekly', runs: 0 },
  ]
  const software = [
    { id: 's1', name: 'Google Workspace', category: 'Productivity', seats: 20, costPerSeat: 680, renewal: d(40), ownerId: 'e17' },
    { id: 's2', name: 'Slack Pro', category: 'Communication', seats: 20, costPerSeat: 650, renewal: d(12), ownerId: 'e17' },
    { id: 's3', name: 'Figma Professional', category: 'Design', seats: 3, costPerSeat: 1200, renewal: d(70), ownerId: 'e8' },
    { id: 's4', name: 'GitHub Team', category: 'Engineering', seats: 6, costPerSeat: 340, renewal: d(5), ownerId: 'e4' },
    { id: 's5', name: 'Zoom Pro', category: 'Communication', seats: 4, costPerSeat: 1100, renewal: d(-2), ownerId: 'e17' },
    { id: 's6', name: 'Naukri RMS', category: 'Recruitment', seats: 3, costPerSeat: 4000, renewal: d(25), ownerId: 'e13' },
  ]
  const assets = [
    { id: 'as1', tag: 'ART-LT-001', type: 'Laptop', model: 'MacBook Air M2', assignedTo: 'e1', purchased: d(-400), status: 'In use' as const },
    { id: 'as2', tag: 'ART-LT-002', type: 'Laptop', model: 'Dell Latitude 5440', assignedTo: 'e5', purchased: d(-300), status: 'In use' as const },
    { id: 'as3', tag: 'ART-LT-003', type: 'Laptop', model: 'Dell Latitude 5440', assignedTo: '', purchased: d(-300), status: 'Spare' as const },
    { id: 'as4', tag: 'ART-AV-001', type: 'VC camera', model: 'Logitech Rally', assignedTo: '', purchased: d(-250), status: 'Repair' as const },
    { id: 'as5', tag: 'ART-MN-004', type: 'Monitor', model: 'LG 27" 4K', assignedTo: 'e6', purchased: d(-150), status: 'In use' as const },
    { id: 'as6', tag: 'ART-PH-002', type: 'Phone', model: 'iPhone 13', assignedTo: 'e10', purchased: d(-500), status: 'In use' as const },
  ]
  const approvals = [
    { id: 'ap1', kind: 'Expense' as const, title: 'Client visit, Northwind', requestedBy: 'e11', amount: 18500, status: 'Pending' as const, created: d(-4), refId: 'x4' },
    { id: 'ap2', kind: 'Expense' as const, title: 'Meeting room AV repair', requestedBy: 'e20', amount: 9500, status: 'Pending' as const, created: d(-3), refId: 'x5' },
    { id: 'ap3', kind: 'Access' as const, title: 'GitHub access for new QA intern', requestedBy: 'e7', status: 'Pending' as const, created: d(-1) },
    { id: 'ap4', kind: 'Purchase' as const, title: 'Replacement VC camera, Board Room', requestedBy: 'e17', amount: 65000, status: 'Pending' as const, created: d(-2) },
  ]
  const grants = [
    { id: 'g1', docId: 'dc5', userId: 'e5', until: new Date(Date.now() + 26 * 3600000).toISOString(), approvedBy: 'e2', at: new Date(Date.now() - 22 * 3600000).toISOString() },
    { id: 'g2', docId: 'dc7', userId: 'e4', until: new Date(Date.now() - 2 * 3600000).toISOString(), approvedBy: 'e1', at: new Date(Date.now() - 26 * 3600000).toISOString() },
  ]
  const decisions: Decision[] = [
    { id: 'dl1', title: 'Adopt M-OS as the single internal workspace', impact: 'High' as const, context: 'Teams currently juggle ClickUp, spreadsheets and chat. Proposal: move all task, meeting and approval tracking into M-OS from January.', options: ['Adopt from January', 'Pilot with Engineering first', 'Stay on current tools'], proposedBy: 'e1', created: d(-12), deadline: d(-6), voters: ['e1', 'e2', 'e3', 'e4', 'e10'], votes: { e1: 'Pilot with Engineering first', e2: 'Pilot with Engineering first', e3: 'Adopt from January', e4: 'Pilot with Engineering first', e10: 'Adopt from January' }, status: 'Decided' as const, outcome: 'Pilot with Engineering first', rationale: 'Lower risk. Engineering runs the pilot for 4 weeks, then company-wide rollout if adoption is above 80%.', decidedBy: 'e1', decidedAt: new Date(Date.now() - 150 * 3600000).toISOString(), seal: 'SEAL', projectId: 'p1', meetingId: 'm1', trail: [] },
    { id: 'dl2', title: 'Northwind pilot pricing', impact: 'High' as const, context: 'Northwind Retail wants a 3-month paid pilot. Pick the pilot fee to quote in Thursday\'s demo.', options: ['₹1.5L flat', '₹60k per month', 'Free pilot, paid rollout'], proposedBy: 'e10', created: d(-2), deadline: d(2), voters: ['e1', 'e2', 'e10', 'e16'], votes: { e10: '₹60k per month', e16: '₹1.5L flat' }, status: 'Open' as const, projectId: 'p5', meetingId: 'm4', trail: [] },
    { id: 'dl3', title: 'Hybrid policy: office days per week', impact: 'Medium' as const, context: 'Meeting rooms are double-booked on Tuesdays and Wednesdays. Fix the mandatory office days.', options: ['Tue + Thu', 'Mon + Wed + Thu', 'Team chooses'], proposedBy: 'e2', created: d(-1), deadline: d(3), voters: ['e1', 'e2', 'e4', 'e5', 'e8', 'e13'], votes: { e2: 'Tue + Thu', e8: 'Team chooses', e13: 'Tue + Thu' }, status: 'Open' as const, trail: [] },
    { id: 'dl4', title: 'Design system: build in-house vs buy a UI kit', impact: 'Low' as const, context: 'Decide whether Design builds the M-OS component library or licenses a UI kit.', options: ['Build in-house', 'Buy a UI kit'], proposedBy: 'e8', created: d(-20), deadline: d(-15), voters: ['e4', 'e8', 'e5'], votes: { e4: 'Buy a UI kit', e8: 'Buy a UI kit', e5: 'Build in-house' }, status: 'Superseded' as const, outcome: 'Buy a UI kit', rationale: 'Faster for v1.', decidedBy: 'e4', decidedAt: new Date(Date.now() - 400 * 3600000).toISOString(), seal: 'SEAL', supersededBy: 'dl5', projectId: 'p1', trail: [] },
    { id: 'dl5', title: 'Design system: build in-house (revised)', impact: 'Low' as const, context: 'The licensed kit could not meet accessibility requirements. Revisit the earlier decision.', options: ['Build in-house', 'Switch to another kit'], proposedBy: 'e8', created: d(-9), deadline: d(-7), voters: ['e4', 'e8', 'e5'], votes: { e4: 'Build in-house', e8: 'Build in-house', e5: 'Build in-house' }, status: 'Decided' as const, outcome: 'Build in-house', rationale: 'Unanimous. Accessibility is a hard requirement for enterprise clients.', decidedBy: 'e4', decidedAt: new Date(Date.now() - 170 * 3600000).toISOString(), seal: 'SEAL', supersedes: 'dl4', projectId: 'p1', trail: [] },
  ]
  return { departments, employees, projects, tasks, rooms, meetings, attendance, leaves, candidates, leads, budgets, expenses, invoices, channels, messages, docs, automations, software, assets, approvals, grants, decisions: decisions.map(withTrail) }
}

import type { Decision } from './types'
import { sealOf } from '../lib/ledger'
function withTrail(x: Decision): Decision {
  const t = [{ at: x.created + 'T09:00:00.000Z', by: x.proposedBy, text: `Proposed with ${x.options.length} options; ${x.voters.length} voters invited` }]
  Object.entries(x.votes).forEach(([u], i) => t.push({ at: x.created + `T1${i}:15:00.000Z`, by: u, text: 'Cast a vote' }))
  if (x.decidedAt) t.push({ at: x.decidedAt, by: x.decidedBy!, text: `Decided: ${x.outcome}` })
  if (x.supersededBy) t.push({ at: x.decidedAt!, by: x.decidedBy!, text: 'Superseded by a newer decision' })
  const r = { ...x, trail: t }
  return x.seal ? { ...r, seal: sealOf(r) } : r
}
