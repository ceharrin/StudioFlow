import { describe, it, expect } from "vitest"
import { generateSessionSlots } from "../../../lib/sessions"

describe("generateSessionSlots", () => {
  it("generates the correct number of weekly slots", () => {
    // Monday = 1, starting on a Monday
    const slots = generateSessionSlots(1, "10:00", 30, "2024-01-01", 4)
    expect(slots).toHaveLength(5) // Jan 1 + 4 more Mondays
  })

  it("advances to the first occurrence when start date is before the target day", () => {
    // Wednesday = 3; Jan 1 2024 is a Monday (day 1)
    const slots = generateSessionSlots(3, "09:00", 30, "2024-01-01", 1)
    const firstDay = new Date(slots[0].starts_at).getDay()
    expect(firstDay).toBe(3)
  })

  it("starts on the same day when start date matches the target day", () => {
    // Jan 1 2024 is Monday (day 1)
    const slots = generateSessionSlots(1, "10:00", 30, "2024-01-01", 4)
    const firstDate = new Date(slots[0].starts_at)
    expect(firstDate.getFullYear()).toBe(2024)
    expect(firstDate.getMonth()).toBe(0) // January
    expect(firstDate.getDate()).toBe(1)
  })

  it("sets correct start and end times", () => {
    const slots = generateSessionSlots(1, "14:30", 45, "2024-01-01", 1)
    const start = new Date(slots[0].starts_at)
    const end = new Date(slots[0].ends_at)
    expect(start.getHours()).toBe(14)
    expect(start.getMinutes()).toBe(30)
    expect(end.getHours()).toBe(15)
    expect(end.getMinutes()).toBe(15)
  })

  it("spaces sessions exactly 7 days apart", () => {
    const slots = generateSessionSlots(1, "10:00", 30, "2024-01-01", 4)
    for (let i = 1; i < slots.length; i++) {
      const prev = new Date(slots[i - 1].starts_at).getTime()
      const curr = new Date(slots[i].starts_at).getTime()
      expect(curr - prev).toBe(7 * 24 * 60 * 60 * 1000)
    }
  })

  it("returns empty array when weeksAhead is 0 and start date is after the first occurrence", () => {
    // Sunday = 0; Jan 1 2024 is Monday, so no Sunday in 0 weeks
    const slots = generateSessionSlots(0, "10:00", 30, "2024-01-01", 0)
    expect(slots).toHaveLength(0)
  })

  it("duration of each slot matches durationMinutes", () => {
    const duration = 60
    const slots = generateSessionSlots(2, "09:00", duration, "2024-01-01", 2)
    for (const slot of slots) {
      const diff = (new Date(slot.ends_at).getTime() - new Date(slot.starts_at).getTime()) / 60000
      expect(diff).toBe(duration)
    }
  })

  it("all generated slots fall on the correct day of week", () => {
    const targetDay = 5 // Friday
    const slots = generateSessionSlots(targetDay, "11:00", 30, "2024-01-01", 8)
    for (const slot of slots) {
      expect(new Date(slot.starts_at).getDay()).toBe(targetDay)
    }
  })

  it("handles end-of-hour time rollover correctly (e.g. 23:45 + 30min)", () => {
    const slots = generateSessionSlots(1, "23:45", 30, "2024-01-01", 1)
    const end = new Date(slots[0].ends_at)
    expect(end.getHours()).toBe(0)
    expect(end.getMinutes()).toBe(15)
  })
})
