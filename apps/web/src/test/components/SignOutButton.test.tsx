import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import SignOutButton from "../../../components/SignOutButton"

const mockPush = vi.fn()
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }))

const mockSignOut = vi.fn()
vi.mock("../../../lib/supabase/client", () => ({
  createClient: () => ({ auth: { signOut: mockSignOut } }),
}))

describe("SignOutButton", () => {
  beforeEach(() => { vi.clearAllMocks() })

  it("renders a sign out button", () => {
    render(<SignOutButton />)
    expect(screen.getByRole("button", { name: /sign out/i })).toBeInTheDocument()
  })

  it("calls supabase signOut on click", async () => {
    mockSignOut.mockResolvedValue({})
    render(<SignOutButton />)
    fireEvent.click(screen.getByRole("button", { name: /sign out/i }))
    await waitFor(() => expect(mockSignOut).toHaveBeenCalledOnce())
  })

  it("redirects to /login after signing out", async () => {
    mockSignOut.mockResolvedValue({})
    render(<SignOutButton />)
    fireEvent.click(screen.getByRole("button", { name: /sign out/i }))
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/login"))
  })
})
