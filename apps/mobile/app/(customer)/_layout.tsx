import { Tabs } from "expo-router"
import { Text } from "react-native"

export default function CustomerLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{ title: "Home", tabBarIcon: () => <Text>🏠</Text> }}
      />
      <Tabs.Screen
        name="schedule"
        options={{ title: "Schedule", tabBarIcon: () => <Text>📅</Text> }}
      />
      <Tabs.Screen
        name="notes"
        options={{ title: "Notes", tabBarIcon: () => <Text>📝</Text> }}
      />
      <Tabs.Screen
        name="messages"
        options={{ title: "Messages", tabBarIcon: () => <Text>💬</Text> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: "Profile", tabBarIcon: () => <Text>👤</Text> }}
      />
    </Tabs>
  )
}
