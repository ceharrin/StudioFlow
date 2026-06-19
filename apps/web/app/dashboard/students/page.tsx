import Link from "next/link"
import { createClient } from "../../../lib/supabase/server"
import InviteStudentForm from "./InviteStudentForm"
import DeleteStudentButton from "./DeleteStudentButton"

export default async function StudentsPage() {
  const supabase = await createClient()
  const { data: students } = await supabase
    .from("profiles")
    .select("id, full_name, phone, created_at")
    .eq("role", "customer")
    .order("full_name")

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Students</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{students?.length ?? 0} total</span>
          <InviteStudentForm />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {students?.length === 0 && (
          <p className="text-center text-gray-400 py-16">No students yet</p>
        )}
        <ul className="divide-y divide-gray-100">
          {students?.map((s) => (
            <li key={s.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
              <Link
                href={`/dashboard/students/${s.id}`}
                className="flex items-center gap-4 flex-1 min-w-0"
              >
                <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-sm flex-shrink-0">
                  {s.full_name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{s.full_name}</p>
                  {s.phone && <p className="text-sm text-gray-500">{s.phone}</p>}
                </div>
              </Link>
              <DeleteStudentButton studentId={s.id} studentName={s.full_name} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
