import * as reportService from '../services/report.service.js';

export async function submitReport(req, res, next) {
  try {
    const report = await reportService.submitReport(req.user.uid, req.body, req.highestRole);
    res.status(201).json({ report });
  } catch (error) {
    next(error);
  }
}

export async function getOwnReports(req, res, next) {
  try {
    const reports = await reportService.getReportsByReporter(req.user.uid);
    res.status(200).json({ reports });
  } catch (error) {
    next(error);
  }
}

export async function getReportsByStatus(req, res, next) {
  try {
    const { status } = req.query;
    const reports = await reportService.getReportsByStatus(status ?? 'pending');
    res.status(200).json({ reports });
  } catch (error) {
    next(error);
  }
}

export async function getReportById(req, res, next) {
  try {
    const report = await reportService.getReportById(req.params.reportId);
    res.status(200).json({ report });
  } catch (error) {
    next(error);
  }
}

export async function updateReportStatus(req, res, next) {
  try {
    const report = await reportService.updateReportStatus(
      req.params.reportId,
      req.body.status,
      req.user.uid
    );
    res.status(200).json({ report });
  } catch (error) {
    next(error);
  }
}