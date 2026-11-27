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
  return reportRepository.findReportsByStatus('pending');
}

export async function getReportsByStatus(status) {
  return reportRepository.findReportsByStatus(status);
}

export async function getReportById(reportId) {
  const report = await reportRepository.findReportById(reportId);

  if (!report) {
    throw new AppError('Report not found.', 404);
  }

  return report;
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

  return reportRepository.updateReportStatus(reportId, status, reviewedBy);
}

async function findExistingReport(reporterId, quizId, questionId) {
  const reports = await reportRepository.findReportsByReporterId(reporterId);

  return reports.find(r =>
    questionId
      ? r.question_id === questionId
      : r.quiz_id === quizId && r.question_id === null
  ) ?? null;
}