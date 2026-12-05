# ARTEMIS OS

A working ERP and productivity prototype for Morphius AI (SMCC2172 MIS group project). It covers meetings and meeting rooms, projects and tasks, HR, CRM, finance, IT and analytics in one workspace.

Built with Vite, React 19, TypeScript and lucide-react. The CSS is hand-written and there is no UI or chart library. All data lives in the browser's localStorage and is seeded with dates relative to today, so the demo always looks current. Use **Reset demo data** at the bottom of the sidebar to restore the seed.

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173
npm run typecheck && npm run build
```

## Deploy to Vercel

In this repository the app lives in the `artemis/` folder.

1. Import the GitHub repo on vercel.com.
2. Set **Root Directory** to `artemis`. Framework preset: **Vite**. Output directory: `dist`.
3. Deploy. `vercel.json` rewrites every path to `index.html`, and the app uses hash routing (`#/meetings`).

Or, from inside `artemis/`, run `npx vercel --prod`.

## Demo script (about 5 minutes)

1. **Role switcher** (top right): CEO → Chief Manager → Employee. Each role sees a different dashboard.
2. **Meetings → Book meeting**: pick the Board Room at 10:30 today. The booking is blocked by a room clash and free rooms are suggested. Add more than 4 people to a Huddle Room and capacity blocks the booking too.
3. **Open a meeting**: add an action item, then click **Mark complete**. The `actions` automation turns each item into a task.
4. **Projects**: drag cards across the Kanban. Overdue cards have a red edge. **My tasks** filters to the current role.
5. **HR → Leave → Request leave**: the request appears in **Inbox → Approvals**. Approving it there updates the leave record too.
6. **Automation**: toggle rules and read the live activity log. Each run increments the rule's run count.
7. **Analytics → Download CSV**.

Shortcuts: `Ctrl K` or `/` opens search, `Ctrl Enter` submits a form, `Esc` closes a dialog and `Ctrl S` saves a document.

## Code map

| Path | What it holds |
|---|---|
| `src/store.tsx` | Context store, persistence, notifications and toasts, and the automation engine (`scan`, `completeMeeting`, `submitLeave`, …) |
| `src/components/ui.tsx` | DataTable, Modal/Drawer, schema-driven FormModal, Badge, StatCard, EmptyState, Avatar |
| `src/components/charts.tsx` | SVG bar, line, donut, meter and funnel charts |
| `src/lib/meetings.ts` | Clash and capacity detection |
| `src/pages/*` | The 13 screens |
