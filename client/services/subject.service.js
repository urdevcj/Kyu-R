import api from "./api";

export async function getActiveSubjects() {
  return api.get("/subjects/active");
}

export async function getAllSubjects() {
  return api.get("/subjects");
}

export async function createSubject(data) {
  return api.post("/subjects", data);
}

export async function updateSubject(subjectId, data) {
  return api.patch(`/subjects/${subjectId}`, data);
}

export async function deactivateSubject(subjectId) {
  return api.patch(`/subjects/${subjectId}/deactivate`);
}

export async function reactivateSubject(subjectId) {
  return api.patch(`/subjects/${subjectId}/reactivate`);
}

export async function toggleSubjectActive(subjectId, active) {
  if (active) return reactivateSubject(subjectId);
  return deactivateSubject(subjectId);
}
