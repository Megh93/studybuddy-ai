import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { user, loginWithGoogle, loginAsGuest } = useAuth()
  const [error, setError] = useState('')

  if (user) return <Navigate to="/dashboard" replace />

  const handle = async (fn) => {
    setError('')
    try {
      await fn()
    } catch (e) {
      setError("Oops, something went wrong. Let's try again.")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-mint/40 p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 text-center">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-mint text-3xl font-bold text-deep">
          SB
        </div>
        <h1 className="text-3xl font-bold text-deep">Welcome to StudyBuddy AI</h1>
        <p className="mt-2 text-deep/70">Your study partner, always by your side.</p>

        <div className="mt-8 space-y-3">
          <button
            onClick={() => handle(loginWithGoogle)}
            className="w-full rounded-full bg-deep px-6 py-3 font-semibold text-white transition hover:opacity-90"
          >
            Continue with Google
          </button>
          <button
            onClick={() => handle(loginAsGuest)}
            className="w-full rounded-full border-2 border-deep px-6 py-3 font-semibold text-deep transition hover:bg-mint"
          >
            Continue as Guest
          </button>
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <p className="mt-6 text-xs text-deep/60">
          Guest mode: limited questions per day, progress isn't saved.
        </p>
      </div>
    </div>
  )
}