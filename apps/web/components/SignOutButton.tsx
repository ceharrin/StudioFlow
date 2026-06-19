"use client"

import { useRouter } from "next/navigation"
import { createClient } from "../lib/supabase/client"

export default function SignOutButton() {
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/login")
  }

  return (
    <button
      onClick={handleSignOut}
      className="text-xs text-gray-400 hover:text-gray-700 w-full text-left"
    >
      Sign out
    </button>
  )
}
