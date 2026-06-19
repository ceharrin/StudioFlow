import { Tabs } from "expo-router"
import { Text } from "react-native"

export default function OwnerLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{ title: "Today", tabBarIcon: () => <Text>📅</Text> }}
      />
      <Tabs.Screen
        name="students"
        options={{ title: "Students", tabBarIcon: () => <Text>👥</Text> }}
      />
      <Tabs.Screen
        name="compose"
        options={{ title: "Message", tabBarIcon: () => <Text>✉️</Text> }}
      />
    </Tabs>
  )
}
