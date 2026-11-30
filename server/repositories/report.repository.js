import supabase from '../config/supabase.js';

export async function createReport(report) {
  const { data, error } = await supabase
    .from('reports')
    .insert(report)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function findReportsByStatus(status) {
  const { data, error } = await supabase
    .from('reports')
    .select(`
      id,
      reporter_id,
      target_type,
      quiz_id,
      question_id,
      announcement_id,
      comment_id,
      reason,
      status,
      created_at,
      reporter:users!reports_reporter_id_fkey ( id, email, username, display_name, avatar_url ),
      quiz:quizzes!reports_quiz_id_fkey ( id, title ),\n      announcement:announcements!reports_announcement_id_fkey ( id, title ),\n      comment:announcement_comments!reports_comment_id_fkey ( id, body, user_id )
    `)
    .eq('status', status)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
}

export async function findExistingCommentReport(reporterId, commentId) {
  const { data, error } = await supabase
    .from('reports')
    .select('id')
    .eq('reporter_id', reporterId)
    .eq('comment_id', commentId)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function findExistingReport(reporterId, quizId, questionId) {
  let query = supabase
    .from('reports')
    .select('id')
    .eq('reporter_id', reporterId);

  if (questionId) {
    query = query.eq('question_id', questionId);
  } else {
    query = query.eq('quiz_id', quizId).is('question_id', null);
  }

  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function findReportsByReporterId(reporterId) {
  const { data, error } = await supabase
    .from('reports')
    .select('id, target_type, quiz_id, question_id, reason, status, created_at')
    .eq('reporter_id', reporterId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function findReportById(reportId) {
  const { data, error } = await supabase
    .from('reports')
    .select(`
      id,
      reporter_id,
      target_type,
      quiz_id,
      question_id,
      announcement_id,
      comment_id,
      reason,
      status,
      reviewed_by,
      reviewed_at,
      created_at,
      reporter:users!reports_reporter_id_fkey ( id, email, username, display_name, avatar_url ),
      quiz:quizzes!reports_quiz_id_fkey ( id, title ),
      announcement:announcements!reports_announcement_id_fkey ( id, title ),
      comment:announcement_comments!reports_comment_id_fkey ( id, body, user_id )
    `)
    .eq('id', reportId)
    .maybeSingle();

  if (error) throw error;
  return data ?? null;
}

export async function updateReportStatus(reportId, status, reviewedBy) {
  const { data, error } = await supabase
    .from('reports')
    .update({ status, reviewed_by: reviewedBy, reviewed_at: new Date().toISOString() })
    .eq('id', reportId)
    .eq('status', 'pending')
    .select('id')
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return findReportById(reportId);
}