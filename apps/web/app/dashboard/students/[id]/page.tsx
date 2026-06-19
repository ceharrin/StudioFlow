import { notFound } from "next/navigation"
import { createClient } from "../../../../lib/supabase/server"
import LessonNoteForm from "../../../../components/LessonNoteForm"

export default async function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: student } = await supabase
    .from("profiles")
    .select("id, full_name, phone")
    .eq("id", id)
    .single()

  if (!student) notFound()

  const [{ data: notes }, { data: enrollments }, { data: dependents }] = await Promise.all([
    supabase
      .from("lesson_notes")
      .select("id, what_we_covered, practice_assignment, visible_to_parent, created_at, sessions(starts_at, services(name))")
      .eq("student_id", id)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("recurring_enrollments")
      .select("id, day_of_week, start_time, duration_minutes, status, services(name)")
      .eq("student_id", id)
      .eq("status", "active"),
    supabase
      .from("dependents")
      .select("id, full_name, dob")
      .eq("guardian_id", id),
  ])

  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">{student.full_name}</h1>
        {student.phone && <p className="text-gray-500 mt-1">{student.phone}</p>}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Schedule */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Recurring Schedule</h2>
          {enrollments?.length === 0 && <p className="text-gray-400 text-sm">No recurring lessons</p>}
          <ul className="space-y-2">
            {enrollments?.map((e) => (
              <li key={e.id} className="flex items-center gap-2 text-sm">
                <span className="font-medium text-indigo-600">{DAYS[e.day_of_week]}</span>
                <span className="text-gray-700">{e.start_time.slice(0, 5)}</span>
                <span className="text-gray-400">· {e.duration_minutes}min</span>
                <span className="text-gray-500">· {(e.services as any)?.name}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Dependents */}
        {(dependents?.length ?? 0) > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Family / Dependents</h2>
            <ul className="space-y-2">
              {dependents?.map((d) => (
                <li key={d.id} className="text-sm text-gray-700">
                  {d.full_name}{d.dob && <span className="text-gray-400"> · born {d.dob}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Lesson Notes */}
      <div className="mt-6 bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Lesson Notes</h2>
        <div className="space-y-4">
          {notes?.map((note) => {
            const date = (note.sessions as any)?.starts_at
              ? new Date((note.sessions as any).starts_at)
              : new Date(note.created_at)
            return (
              <div key={note.id} className="border-l-2 border-indigo-200 pl-4 py-1">
                <p className="text-xs text-indigo-600 font-medium mb-2">
                  {date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  {!note.visible_to_parent && <span className="ml-2 text-gray-400">(private)</span>}
                </p>
                {note.what_we_covered && (
                  <p className="text-sm text-gray-700 mb-1"><strong>Covered:</strong> {note.what_we_covered}</p>
                )}
                {note.practice_assignment && (
                  <p className="text-sm text-gray-700"><strong>Practice:</strong> {note.practice_assignment}</p>
                )}
              </div>
            )
          })}
          {notes?.length === 0 && <p className="text-gray-400 text-sm">No notes yet</p>}
        </div>
      </div>
    </div>
  )
}
