import api from "./api";

export async function getReportQueue(params = {}) {
  const query = new URLSearchParams(params).toString();
  return api.get(`/reports${query ? `?${query}` : ""}`);
}

export async function resolveReport(reportId, status = "reviewed") {
  const payload = typeof status === "string" ? { status } : status ?? { status: "reviewed" };
  return api.patch(`/reports/${reportId}/status`, payload);
}

export async function dismissReport(reportId) {
  return resolveReport(reportId, "dismissed");
}

export async function reportQuiz({ quizId, reason, details = null }) {
  const fullReason = [String(reason ?? "").trim(), String(details ?? "").trim()]
    .filter(Boolean).join(": ").slice(0, 500);
  return api.post("/reports", { targetType: "quiz", quizId, reason: fullReason });
}

export async function reportAnnouncementComment({ announcementId, commentId, reason, details = null }) {
  const fullReason = [String(reason ?? "").trim(), String(details ?? "").trim()]
    .filter(Boolean).join(": ").slice(0, 500);
  return api.post("/reports", {
    targetType: "comment",
    announcementId,
    commentId,
    reason: fullReason,
  });
}
