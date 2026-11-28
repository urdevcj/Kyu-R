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

async function assertUniqueName(name, excludeId) {
  const languages = await languageRepository.findAllLanguages();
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
  return languageRepository.createLanguage(name, createdBy);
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
