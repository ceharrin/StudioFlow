"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "../../lib/supabase/server"

export async function createService(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const { data: profile } = await supabase
    .from("profiles")
    .select("studio_id")
    .eq("user_id", user.id)
    .single()
  if (!profile?.studio_id) return { error: "No studio found" }

  const { error } = await supabase.from("services").insert({
    studio_id: profile.studio_id,
    name: formData.get("name") as string,
    duration_minutes: parseInt(formData.get("duration_minutes") as string),
    color: (formData.get("color") as string) || "#6366f1",
    active: true,
  })

  if (error) return { error: error.message }
  revalidatePath("/dashboard/settings")
  revalidatePath("/dashboard/schedule")
  return { success: true }
}

export async function toggleService(serviceId: string, active: boolean) {
  const supabase = await createClient()
  await supabase.from("services").update({ active }).eq("id", serviceId)
  revalidatePath("/dashboard/settings")
}
