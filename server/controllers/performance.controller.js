import * as performanceService from '../services/performance.service.js';

export async function getOwnPerformance(req, res, next) {
  try {
    const performance = await performanceService.getPerformanceByUser(req.user.uid);
    res.status(200).json({ performance });
  } catch (error) {
    next(error);
  }
}

export async function getWeakSubjects(req, res, next) {
  try {
    const subjects = await performanceService.getWeakSubjects(req.user.uid);
    res.status(200).json({ subjects });
  } catch (error) {
    next(error);
  }
}

export async function getAllPerformanceRecords(req, res, next) {
  try {
    const records = await performanceService.getAllPerformanceRecords();
    res.status(200).json({ records });
  } catch (error) {
    next(error);
  }
}