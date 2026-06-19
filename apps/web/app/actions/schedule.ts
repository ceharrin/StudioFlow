"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "../../lib/supabase/server"
import { generateSessionSlots } from "../../lib/sessions"

export async function createEnrollmentAndSessions(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const { data: profile } = await supabase
    .from("profiles")
    .select("studio_id, id")
    .eq("user_id", user.id)
    .single()
  if (!profile?.studio_id) return { error: "No studio found" }

  const studentId = formData.get("student_id") as string
  const serviceId = formData.get("service_id") as string
  const dayOfWeek = parseInt(formData.get("day_of_week") as string)
  const startTime = formData.get("start_time") as string
  const durationMinutes = parseInt(formData.get("duration_minutes") as string)
  const startDate = formData.get("start_date") as string

  const { data: enrollment, error } = await supabase
    .from("recurring_enrollments")
    .insert({
      studio_id: profile.studio_id,
      student_id: studentId,
      service_id: serviceId,
      staff_id: profile.id,
      day_of_week: dayOfWeek,
      start_time: startTime,
      duration_minutes: durationMinutes,
      start_date: startDate,
      status: "active",
    })
    .select()
    .single()

  if (error) return { error: error.message }

  const slots = generateSessionSlots(dayOfWeek, startTime, durationMinutes, startDate)
  const sessions = slots.map((slot) => ({
    studio_id: profile.studio_id,
    service_id: serviceId,
    staff_id: profile.id,
    enrollment_id: enrollment.id,
    ...slot,
    status: "scheduled",
    session_type: "regular",
    max_capacity: 1,
    booked_count: 0,
  }))

  if (sessions.length > 0) {
    await supabase.from("sessions").insert(sessions)
  }

  revalidatePath("/dashboard/schedule")
  return { success: true }
}

export async function cancelEnrollment(enrollmentId: string) {
  const supabase = await createClient()
  await supabase
    .from("recurring_enrollments")
    .update({ status: "cancelled" })
    .eq("id", enrollmentId)

  // Cancel future sessions
  await supabase
    .from("sessions")
    .update({ status: "cancelled" })
    .eq("enrollment_id", enrollmentId)
    .gte("starts_at", new Date().toISOString())

  revalidatePath("/dashboard/schedule")
}
