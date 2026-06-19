export type Role = "owner" | "staff" | "customer"
export type BookingStatus = "confirmed" | "cancelled" | "pending"
export type SessionType = "regular" | "makeup" | "open" | "event"
export type SessionStatus = "scheduled" | "completed" | "cancelled"
export type BookingMode = "recurring" | "open" | "both"

export interface StudioSettings {
  booking_mode: BookingMode
  terminology: {
    service: string       // "Lesson" | "Class" | "Session"
    student: string       // "Student" | "Member" | "Client"
    session: string       // "Lesson" | "Session" | "Appointment"
  }
  makeup_policy: {
    enabled: boolean
    window_days: number
    credits_expire_days: number
  }
  requires_guardian_for_minors: boolean
  lesson_notes_enabled: boolean
  booking_window_hours: number  // how far in advance customers can book
  cancellation_window_hours: number
}

export const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  booking_mode: "recurring",
  terminology: {
    service: "Lesson",
    student: "Student",
    session: "Lesson",
  },
  makeup_policy: {
    enabled: true,
    window_days: 7,
    credits_expire_days: 30,
  },
  requires_guardian_for_minors: true,
  lesson_notes_enabled: true,
  booking_window_hours: 168,  // 1 week
  cancellation_window_hours: 24,
}
