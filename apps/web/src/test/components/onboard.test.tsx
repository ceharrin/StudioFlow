import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import OnboardPage from "../../../app/onboard/page"

const mockPush = vi.fn()
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }))

const mockGetUser = vi.fn()
const mockFrom = vi.fn()
const mockUpload = vi.fn()
const mockGetPublicUrl = vi.fn()

vi.mock("../../../lib/supabase/client", () => ({
  createClient: () => ({
    auth: { getUser: mockGetUser },
    from: mockFrom,
    storage: {
      from: () => ({
        upload: mockUpload,
        getPublicUrl: mockGetPublicUrl,
      }),
    },
  }),
}))

function makeInsertChain(returnValue: object) {
  const chain = { insert: vi.fn(), select: vi.fn(), single: vi.fn() }
  chain.insert.mockReturnValue(chain)
  chain.select.mockReturnValue(chain)
  chain.single.mockResolvedValue(returnValue)
  return chain
}

describe("OnboardPage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-123", user_metadata: { full_name: "Jane Smith" } } } })
    mockGetPublicUrl.mockReturnValue({ data: { publicUrl: "https://example.com/avatar.jpg" } })
  })

  it("renders personal info section", async () => {
    render(<OnboardPage />)
    await waitFor(() => expect(screen.getByPlaceholderText("Jane Smith")).toBeInTheDocument())
    expect(screen.getByRole("heading", { level: 2, name: /about you/i })).toBeInTheDocument()
    expect(screen.getAllByPlaceholderText(/555-123-4567/)[0]).toBeInTheDocument()
  })

  it("renders studio info section", async () => {
    render(<OnboardPage />)
    await waitFor(() => expect(screen.getByRole("heading", { level: 2, name: /your studio/i })).toBeInTheDocument())
    expect(screen.getByPlaceholderText("Harmony Piano Studio")).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/what makes your studio special/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/https:\/\/yourstudio\.com/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/123 Main St/i)).toBeInTheDocument()
  })

  it("pre-fills name from auth metadata", async () => {
    render(<OnboardPage />)
    await waitFor(() => {
      const nameInput = screen.getByPlaceholderText("Jane Smith") as HTMLInputElement
      expect(nameInput.value).toBe("Jane Smith")
    })
  })

  it("submit button is disabled when required fields are empty", async () => {
    render(<OnboardPage />)
    await waitFor(() => expect(screen.getByRole("button", { name: /finish setup/i })).toBeInTheDocument())
    // Clear the pre-filled name
    fireEvent.change(screen.getByPlaceholderText("Jane Smith"), { target: { value: "" } })
    expect(screen.getByRole("button", { name: /finish setup/i })).toBeDisabled()
  })

  it("submit button is enabled when name and studio name are filled", async () => {
    render(<OnboardPage />)
    await waitFor(() => expect(screen.getByPlaceholderText("Harmony Piano Studio")).toBeInTheDocument())
    fireEvent.change(screen.getByPlaceholderText("Harmony Piano Studio"), { target: { value: "My Studio" } })
    expect(screen.getByRole("button", { name: /finish setup/i })).not.toBeDisabled()
  })

  it("redirects to /dashboard on successful submit", async () => {
    const studioChain = makeInsertChain({ data: { id: "studio-123" }, error: null })
    const profileChain = makeInsertChain({ data: {}, error: null })
    let callCount = 0
    mockFrom.mockImplementation(() => {
      callCount++
      return callCount === 1 ? studioChain : profileChain
    })

    render(<OnboardPage />)
    await waitFor(() => expect(screen.getByPlaceholderText("Harmony Piano Studio")).toBeInTheDocument())

    fireEvent.change(screen.getByPlaceholderText("Harmony Piano Studio"), { target: { value: "My Studio" } })
    fireEvent.click(screen.getByRole("button", { name: /finish setup/i }))

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/dashboard"))
  })

  it("shows error when studio creation fails", async () => {
    const studioChain = makeInsertChain({ data: null, error: { message: "Slug already taken" } })
    mockFrom.mockReturnValue(studioChain)

    render(<OnboardPage />)
    await waitFor(() => expect(screen.getByPlaceholderText("Harmony Piano Studio")).toBeInTheDocument())

    fireEvent.change(screen.getByPlaceholderText("Harmony Piano Studio"), { target: { value: "My Studio" } })
    fireEvent.click(screen.getByRole("button", { name: /finish setup/i }))

    await waitFor(() => expect(screen.getByText("Slug already taken")).toBeInTheDocument())
    expect(mockPush).not.toHaveBeenCalled()
  })

  it("redirects to /login when no user session exists", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    render(<OnboardPage />)
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/login"))
  })
})
