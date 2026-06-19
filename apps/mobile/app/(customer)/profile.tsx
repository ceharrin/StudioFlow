import { Pressable, ScrollView, Text, View } from "react-native"
import { useAuth } from "../../context/auth"

export default function ProfileScreen() {
  const { profile, signOut } = useAuth()

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#f8f9fa" }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: "#6366f1" }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: "#4f46e5", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
          <Text style={{ color: "#fff", fontSize: 24, fontWeight: "700" }}>
            {profile?.full_name?.[0] ?? "?"}
          </Text>
        </View>
        <Text style={{ color: "#fff", fontSize: 20, fontWeight: "700" }}>{profile?.full_name}</Text>
        <Text style={{ color: "#c7d2fe", marginTop: 2 }}>{profile?.role}</Text>
      </View>

      <View style={{ padding: 16, gap: 12 }}>
        <View style={{ backgroundColor: "#fff", borderRadius: 12, padding: 16, gap: 12 }}>
          <Text style={{ fontWeight: "600", fontSize: 16, marginBottom: 4 }}>Account</Text>
          {profile?.phone && (
            <Text style={{ color: "#666" }}>📞 {profile.phone}</Text>
          )}
        </View>

        <Pressable
          onPress={signOut}
          style={{ backgroundColor: "#fee2e2", borderRadius: 12, padding: 16, alignItems: "center" }}
        >
          <Text style={{ color: "#dc2626", fontWeight: "600" }}>Sign Out</Text>
        </Pressable>
      </View>
    </ScrollView>
  )
}
