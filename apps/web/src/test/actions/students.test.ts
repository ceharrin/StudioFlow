import { describe, it, expect, vi, beforeEach } from "vitest"

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))

const mockGetUser = vi.fn()
const mockServerFrom = vi.fn()
const mockAdminFrom = vi.fn()

vi.mock("../../../lib/supabase/server", () => ({
  createClient: vi.fn(() => ({
    auth: { getUser: mockGetUser },
    from: mockServerFrom,
  })),
}))

vi.mock("../../../lib/supabase/admin", () => ({
  createAdminClient: vi.fn(() => ({ from: mockAdminFrom })),
}))

import { deleteStudent } from "../../../app/actions/students"

const OWNER_USER_ID = "owner-user-123"
const OWNER_PROFILE = { studio_id: "studio-abc" }
const STUDENT_ID = "student-xyz"

function makeSelectChain(returnValue: object) {
  const chain: Record<string, ReturnType<typeof vi.fn>> = {}
  chain.select = vi.fn(() => chain)
  chain.eq = vi.fn(() => chain)
  chain.single = vi.fn(() => Promise.resolve(returnValue))
  return chain
}

function makeDeleteChain(returnValue: object) {
  const chain: Record<string, ReturnType<typeof vi.fn>> = {}
  chain.delete = vi.fn(() => chain)
  chain.eq = vi.fn(() => Promise.resolve(returnValue))
  return chain
}

describe("deleteStudent", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetUser.mockResolvedValue({ data: { user: { id: OWNER_USER_ID } } })
  })

  it("returns error when not authenticated", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    const result = await deleteStudent(STUDENT_ID)
    expect(result).toEqual({ error: "Not authenticated" })
  })

  it("returns error when owner has no studio", async () => {
    mockServerFrom.mockReturnValue(makeSelectChain({ data: { studio_id: null }, error: null }))
    const result = await deleteStudent(STUDENT_ID)
    expect(result).toEqual({ error: "No studio found" })
  })

  it("returns error when student belongs to a different studio", async () => {
    mockServerFrom.mockReturnValue(makeSelectChain({ data: OWNER_PROFILE, error: null }))
    mockAdminFrom.mockReturnValue(makeSelectChain({ data: { studio_id: "other-studio", user_id: "u1" }, error: null }))
    const result = await deleteStudent(STUDENT_ID)
    expect(result).toEqual({ error: "Student not found" })
  })

  it("returns success when student is deleted", async () => {
    mockServerFrom.mockReturnValue(makeSelectChain({ data: OWNER_PROFILE, error: null }))
    let adminCallCount = 0
    mockAdminFrom.mockImplementation(() => {
      adminCallCount++
      if (adminCallCount === 1) return makeSelectChain({ data: { studio_id: "studio-abc", user_id: "u1" }, error: null })
      return makeDeleteChain({ error: null })
    })
    const result = await deleteStudent(STUDENT_ID)
    expect(result).toEqual({ success: true })
  })

  it("returns error when delete fails", async () => {
    mockServerFrom.mockReturnValue(makeSelectChain({ data: OWNER_PROFILE, error: null }))
    let adminCallCount = 0
    mockAdminFrom.mockImplementation(() => {
      adminCallCount++
      if (adminCallCount === 1) return makeSelectChain({ data: { studio_id: "studio-abc", user_id: "u1" }, error: null })
      return makeDeleteChain({ error: { message: "Foreign key violation" } })
    })
    const result = await deleteStudent(STUDENT_ID)
    expect(result).toEqual({ error: "Foreign key violation" })
  })
})
