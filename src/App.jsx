import { AuthProvider, useAuth } from './components/AuthContext'
import LoginPage from './components/LoginPage'
import Dashboard from './pages/Dashboard'
import { C } from './lib/tokens'

function AppInner() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', background: C.ivory,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 20, color: C.rose }}>
          Loading...
        </div>
      </div>
    )
  }

  if (!user) return <LoginPage />
  return <Dashboard />
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  )
}
