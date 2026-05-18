import { useState } from 'react'
import Login from './components/Login.jsx'
import Dashboard from './components/Dashboard.jsx'

const SESSION_KEY = 'pidge_authed'

export default function App() {
  const [authed, setAuthed] = useState(() => localStorage.getItem(SESSION_KEY) === 'true')

  function handleLogin() {
    localStorage.setItem(SESSION_KEY, 'true')
    setAuthed(true)
  }

  function handleLogout() {
    localStorage.removeItem(SESSION_KEY)
    setAuthed(false)
  }

  return authed
    ? <Dashboard onLogout={handleLogout} />
    : <Login onLogin={handleLogin} />
}
