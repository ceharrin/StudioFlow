import { createClient } from "../../../lib/supabase/server"
import ComposeMessage from "../../../components/ComposeMessage"

export default async function MessagesPage() {
  const supabase = await createClient()

  const [{ data: sent }, { data: students }] = await Promise.all([
    supabase
      .from("messages")
      .select("id, subject, body, sent_at, message_recipients(count)")
      .order("sent_at", { ascending: false })
      .limit(20),
    supabase
      .from("profiles")
      .select("id, full_name")
      .eq("role", "customer")
      .order("full_name"),
  ])

  return (
    <div className="p-8 max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Messages</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Compose</h2>
          <ComposeMessage students={students ?? []} />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Sent</h2>
          <div className="space-y-3">
            {sent?.length === 0 && <p className="text-gray-400 text-sm">No messages sent yet</p>}
            {sent?.map((m) => (
              <div key={m.id} className="bg-white rounded-xl border border-gray-200 p-4">
                <p className="font-medium text-gray-900 text-sm">{m.subject}</p>
                <p className="text-gray-500 text-xs mt-1">
                  {new Date(m.sent_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  {" · "}
                  {(m.message_recipients as any)?.[0]?.count ?? 0} recipients
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
