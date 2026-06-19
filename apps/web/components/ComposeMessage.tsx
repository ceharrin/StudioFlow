"use client"

import { useState } from "react"
import { createClient } from "../lib/supabase/client"

type Student = { id: string; full_name: string }

export default function ComposeMessage({ students }: { students: Student[] }) {
  const [subject, setSubject] = useState("")
  const [body, setBody] = useState("")
  const [selected, setSelected] = useState<string[]>([])
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  function toggleStudent(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )
  }

  function toggleAll() {
    setSelected(selected.length === students.length ? [] : students.map((s) => s.id))
  }

  async function handleSend() {
    if (!subject || !body || selected.length === 0) return
    setSending(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, studio_id")
      .eq("user_id", user!.id)
      .single()

    const { data: message } = await supabase
      .from("messages")
      .insert({ studio_id: profile!.studio_id, sender_id: profile!.id, subject, body })
      .select("id")
      .single()

    if (message) {
      await supabase.from("message_recipients").insert(
        selected.map((recipient_id) => ({ message_id: message.id, recipient_id }))
      )
    }

    setSubject("")
    setBody("")
    setSelected([])
    setSending(false)
    setSent(true)
    setTimeout(() => setSent(false), 3000)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <input
        placeholder="Subject"
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
      />
      <textarea
        placeholder="Message…"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={4}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400"
      />

      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-medium text-gray-600">Recipients</p>
          <button onClick={toggleAll} className="text-xs text-indigo-600 hover:underline">
            {selected.length === students.length ? "Deselect all" : "Select all"}
          </button>
        </div>
        <div className="space-y-1 max-h-40 overflow-y-auto">
          {students.map((s) => (
            <label key={s.id} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-gray-50 px-2 py-1 rounded">
              <input
                type="checkbox"
                checked={selected.includes(s.id)}
                onChange={() => toggleStudent(s.id)}
                className="rounded"
              />
              {s.full_name}
            </label>
          ))}
        </div>
      </div>

      <button
        onClick={handleSend}
        disabled={sending || !subject || !body || selected.length === 0}
        className="w-full bg-indigo-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-40"
      >
        {sent ? "✓ Sent!" : sending ? "Sending…" : `Send to ${selected.length} student${selected.length !== 1 ? "s" : ""}`}
      </button>
    </div>
  )
}
