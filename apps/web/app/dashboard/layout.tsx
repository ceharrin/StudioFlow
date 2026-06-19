import { redirect } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"
import { createClient } from "../../lib/supabase/server"
import SignOutButton from "../../components/SignOutButton"

export async function generateMetadata(): Promise<Metadata> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return {}
  const { data: profile } = await supabase
    .from("profiles")
    .select("studios(name)")
    .eq("user_id", user.id)
    .single()
  const name = (profile?.studios as any)?.name
  return { title: { absolute: name ?? "Dashboard" } }
}

const nav = [
  { href: "/dashboard", label: "Today" },
  { href: "/dashboard/schedule", label: "Schedule" },
  { href: "/dashboard/students", label: "Students" },
  { href: "/dashboard/activities", label: "Activities" },
  { href: "/dashboard/messages", label: "Messages" },
  { href: "/dashboard/settings", label: "Settings" },
]

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, studio_id, studios(name)")
    .eq("user_id", user.id)
    .single()

  if (!profile) redirect("/onboard")
  if (!profile.studio_id) redirect("/onboard")
  if (profile.role !== "owner" && profile.role !== "staff") redirect("/")

  const studioName = (profile?.studios as any)?.name ?? "Studio"

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-5 border-b border-gray-100">
          <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">StudioFlow</p>
          <p className="text-sm font-semibold text-gray-900 mt-0.5 truncate">{studioName}</p>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {nav.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center px-3 py-2 text-sm text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-4 pb-16 border-t border-gray-100 space-y-1">
          <p className="text-xs font-medium text-gray-700 truncate">{profile?.full_name}</p>
          <SignOutButton />
        </div>
      </aside>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
