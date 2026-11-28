import api from './api';

function normalizeSubject(subject) {
  if (!subject || typeof subject !== 'object') return null;
  return {
    ...subject,
    id: subject.id,
    name: typeof subject.name === 'string' ? subject.name.trim() : '',
    isActive: subject.isActive ?? subject.is_active ?? false,
  };
}

function normalizeSubjectList(data) {
  const subjects = Array.isArray(data) ? data : data?.subjects;
  if (!Array.isArray(subjects)) return [];
  return subjects.map(normalizeSubject).filter((subject) => subject && subject.id != null && subject.name);
}

export async function getActiveSubjects() {
  const data = await api.get('/subjects/active');
  return normalizeSubjectList(data);
}

export async function getAllSubjects() {
  const data = await api.get('/subjects');
  return normalizeSubjectList(data);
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
