import api from './api';

function normalizeLanguage(language) {
  if (!language || typeof language !== 'object') return null;

  return {
    ...language,
    id: Number(language.id),
    name: typeof language.name === 'string' ? language.name.trim() : '',
    isActive: language.isActive ?? language.is_active ?? true,
  };
}

function normalizeLanguageList(response) {
  const languages = Array.isArray(response) ? response : response?.languages;
  if (!Array.isArray(languages)) return [];

  return languages
    .map(normalizeLanguage)
    .filter((language) => Number.isSafeInteger(language?.id) && language.id > 0 && language.name);
}

export async function getActiveLanguages() {
  return normalizeLanguageList(await api.get('/languages/active'));
}

export async function getAllLanguages() {
  return normalizeLanguageList(await api.get('/languages'));
}

export async function createLanguage(data) {
  const result = await api.post('/languages', {
    ...data,
    name: typeof data?.name === 'string' ? data.name.trim() : '',
  });
  return normalizeLanguage(result?.language ?? result);
}

export async function updateLanguage(languageId, data) {
  const result = await api.patch(`/languages/${languageId}`, data);
  return normalizeLanguage(result?.language ?? result);
}

export async function deactivateLanguage(languageId) {
  const result = await api.post(`/languages/${languageId}/deactivate`);
  return normalizeLanguage(result?.language ?? result);
}

export async function deleteLanguage(languageId) {
  return api.delete(`/languages/${languageId}`);
}
