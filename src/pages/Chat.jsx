import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { API_URL } from '../config'

const modes = [
  { id: 'simple', label: 'Simple', hint: "Explain it like I'm 10" },
  { id: 'standard', label: 'Standard', hint: 'Just the essentials' },
  { id: 'detailed', label: 'Detailed', hint: 'Go deep' },
]

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [mode, setMode] = useState('standard')
  const [loading, setLoading] = useState(false)
  const bottom = useRef(null)

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return
    const next = [...messages, { role: 'user', text }]
    setMessages(next)
    setInput('')
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next, mode }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setMessages([...next, { role: 'assistant', text: data.text }])
    } catch (e) {
      setMessages([
        ...next,
        { role: 'assistant', text: e.message || "Oops, something went wrong. Let's try again." },
      ])
    }
    setLoading(false)
  }

  return (
    <div className="mx-auto flex h-screen max-w-3xl flex-col p-4">
      <div className="flex items-center justify-between">
        <Link to="/dashboard" className="font-semibold hover:underline">&larr; Back</Link>
        <h1 className="text-xl font-bold">Ask Buddy</h1>
        <span className="w-12" />
      </div>

      <div className="mt-3 flex gap-2">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`flex-1 rounded-2xl border-2 border-deep px-3 py-2 text-sm font-semibold transition ${
              mode === m.id ? 'bg-deep text-white' : 'bg-white hover:bg-mint'
            }`}
          >
            {m.label}
            <div className="text-xs font-normal opacity-70">{m.hint}</div>
          </button>
        ))}
      </div>

      <div className="mt-4 flex-1 space-y-3 overflow-y-auto rounded-3xl bg-white p-4 shadow-inner">
        {messages.length === 0 && (
          <p className="mt-10 text-center text-deep/60">Nothing here yet. Ask your first question!</p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2 ${
                m.role === 'user' ? 'bg-deep text-white' : 'bg-mint'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading && <p className="text-sm text-deep/60">Buddy is thinking...</p>}
        <div ref={bottom} />
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Ask in English or বাংলা..."
          className="flex-1 rounded-full border-2 border-deep bg-white px-5 py-3 outline-none"
        />
        <button onClick={send} className="rounded-full bg-deep px-6 font-semibold text-white hover:opacity-90">
          Send
        </button>
      </div>
    </div>
  )
}