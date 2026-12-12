import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'

const cards = [
  { icon: '💬', title: 'Ask Buddy', path: '/chat', text: 'Ask anything in English or বাংলা' },
  { icon: '📝', title: 'Notes Maker', path: '/notes', text: 'Turn any topic into clear, short notes' },
  { icon: '🎯', title: 'Quiz Mode', path: '/quiz', text: 'Test yourself and learn from mistakes' },
  { icon: '🌱', title: 'Weak Topics', path: '/weak', text: 'Topics that need a little more love' },
]

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const name = user?.displayName?.split(' ')[0] || 'Guest'
  const [weak, setWeak] = useState(null)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const load = async () => {
      if (!user || user.isAnonymous) return
      try {
        const snap = await getDocs(collection(db, 'users', user.uid, 'weakTopics'))
        const list = snap.docs.map((d) => d.data()).filter((t) => t.lastWrong > 0)
        list.sort((a, b) => b.misses - a.misses)
        if (list.length > 0) setWeak(list[0])
      } catch (e) {
        console.error(e)
      }
    }
    load()
  }, [user])

  return (
    <div className="min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-bold">Hi, {name}! 👋 Ready to learn something new?</h1>
          <button onClick={logout} className="rounded-full border-2 border-deep px-4 py-2 text-sm font-semibold hover:bg-mint">
            Log out
          </button>
        </div>

        {weak && !hidden && (
          <div className="mt-6 rounded-3xl bg-mint p-6 shadow-md">
            <h2 className="text-lg font-bold">Buddy noticed something 🌱</h2>
            <p className="mt-1">
              You missed {weak.lastWrong} question(s) on <b>{weak.name}</b> last time. Want a quick refresher?
            </p>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => navigate('/quiz')}
                className="rounded-full bg-deep px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
              >
                Review now
              </button>
              <button
                onClick={() => setHidden(true)}
                className="rounded-full border-2 border-deep px-5 py-2 text-sm font-semibold hover:bg-white"
              >
                Maybe later
              </button>
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {cards.map((c) => (
            <div
              key={c.title}
              onClick={() => c.path && navigate(c.path)}
              className="rounded-3xl bg-white p-6 shadow-md transition hover:-translate-y-1 hover:bg-mint/40 cursor-pointer"
            >
              <div className="text-3xl">{c.icon}</div>
              <h2 className="mt-3 text-xl font-bold">{c.title}</h2>
              <p className="mt-1 text-deep/70">{c.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}