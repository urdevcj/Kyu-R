import * as languageRepository from '../repositories/language.repository.js';
import { AppError }            from '../middleware/errorHandler.js';

export async function getAllLanguages() {
  return languageRepository.findAllLanguages();
}

export async function getActiveLanguages() {
  return languageRepository.findActiveLanguages();
}

export async function createLanguage(name, createdBy) {
  const { data: existing, error } = await import('../config/supabase.js').then(m =>
    m.default
      .from('languages')
      .select('id')
      .ilike('name', name)
      .single()
  );

  if (!error && existing) {
    throw new AppError('A language with this name already exists.', 409);
  }

  return languageRepository.createLanguage(name, createdBy);
}

export async function updateLanguage(languageId, updates) {
  const language = await languageRepository.findLanguageById(languageId);

  if (!language) {
    throw new AppError('Language not found.', 404);
  }

  const dbUpdates = {};
  if (updates.name     !== undefined) dbUpdates.name      = updates.name;
  if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive;

  return languageRepository.updateLanguage(languageId, dbUpdates);
}

export async function deactivateLanguage(languageId) {
  const language = await languageRepository.findLanguageById(languageId);

  if (!language) {
    throw new AppError('Language not found.', 404);
  }

  if (!language.is_active) {
    throw new AppError('Language is already inactive.', 422);
  }

  return languageRepository.updateLanguage(languageId, { is_active: false });
}

export async function deleteLanguage(languageId) {
  const language = await languageRepository.findLanguageById(languageId);

  if (!language) {
    throw new AppError('Language not found.', 404);
  }

  return languageRepository.deleteLanguage(languageId);
}