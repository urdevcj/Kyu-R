import api from './api';

export async function getActiveLanguages() {
  const data = await api.get('/languages/active');
  return Array.isArray(data?.languages) ? data.languages : [];
}

export async function getAllLanguages() {
  return api.get('/languages');
}

export async function createLanguage(data) {
  return api.post('/languages', data);
}

export async function updateLanguage(languageId, data) {
  return api.patch(`/languages/${languageId}`, data);
}

export async function deactivateLanguage(languageId) {
  return api.post(`/languages/${languageId}/deactivate`);
}

export async function deleteLanguage(languageId) {
  return api.delete(`/languages/${languageId}`);
}