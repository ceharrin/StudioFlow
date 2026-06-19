import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import SignupPage from "../../../app/(auth)/signup/page"

const mockPush = vi.fn()
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }))

const mockSignUp = vi.fn()
vi.mock("../../../lib/supabase/client", () => ({
  createClient: () => ({ auth: { signUp: mockSignUp } }),
}))

describe("SignupPage", () => {
  beforeEach(() => { vi.clearAllMocks() })

  it("renders all required fields", () => {
    render(<SignupPage />)
    expect(screen.getByPlaceholderText("Jane Smith")).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /create account/i })).toBeInTheDocument()
  })

  it("has a link to the login page", () => {
    render(<SignupPage />)
    expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute("href", "/login")
  })

  it("redirects to /onboard on successful signup", async () => {
    mockSignUp.mockResolvedValue({ error: null })
    render(<SignupPage />)
    fireEvent.change(screen.getByPlaceholderText("Jane Smith"), { target: { value: "Jane Smith" } })
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "password123" } })
    fireEvent.click(screen.getByRole("button", { name: /create account/i }))
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/verify-email?email=jane%40example.com"))
  })

  it("shows error message on failed signup", async () => {
    mockSignUp.mockResolvedValue({ error: { message: "Email already registered" } })
    render(<SignupPage />)
    fireEvent.change(screen.getByPlaceholderText("Jane Smith"), { target: { value: "Jane" } })
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "password123" } })
    fireEvent.click(screen.getByRole("button", { name: /create account/i }))
    await waitFor(() => expect(screen.getByText("Email already registered")).toBeInTheDocument())
  })

  it("does not redirect on error", async () => {
    mockSignUp.mockResolvedValue({ error: { message: "Some error" } })
    render(<SignupPage />)
    fireEvent.change(screen.getByPlaceholderText("Jane Smith"), { target: { value: "Jane" } })
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "password123" } })
    fireEvent.click(screen.getByRole("button", { name: /create account/i }))
    await waitFor(() => expect(screen.getByText("Some error")).toBeInTheDocument())
    expect(mockPush).not.toHaveBeenCalled()
  })
})
