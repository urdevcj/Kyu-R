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
      reason,
      status,
      created_at,
      users!reporter_id ( username, display_name )
    `)
    .eq('status', status)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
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
      reason,
      status,
      reviewed_by,
      reviewed_at,
      created_at,
      users!reporter_id ( username, display_name )
    `)
    .eq('id', reportId)
    .single();

  if (error) throw error;
  return data;
}

export async function updateReportStatus(reportId, status, reviewedBy) {
  const { data, error } = await supabase
    .from('reports')
    .update({
      status,
      reviewed_by: reviewedBy,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', reportId)
    .select()
    .single();

  if (error) throw error;
  return data;
}