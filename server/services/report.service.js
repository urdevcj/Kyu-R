import * as reportRepository from '../repositories/report.repository.js';
import { AppError }          from '../middleware/errorHandler.js';

export async function submitReport(reporterId, payload) {
  const { targetType, quizId, questionId, reason } = payload;

  const existing = targetType === 'question'
    ? await findExistingReport(reporterId, null, questionId)
    : await findExistingReport(reporterId, quizId, null);

  if (existing) {
    throw new AppError('You have already reported this content.', 409);
  }

  return reportRepository.createReport({
    reporter_id:  reporterId,
    target_type:  targetType,
    quiz_id:      quizId,
    question_id:  questionId ?? null,
    reason,
  });
}

export async function getPendingReports() {
  return getReportsByStatus('pending');
}

export async function getReportsByStatus(status) {
  const reports = await reportRepository.findReportsByStatus(status);
  return reports.map(normalizeReport);
}

function normalizeReport(report) {
  return {
    id: report.id,
    reporterId: report.reporter_id,
    targetType: report.target_type,
    quizId: report.quiz_id,
    questionId: report.question_id,
    reason: report.reason,
    details: null,
    status: report.status,
    createdAt: report.created_at,
    reporter: report.reporter ? { username: report.reporter.username, displayName: report.reporter.display_name, avatarUrl: report.reporter.avatar_url } : null,
    quiz: report.quiz ? { id: report.quiz.id, title: report.quiz.title } : null,
  };
}

export async function getReportById(reportId) {
  const report = await reportRepository.findReportById(reportId);

  if (!report) {
    throw new AppError('Report not found.', 404);
  }

  return normalizeReport(report);
}

export async function getReportsByReporter(reporterId) {
  return reportRepository.findReportsByReporterId(reporterId);
}

export async function updateReportStatus(reportId, status, reviewedBy) {
  const report = await reportRepository.findReportById(reportId);

  if (!report) {
    throw new AppError('Report not found.', 404);
  }

  if (report.status !== 'pending') {
    throw new AppError('This report has already been reviewed.', 409);
  }

  return normalizeReport(await reportRepository.updateReportStatus(reportId, status, reviewedBy));
}

async function findExistingReport(reporterId, quizId, questionId) {
  const reports = await reportRepository.findReportsByReporterId(reporterId);

  return reports.find(r =>
    questionId
      ? r.question_id === questionId
      : r.quiz_id === quizId && r.question_id === null
  ) ?? null;
}