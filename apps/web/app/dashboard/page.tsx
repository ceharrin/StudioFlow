import { createClient } from "../../lib/supabase/server"

export default async function DashboardPage() {
  const supabase = await createClient()

  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const end = new Date()
  end.setHours(23, 59, 59, 999)

  const { data: sessions } = await supabase
    .from("sessions")
    .select("id, starts_at, ends_at, booked_count, status, services(name)")
    .eq("status", "scheduled")
    .gte("starts_at", start.toISOString())
    .lte("starts_at", end.toISOString())
    .order("starts_at")

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric",
  })

  return (
    <div className="p-8">
      <div className="mb-8">
        <p className="text-sm text-gray-500">{today}</p>
        <h1 className="text-2xl font-bold text-gray-900 mt-1">Today's Schedule</h1>
      </div>

      {sessions?.length === 0 && (
        <div className="text-center py-16 text-gray-400">Nothing scheduled today</div>
      )}

      <div className="space-y-3 max-w-2xl">
        {sessions?.map((session) => {
          const start = new Date(session.starts_at)
          const end = new Date(session.ends_at)
          return (
            <div key={session.id} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-5">
              <div className="text-center min-w-[56px]">
                <p className="font-semibold text-indigo-600 text-lg leading-none">
                  {start.toLocaleTimeString("en-US", { hour: "numeric", hour12: true })}
                </p>
                <p className="text-gray-400 text-xs mt-0.5">
                  {start.toLocaleTimeString("en-US", { minute: "2-digit" })}
                </p>
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">{(session.services as any)?.name ?? "Session"}</p>
                <p className="text-sm text-gray-500 mt-0.5">
                  Until {end.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })}
                  {" · "}
                  {session.booked_count} student{session.booked_count !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
