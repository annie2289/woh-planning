import { supabase } from './supabase'

// ── Auth (PIN-based) ──
export async function loginWithPin(memberId, pin) {
  const { data, error } = await supabase
    .from('team_members')
    .select('*')
    .eq('id', memberId)
    .eq('pin', pin)
    .single()
  if (error || !data) return null
  return data
}

export async function getTeamMembers() {
  const { data } = await supabase
    .from('team_members')
    .select('id, name, title, role')
    .order('name')
  return data || []
}

export async function updateTeamMember(id, updates) {
  const { data, error } = await supabase
    .from('team_members')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  return { data, error }
}

// ── Looks ──
export async function getLooks() {
  const { data } = await supabase
    .from('looks')
    .select('*')
    .order('num')
  return data || []
}

export async function updateLook(id, updates) {
  const { data, error } = await supabase
    .from('looks')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  return { data, error }
}

// ── Sample Rounds ──
export async function getSampleRounds(lookId) {
  const { data } = await supabase
    .from('sample_rounds')
    .select('*')
    .eq('look_id', lookId)
    .order('round_number')
  return data || []
}

export async function upsertSampleRound(round) {
  const { data, error } = await supabase
    .from('sample_rounds')
    .upsert({ ...round, updated_at: new Date().toISOString() })
    .select()
    .single()
  return { data, error }
}

export async function addSampleRound(lookId, roundNumber) {
  const { data, error } = await supabase
    .from('sample_rounds')
    .insert({ look_id: lookId, round_number: roundNumber })
    .select()
    .single()
  return { data, error }
}

// ── Comments ──
export async function getComments(lookId) {
  const { data } = await supabase
    .from('comments')
    .select('*')
    .eq('look_id', lookId)
    .order('created_at', { ascending: true })
  return data || []
}

export async function addComment(lookId, authorId, authorName, body) {
  const { data, error } = await supabase
    .from('comments')
    .insert({ look_id: lookId, author_id: authorId, author_name: authorName, body })
    .select()
    .single()
  return { data, error }
}

// ── Phases & Tasks ──
export async function getPhases() {
  const { data } = await supabase
    .from('phases')
    .select('*, tasks(*)')
    .order('sort_order')
  // Sort tasks within each phase
  if (data) {
    data.forEach(p => {
      if (p.tasks) p.tasks.sort((a, b) => a.sort_order - b.sort_order)
    })
  }
  return data || []
}

export async function toggleTask(taskId, done, userId) {
  const { data, error } = await supabase
    .from('tasks')
    .update({ done, toggled_by: userId, toggled_at: new Date().toISOString() })
    .eq('id', taskId)
    .select()
    .single()
  return { data, error }
}

// ── Activity Log ──
export async function getActivity(limit = 30) {
  const { data } = await supabase
    .from('activity_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  return data || []
}

export async function logActivity(actionType, actorId, actorName, opts = {}) {
  await supabase
    .from('activity_log')
    .insert({
      action_type: actionType,
      actor_id: actorId,
      actor_name: actorName,
      look_id: opts.lookId || null,
      task_id: opts.taskId || null,
      description: opts.description || '',
    })
}

// ── Notification Prefs ──
export async function getNotifPrefs(memberId) {
  const { data } = await supabase
    .from('notification_prefs')
    .select('*')
    .eq('team_member_id', memberId)
    .single()
  return data
}

export async function saveNotifPrefs(memberId, prefs) {
  const { data, error } = await supabase
    .from('notification_prefs')
    .upsert({
      team_member_id: memberId,
      ...prefs,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single()
  return { data, error }
}

// ── Image Upload ──
export async function uploadImage(file, path) {
  const { data, error } = await supabase.storage
    .from('look-images')
    .upload(path, file, { upsert: true })
  if (error) return { url: null, error }
  const { data: urlData } = supabase.storage
    .from('look-images')
    .getPublicUrl(path)
  return { url: urlData.publicUrl, error: null }
}

// ── Realtime subscriptions ──
export function subscribeTo(table, callback) {
  return supabase
    .channel(`${table}-changes`)
    .on('postgres_changes', { event: '*', schema: 'public', table }, callback)
    .subscribe()
}
