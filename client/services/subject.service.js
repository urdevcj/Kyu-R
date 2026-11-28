import api from './api';

function normalizeSubject(subject) {
  if (!subject) return subject;
  return { ...subject, isActive: subject.isActive ?? subject.is_active ?? false };
}

export async function getActiveSubjects() {
  const data = await api.get('/subjects/active');
  return (data?.subjects ?? []).map(normalizeSubject);
}

export async function getAllSubjects() {
  const data = await api.get('/subjects');
  return (data?.subjects ?? []).map(normalizeSubject);
}

export async function createSubject(data) {
  const result = await api.post('/subjects', data);
  return normalizeSubject(result?.subject ?? result);
}

export async function updateSubject(subjectId, data) {
  const result = await api.patch(`/subjects/${subjectId}`, data);
  return normalizeSubject(result?.subject ?? result);
}

export async function deactivateSubject(subjectId) {
  const result = await api.post(`/subjects/${subjectId}/deactivate`);
  return normalizeSubject(result?.subject ?? result);
}

export async function reactivateSubject(subjectId) {
  return updateSubject(subjectId, { isActive: true });
}

export async function toggleSubjectActive(subjectId, isActive) {
  return updateSubject(subjectId, { isActive: Boolean(isActive) });
}

export async function deleteSubject(subjectId) {
  return api.delete(`/subjects/${subjectId}`);
}
