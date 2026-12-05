export type Role = 'C-Suite' | 'Management' | 'Manager' | 'Developer' | 'Intern' | 'Partner' | 'Client'

export interface Department { id: string; name: string; headId: string; color: string }
export interface Employee {
  id: string; name: string; title: string; deptId: string; managerId: string | null
  email: string; joined: string; capacity: number; status: 'Active' | 'On notice' | 'Inactive'
}
export type TaskStatus = 'To do' | 'In progress' | 'Review' | 'Done'
export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent'
export interface Project {
  id: string; name: string; client: string; ownerId: string; deptId: string
  start: string; due: string; status: 'Planning' | 'Sandbox' | 'Client Review' | 'Live' | 'On hold'; budget: number
}
export interface Task {
  id: string; title: string; projectId: string; assigneeId: string; status: TaskStatus
  priority: Priority; due: string; created: string; source?: string; notes?: string
  /** set when the task is moved to Done */
  doneAt?: string
}
export interface Room { id: string; name: string; capacity: number; floor: string; equipment: string }
export interface ActionItem { id: string; text: string; ownerId: string; due: string; taskId?: string }
export interface Meeting {
  id: string; title: string; date: string; start: string; end: string; mode: 'In person' | 'Online' | 'Hybrid'
  roomId: string; link: string; organiserId: string; attendees: string[]; agenda: string
  minutes: string; actions: ActionItem[]; status: 'Scheduled' | 'Completed' | 'Cancelled'
}
export interface Attendance { id: string; employeeId: string; date: string; mode: 'Office' | 'WFH' | 'Leave'; checkIn: string }
export interface Leave {
  id: string; employeeId: string; type: 'Casual' | 'Sick' | 'Earned' | 'Comp off'
  from: string; to: string; reason: string; status: 'Pending' | 'Approved' | 'Rejected'
}
export type Stage = 'Applied' | 'Screening' | 'Interview' | 'Offer' | 'Hired' | 'Rejected'
export interface Candidate {
  id: string; name: string; role: string; client: string; stage: Stage; source: string
  recruiterId: string; applied: string; rating: number
}
export interface Lead {
  id: string; company: string; contact: string; stage: 'New' | 'Contacted' | 'Proposal' | 'Negotiation' | 'Won' | 'Lost'
  value: number; ownerId: string; next: string; source: string
}
export interface Budget { id: string; deptId: string; amount: number }
export interface Expense {
  id: string; date: string; deptId: string; category: string; description: string
  amount: number; status: 'Submitted' | 'Approved' | 'Rejected' | 'Paid'; submittedBy: string
}
export interface Invoice {
  id: string; number: string; client: string; amount: number; issued: string; due: string
  status: 'Draft' | 'Sent' | 'Paid' | 'Overdue'
}
export interface Channel { id: string; name: string; topic: string }
export interface Message { id: string; channelId: string; authorId: string; text: string; at: string }
export interface Doc {
  id: string; title: string; type: 'SOP' | 'Policy' | 'Template' | 'Guide' | 'Contract'
  deptId: string; ownerId: string; updated: string; version: string; body: string
  /** who may open it without a grant */
  clearance?: 'All' | 'Leads' | 'C-Suite'
}
export interface Automation {
  id: string; name: string; trigger: string; action: string; enabled: boolean; key: string; runs: number
}
export interface Software {
  id: string; name: string; category: string; seats: number; costPerSeat: number
  renewal: string; ownerId: string
}
export interface Asset {
  id: string; tag: string; type: string; model: string; assignedTo: string
  purchased: string; status: 'In use' | 'Spare' | 'Repair' | 'Retired'
}
export interface Approval {
  id: string; kind: 'Expense' | 'Leave' | 'Access' | 'Purchase'; title: string; requestedBy: string
  amount?: number; status: 'Pending' | 'Approved' | 'Rejected'; created: string; refId?: string
  duration?: string; reason?: string; decidedBy?: string; decidedAt?: string
}

export interface Grant {
  id: string; docId: string; userId: string; until: string | null; approvedBy: string; at: string; revoked?: boolean
}

export interface LedgerEvent { at: string; by: string; text: string }
export interface Decision {
  id: string; title: string; context: string; options: string[]; impact: 'Low' | 'Medium' | 'High'
  proposedBy: string; created: string; deadline: string; voters: string[]; votes: Record<string, string>
  status: 'Open' | 'Decided' | 'Superseded' | 'Withdrawn'
  outcome?: string; rationale?: string; decidedBy?: string; decidedAt?: string; seal?: string
  projectId?: string; meetingId?: string; supersedes?: string; supersededBy?: string; trail: LedgerEvent[]
}
export interface DB {
  departments: Department[]; employees: Employee[]; projects: Project[]; tasks: Task[]
  rooms: Room[]; meetings: Meeting[]; attendance: Attendance[]; leaves: Leave[]
  candidates: Candidate[]; leads: Lead[]; budgets: Budget[]; expenses: Expense[]; invoices: Invoice[]
  channels: Channel[]; messages: Message[]; docs: Doc[]; automations: Automation[]
  software: Software[]; assets: Asset[]; approvals: Approval[]; grants: Grant[]; decisions: Decision[]
}
export type Collection = keyof DB
