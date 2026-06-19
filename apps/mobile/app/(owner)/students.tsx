import { useEffect, useState } from "react"
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from "react-native"
import { useRouter } from "expo-router"
import { useAuth } from "../../context/auth"
import { supabase } from "../../lib/supabase"

type Student = {
  id: string
  full_name: string
  phone: string | null
}

export default function OwnerStudentsScreen() {
  const { profile } = useAuth()
  const router = useRouter()
  const [students, setStudents] = useState<Student[]>([])
  const [refreshing, setRefreshing] = useState(false)

  async function loadStudents() {
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, phone")
      .eq("role", "customer")
      .order("full_name")
    setStudents(data ?? [])
  }

  useEffect(() => { loadStudents() }, [])

  async function onRefresh() {
    setRefreshing(true)
    await loadStudents()
    setRefreshing(false)
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f8f9fa" }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: "#4f46e5" }}>
        <Text style={{ color: "#c7d2fe", fontSize: 14 }}>Studio</Text>
        <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700", marginTop: 4 }}>Students</Text>
        <Text style={{ color: "#c7d2fe", marginTop: 4 }}>{students.length} total</Text>
      </View>

      <FlatList
        data={students}
        keyExtractor={(s) => s.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ padding: 16, gap: 8 }}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", color: "#999", marginTop: 48 }}>No students yet</Text>
        }
        renderItem={({ item }) => (
          <View style={{ backgroundColor: "#fff", borderRadius: 12, padding: 16, flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: "#e0e7ff", alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: "#4f46e5", fontWeight: "700", fontSize: 16 }}>{item.full_name[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "600", fontSize: 15 }}>{item.full_name}</Text>
              {item.phone && <Text style={{ color: "#999", fontSize: 13, marginTop: 2 }}>{item.phone}</Text>}
            </View>
          </View>
        )}
      />
    </View>
  )
}
