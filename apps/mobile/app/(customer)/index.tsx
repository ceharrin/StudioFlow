import { useEffect, useState } from "react"
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native"
import { useAuth } from "../../context/auth"
import { supabase } from "../../lib/supabase"

type UpcomingSession = {
  id: string
  starts_at: string
  ends_at: string
  status: string
  services: { name: string } | null
}

export default function CustomerHomeScreen() {
  const { profile } = useAuth()
  const [sessions, setSessions] = useState<UpcomingSession[]>([])
  const [refreshing, setRefreshing] = useState(false)

  async function loadSessions() {
    if (!profile) return
    const { data } = await supabase
      .from("bookings")
      .select("session_id, sessions(id, starts_at, ends_at, status, services(name))")
      .eq("customer_id", profile.id)
      .eq("status", "confirmed")
      .gte("sessions.starts_at", new Date().toISOString())
      .order("sessions.starts_at", { ascending: true })
      .limit(10)
    setSessions(
      (data ?? [])
        .map((b: any) => b.sessions)
        .filter(Boolean)
    )
  }

  useEffect(() => { loadSessions() }, [profile])

  async function onRefresh() {
    setRefreshing(true)
    await loadSessions()
    setRefreshing(false)
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f8f9fa" }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: "#6366f1" }}>
        <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700" }}>
          Hi, {profile?.full_name.split(" ")[0]} 👋
        </Text>
        <Text style={{ color: "#c7d2fe", marginTop: 4 }}>Your upcoming lessons</Text>
      </View>

      <FlatList
        data={sessions}
        keyExtractor={(s) => s.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", color: "#999", marginTop: 48 }}>
            No upcoming sessions
          </Text>
        }
        renderItem={({ item }) => {
          const date = new Date(item.starts_at)
          return (
            <Pressable
              style={{ backgroundColor: "#fff", borderRadius: 12, padding: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}
            >
              <Text style={{ fontWeight: "600", fontSize: 16 }}>{item.services?.name ?? "Session"}</Text>
              <Text style={{ color: "#666", marginTop: 4 }}>
                {date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
              </Text>
              <Text style={{ color: "#6366f1", marginTop: 2 }}>
                {date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
              </Text>
            </Pressable>
          )
        }}
      />
    </View>
  )
}
