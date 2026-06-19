"use client"

import { useRef, useState, useTransition } from "react"
import { createService } from "../../actions/services"

export default function AddServiceForm() {
  const [error, setError] = useState("")
  const [pending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  function handleSubmit(formData: FormData) {
    setError("")
    startTransition(async () => {
      const result = await createService(formData)
      if (result?.error) setError(result.error)
      else formRef.current?.reset()
    })
  }

  return (
    <form ref={formRef} action={handleSubmit} className="flex gap-3 items-end flex-wrap">
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Name</label>
        <input name="name" placeholder="30-min Piano Lesson" required className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-52" />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Duration (min)</label>
        <input type="number" name="duration_minutes" defaultValue={30} min={15} max={120} step={15} required className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-28" />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Color</label>
        <input type="color" name="color" defaultValue="#6366f1" className="h-9 w-16 border border-gray-300 rounded-lg px-1 py-1 cursor-pointer" />
      </div>
      <button type="submit" disabled={pending} className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
        {pending ? "Adding…" : "Add Activity"}
      </button>
      {error && <p className="text-red-600 text-sm w-full">{error}</p>}
    </form>
  )
}
