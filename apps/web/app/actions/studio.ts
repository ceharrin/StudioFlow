"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "../../lib/supabase/server"

export async function updateStudio(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const { data: profile } = await supabase
    .from("profiles")
    .select("studio_id")
    .eq("user_id", user.id)
    .single()
  if (!profile?.studio_id) return { error: "No studio found" }

  const { error } = await supabase
    .from("studios")
    .update({
      name: formData.get("name") as string,
      description: (formData.get("description") as string) || null,
      phone: (formData.get("phone") as string) || null,
      website: (formData.get("website") as string) || null,
      address: (formData.get("address") as string) || null,
    })
    .eq("id", profile.studio_id)
  if (error) return { error: error.message }

  revalidatePath("/dashboard/settings")
  return { success: true }
}
