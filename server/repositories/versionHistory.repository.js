import supabase from '../config/supabase.js';
import { MAX_QUIZ_VERSIONS } from '../utils/constants.js';

export async function findVersionsByQuizId(quizId) {
  const { data, error } = await supabase
    .from('quiz_versions')
    .select(`
      id,
      version_num,
      saved_by,
      saved_at,
      users!saved_by ( username, display_name )
    `)
    .eq('quiz_id', quizId)
    .order('version_num', { ascending: false });

  if (error) throw error;
  return data;
}

export async function findVersionByNumber(quizId, versionNum) {
  const { data, error } = await supabase
    .from('quiz_versions')
    .select('id, version_num, snapshot, saved_by, saved_at')
    .eq('quiz_id', quizId)
    .eq('version_num', versionNum)
    .single();

  if (error) throw error;
  return data;
}

export async function createVersion(quizId, snapshot, savedBy) {
  const { data: latest, error: latestError } = await supabase
    .from('quiz_versions')
    .select('version_num')
    .eq('quiz_id', quizId)
    .order('version_num', { ascending: false })
    .limit(1)
    .single();

  if (latestError && latestError.code !== 'PGRST116') throw latestError;

  const nextVersionNum = latest ? latest.version_num + 1 : 1;

  const { data, error } = await supabase
    .from('quiz_versions')
    .insert({ quiz_id: quizId, version_num: nextVersionNum, snapshot, saved_by: savedBy })
    .select()
    .single();

  if (error) throw error;

  await pruneOldVersions(quizId);

  return data;
}

async function pruneOldVersions(quizId) {
  const { data, error } = await supabase
    .from('quiz_versions')
    .select('id')
    .eq('quiz_id', quizId)
    .order('version_num', { ascending: false });

  if (error) throw error;

  if (data.length <= MAX_QUIZ_VERSIONS) return;

  const idsToDelete = data.slice(MAX_QUIZ_VERSIONS).map(row => row.id);

  const { error: deleteError } = await supabase
    .from('quiz_versions')
    .delete()
    .in('id', idsToDelete);

  if (deleteError) throw deleteError;
}