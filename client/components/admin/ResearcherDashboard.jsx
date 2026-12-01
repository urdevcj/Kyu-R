import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { formatCount, formatRelativeTime } from "@/utils/formatters";
import EmptyState from "@/components/ui/EmptyState";

const RESEARCH_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-10 w-10" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5m.75-9 3-3 2.148 2.148A12.061 12.061 0 0 1 16.5 7.605" />
  </svg>
);

const number = (value) => Number.isFinite(Number(value)) ? Number(value) : 0;
const accuracyTone = (value) => value >= 80 ? "is-strong" : value >= 50 ? "is-mid" : "is-low";

function Metric({ label, value, detail, index }) {
  return (
    <div className="kyu-research-metric" data-kyu-research-reveal style={{ "--research-order": index }}>
      <span className="kyu-research-metric-label">{label}</span>
      <strong className="kyu-research-metric-value">{value}</strong>
      {detail && <span className="kyu-research-metric-detail">{detail}</span>}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="kyu-research-loading" aria-label="Loading research overview" aria-busy="true">
      <div className="kyu-research-metrics">
        {Array.from({ length: 4 }, (_, index) => <div className="kyu-research-skeleton-metric" key={index}><i /><b /><i /></div>)}
      </div>
      <div className="kyu-research-loading-grid">
        <div className="kyu-research-skeleton-panel"><b /><i /><i /><i /><i /></div>
        <div className="kyu-research-skeleton-panel"><b /><i /><i /><i /></div>
      </div>
    </div>
  );
}

function SubjectRow({ entry, index }) {
  const accuracy = Math.min(100, Math.max(0, number(entry.averageAccuracy)));
  return (
    <div className="kyu-research-subject-row" data-kyu-research-reveal style={{ "--research-order": Math.min(index, 8) }}>
      <div className="kyu-research-subject-top">
        <span className="kyu-research-subject-name">{entry.subject || "Unknown subject"}</span>
        <div className="kyu-research-subject-values">
          <span className="kyu-research-subject-participants">{formatCount(number(entry.participants), "participant")}</span>
          <strong className={cn("kyu-research-accuracy", accuracyTone(accuracy))}>{accuracy}%</strong>
        </div>
      </div>
      <div className="kyu-research-bar-track" role="img" aria-label={`${entry.subject || "Subject"} average accuracy: ${accuracy}%`}>
        <span className={cn("kyu-research-bar-fill", accuracyTone(accuracy))} style={{ "--research-progress": `${accuracy}%` }} />
      </div>
    </div>
  );
}

function SessionRecord({ session, index }) {
  const accuracy = Math.min(100, Math.max(0, number(session.averageAccuracy)));
  return (
    <article className="kyu-research-session" data-kyu-research-reveal style={{ "--research-order": Math.min(index, 8) }}>
      <div className="kyu-research-session-main">
        <strong>{session.quizTitle || "Unknown quiz"}</strong>
        <span>{formatRelativeTime(session.playedAt)}</span>
      </div>
      <div className="kyu-research-session-stat">
        <strong>{formatCount(number(session.participantCount), "participant")}</strong>
        <span>Participants</span>
      </div>
      <div className="kyu-research-session-stat kyu-research-session-accuracy">
        <strong className={accuracyTone(accuracy)}>{accuracy}%</strong>
        <span>Accuracy</span>
      </div>
    </article>
  );
}

export default function ResearcherDashboard({ data, loading = false, error = false, className }) {
  const rootRef = useRef(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || loading || !data) return undefined;
    const elements = [...root.querySelectorAll("[data-kyu-research-reveal]")];
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true";
    if (reduced || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("kyu-research-revealed"));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("kyu-research-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [data, loading, refreshKey]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || loading || !data) return;
    setRefreshKey((key) => key + 1);
  }, [data, loading]);

  const subjects = useMemo(() => [...(data?.subjectBreakdown ?? [])].sort((a, b) => number(b.participants) - number(a.participants)), [data]);
  const sessions = data?.recentSessions ?? [];
  const hasData = number(data?.totalParticipants) > 0 || number(data?.totalSessions) > 0 || number(data?.totalQuestionsAnswered) > 0 || subjects.length > 0 || sessions.length > 0;

  if (loading) return <LoadingState />;
  if (error) {
    return (
      <div className="kyu-research-empty">
        <div className="kyu-research-empty-mark"><span>!</span></div>
        <h2>Research data unavailable</h2>
        <p>The overview could not be loaded. Refresh the page to try again.</p>
      </div>
    );
  }
  if (!data || !hasData) {
    return <EmptyState icon={RESEARCH_ICON} title="No research data yet" description="Aggregated results will appear here once participants begin completing quizzes." size="md" />;
  }

  return (
    <div ref={rootRef} className={cn("kyu-admin-research-dashboard", className)}>
      <section className="kyu-research-metrics" aria-label="Research metrics">
        <Metric label="Participants" value={formatCount(number(data.totalParticipants), "participant")} detail="Unique participants" index={0} />
        <Metric label="Completed sessions" value={formatCount(number(data.totalSessions), "session")} detail="All-time total" index={1} />
        <Metric label="Average accuracy" value={`${number(data.averageAccuracy)}%`} detail="Weighted across answers" index={2} />
        <Metric label="Questions answered" value={formatCount(number(data.totalQuestionsAnswered), "question")} detail="Recorded responses" index={3} />
      </section>

      <div className="kyu-research-analysis-grid">
        <section className="kyu-research-panel kyu-research-subject-panel" aria-labelledby="research-subject-heading">
          <header className="kyu-research-panel-heading" data-kyu-research-reveal>
            <div>
              <span className="kyu-research-kicker">SUBJECT ANALYSIS</span>
              <h2 id="research-subject-heading">Accuracy by subject</h2>
              <p>Compare average performance across subjects.</p>
            </div>
            <span className="kyu-research-panel-count">{subjects.length} {subjects.length === 1 ? "subject" : "subjects"}</span>
          </header>
          {subjects.length ? (
            <div className="kyu-research-subject-list">
              {subjects.map((entry, index) => <SubjectRow key={entry.subject || index} entry={entry} index={index} />)}
            </div>
          ) : <p className="kyu-research-inline-empty">Subject-level results will appear when performance records are available.</p>}
          <p className="kyu-research-panel-note">Ranked by participant coverage. Accuracy is calculated from correct answers divided by answered questions.</p>
        </section>

        <section className="kyu-research-panel kyu-research-sessions-panel" aria-labelledby="research-sessions-heading">
          <header className="kyu-research-panel-heading" data-kyu-research-reveal>
            <div>
              <span className="kyu-research-kicker">SESSION ACTIVITY</span>
              <h2 id="research-sessions-heading">Recent completed sessions</h2>
              <p>A snapshot of the latest completed quiz sessions.</p>
            </div>
            <span className="kyu-research-panel-count">{sessions.length} / 10</span>
          </header>
          {sessions.length ? (
            <div className="kyu-research-session-list">
              <div className="kyu-research-session-columns" aria-hidden="true"><span>QUIZ / DATE</span><span>PARTICIPANTS</span><span>ACCURACY</span></div>
              {sessions.map((session, index) => <SessionRecord key={session.id} session={session} index={index} />)}
            </div>
          ) : <p className="kyu-research-inline-empty">No completed sessions are available yet.</p>}
          <p className="kyu-research-panel-note">Showing up to the 10 most recently completed sessions.</p>
        </section>
      </div>

      {data.dataAsOf && (
        <footer className="kyu-research-footer" data-kyu-research-reveal>
          <span className="kyu-research-footer-dot" />
          <span>Snapshot generated {formatRelativeTime(data.dataAsOf)}</span>
          <span className="kyu-research-footer-separator">·</span>
          <span>Aggregated data only</span>
        </footer>
      )}
    </div>
  );
}
