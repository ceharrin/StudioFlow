import { useState } from "react"
import { Alert, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native"
import { supabase } from "../../lib/supabase"

export default function SignUpScreen() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [studioSlug, setStudioSlug] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSignUp() {
    setLoading(true)
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) {
      Alert.alert("Sign up failed", error.message)
      setLoading(false)
      return
    }
    // Profile and studio association handled post-signup in onboarding
    setLoading(false)
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1, backgroundColor: "#fff" }}
    >
      <View style={{ flex: 1, justifyContent: "center", padding: 24, gap: 16 }}>
        <Text style={{ fontSize: 24, fontWeight: "700", marginBottom: 16 }}>Create account</Text>

        <TextInput
          placeholder="Full name"
          value={fullName}
          onChangeText={setFullName}
          style={{ borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 14, fontSize: 16 }}
        />
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          style={{ borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 14, fontSize: 16 }}
        />
        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={{ borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 14, fontSize: 16 }}
        />
        <TextInput
          placeholder="Studio invite code (e.g. smiths-piano)"
          value={studioSlug}
          onChangeText={setStudioSlug}
          autoCapitalize="none"
          style={{ borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 14, fontSize: 16 }}
        />

        <Pressable
          onPress={handleSignUp}
          disabled={loading}
          style={{ backgroundColor: "#6366f1", borderRadius: 8, padding: 16, alignItems: "center" }}
        >
          <Text style={{ color: "#fff", fontWeight: "600", fontSize: 16 }}>
            {loading ? "Creating account…" : "Create Account"}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  )
}
