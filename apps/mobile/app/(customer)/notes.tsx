import { useEffect, useState } from "react"
import { FlatList, RefreshControl, Text, View } from "react-native"
import { useAuth } from "../../context/auth"
import { supabase } from "../../lib/supabase"

type LessonNote = {
  id: string
  what_we_covered: string | null
  practice_assignment: string | null
  created_at: string
  sessions: { starts_at: string; services: { name: string } | null } | null
}

export default function NotesScreen() {
  const { profile } = useAuth()
  const [notes, setNotes] = useState<LessonNote[]>([])
  const [refreshing, setRefreshing] = useState(false)

  async function loadNotes() {
    if (!profile) return
    const { data } = await supabase
      .from("lesson_notes")
      .select("id, what_we_covered, practice_assignment, created_at, sessions(starts_at, services(name))")
      .eq("student_id", profile.id)
      .eq("visible_to_parent", true)
      .order("created_at", { ascending: false })
      .limit(20)
    setNotes(data ?? [])
  }

  useEffect(() => { loadNotes() }, [profile])

  async function onRefresh() {
    setRefreshing(true)
    await loadNotes()
    setRefreshing(false)
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f8f9fa" }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: "#6366f1" }}>
        <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700" }}>Lesson Notes</Text>
      </View>

      <FlatList
        data={notes}
        keyExtractor={(n) => n.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", color: "#999", marginTop: 48 }}>No notes yet</Text>
        }
        renderItem={({ item }) => {
          const date = item.sessions?.starts_at ? new Date(item.sessions.starts_at) : null
          return (
            <View style={{ backgroundColor: "#fff", borderRadius: 12, padding: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
              <Text style={{ fontWeight: "600", color: "#6366f1" }}>
                {item.sessions?.services?.name ?? "Lesson"} —{" "}
                {date?.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </Text>
              {item.what_we_covered && (
                <View style={{ marginTop: 10 }}>
                  <Text style={{ fontWeight: "600", color: "#374151", marginBottom: 4 }}>What we covered</Text>
                  <Text style={{ color: "#4b5563", lineHeight: 20 }}>{item.what_we_covered}</Text>
                </View>
              )}
              {item.practice_assignment && (
                <View style={{ marginTop: 10, padding: 12, backgroundColor: "#f0fdf4", borderRadius: 8 }}>
                  <Text style={{ fontWeight: "600", color: "#166534", marginBottom: 4 }}>Practice this week</Text>
                  <Text style={{ color: "#166534", lineHeight: 20 }}>{item.practice_assignment}</Text>
                </View>
              )}
            </View>
          )
        }}
      />
    </View>
  )
}
