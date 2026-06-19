import { useEffect, useState } from "react"
import { FlatList, RefreshControl, Text, View } from "react-native"
import { useAuth } from "../../context/auth"
import { supabase } from "../../lib/supabase"

type TodaySession = {
  id: string
  starts_at: string
  ends_at: string
  booked_count: number
  services: { name: string } | null
}

export default function OwnerTodayScreen() {
  const { profile } = useAuth()
  const [sessions, setSessions] = useState<TodaySession[]>([])
  const [refreshing, setRefreshing] = useState(false)

  async function loadToday() {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    const end = new Date()
    end.setHours(23, 59, 59, 999)

    const { data } = await supabase
      .from("sessions")
      .select("id, starts_at, ends_at, booked_count, services(name)")
      .eq("status", "scheduled")
      .gte("starts_at", start.toISOString())
      .lte("starts_at", end.toISOString())
      .order("starts_at")
    setSessions(data ?? [])
  }

  useEffect(() => { loadToday() }, [])

  async function onRefresh() {
    setRefreshing(true)
    await loadToday()
    setRefreshing(false)
  }

  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })

  return (
    <View style={{ flex: 1, backgroundColor: "#f8f9fa" }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: "#4f46e5" }}>
        <Text style={{ color: "#c7d2fe", fontSize: 14 }}>{today}</Text>
        <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700", marginTop: 4 }}>
          Today's Schedule
        </Text>
        <Text style={{ color: "#c7d2fe", marginTop: 4 }}>
          {sessions.length} session{sessions.length !== 1 ? "s" : ""}
        </Text>
      </View>

      <FlatList
        data={sessions}
        keyExtractor={(s) => s.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", color: "#999", marginTop: 48 }}>
            Nothing scheduled today
          </Text>
        }
        renderItem={({ item }) => {
          const start = new Date(item.starts_at)
          const end = new Date(item.ends_at)
          return (
            <View style={{ backgroundColor: "#fff", borderRadius: 12, padding: 16, flexDirection: "row", alignItems: "center", gap: 16 }}>
              <View style={{ alignItems: "center", minWidth: 48 }}>
                <Text style={{ fontWeight: "700", fontSize: 18, color: "#4f46e5" }}>
                  {start.toLocaleTimeString("en-US", { hour: "numeric", hour12: true }).replace(" ", "")}
                </Text>
                <Text style={{ color: "#999", fontSize: 12 }}>
                  {start.toLocaleTimeString("en-US", { minute: "2-digit" })}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "600", fontSize: 15 }}>{item.services?.name ?? "Session"}</Text>
                <Text style={{ color: "#999", fontSize: 13, marginTop: 2 }}>
                  {item.booked_count} student{item.booked_count !== 1 ? "s" : ""}
                </Text>
              </View>
            </View>
          )
        }}
      />
    </View>
  )
}
