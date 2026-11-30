import supabase from '../config/supabase.js';

export async function findGlobalLeaderboard(userId, limit = 25, offset = 0) {
  const { data, error } = await supabase.rpc('get_global_leaderboard', {
    p_user_id: userId,
    p_limit: limit,
    p_offset: offset,
  });

  if (error) throw error;
  return data ?? [];
}

export async function findPerformanceByUserId(userId) {
  const { data, error } = await supabase
    .from('performance_records')
    .select(`
      id,
      subject_id,
      total_answered,
      total_correct,
      total_incorrect,
      last_played_at,
      subjects ( name )
    `)
    .eq('user_id', userId)
    .order('total_answered', { ascending: false });

  if (error) throw error;
  return data;
}

export async function findPerformanceByUserAndSubject(userId, subjectId) {
  const { data, error } = await supabase
    .from('performance_records')
    .select('id, total_answered, total_correct, total_incorrect, last_played_at')
    .eq('user_id', userId)
    .eq('subject_id', subjectId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function upsertPerformanceRecord(userId, subjectId, correct, incorrect) {
  const existing = await findPerformanceByUserAndSubject(userId, subjectId);

  if (existing) {
    const { data, error } = await supabase
      .from('performance_records')
      .update({
        total_answered:  existing.total_answered  + correct + incorrect,
        total_correct:   existing.total_correct   + correct,
        total_incorrect: existing.total_incorrect + incorrect,
        last_played_at:  new Date().toISOString(),
      })
      .eq('user_id', userId)
      .eq('subject_id', subjectId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  const { data, error } = await supabase
    .from('performance_records')
    .insert({
      user_id:         userId,
      subject_id:      subjectId,
      total_answered:  correct + incorrect,
      total_correct:   correct,
      total_incorrect: incorrect,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function findAllPerformanceRecords() {
  const { data, error } = await supabase
    .from('performance_records')
    .select(`
      id,
      user_id,
      subject_id,
      total_answered,
      total_correct,
      total_incorrect,
      last_played_at,
      users    ( username, display_name ),
      subjects ( name )
    `)
    .order('total_answered', { ascending: false });

  if (error) throw error;
  return data;
}