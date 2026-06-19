import { describe, it, expect } from "vitest"
import {
  signUpSchema,
  studioCreateSchema,
  serviceSchema,
  dependentSchema,
  lessonNoteSchema,
  messageSchema,
} from "../schemas"

// ─── signUpSchema ────────────────────────────────────────────────────────────

describe("signUpSchema", () => {
  const valid = { email: "jane@example.com", password: "secret123", full_name: "Jane Smith" }

  it("accepts valid input", () => {
    expect(signUpSchema.safeParse(valid).success).toBe(true)
  })

  it("rejects invalid email", () => {
    expect(signUpSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false)
  })

  it("rejects password shorter than 8 characters", () => {
    expect(signUpSchema.safeParse({ ...valid, password: "short" }).success).toBe(false)
  })

  it("rejects empty full_name", () => {
    expect(signUpSchema.safeParse({ ...valid, full_name: "" }).success).toBe(false)
  })

  it("accepts optional phone", () => {
    expect(signUpSchema.safeParse({ ...valid, phone: "555-1234" }).success).toBe(true)
    expect(signUpSchema.safeParse({ ...valid, phone: undefined }).success).toBe(true)
  })
})

// ─── studioCreateSchema ──────────────────────────────────────────────────────

describe("studioCreateSchema", () => {
  const valid = { name: "Harmony Piano Studio", slug: "harmony-piano-studio" }

  it("accepts valid input", () => {
    expect(studioCreateSchema.safeParse(valid).success).toBe(true)
  })

  it("rejects slug with uppercase letters", () => {
    expect(studioCreateSchema.safeParse({ ...valid, slug: "Harmony-Studio" }).success).toBe(false)
  })

  it("rejects slug with spaces", () => {
    expect(studioCreateSchema.safeParse({ ...valid, slug: "harmony studio" }).success).toBe(false)
  })

  it("rejects slug with special characters", () => {
    expect(studioCreateSchema.safeParse({ ...valid, slug: "harmony_studio!" }).success).toBe(false)
  })

  it("accepts slug with numbers", () => {
    expect(studioCreateSchema.safeParse({ ...valid, slug: "studio-123" }).success).toBe(true)
  })

  it("rejects slug shorter than 2 characters", () => {
    expect(studioCreateSchema.safeParse({ ...valid, slug: "a" }).success).toBe(false)
  })

  it("rejects slug longer than 40 characters", () => {
    expect(studioCreateSchema.safeParse({ ...valid, slug: "a".repeat(41) }).success).toBe(false)
  })

  it("rejects empty studio name", () => {
    expect(studioCreateSchema.safeParse({ ...valid, name: "" }).success).toBe(false)
  })

  it("rejects studio name longer than 100 characters", () => {
    expect(studioCreateSchema.safeParse({ ...valid, name: "a".repeat(101) }).success).toBe(false)
  })
})

// ─── serviceSchema ───────────────────────────────────────────────────────────

describe("serviceSchema", () => {
  const valid = { name: "30-min Piano Lesson", duration_minutes: 30 }

  it("accepts valid input", () => {
    expect(serviceSchema.safeParse(valid).success).toBe(true)
  })

  it("rejects duration below 15 minutes", () => {
    expect(serviceSchema.safeParse({ ...valid, duration_minutes: 10 }).success).toBe(false)
  })

  it("rejects duration above 480 minutes", () => {
    expect(serviceSchema.safeParse({ ...valid, duration_minutes: 481 }).success).toBe(false)
  })

  it("rejects non-integer duration", () => {
    expect(serviceSchema.safeParse({ ...valid, duration_minutes: 30.5 }).success).toBe(false)
  })

  it("accepts valid hex color", () => {
    expect(serviceSchema.safeParse({ ...valid, color: "#6366f1" }).success).toBe(true)
    expect(serviceSchema.safeParse({ ...valid, color: "#AABBCC" }).success).toBe(true)
  })

  it("rejects invalid color format", () => {
    expect(serviceSchema.safeParse({ ...valid, color: "indigo" }).success).toBe(false)
    expect(serviceSchema.safeParse({ ...valid, color: "#gggggg" }).success).toBe(false)
    expect(serviceSchema.safeParse({ ...valid, color: "#12345" }).success).toBe(false)
  })

  it("accepts missing color", () => {
    expect(serviceSchema.safeParse(valid).success).toBe(true)
  })
})

// ─── dependentSchema ─────────────────────────────────────────────────────────

describe("dependentSchema", () => {
  const valid = { full_name: "Alex Smith", dob: "2015-03-22" }

  it("accepts valid input", () => {
    expect(dependentSchema.safeParse(valid).success).toBe(true)
  })

  it("rejects empty full_name", () => {
    expect(dependentSchema.safeParse({ ...valid, full_name: "" }).success).toBe(false)
  })

  it("rejects malformed date of birth", () => {
    expect(dependentSchema.safeParse({ ...valid, dob: "03/22/2015" }).success).toBe(false)
    expect(dependentSchema.safeParse({ ...valid, dob: "2015-3-22" }).success).toBe(false)
    expect(dependentSchema.safeParse({ ...valid, dob: "not-a-date" }).success).toBe(false)
  })

  it("accepts ISO date format YYYY-MM-DD", () => {
    expect(dependentSchema.safeParse({ ...valid, dob: "2010-12-01" }).success).toBe(true)
  })
})

// ─── lessonNoteSchema ────────────────────────────────────────────────────────

describe("lessonNoteSchema", () => {
  it("accepts fully empty note (all fields optional)", () => {
    expect(lessonNoteSchema.safeParse({}).success).toBe(true)
  })

  it("defaults visible_to_parent to true", () => {
    const result = lessonNoteSchema.safeParse({})
    expect(result.success && result.data.visible_to_parent).toBe(true)
  })

  it("accepts visible_to_parent false", () => {
    const result = lessonNoteSchema.safeParse({ visible_to_parent: false })
    expect(result.success && result.data.visible_to_parent).toBe(false)
  })

  it("accepts full note", () => {
    expect(lessonNoteSchema.safeParse({
      what_we_covered: "Scales and arpeggios",
      practice_assignment: "Practice C major scale hands together",
      teacher_private_notes: "Needs work on rhythm",
      visible_to_parent: true,
    }).success).toBe(true)
  })
})

// ─── messageSchema ───────────────────────────────────────────────────────────

describe("messageSchema", () => {
  const validId = "550e8400-e29b-41d4-a716-446655440000"
  const valid = { subject: "Recital reminder", body: "Don't forget the recital on Friday!", recipient_ids: [validId] }

  it("accepts valid message", () => {
    expect(messageSchema.safeParse(valid).success).toBe(true)
  })

  it("rejects empty subject", () => {
    expect(messageSchema.safeParse({ ...valid, subject: "" }).success).toBe(false)
  })

  it("rejects subject over 200 characters", () => {
    expect(messageSchema.safeParse({ ...valid, subject: "a".repeat(201) }).success).toBe(false)
  })

  it("rejects empty body", () => {
    expect(messageSchema.safeParse({ ...valid, body: "" }).success).toBe(false)
  })

  it("rejects empty recipient list", () => {
    expect(messageSchema.safeParse({ ...valid, recipient_ids: [] }).success).toBe(false)
  })

  it("rejects non-UUID recipient ids", () => {
    expect(messageSchema.safeParse({ ...valid, recipient_ids: ["not-a-uuid"] }).success).toBe(false)
  })

  it("accepts multiple recipients", () => {
    const second = "660e8400-e29b-41d4-a716-446655440001"
    expect(messageSchema.safeParse({ ...valid, recipient_ids: [validId, second] }).success).toBe(true)
  })
})
