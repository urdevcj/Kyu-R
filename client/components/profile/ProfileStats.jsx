import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import { formatScore, formatCount } from "@/utils/formatters";

const STAT_DEFINITIONS = [
  { key: "quizzesPlayed", label: "Quizzes played", hint: "Learning sessions", format: (value) => formatCount(value, "quiz"), icon: "play" },
  { key: "quizzesCreated", label: "Quizzes created", hint: "Your contributions", format: (value) => formatCount(value, "quiz"), icon: "create" },
  { key: "totalScore", label: "Total score", hint: "Points earned", format: (value) => formatScore(value), icon: "trophy" },
  { key: "averageAccuracy", label: "Avg. accuracy", hint: "Correct answers", format: (value) => `${value}%`, icon: "checkCircle" },
  { key: "bestStreak", label: "Best streak", hint: "Personal best", format: (value) => formatCount(value, "correct"), icon: "flame" },
  { key: "totalSessions", label: "Sessions", hint: "Times played", format: (value) => formatCount(value, "session"), icon: "calendar" },
];



function StatCard({ stat, value }) {
  return (
    <article className="kyu-profile-stat-card flex min-w-0 items-center gap-3 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3.5 sm:p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
        <KyuIcon name={stat.icon} className="h-5 w-5" />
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
