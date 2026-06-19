"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useState } from "react"
import { createClient } from "../../../lib/supabase/client"

export default function VerifyEmailPage() {
  const searchParams = useSearchParams()
  const email = searchParams.get("email") ?? ""
  const [status, setStatus] = useState<"idle" | "sent" | "error">("idle")
  const [errorMessage, setErrorMessage] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleResend() {
    setLoading(true)
    setStatus("idle")
    const supabase = createClient()
    const { error } = await supabase.auth.resend({ type: "signup", email })
    if (error) {
      setErrorMessage(error.message)
      setStatus("error")
    } else {
      setStatus("sent")
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
          <div className="w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <svg className="w-7 h-7 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>

          <h1 className="text-xl font-bold text-gray-900 mb-2">Check your email</h1>
          <p className="text-gray-500 text-sm mb-1">We sent a confirmation link to</p>
          <p className="font-medium text-gray-900 mb-6">{email}</p>
          <p className="text-gray-400 text-xs mb-8">Click the link in the email to activate your account and continue setup. Check your spam folder if you don't see it.</p>

          {status === "sent" && (
            <p className="text-green-600 text-sm mb-4">Email sent — check your inbox.</p>
          )}
          {status === "error" && (
            <p className="text-red-600 text-sm mb-4">{errorMessage}</p>
          )}

          <button
            onClick={handleResend}
            disabled={loading}
            className="w-full border border-gray-300 text-gray-700 text-sm font-medium py-2.5 rounded-lg hover:bg-gray-50 disabled:opacity-50 mb-4"
          >
            {loading ? "Sending…" : "Resend confirmation email"}
          </button>

          <Link href="/login" className="text-sm text-indigo-600 hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
