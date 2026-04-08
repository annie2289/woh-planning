import { useState } from 'react'
import { useAuth } from './AuthContext'
import { C } from '../lib/tokens'

export default function LoginPage() {
  const { team, login } = useAuth()
  const [sel, setSel] = useState('')
  const [pin, setPin] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  async function go() {
    if (!sel) { setErr('Select a name first.'); return }
    setLoading(true)
    const ok = await login(sel, pin)
    setLoading(false)
    if (!ok) { setErr('Wrong PIN.'); setPin('') }
  }

  return (
    <div style={{
      minHeight: '100vh', background: C.wine, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: 24,
    }}>
      <div style={{
        position: 'absolute', top: '15%', left: '50%', transform: 'translateX(-50%)',
        width: 200, height: 200, borderRadius: '50%', background: C.pink + '08',
      }} />

      <div style={{ fontSize: 10, letterSpacing: '.25em', color: C.pink, textTransform: 'uppercase', fontWeight: 700, marginBottom: 8 }}>
        Planning Dashboard
      </div>
      <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 38, color: C.ivory, textAlign: 'center', marginBottom: 40 }}>
        World of Hanifa
      </div>

      <div style={{ width: '100%', maxWidth: 320, position: 'relative' }}>
        <div style={{ fontSize: 12, color: C.ivory + '70', marginBottom: 12 }}>Who's logging in?</div>
        {team.map(t => (
          <button key={t.id}
            onClick={() => { setSel(t.id); setErr(''); setPin('') }}
            style={{
              width: '100%', padding: '14px 18px', borderRadius: 12, border: 'none',
              cursor: 'pointer', marginBottom: 8,
              background: sel === t.id ? C.pink : C.ivory + '10',
              color: sel === t.id ? C.wine : C.ivory,
              fontSize: 14, fontWeight: 600,
              display: 'flex', justifyContent: 'space-between',
              transition: 'all 0.2s ease',
            }}>
            <span>{t.name}</span>
            <span style={{ fontSize: 11, fontWeight: 400, opacity: .7 }}>{t.title}</span>
          </button>
        ))}

        {sel && (
          <div className="fade-in" style={{ marginTop: 16 }}>
            <div style={{ fontSize: 12, color: C.ivory + '70', marginBottom: 8 }}>Enter your PIN</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="password" maxLength={4} value={pin}
                onChange={e => { setPin(e.target.value.replace(/\D/g, '')); setErr('') }}
                onKeyDown={e => { if (e.key === 'Enter') go() }}
                placeholder="····"
                style={{
                  flex: 1, padding: 14, borderRadius: 12,
                  border: `1px solid ${C.ivory}30`, background: C.ivory + '08',
                  color: C.ivory, fontSize: 20, letterSpacing: '.3em',
                  textAlign: 'center', outline: 'none',
                }}
              />
              <button onClick={go} disabled={loading} style={{
                padding: '14px 20px', borderRadius: 12, border: 'none',
                background: C.pink, color: C.wine, fontWeight: 700, fontSize: 14,
                cursor: loading ? 'wait' : 'pointer', opacity: loading ? .7 : 1,
              }}>{loading ? '...' : '→'}</button>
            </div>
            {err && <div style={{ color: '#E8837C', fontSize: 12, marginTop: 8 }}>{err}</div>}
          </div>
        )}
      </div>
    </div>
  )
}
