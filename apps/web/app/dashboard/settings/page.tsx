import { createClient } from "../../../lib/supabase/server"
import AddServiceForm from "./AddServiceForm"
import { toggleService } from "../../actions/services"

export default async function SettingsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from("profiles")
    .select("studio_id, studios(name, description, phone, website, address)")
    .eq("user_id", user!.id)
    .single()

  const { data: services } = await supabase
    .from("services")
    .select("id, name, duration_minutes, color, active")
    .order("name")

  const studio = (profile?.studios as any)

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Settings</h1>

      {/* Studio info */}
      <section className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h2 className="font-semibold text-gray-900 mb-4">Studio</h2>
        <div className="space-y-1 text-sm text-gray-700">
          <p><span className="text-gray-400 w-24 inline-block">Name</span>{studio?.name}</p>
          {studio?.description && <p><span className="text-gray-400 w-24 inline-block">Description</span>{studio.description}</p>}
          {studio?.phone && <p><span className="text-gray-400 w-24 inline-block">Phone</span>{studio.phone}</p>}
          {studio?.website && <p><span className="text-gray-400 w-24 inline-block">Website</span>{studio.website}</p>}
          {studio?.address && <p><span className="text-gray-400 w-24 inline-block">Address</span>{studio.address}</p>}
        </div>
      </section>

      {/* Activities */}
      <section className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Activities</h2>

        <ul className="divide-y divide-gray-100 mb-5">
          {services?.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-3">
              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{s.name}</p>
                <p className="text-xs text-gray-400">{s.duration_minutes} min</p>
              </div>
              <form action={async () => { "use server"; await toggleService(s.id, !s.active) }}>
                <button className={`text-xs px-3 py-1 rounded-full font-medium ${s.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-400"}`}>
                  {s.active ? "Active" : "Inactive"}
                </button>
              </form>
            </li>
          ))}
          {services?.length === 0 && (
            <p className="text-sm text-gray-400 py-3">No activities yet</p>
          )}
        </ul>

        <AddServiceForm />
      </section>
    </div>
  )
}
