import { useState } from 'react'
import { Link } from 'react-router-dom'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { API_URL } from '../config'

export default function Quiz() {
  const { user } = useAuth()
  const [topic, setTopic] = useState('')
  const [questions, setQuestions] = useState([])
  const [current, setCurrent] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState('')

  const start = async () => {
    if (!topic.trim() || loading) return
    setLoading(true)
    setError('')
    setSaved('')
    setQuestions([])
    setCurrent(0)
    setPicked(null)
    setScore(0)
    setFinished(false)
    try {
      const res = await fetch(`${API_URL}/api/quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, count: 5 }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setQuestions(data.questions || [])
    } catch (e) {
      setError(e.message || "Oops, something went wrong. Let's try again.")
    }
    setLoading(false)
  }

  const choose = (i) => {
    if (picked !== null) return
    setPicked(i)
    if (i === questions[current].answerIndex) setScore(score + 1)
  }

  const saveResult = async (finalScore) => {
    if (!user || user.isAnonymous) return
    const wrong = questions.length - finalScore
    const key = topic.trim().toLowerCase().replace(/[^a-z0-9\u0980-\u09FF]+/g, '-').slice(0, 60) || 'topic'
    try {
      const ref = doc(db, 'users', user.uid, 'weakTopics', key)
      const snap = await getDoc(ref)
      const old = snap.exists() ? snap.data() : { misses: 0, attempts: 0 }
      await setDoc(ref, {
        name: topic.trim(),
        misses: old.misses + wrong,
        attempts: old.attempts + 1,
        lastWrong: wrong,
        lastScore: finalScore + '/' + questions.length,
        updatedAt: Date.now(),
      })
      if (wrong > 0) setSaved('Buddy noticed ' + wrong + ' miss(es) and saved this topic to Weak Topics.')
    } catch (e) {
      console.error(e)
    }
  }

  const next = () => {
    if (current + 1 >= questions.length) {
      setFinished(true)
      saveResult(score)
    } else {
      setCurrent(current + 1)
      setPicked(null)
    }
  }

  const q = questions[current]

  return (
    <div className="mx-auto max-w-3xl p-4 md:p-8">
      <div className="flex items-center justify-between">
        <Link to="/dashboard" className="font-semibold hover:underline">&larr; Back</Link>
        <h1 className="text-xl font-bold">Quiz Mode</h1>
        <span className="w-12" />
      </div>

      {questions.length === 0 && (
        <div className="mt-6">
          <p className="text-deep/70">Pick a topic and Buddy will quiz you.</p>
          <div className="mt-3 flex gap-2">
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && start()}
              placeholder="e.g. Photosynthesis, Newton's Laws..."
              className="flex-1 rounded-full border-2 border-deep bg-white px-5 py-3 outline-none"
            />
            <button onClick={start} className="rounded-full bg-deep px-6 font-semibold text-white hover:opacity-90">
              Start Quiz
            </button>
          </div>
          {loading && <p className="mt-6 text-deep/60">Buddy is thinking...</p>}
          {error && <p className="mt-6 text-red-600">{error}</p>}
        </div>
      )}

      {questions.length > 0 && !finished && q && (
        <div className="mt-6">
          <p className="text-sm text-deep/60">Question {current + 1} of {questions.length}</p>
          <div className="mt-2 rounded-3xl bg-white p-6 shadow-md">
            <h2 className="text-lg font-bold">{q.question}</h2>
            <div className="mt-4 space-y-2">
              {q.options.map((opt, i) => {
                let style = 'border-deep bg-white hover:bg-mint'
                if (picked !== null) {
                  if (i === q.answerIndex) style = 'border-green-600 bg-green-100'
                  else if (i === picked) style = 'border-red-500 bg-red-100'
                  else style = 'border-deep/30 bg-white opacity-60'
                }
                return (
                  <button
                    key={i}
                    onClick={() => choose(i)}
                    className={`w-full rounded-2xl border-2 px-4 py-3 text-left transition ${style}`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>

            {picked !== null && (
              <div className="mt-4 rounded-2xl bg-mint p-4">
                <p className="font-bold">
                  {picked === q.answerIndex ? 'Nice one! 🎉' : 'Not quite, here is why:'}
                </p>
                <p className="mt-1">{q.explanation}</p>
              </div>
            )}
          </div>

          {picked !== null && (
            <button onClick={next} className="mt-4 rounded-full bg-deep px-6 py-3 font-semibold text-white hover:opacity-90">
              {current + 1 >= questions.length ? 'See my score' : 'Next question'}
            </button>
          )}
        </div>
      )}

      {finished && (
        <div className="mt-8 rounded-3xl bg-white p-8 text-center shadow-md">
          <h2 className="text-2xl font-bold">You scored {score}/{questions.length}</h2>
          <p className="mt-2 text-deep/70">
            {score === questions.length ? "Perfect! You're on a roll 🌿" : "Good effort! Let's review and try again."}
          </p>
          {saved && <p className="mt-3 text-sm font-semibold">🌱 {saved}</p>}
          {user?.isAnonymous && (
            <p className="mt-3 text-sm text-deep/60">Sign in with Google to save your weak topics.</p>
          )}
          <button
            onClick={() => { setQuestions([]); setFinished(false) }}
            className="mt-6 rounded-full bg-deep px-6 py-3 font-semibold text-white hover:opacity-90"
          >
            Try another topic
          </button>
        </div>
      )}
    </div>
  )
}