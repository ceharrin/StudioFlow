import { useState } from "react"
import { Alert, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native"
import { supabase } from "../../lib/supabase"

export default function LoginScreen() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleLogin() {
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) Alert.alert("Login failed", error.message)
    setLoading(false)
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1, backgroundColor: "#fff" }}
    >
      <View style={{ flex: 1, justifyContent: "center", padding: 24, gap: 16 }}>
        <Text style={{ fontSize: 28, fontWeight: "700", marginBottom: 8 }}>StudioFlow</Text>
        <Text style={{ fontSize: 16, color: "#666", marginBottom: 24 }}>Sign in to your account</Text>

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

        <Pressable
          onPress={handleLogin}
          disabled={loading}
          style={{ backgroundColor: "#6366f1", borderRadius: 8, padding: 16, alignItems: "center" }}
        >
          <Text style={{ color: "#fff", fontWeight: "600", fontSize: 16 }}>
            {loading ? "Signing in…" : "Sign In"}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  )
}
