import { useState } from "react"
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import { useRouter } from "expo-router"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../context/auth"

export default function OnboardScreen() {
  const { user } = useAuth()
  const router = useRouter()
  const [studioName, setStudioName] = useState("")
  const [slug, setSlug] = useState("")
  const [fullName, setFullName] = useState("")
  const [loading, setLoading] = useState(false)

  function slugify(text: string) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  }

  async function handleCreate() {
    if (!studioName.trim() || !slug.trim() || !fullName.trim()) {
      Alert.alert("Missing fields", "Please fill in all fields.")
      return
    }
    setLoading(true)

    // Create studio
    const { data: studio, error: studioError } = await supabase
      .from("studios")
      .insert({ name: studioName.trim(), slug: slug.trim(), owner_id: user!.id })
      .select()
      .single()

    if (studioError) {
      Alert.alert("Error", studioError.message)
      setLoading(false)
      return
    }

    // Create profile
    const { error: profileError } = await supabase.from("profiles").insert({
      user_id: user!.id,
      studio_id: studio.id,
      role: "owner",
      full_name: fullName.trim(),
    })

    if (profileError) {
      Alert.alert("Error", profileError.message)
      setLoading(false)
      return
    }

    // Reload auth to pick up new profile
    router.replace("/(owner)/")
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: "center" }}>
        <View style={{ marginBottom: 40 }}>
          <Text style={{ fontSize: 28, fontWeight: "800", color: "#1e1b4b" }}>Welcome to StudioFlow</Text>
          <Text style={{ fontSize: 16, color: "#6b7280", marginTop: 8 }}>Set up your studio to get started.</Text>
        </View>

        <View style={{ gap: 16 }}>
          <View>
            <Text style={{ fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 }}>Your Name</Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Jane Smith"
              autoCapitalize="words"
              style={{ borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 }}
            />
          </View>

          <View>
            <Text style={{ fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 }}>Studio Name</Text>
            <TextInput
              value={studioName}
              onChangeText={(t) => { setStudioName(t); setSlug(slugify(t)) }}
              placeholder="Harmony Piano Studio"
              autoCapitalize="words"
              style={{ borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 }}
            />
          </View>

          <View>
            <Text style={{ fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 }}>URL Slug</Text>
            <TextInput
              value={slug}
              onChangeText={setSlug}
              placeholder="harmony-piano-studio"
              autoCapitalize="none"
              autoCorrect={false}
              style={{ borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace" }}
            />
            <Text style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>Lowercase letters, numbers, and hyphens only</Text>
          </View>

          <TouchableOpacity
            onPress={handleCreate}
            disabled={loading}
            style={{ backgroundColor: "#4f46e5", borderRadius: 12, paddingVertical: 16, alignItems: "center", marginTop: 8, opacity: loading ? 0.5 : 1 }}
          >
            <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>
              {loading ? "Creating studio…" : "Create Studio"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
