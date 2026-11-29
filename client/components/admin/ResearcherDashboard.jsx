import { cn } from "@/utils/cn";
import { formatScore, formatCount, formatRelativeTime } from "@/utils/formatters";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import ProgressBar from "@/components/ui/ProgressBar";

const RESEARCH_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className="h-10 w-10"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5m.75-9 3-3 2.148 2.148A12.061 12.061 0 0 1 16.5 7.605"
    />
  </svg>
);

function StatCard({ label, value, sub, className }) {
  return (
    <div
      className={cn(
        "relative flex flex-col gap-1 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4 shadow-[0_3px_12px_rgb(20_20_40/0.04)] before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-brand-gradient",
        "dark:border-neutral-800",
        className
      )}
    >
      <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
        {label}
      </span>
      <span className="text-2xl font-extrabold tracking-tight tabular-nums text-neutral-900 dark:text-neutral-50">
        {value}
      </span>
      {sub && (
        <span className="text-xs text-neutral-400 dark:text-neutral-500">{sub}</span>
      )}
    </div>
  );
}

function SubjectBreakdownRow({ entry }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300 truncate">
          {entry.subject}
        </span>
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
            {formatCount(entry.participants, "participant")}
          </span>
          <span
            className={cn(
              "text-xs font-bold tabular-nums",
              entry.averageAccuracy >= 80
                ? "text-correct dark:text-correct/90"
                : entry.averageAccuracy >= 50
                ? "text-neutral-900 dark:text-neutral-50"
                : "text-error dark:text-error/90"
            )}
          >
            {entry.averageAccuracy}%
          </span>
        </div>
      </div>
      <ProgressBar
        value={entry.averageAccuracy}
        max={100}
        size="sm"
        color={
          entry.averageAccuracy >= 80
            ? "correct"
            : entry.averageAccuracy >= 50
            ? "brand"
            : "error"
        }
        aria-label={`${entry.subject}: ${entry.averageAccuracy}% average accuracy`}
      />
    </div>
  );
}

function RecentSessionRow({ session }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 border-b border-neutral-100/80 last:border-0 dark:border-neutral-800">
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-50">
          {session.quizTitle ?? "Unknown quiz"}
        </span>
        <span className="text-xs text-neutral-400 dark:text-neutral-500">
          {formatRelativeTime(session.playedAt)}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-4 text-right">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium tabular-nums text-neutral-900 dark:text-neutral-50">
            {formatCount(session.participantCount, "player")}
          </span>
          <span className="text-xs text-neutral-400 dark:text-neutral-500">
            players
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span
            className={cn(
              "text-xs font-bold tabular-nums",
              session.averageAccuracy >= 80
                ? "text-correct dark:text-correct/90"
                : session.averageAccuracy >= 50
                ? "text-neutral-900 dark:text-neutral-50"
                : "text-error dark:text-error/90"
            )}
          >
            {session.averageAccuracy}%
          </span>
          <span className="text-xs text-neutral-400 dark:text-neutral-500">
            avg. accuracy
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ResearcherDashboard({
  data,
  loading = false,
  className,
}) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" color="neutral" label="Loading research data..." />
      </div>
    );
  }

  if (!data) {
    return (
      <EmptyState
        icon={RESEARCH_ICON}
        title="No research data yet"
        description="Data will appear here once participants begin playing quizzes."
        size="md"
      />
    );
  }

  const {
    totalParticipants,
    totalSessions,
    averageAccuracy,
    totalQuestionsAnswered,
    subjectBreakdown,
    recentSessions,
    dataAsOf,
  } = data;

  return (
    <div className={cn("flex flex-col gap-7", className)}>
      {/* Overview stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Participants"
          value={formatCount(totalParticipants, "student")}
        />
        <StatCard
          label="Sessions"
          value={formatCount(totalSessions, "session")}
        />
        <StatCard
          label="Avg. accuracy"
          value={`${averageAccuracy ?? 0}%`}
        />
        <StatCard
          label="Questions answered"
          value={formatCount(totalQuestionsAnswered, "question")}
        />
      </div>

      {/* Subject breakdown */}
      {subjectBreakdown?.length > 0 && (
        <div
          className={cn(
            "flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4 shadow-[0_3px_12px_rgb(20_20_40/0.04)]",
            "dark:border-neutral-800 dark:bg-neutral-900"
          )}
        >
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
              Accuracy by subject
            </span>
            <p className="text-xs text-neutral-400 dark:text-neutral-500">
              Average accuracy across all participants per subject.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {[...subjectBreakdown]
              .sort((a, b) => b.participants - a.participants)
              .map((entry) => (
                <SubjectBreakdownRow key={entry.subject} entry={entry} />
              ))}
          </div>
        </div>
      )}

      {/* Recent sessions */}
      {recentSessions?.length > 0 && (
        <div
          className={cn(
            "flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4 shadow-[0_3px_12px_rgb(20_20_40/0.04)]",
            "dark:border-neutral-800 dark:bg-neutral-900"
          )}
        >
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
            Recent sessions
          </span>

          <div className="flex flex-col">
            {recentSessions.map((session) => (
              <RecentSessionRow key={session.id} session={session} />
            ))}
          </div>
        </div>
      )}

      {/* Data freshness */}
      {dataAsOf && (
        <p className="text-xs text-neutral-400 dark:text-neutral-500 text-right">
          Data as of {formatRelativeTime(dataAsOf)}
        </p>
      )}
    </div>
  );
}