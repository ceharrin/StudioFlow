import { useEffect, useState } from "react"
import { FlatList, RefreshControl, Text, View } from "react-native"
import { useAuth } from "../../context/auth"
import { supabase } from "../../lib/supabase"

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

type Enrollment = {
  id: string
  day_of_week: number
  start_time: string
  duration_minutes: number
  status: string
  services: { name: string } | null
}

export default function ScheduleScreen() {
  const { profile } = useAuth()
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [refreshing, setRefreshing] = useState(false)

  async function loadEnrollments() {
    if (!profile) return
    const { data } = await supabase
      .from("recurring_enrollments")
      .select("id, day_of_week, start_time, duration_minutes, status, services(name)")
      .eq("student_id", profile.id)
      .eq("status", "active")
      .order("day_of_week")
    setEnrollments(data ?? [])
  }

  useEffect(() => { loadEnrollments() }, [profile])

  async function onRefresh() {
    setRefreshing(true)
    await loadEnrollments()
    setRefreshing(false)
  }

  function formatTime(time: string) {
    const [h, m] = time.split(":").map(Number)
    const ampm = h >= 12 ? "PM" : "AM"
    const hour = h % 12 || 12
    return `${hour}:${m.toString().padStart(2, "0")} ${ampm}`
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f8f9fa" }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: "#6366f1" }}>
        <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700" }}>My Schedule</Text>
        <Text style={{ color: "#c7d2fe", marginTop: 4 }}>Recurring lessons</Text>
      </View>

      <FlatList
        data={enrollments}
        keyExtractor={(e) => e.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", color: "#999", marginTop: 48 }}>
            No recurring lessons scheduled
          </Text>
        }
        renderItem={({ item }) => (
          <View style={{ backgroundColor: "#fff", borderRadius: 12, padding: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
            <Text style={{ fontWeight: "600", fontSize: 16 }}>{item.services?.name ?? "Lesson"}</Text>
            <Text style={{ color: "#6366f1", marginTop: 4, fontWeight: "500" }}>
              {DAYS[item.day_of_week]}s at {formatTime(item.start_time)}
            </Text>
            <Text style={{ color: "#999", marginTop: 2 }}>{item.duration_minutes} minutes</Text>
          </View>
        )}
      />
    </View>
  )
}
