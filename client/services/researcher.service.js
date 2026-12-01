import api from './api';

export async function getResearcherProfiles() {
  const data = await api.get('/researchers/admin');
  return data?.researchers ?? [];
}
export async function createResearcherProfile(payload) {
  const data = await api.post('/researchers/admin', payload);
  return data?.researcher;
}
export async function updateResearcherProfile(id, payload) {
  const data = await api.patch(`/researchers/admin/${encodeURIComponent(id)}`, payload);
  return data?.researcher;
}
export async function deleteResearcherProfile(id) {
  return api.delete(`/researchers/admin/${encodeURIComponent(id)}`);
}
export async function getPublicResearchers() {
  const data = await api.getPublic('/researchers/public');
  return data?.researchers ?? [];
}
export async function getPublicResearcher(slug) {
  const data = await api.getPublic(`/researchers/public/${encodeURIComponent(slug)}`);
  return data?.researcher ?? null;
}
