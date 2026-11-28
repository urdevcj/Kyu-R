import api from "./api";

export async function getReportQueue(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/admin/reports${query ? `?${query}` : ""}`);
}

export async function resolveReport(reportId, status = "reviewed") {
  const payload =
    typeof status === "string"
      ? { status }
      : status ?? { status: "reviewed" };

  return api.patch(`/admin/reports/${reportId}`, payload);
}

export async function dismissReport(reportId) {
  return resolveReport(reportId, "dismissed");
}

export async function reportQuiz({ quizId, reason, details = null }) {
  return api.post(`/quizzes/${quizId}/reports`, { reason, details });
}
