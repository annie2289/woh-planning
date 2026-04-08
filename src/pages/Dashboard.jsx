import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../components/AuthContext'
import { Header, BottomNav, Pill, Toggle, ImageUpload } from '../components/UI'
import { C, STAGES, FACTORIES, SPONSORS, DROPS, inputStyle, sectionLabel, daysLeft, stageOf, fDate } from '../lib/tokens'
import * as db from '../lib/db'

const TABS = [
  { id: 'samples', label: 'Samples', emoji: '👗' },
  { id: 'deadlines', label: 'Due', emoji: '📅' },
  { id: 'phases', label: 'Phases', emoji: '◉' },
  { id: 'show', label: 'Show', emoji: '✦' },
  { id: 'activity', label: 'Log', emoji: '↻' },
  { id: 'settings', label: 'Settings', emoji: '⚙' },
]

export default function Dashboard() {
  const { user, logout } = useAuth()
  const [tab, setTab] = useState('samples')
  const [looks, setLooks] = useState([])
  const [phases, setPhases] = useState([])
  const [activity, setActivity] = useState([])
  const [loading, setLoading] = useState(true)
  const [openLook, setOpenLook] = useState(null)

  // Load all data
  const refresh = useCallback(async () => {
    const [l, p, a] = await Promise.all([
      db.getLooks(),
      db.getPhases(),
      db.getActivity(),
    ])
    setLooks(l)
    setPhases(p)
    setActivity(a)
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
    // Realtime subscriptions
    const sub1 = db.subscribeTo('looks', () => db.getLooks().then(setLooks))
    const sub2 = db.subscribeTo('tasks', () => db.getPhases().then(setPhases))
    const sub3 = db.subscribeTo('activity_log', () => db.getActivity().then(setActivity))
    return () => { sub1.unsubscribe(); sub2.unsubscribe(); sub3.unsubscribe() }
  }, [refresh])

  if (loading) return (
    <div style={{ minHeight: '100vh', background: C.ivory, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 20, color: C.rose }}>Loading dashboard...</div>
    </div>
  )

  // Stats
  const totalTasks = phases.reduce((a, p) => a + (p.tasks?.length || 0), 0)
  const doneTasks = phases.reduce((a, p) => a + (p.tasks?.filter(t => t.done).length || 0), 0)
  const pct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0
  const flagged = looks.filter(l => l.flag).length
  const overdue = looks.filter(l => l.due_date && daysLeft(l.due_date) < 0).length
  const cleared = looks.filter(l => ['approved', 'bulk', 'shipped', 'received'].includes(l.status)).length

  // Look detail overlay
  if (openLook) {
    return <LookDetailPage
      lookId={openLook}
      user={user}
      onClose={() => { setOpenLook(null); refresh() }}
    />
  }

  return (
    <div style={{ minHeight: '100vh', background: C.ivory, paddingBottom: 80 }}>
      <Header
        title="Planning HQ"
        user={user}
        onLogout={logout}
        stats={{ pct, flagged, overdue }}
      />

      <div style={{ padding: '16px 16px 0' }}>
        {tab === 'samples' && (
          <SamplesTab looks={looks} onOpen={setOpenLook} cleared={cleared} />
        )}
        {tab === 'deadlines' && <DeadlinesTab looks={looks} />}
        {tab === 'phases' && <PhasesTab phases={phases} user={user} onRefresh={refresh} />}
        {tab === 'show' && <ShowTab />}
        {tab === 'activity' && <ActivityTab activity={activity} looks={looks} />}
        {tab === 'settings' && <SettingsTab user={user} />}
      </div>

      <BottomNav
        tabs={TABS}
        active={tab}
        onChange={setTab}
        badges={{ deadlines: overdue }}
      />
    </div>
  )
}

/* ═══════════════════ SAMPLES TAB ═══════════════════ */
function SamplesTab({ looks, onOpen, cleared }) {
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('number')
  const counts = STAGES.map(s => ({ ...s, cnt: looks.filter(l => l.status === s.id).length }))
  const flagged = looks.filter(l => l.flag).length

  let vis = filter === 'all' ? [...looks] : filter === 'flagged' ? looks.filter(l => l.flag) : looks.filter(l => l.status === filter)
  if (sort === 'due') vis.sort((a, b) => (a.due_date || 'z').localeCompare(b.due_date || 'z'))
  if (sort === 'status') vis.sort((a, b) => STAGES.findIndex(s => s.id === a.status) - STAGES.findIndex(s => s.id === b.status))
  if (sort === 'flagged') vis.sort((a, b) => (b.flag ? 1 : 0) - (a.flag ? 1 : 0))

  return (
    <div>
      <div style={{ background: C.wine, borderRadius: 16, padding: 20, marginBottom: 16, color: C.ivory }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 22 }}>Samples</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: C.pink }}>{cleared}/{looks.length} cleared</div>
        </div>
        <div style={{ display: 'flex', gap: 2, marginTop: 14, height: 28 }}>
          {counts.map(s => s.cnt === 0 ? null : (
            <div key={s.id} style={{
              width: `${(s.cnt / looks.length) * 100}%`, background: s.color, borderRadius: 6,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 10, fontWeight: 700, color: C.white, minWidth: 20,
            }}>{s.cnt}</div>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 14 }}>
          <Pill on={filter === 'all'} color={C.pink} onClick={() => setFilter('all')}>All ({looks.length})</Pill>
          {flagged > 0 && <Pill on={filter === 'flagged'} color={C.red} onClick={() => setFilter('flagged')}>🚩 {flagged}</Pill>}
          {counts.filter(s => s.cnt > 0).map(s => (
            <Pill key={s.id} on={filter === s.id} color={s.color} onClick={() => setFilter(s.id)}>{s.short} {s.cnt}</Pill>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
          <span style={{ fontSize: 10, color: C.ivory + '50', alignSelf: 'center' }}>Sort:</span>
          {['number', 'due', 'status', 'flagged'].map(s => (
            <button key={s} onClick={() => setSort(s)} style={{
              padding: '3px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: sort === s ? C.ivory + '25' : 'transparent',
              color: sort === s ? C.ivory : C.ivory + '50', fontSize: 10, fontWeight: 600,
            }}>{s === 'number' ? '#' : s.charAt(0).toUpperCase() + s.slice(1)}</button>
          ))}
        </div>
      </div>

      {vis.map(look => {
        const st = stageOf(look.status)
        const due = daysLeft(look.due_date)
        return (
          <div key={look.id} onClick={() => onOpen(look.id)} className="fade-in" style={{
            background: C.white, borderRadius: 14, padding: '12px 14px', marginBottom: 8,
            border: look.flag ? `2px solid ${C.red}30` : `1px solid ${C.sand}25`,
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12,
          }}>
            {look.image_url
              ? <div style={{ width: 48, height: 48, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}><img src={look.image_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
              : <div style={{ width: 48, height: 48, borderRadius: 10, background: st.color + '12', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Instrument Serif',serif", fontSize: 18, color: st.color, flexShrink: 0 }}>{String(look.num).padStart(2, '0')}</div>}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {look.flag && <span>🚩</span>}
                <span style={{ fontSize: 14, fontWeight: 600, color: C.wine, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {look.name || `Look ${String(look.num).padStart(2, '0')}`}
                </span>
              </div>
              <div style={{ fontSize: 11, color: C.sand }}>
                {[look.manufacturer, look.fabric].filter(Boolean).join(' · ') || 'Tap to edit'}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
              <div style={{ padding: '4px 10px', borderRadius: 10, background: st.color + '18', fontSize: 11, fontWeight: 600, color: st.color }}>{st.short}</div>
              {due !== null && <span style={{ fontSize: 10, fontWeight: 600, color: due < 0 ? C.red : due <= 7 ? C.amber : C.green }}>
                {due < 0 ? `${Math.abs(due)}d late` : due === 0 ? 'Today' : `${due}d`}
              </span>}
            </div>
            <span style={{ color: C.sand, fontSize: 16 }}>›</span>
          </div>
        )
      })}
    </div>
  )
}

/* ═══════════════════ LOOK DETAIL ═══════════════════ */
function LookDetailPage({ lookId, user, onClose }) {
  const [look, setLook] = useState(null)
  const [samples, setSamples] = useState([])
  const [comments, setComments] = useState([])
  const [cmt, setCmt] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function load() {
      const [looks, samps, cmts] = await Promise.all([
        db.getLooks(),
        db.getSampleRounds(lookId),
        db.getComments(lookId),
      ])
      setLook(looks.find(l => l.id === lookId))
      setSamples(samps)
      setComments(cmts)
    }
    load()
    // Realtime for comments
    const sub = db.subscribeTo('comments', () => db.getComments(lookId).then(setComments))
    return () => sub.unsubscribe()
  }, [lookId])

  if (!look) return <div style={{ minHeight: '100vh', background: C.ivory, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 20, color: C.rose }}>Loading...</div>
  </div>

  const u = (field, value) => setLook(prev => ({ ...prev, [field]: value }))

  async function save() {
    setSaving(true)
    const { id, created_at, ...rest } = look
    await db.updateLook(id, { ...rest, updated_by: user.id })
    await db.logActivity('look_update', user.id, user.name, {
      lookId: id,
      description: `updated Look ${String(look.num).padStart(2, '0')}${look.name ? ` (${look.name})` : ''}`,
    })
    setSaving(false)
    onClose()
  }

  async function postComment() {
    if (!cmt.trim()) return
    await db.addComment(lookId, user.id, user.name, cmt.trim())
    await db.logActivity('comment', user.id, user.name, {
      lookId,
      description: `commented on Look ${String(look.num).padStart(2, '0')}`,
    })
    setCmt('')
    setComments(await db.getComments(lookId))
  }

  async function handleImageUpload(file) {
    const path = `looks/${lookId}/${Date.now()}_${file.name}`
    const { url } = await db.uploadImage(file, path)
    if (url) u('image_url', url)
  }

  async function handleSampleImage(sampleId, file) {
    const path = `samples/${sampleId}/${Date.now()}_${file.name}`
    const { url } = await db.uploadImage(file, path)
    if (url) {
      await db.upsertSampleRound({ id: sampleId, image_url: url })
      setSamples(await db.getSampleRounds(lookId))
    }
  }

  async function handleSampleUpdate(sampleId, field, value) {
    await db.upsertSampleRound({ id: sampleId, [field]: value })
    setSamples(await db.getSampleRounds(lookId))
  }

  async function addRound() {
    await db.addSampleRound(lookId, samples.length + 1)
    setSamples(await db.getSampleRounds(lookId))
  }

  const total = (parseFloat(look.cost_fabric) || 0) + (parseFloat(look.cost_manufacturing) || 0) + (parseFloat(look.cost_other) || 0)

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, background: C.ivory, overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
      <div style={{ position: 'sticky', top: 0, zIndex: 10, background: C.ivory, padding: '14px 16px', display: 'flex', justifyContent: 'space-between', borderBottom: `1px solid ${C.sand}30` }}>
        <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 14, color: C.wine, fontWeight: 600, cursor: 'pointer' }}>← Back</button>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => u('flag', !look.flag)} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: look.flag ? C.red + '20' : C.sand + '15', color: look.flag ? C.red : C.sand, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
            {look.flag ? '🚩 Flagged' : 'Flag'}
          </button>
          <button onClick={save} disabled={saving} style={{ padding: '8px 20px', borderRadius: 10, border: 'none', background: C.wine, color: C.ivory, fontSize: 13, fontWeight: 600, cursor: 'pointer', opacity: saving ? .6 : 1 }}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      <div style={{ padding: '16px 16px 100px' }}>
        {/* Hero */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 8 }}>
          <ImageUpload src={look.image_url} onFile={handleImageUpload} sz={100} label="Photo" />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 32, color: C.wine }}>Look {String(look.num).padStart(2, '0')}</div>
            <input placeholder="Look name" value={look.name || ''} onChange={e => u('name', e.target.value)} style={{ ...inputStyle, fontSize: 15, fontWeight: 600, marginTop: 8 }} />
          </div>
        </div>

        {/* Due */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8 }}>
          <span style={{ fontSize: 11, color: C.sand, fontWeight: 600 }}>DUE</span>
          <input type="date" value={look.due_date || ''} onChange={e => u('due_date', e.target.value)} style={{ ...inputStyle, width: 'auto', padding: '6px 10px', fontSize: 12 }} />
          {look.due_date && (() => {
            const d = daysLeft(look.due_date)
            if (d === null) return null
            const col = d < 0 ? C.red : d <= 7 ? C.amber : C.green
            return <span style={{ fontSize: 12, fontWeight: 700, color: col }}>{d < 0 ? `${Math.abs(d)}d overdue` : d === 0 ? 'Today' : `${d}d left`}</span>
          })()}
        </div>

        {/* Status */}
        <div style={sectionLabel}>Status</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {STAGES.map(s => <Pill key={s.id} on={look.status === s.id} color={s.color} onClick={() => u('status', s.id)}>{s.label}</Pill>)}
        </div>

        {/* Details */}
        <div style={sectionLabel}>Details</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div>
            <div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Manufacturer</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {FACTORIES.map(fc => <Pill key={fc} on={look.manufacturer === fc} color={C.wine} onClick={() => u('manufacturer', fc)}>{fc}</Pill>)}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Colorway</div><input value={look.colorway || ''} onChange={e => u('colorway', e.target.value)} placeholder="e.g., Moss" style={inputStyle} /></div>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Fabric</div><input value={look.fabric || ''} onChange={e => u('fabric', e.target.value)} placeholder="e.g., Linen" style={inputStyle} /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Size Run</div><input value={look.size_run || ''} onChange={e => u('size_run', e.target.value)} placeholder="XS — XL" style={inputStyle} /></div>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Tech Pack</div><input type="date" value={look.tech_pack_date || ''} onChange={e => u('tech_pack_date', e.target.value)} style={inputStyle} /></div>
          </div>
          <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Fit Notes</div><textarea value={look.fit_notes || ''} onChange={e => u('fit_notes', e.target.value)} rows={2} placeholder="Construction, grading..." style={{ ...inputStyle, resize: 'vertical' }} /></div>
          <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Measurements</div><textarea value={look.measurement_notes || ''} onChange={e => u('measurement_notes', e.target.value)} rows={2} style={{ ...inputStyle, resize: 'vertical' }} /></div>
        </div>

        {/* Cost */}
        <div style={sectionLabel}>Cost Tracking</div>
        <div style={{ background: C.white, borderRadius: 12, padding: 14, border: `1px solid ${C.sand}25` }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Fabric</div><input value={look.cost_fabric || ''} onChange={e => u('cost_fabric', e.target.value)} placeholder="$" style={{ ...inputStyle, padding: '8px 10px' }} /></div>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Mfg</div><input value={look.cost_manufacturing || ''} onChange={e => u('cost_manufacturing', e.target.value)} placeholder="$" style={{ ...inputStyle, padding: '8px 10px' }} /></div>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Other</div><input value={look.cost_other || ''} onChange={e => u('cost_other', e.target.value)} placeholder="$" style={{ ...inputStyle, padding: '8px 10px' }} /></div>
          </div>
          {total > 0 && <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${C.sand}20`, display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: C.wine }}>Total/unit</span>
            <span style={{ fontSize: 16, fontWeight: 700, color: C.wine }}>${total.toFixed(2)}</span>
          </div>}
        </div>

        {/* Sample Rounds */}
        <div style={{ ...sectionLabel, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Sample Rounds</span>
          <button onClick={addRound} style={{ background: C.pink + '20', border: 'none', borderRadius: 8, padding: '4px 10px', fontSize: 11, color: C.wine, fontWeight: 600, cursor: 'pointer' }}>+ Round</button>
        </div>
        {samples.map(s => (
          <div key={s.id} style={{ background: C.white, borderRadius: 12, padding: 14, marginBottom: 8, border: s.approved ? `2px solid ${C.green}` : `1px solid ${C.sand}25` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 17, color: C.wine }}>Round {s.round_number}</div>
              <button onClick={() => handleSampleUpdate(s.id, 'approved', !s.approved)} style={{ padding: '5px 14px', borderRadius: 10, border: 'none', cursor: 'pointer', background: s.approved ? C.green : C.green + '15', color: s.approved ? C.white : C.green, fontSize: 11, fontWeight: 700 }}>
                {s.approved ? '✓ Approved' : 'Approve'}
              </button>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <ImageUpload src={s.image_url} onFile={(file) => handleSampleImage(s.id, file)} sz={70} label="Sample" />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 2 }}>Received</div><input type="date" value={s.received_date || ''} onChange={e => handleSampleUpdate(s.id, 'received_date', e.target.value)} style={{ ...inputStyle, padding: '6px 10px', fontSize: 12 }} /></div>
                <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 2 }}>Notes</div><input value={s.notes || ''} onChange={e => handleSampleUpdate(s.id, 'notes', e.target.value)} placeholder="Fit, color..." style={{ ...inputStyle, padding: '6px 10px', fontSize: 12 }} /></div>
              </div>
            </div>
          </div>
        ))}

        {/* Bulk */}
        <div style={sectionLabel}>Bulk Production</div>
        <div style={{ background: C.white, borderRadius: 12, padding: 14, border: `1px solid ${C.sand}25`, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Qty</div><input value={look.bulk_qty || ''} onChange={e => u('bulk_qty', e.target.value)} placeholder="150" style={inputStyle} /></div>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Start</div><input type="date" value={look.bulk_start_date || ''} onChange={e => u('bulk_start_date', e.target.value)} style={inputStyle} /></div>
          </div>
          <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Est. Complete</div><input type="date" value={look.bulk_est_complete || ''} onChange={e => u('bulk_est_complete', e.target.value)} style={inputStyle} /></div>
        </div>

        {/* Shipping */}
        <div style={sectionLabel}>Shipping</div>
        <div style={{ background: C.white, borderRadius: 12, padding: 14, border: `1px solid ${C.sand}25`, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {['Air', 'Sea', 'Ground'].map(m => <Pill key={m} on={look.ship_method === m} color={C.blue} onClick={() => u('ship_method', m)}>{m}</Pill>)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Tracking</div><input value={look.tracking_number || ''} onChange={e => u('tracking_number', e.target.value)} style={inputStyle} /></div>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Received</div><input type="date" value={look.received_date || ''} onChange={e => u('received_date', e.target.value)} style={inputStyle} /></div>
          </div>
        </div>

        {/* Notes */}
        <div style={sectionLabel}>Notes</div>
        <textarea value={look.notes || ''} onChange={e => u('notes', e.target.value)} rows={3} placeholder="Anything else..." style={{ ...inputStyle, resize: 'vertical' }} />

        {/* Comments */}
        <div style={{ ...sectionLabel, marginTop: 20 }}>Comments ({comments.length})</div>
        <div style={{ background: C.white, borderRadius: 14, padding: 14, border: `1px solid ${C.sand}25` }}>
          {comments.length === 0 && <div style={{ fontSize: 12, color: C.sand, textAlign: 'center', padding: 12 }}>No comments yet</div>}
          {comments.map(c => (
            <div key={c.id} style={{ padding: '10px 0', borderBottom: `1px solid ${C.sand}15` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: C.wine }}>{c.author_name}</span>
                <span style={{ fontSize: 10, color: C.sand }}>{new Date(c.created_at).toLocaleDateString()}</span>
              </div>
              <div style={{ fontSize: 13, color: C.wine, marginTop: 4 }}>{c.body}</div>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 8, marginTop: 10, borderTop: `1px solid ${C.sand}15`, paddingTop: 10 }}>
            <input value={cmt} onChange={e => setCmt(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') postComment() }} placeholder={`Comment as ${user.name}...`} style={{ ...inputStyle, flex: 1, padding: '8px 12px' }} />
            <button onClick={postComment} style={{ padding: '8px 16px', borderRadius: 10, border: 'none', background: C.wine, color: C.ivory, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Post</button>
          </div>
        </div>

        <button onClick={save} disabled={saving} style={{ width: '100%', padding: 14, borderRadius: 12, border: 'none', background: C.wine, color: C.ivory, fontSize: 14, fontWeight: 600, cursor: 'pointer', marginTop: 16, opacity: saving ? .6 : 1 }}>
          {saving ? 'Saving...' : 'Save Look'}
        </button>
      </div>
    </div>
  )
}

/* ═══════════════════ DEADLINES TAB ═══════════════════ */
function DeadlinesTab({ looks }) {
  const withDue = looks.filter(l => l.due_date).sort((a, b) => a.due_date.localeCompare(b.due_date))
  const ov = withDue.filter(l => daysLeft(l.due_date) < 0)
  const tw = withDue.filter(l => { const d = daysLeft(l.due_date); return d >= 0 && d <= 7 })
  const la = withDue.filter(l => daysLeft(l.due_date) > 7)
  const nd = looks.filter(l => !l.due_date)

  const Sec = ({ title, items, color }) => items.length === 0 ? null : (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color, letterSpacing: '.05em', marginBottom: 8, textTransform: 'uppercase' }}>{title} ({items.length})</div>
      {items.map(l => (
        <div key={l.id} style={{ background: C.white, borderRadius: 10, padding: '10px 14px', marginBottom: 6, border: `1px solid ${C.sand}20`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: C.wine }}>{l.name || `Look ${String(l.num).padStart(2, '0')}`}</div>
            <div style={{ fontSize: 11, color: C.sand }}>{fDate(l.due_date)}</div>
          </div>
          <div style={{ padding: '3px 8px', borderRadius: 8, background: stageOf(l.status).color + '18', fontSize: 10, fontWeight: 600, color: stageOf(l.status).color }}>{stageOf(l.status).short}</div>
        </div>
      ))}
    </div>
  )

  return (
    <div>
      <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 22, color: C.wine, marginBottom: 16 }}>Deadlines</div>
      <Sec title="Overdue" items={ov} color={C.red} />
      <Sec title="This Week" items={tw} color={C.amber} />
      <Sec title="Upcoming" items={la} color={C.green} />
      {nd.length > 0 && <div style={{ fontSize: 12, color: C.sand, marginTop: 8 }}>{nd.length} looks have no due date</div>}
      {withDue.length === 0 && <div style={{ background: C.white, borderRadius: 14, padding: 32, textAlign: 'center', border: `1px solid ${C.sand}30` }}>
        <div style={{ fontSize: 28, marginBottom: 8 }}>📅</div>
        <div style={{ fontSize: 13, color: C.rose }}>No due dates set yet.</div>
      </div>}
    </div>
  )
}

/* ═══════════════════ PHASES TAB ═══════════════════ */
function PhasesTab({ phases, user, onRefresh }) {
  async function handleToggle(taskId, currentDone) {
    await db.toggleTask(taskId, !currentDone, user.id)
    await db.logActivity('task_toggle', user.id, user.name, { taskId, description: 'toggled a milestone' })
    onRefresh()
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {phases.map((ph, pi) => (
        <PhaseBlock key={ph.id} phase={ph} first={pi === 0} onToggle={handleToggle} />
      ))}
    </div>
  )
}

function PhaseBlock({ phase, first, onToggle }) {
  const [open, setOpen] = useState(false)
  const tasks = phase.tasks || []
  const done = tasks.filter(t => t.done).length
  const pc = tasks.length ? Math.round((done / tasks.length) * 100) : 0

  return (
    <div onClick={() => setOpen(!open)} style={{
      background: C.white, borderRadius: 16, padding: '20px 18px', cursor: 'pointer',
      border: first ? `2px solid ${phase.color}` : `1px solid ${C.sand}30`,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 26, color: C.wine }}>{phase.name}</div>
          <div style={{ fontSize: 12, color: C.rose }}>{phase.period}</div>
        </div>
        <div style={{ fontSize: 20, fontWeight: 700, color: phase.color }}>{pc}%</div>
      </div>
      <div style={{ height: 5, background: C.sand + '30', borderRadius: 3, marginTop: 12, overflow: 'hidden' }}>
        <div style={{ width: `${pc}%`, height: '100%', background: phase.color, borderRadius: 3, transition: 'width 0.5s' }} />
      </div>
      {open && (
        <div style={{ marginTop: 14 }} onClick={e => e.stopPropagation()}>
          {tasks.map((task, ti) => (
            <div key={task.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0', borderTop: ti === 0 ? `1px solid ${C.sand}20` : 'none' }}>
              <button onClick={() => onToggle(task.id, task.done)} style={{
                width: 20, height: 20, borderRadius: 5, flexShrink: 0, marginTop: 1, padding: 0,
                border: task.done ? 'none' : `2px solid ${C.sand}`,
                background: task.done ? phase.color : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              }}>
                {task.done && <svg width="11" height="9" viewBox="0 0 11 9" fill="none"><path d="M1 4L4 7L10 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </button>
              <span style={{ fontSize: 13, color: task.done ? C.rose : C.wine, textDecoration: task.done ? 'line-through' : 'none', lineHeight: 1.4 }}>
                {task.star ? '⭐ ' : ''}{task.flag ? '🚩 ' : ''}{task.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ═══════════════════ SHOW TAB ═══════════════════ */
function ShowTab() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ background: C.wine, borderRadius: 16, padding: 22, color: C.ivory }}>
        <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 24, marginBottom: 14 }}>The Runway</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {[{ l: 'Date', v: 'August 2026' }, { l: 'Looks', v: '30 — 35' }, { l: 'Guests', v: '250 — 500' }, { l: 'Venue', v: 'TBD' }].map((x, i) => (
            <div key={i}>
              <div style={{ fontSize: 10, letterSpacing: '.1em', color: C.pink, textTransform: 'uppercase', marginBottom: 2 }}>{x.l}</div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>{x.v}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 16, borderTop: `1px solid ${C.ivory}20`, paddingTop: 12 }}>
          {['Live shoppable stream', '"Still Here" fashion film opens show', 'Anifa walks final look'].map((f, i) => (
            <div key={i} style={{ fontSize: 13, color: C.ivory + '85', padding: '4px 0', display: 'flex', gap: 8 }}>
              <span style={{ color: C.pink }}>✦</span>{f}
            </div>
          ))}
        </div>
      </div>
      <div>
        <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 20, color: C.wine, marginBottom: 10 }}>Sponsorship Tiers</div>
        {SPONSORS.map((s, i) => (
          <div key={i} style={{ background: C.white, borderRadius: 10, padding: '14px 16px', marginBottom: 6, display: 'flex', justifyContent: 'space-between', borderLeft: `4px solid ${s.color}` }}>
            <span style={{ fontFamily: "'Instrument Serif',serif", fontSize: 15, color: C.wine }}>{s.name}</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: C.wine }}>{s.amount}</span>
          </div>
        ))}
      </div>
      <div>
        <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 20, color: C.wine, marginBottom: 10 }}>Post-Show Drops</div>
        {DROPS.map((d, i) => (
          <div key={i} style={{ background: C.white, borderRadius: 12, padding: 16, marginBottom: 8, border: `1px solid ${C.sand}25` }}>
            <div style={{ fontSize: 10, letterSpacing: '.1em', color: C.rose, textTransform: 'uppercase', fontWeight: 600 }}>{d.date}</div>
            <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 17, color: C.wine, marginTop: 2 }}>{d.name}</div>
            {d.note && <div style={{ fontSize: 11, color: C.sand, marginTop: 2, fontStyle: 'italic' }}>{d.note}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ═══════════════════ ACTIVITY TAB ═══════════════════ */
function ActivityTab({ activity, looks }) {
  return (
    <div>
      <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 22, color: C.wine, marginBottom: 16 }}>Activity</div>
      {activity.length === 0 && (
        <div style={{ background: C.white, borderRadius: 14, padding: 32, textAlign: 'center', border: `1px solid ${C.sand}30` }}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>🤫</div>
          <div style={{ fontSize: 13, color: C.rose }}>No activity yet.</div>
        </div>
      )}
      {activity.map(a => (
        <div key={a.id} style={{ background: C.white, borderRadius: 10, padding: '12px 14px', marginBottom: 6, border: `1px solid ${C.sand}20`, display: 'flex', gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: C.pink + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: C.wine, flexShrink: 0 }}>
            {(a.actor_name || '?')[0]}
          </div>
          <div>
            <div style={{ fontSize: 13, color: C.wine }}>
              <b>{a.actor_name}</b> {a.description || a.action_type}
            </div>
            <div style={{ fontSize: 11, color: C.sand, marginTop: 2 }}>
              {new Date(a.created_at).toLocaleDateString()} · {new Date(a.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ═══════════════════ SETTINGS TAB ═══════════════════ */
function SettingsTab({ user }) {
  const [sTab, setSTab] = useState('profile')
  const [me, setMe] = useState(user)
  const [pinForm, setPinForm] = useState({ old: '', n1: '', n2: '' })
  const [pinMsg, setPinMsg] = useState('')
  const [saved, setSaved] = useState(false)

  async function saveProfile() {
    await db.updateTeamMember(me.id, { name: me.name, email: me.email, slack_handle: me.slack_handle })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function changePin() {
    if (pinForm.old !== me.pin) { setPinMsg('Current PIN is wrong.'); return }
    if (pinForm.n1.length !== 4) { setPinMsg('New PIN must be 4 digits.'); return }
    if (pinForm.n1 !== pinForm.n2) { setPinMsg("PINs don't match."); return }
    await db.updateTeamMember(me.id, { pin: pinForm.n1 })
    setMe(prev => ({ ...prev, pin: pinForm.n1 }))
    setPinMsg('✓ PIN updated!')
    setPinForm({ old: '', n1: '', n2: '' })
  }

  return (
    <div>
      <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: 22, color: C.wine, marginBottom: 4 }}>Settings</div>
      <div style={{ fontSize: 12, color: C.rose, marginBottom: 16 }}>Signed in as {me.name} · {me.title || ''}</div>

      <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
        {['profile', 'security'].map(t => (
          <button key={t} onClick={() => setSTab(t)} style={{
            padding: '8px 16px', borderRadius: 10, border: 'none', cursor: 'pointer',
            background: sTab === t ? C.wine : 'transparent',
            color: sTab === t ? C.ivory : C.wine,
            fontSize: 13, fontWeight: sTab === t ? 600 : 500,
          }}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
        ))}
      </div>

      {sTab === 'profile' && (
        <div>
          <div style={{ background: C.white, borderRadius: 14, padding: 18, border: `1px solid ${C.sand}30`, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Display Name</div><input value={me.name} onChange={e => setMe(p => ({ ...p, name: e.target.value }))} style={inputStyle} /></div>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Email</div><input value={me.email || ''} onChange={e => setMe(p => ({ ...p, email: e.target.value }))} placeholder="your@email.com" style={inputStyle} /></div>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Slack Handle</div><input value={me.slack_handle || ''} onChange={e => setMe(p => ({ ...p, slack_handle: e.target.value }))} placeholder="@handle" style={inputStyle} /></div>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Role</div><div style={{ padding: '10px 14px', borderRadius: 10, background: C.sand + '15', fontSize: 13, color: C.rose }}>{me.role === 'admin' ? 'Admin — full access' : 'Editor — can edit'}</div></div>
          </div>
          <button onClick={saveProfile} style={{ width: '100%', padding: 14, borderRadius: 12, border: 'none', background: saved ? C.green : C.wine, color: C.ivory, fontSize: 14, fontWeight: 600, cursor: 'pointer', marginTop: 12, transition: 'background 0.3s' }}>
            {saved ? '✓ Saved' : 'Save Profile'}
          </button>
        </div>
      )}

      {sTab === 'security' && (
        <div>
          <div style={{ background: C.white, borderRadius: 14, padding: 18, border: `1px solid ${C.sand}30`, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: C.wine }}>Change PIN</div>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Current PIN</div><input type="password" maxLength={4} value={pinForm.old} onChange={e => setPinForm(p => ({ ...p, old: e.target.value.replace(/\D/g, '') }))} placeholder="····" style={{ ...inputStyle, letterSpacing: '.3em' }} /></div>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>New PIN</div><input type="password" maxLength={4} value={pinForm.n1} onChange={e => setPinForm(p => ({ ...p, n1: e.target.value.replace(/\D/g, '') }))} placeholder="····" style={{ ...inputStyle, letterSpacing: '.3em' }} /></div>
            <div><div style={{ fontSize: 11, color: C.sand, marginBottom: 3 }}>Confirm</div><input type="password" maxLength={4} value={pinForm.n2} onChange={e => setPinForm(p => ({ ...p, n2: e.target.value.replace(/\D/g, '') }))} placeholder="····" style={{ ...inputStyle, letterSpacing: '.3em' }} /></div>
            {pinMsg && <div style={{ fontSize: 12, color: pinMsg.startsWith('✓') ? C.green : C.red, fontWeight: 600 }}>{pinMsg}</div>}
          </div>
          <button onClick={changePin} style={{ width: '100%', padding: 14, borderRadius: 12, border: 'none', background: C.wine, color: C.ivory, fontSize: 14, fontWeight: 600, cursor: 'pointer', marginTop: 12 }}>Update PIN</button>
        </div>
      )}
    </div>
  )
}
