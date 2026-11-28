import api from './api';

export async function getActiveSubjects() {
  return api.get('/subjects/active');
}

export async function getAllSubjects() {
  return api.get('/subjects');
}

export async function createSubject(data) {
  return api.post('/subjects', data);
}

export async function updateSubject(subjectId, data) {
  return api.patch(`/subjects/${subjectId}`, data);
}

export async function deactivateSubject(subjectId) {
  return api.post(`/subjects/${subjectId}/deactivate`);
}

export async function deleteSubject(subjectId) {
  return api.delete(`/subjects/${subjectId}`);
}