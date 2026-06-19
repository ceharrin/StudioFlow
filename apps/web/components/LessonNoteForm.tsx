"use client"

import { useState } from "react"
import { createClient } from "../lib/supabase/client"

export default function LessonNoteForm({
  studentId,
  onSaved,
}: {
  studentId: string
  onSaved?: () => void
}) {
  const [covered, setCovered] = useState("")
  const [assignment, setAssignment] = useState("")
  const [privateNotes, setPrivateNotes] = useState("")
  const [visibleToParent, setVisibleToParent] = useState(true)
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, studio_id")
      .eq("user_id", user!.id)
      .single()

    await supabase.from("lesson_notes").insert({
      studio_id: profile!.studio_id,
      student_id: studentId,
      author_id: profile!.id,
      what_we_covered: covered || null,
      practice_assignment: assignment || null,
      teacher_private_notes: privateNotes || null,
      visible_to_parent: visibleToParent,
    })

    setCovered("")
    setAssignment("")
    setPrivateNotes("")
    setSaving(false)
    onSaved?.()
  }

  return (
    <div className="mt-6 border-t border-gray-100 pt-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Add note</h3>
      <div className="space-y-3">
        <textarea
          placeholder="What we covered…"
          value={covered}
          onChange={(e) => setCovered(e.target.value)}
          rows={2}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <textarea
          placeholder="Practice assignment…"
          value={assignment}
          onChange={(e) => setAssignment(e.target.value)}
          rows={2}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <textarea
          placeholder="Private teacher notes (not shown to parent)…"
          value={privateNotes}
          onChange={(e) => setPrivateNotes(e.target.value)}
          rows={2}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              checked={visibleToParent}
              onChange={(e) => setVisibleToParent(e.target.checked)}
              className="rounded"
            />
            Visible to parent/student
          </label>
          <button
            onClick={handleSave}
            disabled={saving || (!covered && !assignment && !privateNotes)}
            className="ml-auto bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-40"
          >
            {saving ? "Saving…" : "Save Note"}
          </button>
        </div>
      </div>
    </div>
  )
}
