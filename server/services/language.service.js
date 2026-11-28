import * as languageRepository from '../repositories/language.repository.js';
import { AppError } from '../middleware/errorHandler.js';

function normalizeLanguageId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError('Invalid language ID.', 400);
  }
  return id;
}

function normalizeLanguageName(value) {
  const name = typeof value === 'string' ? value.trim() : '';
  if (name.length < 2 || name.length > 50) {
    throw new AppError('Language name must be between 2 and 50 characters.', 422);
  }
  return name;
}

function mapLanguageDatabaseError(error) {
  if (error?.code === '23505') {
    return new AppError('A language with this name already exists.', 409);
  }

  if (error?.code === '23503') {
    return new AppError('Your user profile could not be linked to this language. Refresh your account and try again.', 409);
  }

  if (error?.code === '42P01' || error?.code === 'PGRST205' || error?.code === 'PGRST204') {
    return new AppError('The languages database schema is missing or outdated. Apply database/schemas/languages.sql in Supabase, then redeploy the backend.', 503);
  }

  if (error?.code === '42501') {
    return new AppError('The backend does not have permission to create languages. Check the Supabase service-role configuration.', 503);
  }

  return error;
}

async function assertUniqueName(name, excludeId) {
  let languages;
  try {
    languages = await languageRepository.findAllLanguages();
  } catch (error) {
    throw mapLanguageDatabaseError(error);
  }
  const normalized = name.toLocaleLowerCase();

  if (languages.some((language) =>
    language.id !== excludeId &&
    language.name.trim().toLocaleLowerCase() === normalized
  )) {
    throw new AppError('A language with this name already exists.', 409);
  }
}

export async function getAllLanguages() {
  return languageRepository.findAllLanguages();
}

export async function getActiveLanguages() {
  return languageRepository.findActiveLanguages();
}

export async function createLanguage(value, createdBy) {
  const name = normalizeLanguageName(value);
  await assertUniqueName(name);
  try {
    return await languageRepository.createLanguage(name, createdBy || null);
  } catch (error) {
    throw mapLanguageDatabaseError(error);
  }
}

export async function updateLanguage(languageId, updates) {
  const id = normalizeLanguageId(languageId);
  const language = await languageRepository.findLanguageById(id);

  if (!language) {
    throw new AppError('Language not found.', 404);
  }

  const dbUpdates = {};

  if (updates.name !== undefined) {
    const name = normalizeLanguageName(updates.name);
    await assertUniqueName(name, id);
    dbUpdates.name = name;
  }

  if (updates.isActive !== undefined) {
    dbUpdates.is_active = updates.isActive;
  }

  if (!Object.keys(dbUpdates).length) {
    throw new AppError('At least one language field must be provided.', 422);
  }

  return languageRepository.updateLanguage(id, dbUpdates);
}

export async function deactivateLanguage(languageId) {
  const id = normalizeLanguageId(languageId);
  const language = await languageRepository.findLanguageById(id);

  if (!language) {
    throw new AppError('Language not found.', 404);
  }

  if (!language.is_active) {
    throw new AppError('Language is already inactive.', 422);
  }

  return languageRepository.updateLanguage(id, { is_active: false });
}

export async function deleteLanguage(languageId) {
  const id = normalizeLanguageId(languageId);
  const language = await languageRepository.findLanguageById(id);

  if (!language) {
    throw new AppError('Language not found.', 404);
  }

  const usageCount = await languageRepository.countLanguageUsage(id);
  if (usageCount > 0) {
    throw new AppError(
      'This language is already used by quizzes. Deactivate it instead to preserve quiz history.',
      409
    );
  }

  await languageRepository.deleteLanguage(id);
}
