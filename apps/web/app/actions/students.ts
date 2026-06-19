"use server"

import { revalidatePath } from "next/cache"
import { createAdminClient } from "../../lib/supabase/admin"
import { createClient } from "../../lib/supabase/server"

export async function inviteStudent(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const { data: profile } = await supabase
    .from("profiles")
    .select("studio_id")
    .eq("user_id", user.id)
    .single()
  if (!profile?.studio_id) return { error: "No studio found" }

  const email = formData.get("email") as string
  const fullName = formData.get("full_name") as string
  const phone = (formData.get("phone") as string) || null

  const admin = createAdminClient()

  // Invite user — they get an email to set their password
  const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
  })
  if (inviteError) return { error: inviteError.message }

  // Create their profile immediately
  const { error: profileError } = await admin.from("profiles").insert({
    user_id: invited.user.id,
    studio_id: profile.studio_id,
    role: "customer",
    full_name: fullName,
    phone,
  })
  if (profileError) return { error: profileError.message }

  revalidatePath("/dashboard/students")
  return { success: true }
}
