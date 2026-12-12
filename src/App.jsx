import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Chat from './pages/Chat'
import Notes from './pages/Notes'
import Quiz from './pages/Quiz'
import Weak from './pages/Weak'

function Protected({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-10 text-center">Buddy is thinking...</div>
  return user ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
          <Route path="/chat" element={<Protected><Chat /></Protected>} />
          <Route path="/notes" element={<Protected><Notes /></Protected>} />
          <Route path="/quiz" element={<Protected><Quiz /></Protected>} />
          <Route path="/weak" element={<Protected><Weak /></Protected>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}