import { createContext, useContext, useState, useEffect } from 'react'
import { getTeamMembers, loginWithPin } from '../lib/db'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [team, setTeam] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for saved session
    const saved = sessionStorage.getItem('woh_user')
    if (saved) {
      try { setUser(JSON.parse(saved)) } catch {}
    }
    // Load team list for login screen
    getTeamMembers().then(t => {
      setTeam(t)
      setLoading(false)
    })
  }, [])

  async function login(memberId, pin) {
    const member = await loginWithPin(memberId, pin)
    if (member) {
      setUser(member)
      sessionStorage.setItem('woh_user', JSON.stringify(member))
      return true
    }
    return false
  }

  function logout() {
    setUser(null)
    sessionStorage.removeItem('woh_user')
  }

  return (
    <AuthContext.Provider value={{ user, team, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
