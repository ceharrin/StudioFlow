import { Slot, useRouter, useSegments } from "expo-router"
import { useEffect } from "react"
import { AuthProvider, useAuth } from "../context/auth"

function RootLayoutNav() {
  const { session, profile, loading } = useAuth()
  const router = useRouter()
  const segments = useSegments()

  useEffect(() => {
    if (loading) return

    const inAuth = segments[0] === "(auth)"

    if (!session && !inAuth) {
      router.replace("/(auth)/login")
    } else if (session && profile && inAuth) {
      if (profile.role === "owner" || profile.role === "staff") {
        router.replace("/(owner)/")
      } else {
        router.replace("/(customer)/")
      }
    } else if (session && !profile && !inAuth) {
      // Profile not yet created — onboarding
      router.replace("/(auth)/onboard")
    }
  }, [session, profile, loading, segments])

  return <Slot />
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  )
}
