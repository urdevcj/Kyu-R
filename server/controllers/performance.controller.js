import * as performanceService from '../services/performance.service.js';

export async function getGlobalLeaderboard(req, res, next) {
  try {
    const leaderboard = await performanceService.getGlobalLeaderboard(req.user.uid, req.query);
    res.status(200).json(leaderboard);
  } catch (error) {
    next(error);
  }
}

export async function getOwnPerformance(req, res, next) {
  try {
    const performance = await performanceService.getPerformanceByUser(req.user.uid);
    res.status(200).json({ performance });
  } catch (error) {
    next(error);
  }
}

export async function getSubjectAccuracy(req, res, next) {
  try {
    const data = await performanceService.getPerformanceByUser(req.user.uid);
    // Return the per-subject breakdown the client expects
    const subjects = (data.bySubject ?? []).map((s) => ({
      subjectId:   s.subjectId,
      subjectName: s.subjectName,
      accuracy:    s.accuracy,
      totalAnswered: s.totalAnswered,
    }));
    res.status(200).json({ subjects });
  } catch (error) {
    next(error);
  }
}

export async function getImprovementTrend(req, res, next) {
  try {
    const trend = await performanceService.getImprovementTrend(
      req.user.uid,
      req.query
    );
    res.status(200).json({ trend });
  } catch (error) {
    next(error);
  }
}

export async function getWeakTopics(req, res, next) {
  try {
    // Reuses getWeakSubjects — the client calls this "weak-topics"
    const topics = await performanceService.getWeakSubjects(req.user.uid);
    res.status(200).json({ topics });
  } catch (error) {
    next(error);
  }
}

export async function getInsights(req, res, next) {
  try {
    const insights = await performanceService.getInsights(req.user.uid);
    res.status(200).json({ insights });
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

export async function getResearchSummary(req, res, next) {
  try {
    const data = await performanceService.getResearchSummary();
    res.status(200).json({ data });
  } catch (error) { next(error); }
}

export async function getUserPerformance(req, res, next) {
  try {
    const performance = await performanceService.getPerformanceByUser(req.params.userId);
    res.status(200).json({ performance });
  } catch (error) { next(error); }
}
