import * as subjectRepository from '../repositories/subject.repository.js';
import { AppError }           from '../middleware/errorHandler.js';

export async function getAllSubjects() {
  return subjectRepository.findAllSubjects();
}

export async function getActiveSubjects() {
  return subjectRepository.findActiveSubjects();
}

export async function createSubject(name, createdBy) {
  const existing = await subjectRepository.findSubjectById(
    await getSubjectIdByName(name)
  ).catch(() => null);

  if (existing) {
    throw new AppError('A subject with this name already exists.', 409);
  }

  return subjectRepository.createSubject(name, createdBy);
}

export async function updateSubject(subjectId, updates) {
  const subject = await subjectRepository.findSubjectById(subjectId);

  if (!subject) {
    throw new AppError('Subject not found.', 404);
  }

  const dbUpdates = {};
  if (updates.name !== undefined) dbUpdates.name = updates.name;
  if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive;
  return subjectRepository.updateSubject(subjectId, dbUpdates);
}

export async function deactivateSubject(subjectId) {
  const subject = await subjectRepository.findSubjectById(subjectId);

  if (!subject) {
    throw new AppError('Subject not found.', 404);
  }

  if (!subject.is_active) {
    throw new AppError('Subject is already inactive.', 422);
  }

  return subjectRepository.updateSubject(subjectId, { is_active: false });
}

export async function deleteSubject(subjectId) {
  const subject = await subjectRepository.findSubjectById(subjectId);

  if (!subject) {
    throw new AppError('Subject not found.', 404);
  }

  return subjectRepository.deleteSubject(subjectId);
}

async function getSubjectIdByName(name) {
  const { data, error } = await import('../config/supabase.js').then(m =>
    m.default
      .from('subjects')
      .select('id')
      .ilike('name', name)
      .single()
  );

  if (error) return null;
  return data?.id ?? null;
}