import { cn } from "@/utils/cn";
import { formatScore, formatCount } from "@/utils/formatters";

const STAT_DEFINITIONS = [
  { key: "quizzesPlayed", label: "Quizzes played", hint: "Learning sessions", format: (value) => formatCount(value, "quiz"), icon: "play" },
  { key: "quizzesCreated", label: "Quizzes created", hint: "Your contributions", format: (value) => formatCount(value, "quiz"), icon: "create" },
  { key: "totalScore", label: "Total score", hint: "Points earned", format: (value) => formatScore(value), icon: "score" },
  { key: "averageAccuracy", label: "Avg. accuracy", hint: "Correct answers", format: (value) => `${value}%`, icon: "accuracy" },
  { key: "bestStreak", label: "Best streak", hint: "Personal best", format: (value) => formatCount(value, "correct"), icon: "streak" },
  { key: "totalSessions", label: "Sessions", hint: "Times played", format: (value) => formatCount(value, "session"), icon: "sessions" },
];

const ICON_PATHS = {
  play: <><path d="m9 6 9 6-9 6V6Z" /><circle cx="12" cy="12" r="9" /></>,
  create: <><path d="M12 5v14M5 12h14" /><circle cx="12" cy="12" r="9" /></>,
  score: <><path d="M12 3v18M16 7H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H7" /></>,
  accuracy: <><path d="m5 12 4 4L19 6" /><circle cx="12" cy="12" r="9" /></>,
  streak: <><path d="M12 22c4 0 7-3 7-7 0-2.5-1.3-4.5-3.5-6.5C15 12 13 13 12 13c1-4-1-7-4-9 0 4-3 6-3 11 0 4 3 7 7 7Z" /></>,
  sessions: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></>,
};

function StatCard({ stat, value }) {
  return (
    <article className="kyu-profile-stat-card flex min-w-0 items-center gap-3 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3.5 sm:p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">{ICON_PATHS[stat.icon]}</svg>
      </span>
      <div className="min-w-0">
        <p className="text-xl font-bold tracking-tight tabular-nums text-[var(--md-sys-color-on-surface)] sm:text-2xl">{value}</p>
        <p className="text-xs font-semibold text-[var(--md-sys-color-on-surface)]">{stat.label}</p>
        <p className="mt-0.5 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">{stat.hint}</p>
      </div>
    </article>
  );
}

export default function ProfileStats({ stats, columns, className }) {
  const visibleStats = Array.isArray(stats)
    ? stats.filter((stat) => stat?.label != null && stat?.value != null)
    : STAT_DEFINITIONS.filter((definition) => stats?.[definition.key] != null).map((definition) => ({
        ...definition,
        value: definition.format(stats[definition.key], stats),
      }));

  if (!visibleStats.length) return null;
  const columnClass = columns
    ? { 1: "sm:grid-cols-1", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-4", 5: "sm:grid-cols-5", 6: "sm:grid-cols-6" }[columns] ?? "sm:grid-cols-3"
    : "sm:grid-cols-2 xl:grid-cols-3";

  return (
    <section className={cn("space-y-3", className)}>
      <div className="kyu-profile-stats-heading flex items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">At a glance</p>
          <h2 className="mt-1 text-lg font-bold text-[var(--md-sys-color-on-surface)]">Learning overview</h2>
        </div>
        <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">{visibleStats.length} metrics</span>
      </div>
      <div className={cn("kyu-profile-stats-grid grid grid-cols-1 gap-2.5 sm:gap-3", columnClass)}>
        {visibleStats.map((stat, index) => <StatCard key={stat.key ?? `${stat.label}-${index}`} stat={stat} value={stat.value} />)}
      </div>
    </section>
  );
}
