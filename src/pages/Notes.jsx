import { useState } from 'react'
import { Link } from 'react-router-dom'
import { API_URL } from '../config'

export default function Notes() {
  const [topic, setTopic] = useState('')
  const [notes, setNotes] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const make = async () => {
    if (!topic.trim() || loading) return
    setLoading(true)
    setError('')
    setNotes(null)
    try {
      const res = await fetch(`${API_URL}/api/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setNotes(data)
    } catch (e) {
      setError(e.message || "Oops, something went wrong. Let's try again.")
    }
    setLoading(false)
  }

  return (
    <div className="mx-auto max-w-3xl p-4 md:p-8">
      <div className="flex items-center justify-between">
        <Link to="/dashboard" className="font-semibold hover:underline">&larr; Back</Link>
        <h1 className="text-xl font-bold">Notes Maker</h1>
        <span className="w-12" />
      </div>

      <p className="mt-6 text-deep/70">Enter any topic and Buddy will turn it into clear, short notes.</p>

      <div className="mt-3 flex gap-2">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && make()}
          placeholder="e.g. Photosynthesis, Newton's Laws..."
          className="flex-1 rounded-full border-2 border-deep bg-white px-5 py-3 outline-none"
        />
        <button onClick={make} className="rounded-full bg-deep px-6 font-semibold text-white hover:opacity-90">
          Make Notes
        </button>
      </div>

      {loading && <p className="mt-6 text-deep/60">Buddy is thinking...</p>}
      {error && <p className="mt-6 text-red-600">{error}</p>}

      {notes && (
        <div className="mt-6 space-y-4">
          <div className="rounded-3xl bg-white p-6 shadow-md">
            <h2 className="text-lg font-bold">Summary</h2>
            <p className="mt-2">{notes.summary}</p>
          </div>
          <div className="rounded-3xl bg-mint p-6 shadow-md">
            <h2 className="text-lg font-bold">Key Points</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {notes.keyPoints?.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-md">
            <h2 className="text-lg font-bold">Short Notes</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {notes.shortNotes?.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}