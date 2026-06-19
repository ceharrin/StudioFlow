"use client"

import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { createClient } from "../../lib/supabase/client"
import { slugify } from "@studioflow/shared"

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <h2 className="text-base font-semibold text-gray-900">{title}</h2>
      {description && <p className="text-sm text-gray-500 mt-0.5 mb-5">{description}</p>}
      {!description && <div className="mb-5" />}
      {children}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
    </div>
  )
}

const input = "w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
const textarea = `${input} resize-none`

export default function OnboardPage() {
  const router = useRouter()
  const [userId, setUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const fileRef = useRef<HTMLInputElement>(null)

  // Profile fields
  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [bio, setBio] = useState("")
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)

  // Studio fields
  const [studioName, setStudioName] = useState("")
  const [description, setDescription] = useState("")
  const [studioPhone, setStudioPhone] = useState("")
  const [website, setWebsite] = useState("")
  const [address, setAddress] = useState("")

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push("/login"); return }
      setUserId(user.id)
      // Pre-fill name from auth metadata if available
      const name = user.user_metadata?.full_name
      if (name) setFullName(name)
    })
  }, [router])

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!userId) return
    setLoading(true)
    setError("")

    const supabase = createClient()

    // Upload avatar if provided
    let avatarUrl: string | null = null
    if (avatarFile) {
      const ext = avatarFile.name.split(".").pop()
      const path = `${userId}/avatar.${ext}`
      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, avatarFile, { upsert: true })
      if (uploadError) { setError(uploadError.message); setLoading(false); return }
      const { data: { publicUrl } } = supabase.storage.from("avatars").getPublicUrl(path)
      avatarUrl = publicUrl
    }

    // Generate unique slug
    const baseSlug = slugify(studioName) || "my-studio"
    const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`

    // Create studio
    const { data: studio, error: studioError } = await supabase
      .from("studios")
      .insert({ name: studioName, slug, owner_id: userId, description, phone: studioPhone, website, address })
      .select()
      .single()
    if (studioError) { setError(studioError.message); setLoading(false); return }

    // Create profile
    const { error: profileError } = await supabase.from("profiles").insert({
      user_id: userId,
      studio_id: studio.id,
      role: "owner",
      full_name: fullName,
      phone,
      bio,
      avatar_url: avatarUrl,
    })
    if (profileError) { setError(profileError.message); setLoading(false); return }

    router.push("/dashboard")
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-xl mx-auto">
        <div className="mb-8">
          <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-1">StudioFlow</p>
          <h1 className="text-2xl font-bold text-gray-900">Welcome — let's set up your studio</h1>
          <p className="text-gray-500 mt-1">This takes about 2 minutes. You can always update these later.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Profile photo + personal info */}
          <Section title="About you" description="This is how students will know you.">
            {/* Avatar */}
            <div className="flex items-center gap-4 mb-5">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="relative w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center overflow-hidden border-2 border-dashed border-indigo-300 hover:border-indigo-500 transition-colors flex-shrink-0"
              >
                {avatarPreview
                  ? <img src={avatarPreview} alt="Avatar" className="absolute inset-0 w-full h-full object-cover rounded-full" />
                  : <span className="text-3xl text-indigo-400">+</span>
                }
              </button>
              <div>
                <p className="text-sm font-medium text-gray-700">Profile photo</p>
                <p className="text-xs text-gray-400 mt-0.5">JPG or PNG, up to 5MB</p>
                <button type="button" onClick={() => fileRef.current?.click()} className="text-xs text-indigo-600 mt-1 hover:underline">
                  {avatarPreview ? "Change photo" : "Upload photo"}
                </button>
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </div>

            <div className="space-y-4">
              <Field label="Your full name">
                <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="Jane Smith" className={input} />
              </Field>
              <Field label="Your phone number (optional)">
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="555-123-4567" className={input} />
              </Field>
              <Field label="Bio (optional)">
                <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} placeholder="A little about yourself — your background, teaching philosophy, etc." className={textarea} />
              </Field>
            </div>
          </Section>

          {/* Studio info */}
          <Section title="Your studio" description="Basic information about your business.">
            <div className="space-y-4">
              <Field label="Studio name">
                <input type="text" value={studioName} onChange={(e) => setStudioName(e.target.value)} required placeholder="Harmony Piano Studio" className={input} />
              </Field>
              <Field label="Description (optional)">
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="What makes your studio special? What do you offer?" className={textarea} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Studio phone (optional)">
                  <input type="tel" value={studioPhone} onChange={(e) => setStudioPhone(e.target.value)} placeholder="555-123-4567" className={input} />
                </Field>
                <Field label="Website (optional)">
                  <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://yourstudio.com" className={input} />
                </Field>
              </div>
              <Field label="Address (optional)">
                <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, Kansas City, MO 64111" className={input} />
              </Field>
            </div>
          </Section>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading || !fullName || !studioName}
            className="w-full bg-indigo-600 text-white rounded-xl py-3 text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Setting up your studio…" : "Finish setup →"}
          </button>
        </form>
      </div>
    </div>
  )
}
