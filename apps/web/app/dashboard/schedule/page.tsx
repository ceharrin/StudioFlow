import { createClient } from "../../../lib/supabase/server"
import AddLessonForm from "./AddLessonForm"
import { cancelEnrollment } from "../../actions/schedule"

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

export default async function SchedulePage() {
  const supabase = await createClient()

  const [{ data: enrollments }, { data: students }, { data: services }] = await Promise.all([
    supabase
      .from("recurring_enrollments")
      .select("id, day_of_week, start_time, duration_minutes, status, profiles!recurring_enrollments_student_id_fkey(full_name), services(name, color)")
      .eq("status", "active")
      .order("day_of_week")
      .order("start_time"),
    supabase
      .from("profiles")
      .select("id, full_name")
      .eq("role", "customer")
      .order("full_name"),
    supabase
      .from("services")
      .select("id, name, duration_minutes, color")
      .eq("active", true)
      .order("name"),
  ])

  // Group by day of week
  const byDay = DAYS.map((day, i) => ({
    day,
    index: i,
    enrollments: (enrollments ?? []).filter((e) => e.day_of_week === i),
  })).filter((d) => d.enrollments.length > 0)

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Schedule</h1>
          <p className="text-sm text-gray-500 mt-1">Recurring weekly lessons</p>
        </div>
        <AddLessonForm students={students ?? []} services={services ?? []} />
      </div>

      {byDay.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          No recurring lessons yet — add one to get started
        </div>
      )}

      <div className="space-y-6">
        {byDay.map(({ day, enrollments: dayEnrollments }) => (
          <div key={day}>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">{day}</h2>
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <ul className="divide-y divide-gray-100">
                {dayEnrollments.map((e) => (
                  <li key={e.id} className="flex items-center gap-4 px-5 py-4">
                    <div
                      className="w-2 h-10 rounded-full flex-shrink-0"
                      style={{ backgroundColor: (e.services as any)?.color ?? "#6366f1" }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900">{(e.profiles as any)?.full_name}</p>
                      <p className="text-sm text-gray-500">
                        {e.start_time.slice(0, 5)} · {e.duration_minutes}min · {(e.services as any)?.name}
                      </p>
                    </div>
                    <form action={async () => { "use server"; await cancelEnrollment(e.id) }}>
                      <button className="text-xs text-gray-400 hover:text-red-500 px-2 py-1">
                        Remove
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
