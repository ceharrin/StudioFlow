"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { updateStudio } from "../../actions/studio"

const input = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
const textarea = `${input} resize-none`

type Studio = {
  name: string
  description: string | null
  phone: string | null
  website: string | null
  address: string | null
}

export default function StudioForm({ studio }: { studio: Studio }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")
    const result = await updateStudio(new FormData(e.currentTarget))
    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      setEditing(false)
      setLoading(false)
      router.refresh()
    }
  }

  if (!editing) {
    return (
      <div>
        <div className="space-y-1 text-sm text-gray-700">
          <p><span className="text-gray-400 w-24 inline-block">Name</span>{studio.name}</p>
          {studio.description && <p><span className="text-gray-400 w-24 inline-block">Description</span>{studio.description}</p>}
          {studio.phone && <p><span className="text-gray-400 w-24 inline-block">Phone</span>{studio.phone}</p>}
          {studio.website && <p><span className="text-gray-400 w-24 inline-block">Website</span>{studio.website}</p>}
          {studio.address && <p><span className="text-gray-400 w-24 inline-block">Address</span>{studio.address}</p>}
        </div>
        <button
          onClick={() => setEditing(true)}
          className="mt-4 text-sm text-indigo-600 hover:underline"
        >
          Edit
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Name</label>
        <input name="name" defaultValue={studio.name} required className={input} />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
        <textarea name="description" defaultValue={studio.description ?? ""} rows={2} className={textarea} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
          <input name="phone" defaultValue={studio.phone ?? ""} className={input} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Website</label>
          <input name="website" defaultValue={studio.website ?? ""} className={input} />
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Address</label>
        <input name="address" defaultValue={studio.address ?? ""} className={input} />
      </div>
      {error && <p className="text-red-600 text-xs">{error}</p>}
      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="text-sm font-medium bg-indigo-600 text-white px-4 py-1.5 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
