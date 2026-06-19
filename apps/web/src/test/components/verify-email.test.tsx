import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import VerifyEmailPage from "../../../app/(auth)/verify-email/page"

const mockPush = vi.fn()
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => ({ get: (key: string) => key === "email" ? "jane@example.com" : null }),
}))

const mockResend = vi.fn()
vi.mock("../../../lib/supabase/client", () => ({
  createClient: () => ({ auth: { resend: mockResend } }),
}))

describe("VerifyEmailPage", () => {
  beforeEach(() => { vi.clearAllMocks() })

  it("shows the email address passed via query param", () => {
    render(<VerifyEmailPage />)
    expect(screen.getByText("jane@example.com")).toBeInTheDocument()
  })

  it("renders a resend button", () => {
    render(<VerifyEmailPage />)
    expect(screen.getByRole("button", { name: /resend/i })).toBeInTheDocument()
  })

  it("renders a link back to login", () => {
    render(<VerifyEmailPage />)
    expect(screen.getByRole("link", { name: /back to sign in/i })).toHaveAttribute("href", "/login")
  })

  it("calls resend with the correct email on click", async () => {
    mockResend.mockResolvedValue({ error: null })
    render(<VerifyEmailPage />)
    fireEvent.click(screen.getByRole("button", { name: /resend/i }))
    await waitFor(() => expect(mockResend).toHaveBeenCalledWith({
      type: "signup",
      email: "jane@example.com",
    }))
  })

  it("shows confirmation after resending", async () => {
    mockResend.mockResolvedValue({ error: null })
    render(<VerifyEmailPage />)
    fireEvent.click(screen.getByRole("button", { name: /resend/i }))
    await waitFor(() => expect(screen.getByText(/email sent/i)).toBeInTheDocument())
  })

  it("shows error message if resend fails", async () => {
    mockResend.mockResolvedValue({ error: { message: "Rate limit exceeded" } })
    render(<VerifyEmailPage />)
    fireEvent.click(screen.getByRole("button", { name: /resend/i }))
    await waitFor(() => expect(screen.getByText("Rate limit exceeded")).toBeInTheDocument())
  })
})
