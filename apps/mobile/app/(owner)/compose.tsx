import { useEffect, useState } from "react"
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import { useAuth } from "../../context/auth"
import { supabase } from "../../lib/supabase"

type Student = { id: string; full_name: string }

export default function OwnerComposeScreen() {
  const { profile } = useAuth()
  const [students, setStudents] = useState<Student[]>([])
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [subject, setSubject] = useState("")
  const [body, setBody] = useState("")
  const [sending, setSending] = useState(false)

  useEffect(() => {
    supabase
      .from("profiles")
      .select("id, full_name")
      .eq("role", "customer")
      .order("full_name")
      .then(({ data }) => setStudents(data ?? []))
  }, [])

  function toggleStudent(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  async function sendMessage() {
    if (!subject.trim() || !body.trim() || selected.size === 0) {
      Alert.alert("Missing fields", "Please fill in subject, message, and select at least one recipient.")
      return
    }
    setSending(true)
    const { data: msg, error } = await supabase
      .from("messages")
      .insert({ studio_id: profile?.studio_id, sender_id: profile?.id, subject: subject.trim(), body: body.trim() })
      .select()
      .single()

    if (error || !msg) {
      Alert.alert("Error", error?.message ?? "Failed to send")
      setSending(false)
      return
    }

    await supabase.from("message_recipients").insert(
      Array.from(selected).map((id) => ({ message_id: msg.id, recipient_id: id }))
    )

    setSubject("")
    setBody("")
    setSelected(new Set())
    setSending(false)
    Alert.alert("Sent", "Message delivered to students.")
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f8f9fa" }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: "#4f46e5" }}>
        <Text style={{ color: "#c7d2fe", fontSize: 14 }}>Studio</Text>
        <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700", marginTop: 4 }}>New Message</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <View style={{ backgroundColor: "#fff", borderRadius: 12, padding: 16 }}>
          <Text style={{ fontWeight: "600", marginBottom: 10 }}>Recipients</Text>
          <TouchableOpacity
            onPress={() => setSelected(selected.size === students.length ? new Set() : new Set(students.map((s) => s.id)))}
            style={{ marginBottom: 8 }}
          >
            <Text style={{ color: "#4f46e5", fontSize: 13 }}>
              {selected.size === students.length ? "Deselect all" : "Select all"}
            </Text>
          </TouchableOpacity>
          {students.map((s) => (
            <TouchableOpacity
              key={s.id}
              onPress={() => toggleStudent(s.id)}
              style={{ flexDirection: "row", alignItems: "center", paddingVertical: 8, gap: 10 }}
            >
              <View style={{
                width: 20, height: 20, borderRadius: 4,
                borderWidth: 2, borderColor: selected.has(s.id) ? "#4f46e5" : "#d1d5db",
                backgroundColor: selected.has(s.id) ? "#4f46e5" : "#fff",
                alignItems: "center", justifyContent: "center"
              }}>
                {selected.has(s.id) && <Text style={{ color: "#fff", fontSize: 12, fontWeight: "700" }}>✓</Text>}
              </View>
              <Text style={{ fontSize: 15 }}>{s.full_name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ backgroundColor: "#fff", borderRadius: 12, padding: 16, gap: 12 }}>
          <TextInput
            value={subject}
            onChangeText={setSubject}
            placeholder="Subject"
            style={{ borderBottomWidth: 1, borderColor: "#e5e7eb", paddingBottom: 8, fontSize: 15 }}
          />
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="Write your message…"
            multiline
            numberOfLines={6}
            style={{ fontSize: 15, minHeight: 120, textAlignVertical: "top" }}
          />
        </View>

        <TouchableOpacity
          onPress={sendMessage}
          disabled={sending}
          style={{ backgroundColor: "#4f46e5", borderRadius: 12, padding: 16, alignItems: "center", opacity: sending ? 0.5 : 1 }}
        >
          <Text style={{ color: "#fff", fontWeight: "700", fontSize: 16 }}>
            {sending ? "Sending…" : `Send to ${selected.size} student${selected.size !== 1 ? "s" : ""}`}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  )
}
