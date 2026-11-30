import supabase from '../config/supabase.js';

export async function findCollaboratorsByQuizId(quizId) {
  const { data, error } = await supabase
    .from('quiz_collaborators')
    .select(`
      user_id,
      invited_by,
      joined_at,
      users!user_id ( id, email, username, display_name, avatar_url )
    `)
    .eq('quiz_id', quizId)
    .order('joined_at', { ascending: true });

  if (error) throw error;
  return data;
}

export async function findCollaboratorByQuizAndUser(quizId, userId) {
  const { data, error } = await supabase
    .from('quiz_collaborators')
    .select('user_id, quiz_id, joined_at')
    .eq('quiz_id', quizId)
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function countCollaboratorsByQuizId(quizId) {
  const { count, error } = await supabase
    .from('quiz_collaborators')
    .select('user_id', { count: 'exact', head: true })
    .eq('quiz_id', quizId);

  if (error) throw error;
  return count;
}

export async function addCollaborator(quizId, userId, invitedBy) {
  const { data, error } = await supabase
    .from('quiz_collaborators')
    .insert({ quiz_id: quizId, user_id: userId, invited_by: invitedBy })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function removeCollaborator(quizId, userId, ownerId) {
  const { data, error } = await supabase.rpc('remove_quiz_collaborator', {
    p_quiz_id: quizId,
    p_user_id: userId,
    p_owner_id: ownerId,
  });

  if (error) throw error;
  return data;
}

export async function transferOwnership(quizId, currentOwnerId, newOwnerId) {
  const { error } = await supabase.rpc('transfer_quiz_ownership', {
    p_quiz_id: quizId,
    p_current_owner_id: currentOwnerId,
    p_new_owner_id: newOwnerId,
  });

  if (error) throw error;
}