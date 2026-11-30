import * as profileRepository from '../repositories/profile.repository.js';

function pagination(query = {}) {
  const limitValue = Number.parseInt(query.limit, 10);
  const offsetValue = Number.parseInt(query.offset, 10);
  return {
    limit: Number.isFinite(limitValue) ? Math.min(100, Math.max(1, limitValue)) : 20,
    offset: Number.isFinite(offsetValue) ? Math.max(0, offsetValue) : 0,
  };
}

export async function getHistory(userId, query) {
  return profileRepository.findQuizHistory(userId, ...Object.values(pagination(query)));
}
