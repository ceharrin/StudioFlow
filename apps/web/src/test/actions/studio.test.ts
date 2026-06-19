import { describe, it, expect, vi, beforeEach } from "vitest"

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))

const mockGetUser = vi.fn()
const mockFrom = vi.fn()

vi.mock("../../../lib/supabase/server", () => ({
  createClient: vi.fn(() => ({
    auth: { getUser: mockGetUser },
    from: mockFrom,
  })),
}))

import { updateStudio } from "../../../app/actions/studio"

function makeSelectChain(returnValue: object) {
  const chain: Record<string, ReturnType<typeof vi.fn>> = {}
  chain.select = vi.fn(() => chain)
  chain.eq = vi.fn(() => chain)
  chain.single = vi.fn(() => Promise.resolve(returnValue))
  return chain
}

function makeUpdateChain(returnValue: object) {
  const chain: Record<string, ReturnType<typeof vi.fn>> = {}
  chain.update = vi.fn(() => chain)
  chain.eq = vi.fn(() => Promise.resolve(returnValue))
  return chain
}

describe("updateStudio", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } })
  })

  it("returns error when not authenticated", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    const fd = new FormData()
    const result = await updateStudio(fd)
    expect(result).toEqual({ error: "Not authenticated" })
  })

  it("returns error when no studio found", async () => {
    mockFrom.mockReturnValue(makeSelectChain({ data: null, error: null }))
    const fd = new FormData()
    const result = await updateStudio(fd)
    expect(result).toEqual({ error: "No studio found" })
  })

  it("updates studio with provided fields", async () => {
    let count = 0
    mockFrom.mockImplementation(() => {
      count++
      return count === 1
        ? makeSelectChain({ data: { studio_id: "studio-abc" }, error: null })
        : makeUpdateChain({ error: null })
    })

    const fd = new FormData()
    fd.set("name", "New Name")
    fd.set("description", "A great studio")
    fd.set("phone", "555-0000")
    fd.set("website", "https://example.com")
    fd.set("address", "123 Main St")

    const result = await updateStudio(fd)
    expect(result).toEqual({ success: true })
  })

  it("returns error when update fails", async () => {
    let count = 0
    mockFrom.mockImplementation(() => {
      count++
      return count === 1
        ? makeSelectChain({ data: { studio_id: "studio-abc" }, error: null })
        : makeUpdateChain({ error: { message: "DB error" } })
    })

    const fd = new FormData()
    fd.set("name", "New Name")
    const result = await updateStudio(fd)
    expect(result).toEqual({ error: "DB error" })
  })
})
