import * as reportRepository from '../repositories/report.repository.js';
import * as questionRepository from '../repositories/question.repository.js';
import * as announcementRepository from '../repositories/announcement.repository.js';
import { AppError }          from '../middleware/errorHandler.js';
import { resolveAvatarFallbacks } from './avatarFallback.service.js';

export async function submitReport(reporterId, payload, role) {
  const { targetType, quizId, questionId, announcementId, commentId, reason } = payload;

  if (targetType === 'question') {
    const question = await questionRepository.findQuestionById(questionId);
    if (!question || question.quiz_id !== quizId) {
      throw new AppError('The selected question does not belong to this quiz.', 404);
    }
  }

  if (targetType === 'comment') {
    const comment = await announcementRepository.findCommentById(commentId);
    if (!comment || comment.announcement_id !== announcementId) {
      throw new AppError('The selected comment does not belong to this announcement.', 404);
    }
    if (comment.user_id === reporterId) {
      throw new AppError('You cannot report your own comment.', 422);
    }
    const announcement = await announcementRepository.findAnnouncementById(announcementId);
    if (!announcement || announcement.status !== 'published' ||
        (announcement.published_at && new Date(announcement.published_at) > new Date()) ||
        (announcement.expires_at && new Date(announcement.expires_at) <= new Date())) {
      throw new AppError('Announcement not found.', 404);
    }
    const audience = role === 'Teacher' ? 'teachers' : 'students';
    if (role !== 'Developer' && role !== 'Researcher' &&
        announcement.audience !== 'all' && announcement.audience !== audience) {
      throw new AppError('Announcement not found.', 404);
    }
  }

  const existing = targetType === 'comment'
    ? await reportRepository.findExistingCommentReport(reporterId, commentId)
    : targetType === 'question'
      ? await findExistingReport(reporterId, null, questionId)
      : await findExistingReport(reporterId, quizId, null);

  if (existing) {
    throw new AppError('You have already reported this content.', 409);
  }

  try {
    return await reportRepository.createReport({
      reporter_id:  reporterId,
      target_type:  targetType,
      quiz_id:      quizId ?? null,
      question_id:  questionId ?? null,
      announcement_id: announcementId ?? null,
      comment_id: commentId ?? null,
      reason,
    });
  } catch (error) {
    if (error?.code === '23505') {
      throw new AppError('You have already reported this content.', 409);
    }
    throw error;
  }
}

export async function getPendingReports() {
  return getReportsByStatus('pending');
}

export async function getReportsByStatus(status) {
  const reports = await reportRepository.findReportsByStatus(status);
  const fallbacks = await resolveAvatarFallbacks(reports.map((report) => report.reporter).filter(Boolean));
  return reports.map((report) => normalizeReport(report, fallbacks));
}

function normalizeReport(report, fallbacks) {
  return {
    id: report.id,
    reporterId: report.reporter_id,
    targetType: report.target_type,
    quizId: report.quiz_id,
    questionId: report.question_id,
    announcementId: report.announcement_id,
    commentId: report.comment_id,
    announcement: report.announcement ? { id: report.announcement.id, title: report.announcement.title } : null,
    comment: report.comment ? { id: report.comment.id, body: report.comment.body, userId: report.comment.user_id } : null,
    reason: report.reason,
    details: null,
    status: report.status,
    createdAt: report.created_at,
    reporter: report.reporter ? {
      username: report.reporter.username,
      displayName: report.reporter.display_name,
      avatarUrl: report.reporter.avatar_url,
      gravatarUrl: fallbacks?.get(String(report.reporter.id))?.gravatarUrl ?? null,
      googlePhotoUrl: fallbacks?.get(String(report.reporter.id))?.googlePhotoUrl ?? null,
    } : null,
    quiz: report.quiz ? { id: report.quiz.id, title: report.quiz.title } : null,
  };
}

export async function getReportById(reportId) {
  const report = await reportRepository.findReportById(reportId);

  if (!report) {
    throw new AppError('Report not found.', 404);
  }

  const fallbacks = await resolveAvatarFallbacks(report.reporter ? [report.reporter] : []);
  return normalizeReport(report, fallbacks);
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

  const updated = await reportRepository.updateReportStatus(reportId, status, reviewedBy);
  if (!updated) {
    throw new AppError('This report has already been reviewed.', 409);
  }

  const fallbacks = await resolveAvatarFallbacks(updated.reporter ? [updated.reporter] : []);
  return normalizeReport(updated, fallbacks);
}

async function findExistingReport(reporterId, quizId, questionId) {
  return reportRepository.findExistingReport(reporterId, quizId, questionId);
}