import { createClient } from "../../../lib/supabase/server"
import StudioForm from "./StudioForm"

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from("profiles")
    .select("studio_id, studios(name, description, phone, website, address)")
    .eq("user_id", user!.id)
    .single()

  const studio = (profile?.studios as any)

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Settings</h1>

      <section className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Studio</h2>
        <StudioForm studio={studio} />
      </section>
    </div>
  )
}
