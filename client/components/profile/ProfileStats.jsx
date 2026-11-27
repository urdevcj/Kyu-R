import { cn } from "@/utils/cn";
import { formatScore, formatCount } from "@/utils/formatters";

const STAT_DEFINITIONS = [
  {
    key: "quizzesPlayed",
    label: "Quizzes played",
    format: (v) => formatCount(v, "quiz"),
  },
  {
    key: "quizzesCreated",
    label: "Quizzes created",
    format: (v) => formatCount(v, "quiz"),
  },
  {
    key: "totalScore",
    label: "Total score",
    format: (v) => formatScore(v),
  },
  {
    key: "averageAccuracy",
    label: "Avg. accuracy",
    format: (v) => `${v}%`,
  },
  {
    key: "bestStreak",
    label: "Best streak",
    format: (v) => formatCount(v, "correct"),
  },
  {
    key: "totalSessions",
    label: "Sessions",
    format: (v) => formatCount(v, "session"),
  },
];

function StatCell({ label, value }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
        {label}
      </span>
      <span className="text-xl font-bold tabular-nums text-neutral-900 dark:text-neutral-50 sm:text-2xl">
        {value}
      </span>
    </div>
  );
}

export default function ProfileStats({ stats, className }) {
  const visibleStats = STAT_DEFINITIONS.filter(
    (def) => stats?.[def.key] != null
  );

  if (visibleStats.length === 0) return null;

  return (
    <div
      className={cn(
        "rounded-xl border border-neutral-200 bg-white p-5",
        "dark:border-neutral-800 dark:bg-neutral-900",
        className
      )}
    >
      <div
        className={cn(
          "grid gap-5",
          visibleStats.length <= 2 && "grid-cols-2",
          visibleStats.length === 3 && "grid-cols-3",
          visibleStats.length >= 4 && "grid-cols-2 sm:grid-cols-3"
        )}
      >
        {visibleStats.map((def) => (
          <StatCell
            key={def.key}
            label={def.label}
            value={def.format(stats[def.key], stats)}
          />
        ))}
      </div>
    </div>
  );
}