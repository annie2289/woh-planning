export const C = {
  pink: '#FDCBD9',
  rose: '#C9A0A0',
  ivory: '#FAF7F2',
  wine: '#4A2C2A',
  sand: '#C8BEB5',
  terra: '#B5654A',
  white: '#FFFFFF',
  green: '#5E8C61',
  amber: '#D4A04A',
  red: '#C25B56',
  blue: '#5B7DB1',
  purple: '#7B68AE',
}

export const STAGES = [
  { id: 'not_started', label: 'Not Started', short: '—', color: C.sand },
  { id: 'tech_pack', label: 'Tech Pack', short: 'TP', color: C.rose },
  { id: 'first_sample', label: '1st Sample', short: 'S1', color: C.amber },
  { id: 'second_sample', label: '2nd Sample', short: 'S2', color: C.terra },
  { id: 'approved', label: 'Approved', short: '✓', color: C.green },
  { id: 'bulk', label: 'Bulk', short: 'BP', color: C.blue },
  { id: 'shipped', label: 'Shipped', short: 'SH', color: C.purple },
  { id: 'received', label: 'Received', short: 'RX', color: C.wine },
]

export const FACTORIES = ['Angie (US)', 'Kiki & Qun (CN)', 'India Mill', 'Other']

export const SPONSORS = [
  { name: 'The Handshake', amount: 'In-Kind', color: C.sand },
  { name: 'Friend of Hanifa', amount: '$15K', color: C.rose },
  { name: 'The Feature', amount: '$50K', color: C.terra },
  { name: 'Front Row', amount: '$100K', color: C.pink },
  { name: 'The Headliner', amount: '$150K', color: C.wine },
]

export const DROPS = [
  { date: 'Oct 1', name: 'Fall Collection', icon: '🍂' },
  { date: 'Nov 13', name: 'Hanifa Friday', note: 'Existing customers · max 30% off', icon: '🖤' },
  { date: 'Jan 18', name: 'First Drop 2027', icon: '✦' },
  { date: 'Feb 3', name: "Valentine's Day Drop", icon: '💕' },
]

export function daysLeft(ds) {
  if (!ds) return null
  return Math.ceil((new Date(ds + 'T00:00:00') - new Date()) / 86400000)
}

export function fDate(ds) {
  if (!ds) return ''
  try { return new Date(ds + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) }
  catch { return ds }
}

export function stageOf(id) {
  return STAGES.find(s => s.id === id) || STAGES[0]
}

// Shared input style
export const inputStyle = {
  width: '100%', padding: '10px 14px', borderRadius: 10,
  border: `1px solid ${C.sand}50`, fontSize: 13,
  fontFamily: "'DM Sans',sans-serif", outline: 'none',
  background: C.ivory, color: C.wine, boxSizing: 'border-box',
}

export const sectionLabel = {
  fontSize: 10, fontWeight: 700, letterSpacing: '.1em',
  color: C.rose, textTransform: 'uppercase', marginBottom: 6, marginTop: 14,
}
