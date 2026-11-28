import api from "./api";

export async function getActiveLanguages() {
  return api.get("/languages/active");
}

export async function getAllLanguages() {
  return api.get("/languages");
}

export async function createLanguage(data) {
  return api.post("/languages", data);
}

export async function updateLanguage(languageId, data) {
  return api.patch(`/languages/${languageId}`, data);
}

export async function deactivateLanguage(languageId) {
  return api.post(`/languages/${languageId}/deactivate`);
}

export async function reactivateLanguage(languageId) {
  return api.patch(`/languages/${languageId}/reactivate`);
}