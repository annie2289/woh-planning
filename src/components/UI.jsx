import { useRef } from 'react'
import { C } from '../lib/tokens'

export function Pill({ on, color, children, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: '5px 12px', borderRadius: 10, border: 'none', cursor: 'pointer',
      background: on ? color : color + '18', color: on ? C.white : color,
      fontSize: 11, fontWeight: 600, fontFamily: "'DM Sans',sans-serif",
      transition: 'all 0.15s ease',
    }}>{children}</button>
  )
}

export function Toggle({ on, onClick }) {
  return (
    <button onClick={onClick} style={{
      width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
      background: on ? C.green : C.sand, position: 'relative', padding: 0, flexShrink: 0,
      transition: 'background 0.2s ease',
    }}>
      <div style={{
        width: 18, height: 18, borderRadius: '50%', background: C.white,
        position: 'absolute', top: 3, left: on ? 23 : 3,
        transition: 'left 0.2s ease',
        boxShadow: '0 1px 3px rgba(0,0,0,.15)',
      }} />
    </button>
  )
}

export function ImageUpload({ src, onFile, size = 80, label = 'Add' }) {
  const ref = useRef()

  function handleFile(e) {
    const file = e.target.files?.[0]
    if (file) onFile(file)
  }

  return (
    <div onClick={() => ref.current?.click()} style={{
      width: size, height: size, borderRadius: 12, overflow: 'hidden', cursor: 'pointer',
      flexShrink: 0,
      background: src ? 'transparent' : C.pink + '15',
      border: src ? 'none' : `2px dashed ${C.pink}60`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {src
        ? <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 20, color: C.pink }}>+</div>
            <div style={{ fontSize: 9, color: C.rose }}>{label}</div>
          </div>}
      <input ref={ref} type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
    </div>
  )
}

export function DueTag({ dueDate, daysLeft: dl }) {
  if (dl === null) return null
  const color = dl < 0 ? C.red : dl <= 7 ? C.amber : C.green
  const text = dl < 0 ? `${Math.abs(dl)}d overdue` : dl === 0 ? 'Today' : `${dl}d left`
  return <span style={{ fontSize: 11, fontWeight: 700, color }}>{text}</span>
}

export function Header({ title, subtitle, user, onLogout, stats }) {
  return (
    <div style={{ background: C.wine, padding: '24px 18px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: '.2em', color: C.pink, textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>
            World of Hanifa
          </div>
          <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 28, color: C.ivory }}>
            {title}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: C.pink }}>{user.name}</div>
          <button onClick={onLogout} style={{
            marginTop: 4, padding: '3px 10px', borderRadius: 8,
            border: `1px solid ${C.ivory}30`, background: 'transparent',
            color: C.ivory + '60', fontSize: 10, cursor: 'pointer',
          }}>Log out</button>
        </div>
      </div>
      {stats && (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 10, color: C.ivory + '60' }}>OVERALL</span>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              {stats.overdue > 0 && <span style={{ fontSize: 10, fontWeight: 700, color: '#E8837C' }}>⚠ {stats.overdue} overdue</span>}
              {stats.flagged > 0 && <span style={{ fontSize: 10, fontWeight: 700, color: C.pink }}>🚩 {stats.flagged}</span>}
              <span style={{ fontSize: 14, fontWeight: 700, color: C.pink }}>{stats.pct}%</span>
            </div>
          </div>
          <div style={{ height: 4, background: C.ivory + '15', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ width: `${stats.pct}%`, height: '100%', background: `linear-gradient(90deg,${C.pink},${C.rose})`, borderRadius: 2, transition: 'width 0.8s ease' }} />
          </div>
        </div>
      )}
    </div>
  )
}

export function BottomNav({ tabs, active, onChange, badges = {} }) {
  return (
    <div style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, background: C.white,
      borderTop: `1px solid ${C.sand}30`, display: 'flex', justifyContent: 'space-around',
      padding: '8px 0 env(safe-area-inset-bottom, 12px)', zIndex: 100,
    }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)} style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
          background: 'none', border: 'none', cursor: 'pointer',
          padding: '4px 6px', minWidth: 44, position: 'relative',
        }}>
          <span style={{ fontSize: 15, opacity: active === t.id ? 1 : .35, transition: 'opacity 0.2s' }}>{t.emoji}</span>
          <span style={{ fontSize: 9, fontWeight: active === t.id ? 700 : 500, color: active === t.id ? C.wine : C.sand }}>{t.label}</span>
          {badges[t.id] > 0 && (
            <div style={{
              position: 'absolute', top: 0, right: 2, width: 14, height: 14,
              borderRadius: '50%', background: C.red, fontSize: 8, fontWeight: 700,
              color: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>{badges[t.id]}</div>
          )}
        </button>
      ))}
    </div>
  )
}
