import { useEffect, useState } from "react"
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native"
import { useAuth } from "../../context/auth"
import { supabase } from "../../lib/supabase"

type Message = {
  id: string
  subject: string
  body: string
  sent_at: string
  read_at: string | null
  profiles: { full_name: string } | null
}

export default function MessagesScreen() {
  const { profile } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [refreshing, setRefreshing] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)

  async function loadMessages() {
    if (!profile) return
    const { data } = await supabase
      .from("message_recipients")
      .select("read_at, messages(id, subject, body, sent_at, profiles(full_name))")
      .eq("recipient_id", profile.id)
      .order("messages.sent_at", { ascending: false })
      .limit(30)
    setMessages(
      (data ?? []).map((r: any) => ({ ...r.messages, read_at: r.read_at })).filter(Boolean)
    )
  }

  async function markRead(messageId: string) {
    if (!profile) return
    await supabase
      .from("message_recipients")
      .update({ read_at: new Date().toISOString() })
      .eq("message_id", messageId)
      .eq("recipient_id", profile.id)
      .is("read_at", null)
    setMessages((prev) =>
      prev.map((m) => m.id === messageId ? { ...m, read_at: new Date().toISOString() } : m)
    )
  }

  useEffect(() => { loadMessages() }, [profile])

  async function onRefresh() {
    setRefreshing(true)
    await loadMessages()
    setRefreshing(false)
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f8f9fa" }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: "#6366f1" }}>
        <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700" }}>Messages</Text>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(m) => m.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ padding: 16, gap: 8 }}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", color: "#999", marginTop: 48 }}>No messages</Text>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              setExpanded(expanded === item.id ? null : item.id)
              if (!item.read_at) markRead(item.id)
            }}
            style={{
              backgroundColor: "#fff",
              borderRadius: 12,
              padding: 16,
              shadowColor: "#000",
              shadowOpacity: 0.05,
              shadowRadius: 4,
              elevation: 2,
              borderLeftWidth: item.read_at ? 0 : 3,
              borderLeftColor: "#6366f1",
            }}
          >
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ fontWeight: item.read_at ? "400" : "700", flex: 1 }}>{item.subject}</Text>
              <Text style={{ color: "#999", fontSize: 12 }}>
                {new Date(item.sent_at).toLocaleDateString()}
              </Text>
            </View>
            {expanded === item.id && (
              <Text style={{ marginTop: 12, color: "#4b5563", lineHeight: 22 }}>{item.body}</Text>
            )}
          </Pressable>
        )}
      />
    </View>
  )
}
