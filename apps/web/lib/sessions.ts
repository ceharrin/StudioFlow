export type SessionSlot = {
  starts_at: string
  ends_at: string
}

export function generateSessionSlots(
  dayOfWeek: number,
  startTime: string,
  durationMinutes: number,
  startDate: string,
  weeksAhead: number = 16,
): SessionSlot[] {
  const slots: SessionSlot[] = []
  const start = new Date(startDate + "T00:00:00")
  const end = new Date(start)
  end.setDate(end.getDate() + weeksAhead * 7)

  const current = new Date(start)
  while (current.getDay() !== dayOfWeek) {
    current.setDate(current.getDate() + 1)
  }

  const [h, m] = startTime.split(":").map(Number)

  while (current <= end) {
    const sessionStart = new Date(current)
    sessionStart.setHours(h, m, 0, 0)
    const sessionEnd = new Date(sessionStart)
    sessionEnd.setMinutes(sessionEnd.getMinutes() + durationMinutes)

    slots.push({
      starts_at: sessionStart.toISOString(),
      ends_at: sessionEnd.toISOString(),
    })

    current.setDate(current.getDate() + 7)
  }

  return slots
}
