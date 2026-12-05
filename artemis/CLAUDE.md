# ARTEMIS OS — build handoff

## What this is
A working prototype for an MIS group project (SMCC2172, Mahindra University). The client is Morphius AI, a startup building an ERP and productivity tool. The student is the CSO.
- Client pain points: managing meetings, physical (in-person) meetings and meeting rooms, and tasks. They want something like ClickUp.
- Deadline: report, PPT and videos are due 6 Dec 2026. The presentation is 7–8 Dec, where this app is demoed live.
- Goal: deploy on Vercel with a clean, professional, industry-grade, user-friendly design. **All 11 modules must be fully working**, not mockups.

## Stack (already scaffolded)
- Vite 6, React 19, TypeScript and lucide-react 0.460. No other UI library. Hand-written CSS lives in `src/index.css`.
- `vite.config.ts` has `base: './'`. `vercel.json` rewrites everything to `/index.html`.
- Use hash routing (`#/projects`). Don't add react-router unless it's needed.
- The Inter font loads in `index.html`.
- State is a React context store, persisted to localStorage (wrap it in try/catch). It needs a "Reset demo data" button.

## Done
- `src/data/types.ts`: every entity type, plus `DB` and `Collection`.
- `src/data/seed.ts`:
  - `seed()` returns the full demo DB.
  - Dates are relative to today via `d(offset)`, so the demo always looks current.
  - 8 departments, 20 employees and 5 projects.
  - Other collections: 20 tasks, 5 rooms, 5 meetings, attendance, leaves, 9 candidates, 6 leads, budgets, expenses, invoices, 4 channels with messages, 6 docs, 8 automations, software, assets and approvals.
- `src/App.tsx`, `src/main.tsx` and `src/index.css` are still Vite defaults and need replacing.

## Data rules
- Departments are typical startup departments and every name is fictional. Real interviewee names must **never** appear anywhere in the app.
- Users can switch between 3 roles in the top bar: CEO (e1), Chief Manager (e2) and Employee (e5).
- Currency is INR. Format it with `toLocaleString('en-IN')` and a ₹ prefix.

## To build

### 1. Store: `src/store.tsx`
- `useDB()` returns `db`, `add(coll, item)`, `update(coll, id, patch)`, `remove(coll, id)` and `reset()`.
- Also return `role`/`setRole` and `notify(text)`. Notifications show as a list in the top-bar bell, and short popups (toasts) appear for actions.

### 2. Layout
- Left sidebar with icons, grouped:
  - Workspace: Dashboard, Projects, Meetings, Inbox/Approvals
  - People: Organisation, HR & ATS
  - Business: CRM, Finance
  - Operations: Resources, Documents, Automation, IT Admin, Analytics
- Top bar: global search, role switcher, notifications bell, "+ New" quick-create.

### 3. Reusable pieces
- `DataTable`: search, sort, filters, row actions.
- `Modal`/`Drawer` form driven by a field schema.
- `Badge`, `StatCard`, `EmptyState`, `Avatar`.
- Simple SVG bar, line and donut charts. No chart library.

### 4. Modules (each needs real add, edit and delete)
1. **Organisation**
   - Department cards, an org chart built from managerId, and the employee directory.
2. **Projects & tasks** (the core pain point)
   - Projects list with % complete.
   - Task Kanban with native HTML5 drag and drop across To do / In progress / Review / Done.
   - Task list view, "My tasks" filtered by role, and overdue highlighting.
3. **HRMS & ATS**
   - Today's attendance (Office/WFH/Leave), with a check-in button.
   - Leave requests with approve/reject.
   - Candidate pipeline Kanban (Applied → Hired/Rejected) for the Aptiva hiring client.
4. **CRM**
   - Lead pipeline Kanban with ₹ values, a won/lost summary and next follow-up dates.
5. **Finance**
   - Budget vs spend per department.
   - Expenses with an approve → paid flow, and invoices with overdue status.
6. **Resources**
   - Meeting rooms with a day timeline grid showing bookings.
   - Employee workload: open tasks compared with capacity, with an over-allocated flag.
7. **Communication**
   - Channels with a message feed and a composer. Messages persist.
8. **Documents**
   - Doc library by type and department, a viewer/editor, and version bump on save.
9. **Workflow automation**
   - Toggleable rules that actually run on the relevant events:
     - `remind`: tasks due within 24h → notification.
     - `escalate`: overdue tasks → notify the Chief Manager.
     - `actions`: completing a meeting creates a task for each action item.
     - `clash`: block double-booking of a room.
     - `meetingRemind`, `leave` and `expense`: route to Approvals.
   - Each run increments `runs` and appends to a visible activity log.
10. **IT admin**
    - Software licences with seats × cost, a monthly total and a "renewal due" flag.
    - Asset register with assign/return.
11. **Analytics & reporting**
    - KPI cards: tasks done this week, overdue count, on-time %, meeting hours, room utilisation, pipeline value, spend vs budget, hiring funnel.
    - Charts and a "Download CSV" export.

### 5. Meetings module (the headline feature, so make it excellent)
- Calendar/agenda view (today and this week).
- Booking form: mode In person / Online / Hybrid, a room picker that shows room capacity, and attendees.
- **Clash detection**: block the booking if the same room or time overlaps, or if the room is over capacity.
- Meeting detail:
  - Agenda, minutes and action items, each with an owner and due date.
  - "Convert to task" on each action item.
  - "Mark complete" auto-creates tasks via the `actions` automation.

### 6. Dashboard
- Varies by role: CEO sees company KPIs, the Chief Manager sees ops and approvals, and an Employee sees my tasks and my meetings today.

## Design bar
- Linear/ClickUp-grade: neutral greys and a single blue accent (#1F6FEB).
- 8px spacing grid, 13–14px base text, subtle borders, rounded corners from 8 to 12px.
- Clear empty states, hover states and keyboard-friendly modals.
- Responsive down to tablet width.
- No lorem ipsum. Every screen must look populated from the seed data.

## Finish
1. Run `npm run typecheck && npm run build`. It must pass cleanly.
2. Click through every module in `npm run dev` and fix anything that's broken.
3. Deploy:
   - Run `git init`, commit, push to GitHub, then import the repo on vercel.com (framework: Vite, output: `dist`).
   - Or run `npx vercel --prod`.
