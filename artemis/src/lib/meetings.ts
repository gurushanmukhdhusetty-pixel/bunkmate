import type { DB, Meeting } from '../data/types'
import { overlaps, toMin } from './utils'

export interface BookingCheck {
  timeError?: string
  roomRequired?: string
  roomClash?: Meeting
  capacityIssue?: string
  peopleClashes: { empId: string; meeting: Meeting }[]
  freeRooms: string[]
}

const active = (m: Meeting) => m.status !== 'Cancelled'

export function roomBusy(db: DB, roomId: string, date: string, start: string, end: string, excludeId?: string) {
  if (!roomId || roomId === 'r0') return undefined
  return db.meetings.find(m => active(m) && m.id !== excludeId && m.roomId === roomId && m.date === date && overlaps(start, end, m.start, m.end))
}

export function checkBooking(db: DB, m: Partial<Meeting>, excludeId?: string): BookingCheck {
  const res: BookingCheck = { peopleClashes: [], freeRooms: [] }
  const { date = '', start = '', end = '', roomId = '', mode = 'In person', attendees = [] } = m
  if (!date || !start || !end) return res
  if (toMin(end) <= toMin(start)) res.timeError = 'End time must be after the start time.'
  const needsRoom = mode !== 'Online'
  if (needsRoom && (!roomId || roomId === 'r0')) res.roomRequired = `${mode} meetings need a meeting room.`
  if (!res.timeError) {
    if (needsRoom) res.roomClash = roomBusy(db, roomId, date, start, end, excludeId)
    for (const e of attendees) {
      const c = db.meetings.find(x => active(x) && x.id !== excludeId && x.date === date && x.attendees.includes(e) && overlaps(start, end, x.start, x.end))
      if (c) res.peopleClashes.push({ empId: e, meeting: c })
    }
    res.freeRooms = db.rooms
      .filter(r => r.id !== 'r0' && r.capacity >= attendees.length && !roomBusy(db, r.id, date, start, end, excludeId))
      .sort((a, b) => a.capacity - b.capacity)
      .map(r => r.id)
  }
  const room = db.rooms.find(r => r.id === roomId)
  if (needsRoom && room && room.id !== 'r0' && attendees.length > room.capacity)
    res.capacityIssue = `${room.name} seats ${room.capacity}, but ${attendees.length} attendees are invited.`
  return res
}

export const durationMin = (m: Pick<Meeting, 'start' | 'end'>) => Math.max(0, toMin(m.end) - toMin(m.start))
