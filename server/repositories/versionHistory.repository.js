import supabase from '../config/supabase.js';

export async function findVersionsByQuizId(quizId) {
  const { data, error } = await supabase
    .from('quiz_versions')
    .select(`
      id,
      version_num,
      saved_by,
      saved_at,
      users!saved_by ( id, email, username, display_name, avatar_url )
    `)
    .eq('quiz_id', quizId)
    .order('version_num', { ascending: false });

  if (error) throw error;
  return data;
}

export async function findVersionById(quizId, versionId) {
  const { data, error } = await supabase
    .from('quiz_versions')
    .select('id, version_num, snapshot, saved_by, saved_at')
    .eq('quiz_id', quizId)
    .eq('id', versionId)
    .maybeSingle();

  if (error) throw error;
  return data ?? null;
}

export async function createVersion(quizId, savedBy) {
  const { data, error } = await supabase.rpc('save_quiz_version', {
    p_quiz_id: quizId,
    p_saved_by: savedBy,
  });

  if (error) throw error;
  return data;
}

export async function restoreVersionSnapshot(quizId, ownerId, snapshot) {
  const { error } = await supabase.rpc('restore_quiz_version', {
    p_quiz_id: quizId,
    p_owner_id: ownerId,
    p_snapshot: snapshot,
  });

  if (error) throw error;
}
