import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'

export default function Weak() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [topics, setTopics] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      if (!user || user.isAnonymous) {
        setLoading(false)
        return
      }
      try {
        const snap = await getDocs(collection(db, 'users', user.uid, 'weakTopics'))
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        list.sort((a, b) => b.misses - a.misses)
        setTopics(list)
      } catch (e) {
        console.error(e)
        setError("Oops, something went wrong. Let's try again.")
      }
      setLoading(false)
    }
    load()
  }, [user])

  return (
    <div className="mx-auto max-w-3xl p-4 md:p-8">
      <div className="flex items-center justify-between">
        <Link to="/dashboard" className="font-semibold hover:underline">&larr; Back</Link>
        <h1 className="text-xl font-bold">Weak Topics</h1>
        <span className="w-12" />
      </div>

      {loading && <p className="mt-6 text-deep/60">Buddy is thinking...</p>}
      {error && <p className="mt-6 text-red-600">{error}</p>}

      {!loading && user?.isAnonymous && (
        <p className="mt-6 rounded-3xl bg-white p-6 shadow-md">
          Sign in with Google to save your weak topics and see them here.
        </p>
      )}

      {!loading && !user?.isAnonymous && topics.length === 0 && !error && (
        <p className="mt-6 text-deep/60">Nothing here yet. Take a quiz and Buddy will remember your weak topics.</p>
      )}

      <div className="mt-6 space-y-4">
        {topics.map((t) => (
          <div key={t.id} className="rounded-3xl bg-white p-6 shadow-md">
            <h2 className="text-lg font-bold">{t.name}</h2>
            <p className="mt-1 text-deep/70">
              Missed {t.misses} question(s) across {t.attempts} quiz(zes). Last score: {t.lastScore}
            </p>
            <button
              onClick={() => navigate('/quiz')}
              className="mt-3 rounded-full bg-deep px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              Review now
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}