import { useState } from "react"
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import { useRouter } from "expo-router"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../context/auth"
import { slugify } from "@studioflow/shared"

const inputStyle = {
  borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10,
  paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, backgroundColor: "#fff",
}

export default function OnboardScreen() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [bio, setBio] = useState("")
  const [studioName, setStudioName] = useState("")
  const [description, setDescription] = useState("")
  const [studioPhone, setStudioPhone] = useState("")
  const [website, setWebsite] = useState("")
  const [address, setAddress] = useState("")

  async function handleCreate() {
    if (!studioName.trim() || !fullName.trim()) {
      Alert.alert("Missing fields", "Please enter your name and studio name.")
      return
    }
    setLoading(true)

    const { data: studio, error: studioError } = await supabase
      .from("studios")
      .insert({
        name: studioName.trim(),
        slug: slugify(studioName.trim()),
        owner_id: user!.id,
        description: description.trim() || null,
        phone: studioPhone.trim() || null,
        website: website.trim() || null,
        address: address.trim() || null,
      })
      .select()
      .single()

    if (studioError) {
      Alert.alert("Error", studioError.message)
      setLoading(false)
      return
    }

    const { error: profileError } = await supabase.from("profiles").insert({
      user_id: user!.id,
      studio_id: studio.id,
      role: "owner",
      full_name: fullName.trim(),
      phone: phone.trim() || null,
      bio: bio.trim() || null,
    })

    if (profileError) {
      Alert.alert("Error", profileError.message)
      setLoading(false)
      return
    }

    router.replace("/(owner)/")
  }

  const SectionHeader = ({ label }: { label: string }) => (
    <Text style={{ fontSize: 13, fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 12, marginTop: 4 }}>
      {label}
    </Text>
  )

  const FieldLabel = ({ label }: { label: string }) => (
    <Text style={{ fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 }}>{label}</Text>
  )

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, paddingTop: 60 }}>
        <View style={{ marginBottom: 32 }}>
          <Text style={{ fontSize: 11, fontWeight: "700", color: "#6366f1", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>StudioFlow</Text>
          <Text style={{ fontSize: 26, fontWeight: "800", color: "#1e1b4b" }}>Welcome — let's set up your studio</Text>
          <Text style={{ fontSize: 15, color: "#6b7280", marginTop: 8 }}>This takes about 2 minutes. You can always update these later.</Text>
        </View>

        <View style={{ gap: 16 }}>
          <SectionHeader label="About you" />

          <View>
            <FieldLabel label="Your full name" />
            <TextInput value={fullName} onChangeText={setFullName} placeholder="Jane Smith" autoCapitalize="words" style={inputStyle} />
          </View>
          <View>
            <FieldLabel label="Your phone (optional)" />
            <TextInput value={phone} onChangeText={setPhone} placeholder="555-123-4567" keyboardType="phone-pad" style={inputStyle} />
          </View>
          <View>
            <FieldLabel label="Bio (optional)" />
            <TextInput value={bio} onChangeText={setBio} placeholder="Your background, teaching philosophy…" multiline numberOfLines={3} style={{ ...inputStyle, minHeight: 80, textAlignVertical: "top" }} />
          </View>

          <View style={{ height: 1, backgroundColor: "#e5e7eb", marginVertical: 4 }} />
          <SectionHeader label="Your studio" />

          <View>
            <FieldLabel label="Studio name" />
            <TextInput value={studioName} onChangeText={setStudioName} placeholder="Harmony Piano Studio" autoCapitalize="words" style={inputStyle} />
          </View>
          <View>
            <FieldLabel label="Description (optional)" />
            <TextInput value={description} onChangeText={setDescription} placeholder="What makes your studio special?" multiline numberOfLines={3} style={{ ...inputStyle, minHeight: 80, textAlignVertical: "top" }} />
          </View>
          <View>
            <FieldLabel label="Studio phone (optional)" />
            <TextInput value={studioPhone} onChangeText={setStudioPhone} placeholder="555-123-4567" keyboardType="phone-pad" style={inputStyle} />
          </View>
          <View>
            <FieldLabel label="Website (optional)" />
            <TextInput value={website} onChangeText={setWebsite} placeholder="https://yourstudio.com" keyboardType="url" autoCapitalize="none" style={inputStyle} />
          </View>
          <View>
            <FieldLabel label="Address (optional)" />
            <TextInput value={address} onChangeText={setAddress} placeholder="123 Main St, Kansas City, MO" style={inputStyle} />
          </View>

          <TouchableOpacity
            onPress={handleCreate}
            disabled={loading || !fullName.trim() || !studioName.trim()}
            style={{ backgroundColor: "#4f46e5", borderRadius: 12, paddingVertical: 16, alignItems: "center", marginTop: 8, opacity: (loading || !fullName.trim() || !studioName.trim()) ? 0.5 : 1 }}
          >
            <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>
              {loading ? "Setting up your studio…" : "Finish setup →"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
