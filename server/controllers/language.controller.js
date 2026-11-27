import * as languageService from '../services/language.service.js';

export async function getAllLanguages(req, res, next) {
  try {
    const languages = await languageService.getAllLanguages();
    res.status(200).json({ languages });
  } catch (error) {
    next(error);
  }
}

export async function getActiveLanguages(req, res, next) {
  try {
    const languages = await languageService.getActiveLanguages();
    res.status(200).json({ languages });
  } catch (error) {
    next(error);
  }
}

export async function createLanguage(req, res, next) {
  try {
    const language = await languageService.createLanguage(
      req.body.name,
      req.user.uid
    );
    res.status(201).json({ language });
  } catch (error) {
    next(error);
  }
}

export async function updateLanguage(req, res, next) {
  try {
    const language = await languageService.updateLanguage(
      req.params.languageId,
      req.body
    );
    res.status(200).json({ language });
  } catch (error) {
    next(error);
  }
}

export async function deactivateLanguage(req, res, next) {
  try {
    const language = await languageService.deactivateLanguage(req.params.languageId);
    res.status(200).json({ language });
  } catch (error) {
    next(error);
  }
}

export async function deleteLanguage(req, res, next) {
  try {
    await languageService.deleteLanguage(req.params.languageId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}