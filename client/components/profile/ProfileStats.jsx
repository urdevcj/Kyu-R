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

function StatCard({ stat, value, icon }) {
  return (
    <article className="group rounded-2xl border border-fuchsia-100 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-fuchsia-300 hover:shadow-lg hover:shadow-fuchsia-950/5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-fuchsia-800 dark:hover:shadow-black/20 sm:p-5">
      {icon && (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500/10 via-fuchsia-500/10 to-violet-500/10 text-fuchsia-700 transition-transform duration-200 group-hover:scale-105 dark:from-pink-400/15 dark:via-fuchsia-400/15 dark:to-violet-400/15 dark:text-fuchsia-300">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
            {ICON_PATHS[icon]}
          </svg>
        </div>
      )}
      <p className="mt-5 text-[clamp(1.5rem,3vw,2.25rem)] font-extrabold tracking-tight tabular-nums bg-gradient-to-r from-pink-600 via-fuchsia-600 to-violet-600 bg-clip-text text-transparent">
        {value}
      </p>
      <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
        {stat.label}
      </p>
      {stat.hint && (
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {stat.hint}
        </p>
      )}
    </article>
  );
}

export default function ProfileStats({ stats, columns, className }) {
  const visibleStats = Array.isArray(stats)
    ? stats.filter((stat) => stat?.label != null && stat?.value != null)
    : STAT_DEFINITIONS
        .filter((definition) => stats?.[definition.key] != null)
        .map((definition) => ({
          ...definition,
          value: definition.format(stats[definition.key], stats),
        }));

  if (!visibleStats.length) return null;

  const columnClass = columns
    ? {
        1: "sm:grid-cols-1",
        2: "sm:grid-cols-2",
        3: "sm:grid-cols-3",
        4: "sm:grid-cols-4",
        5: "sm:grid-cols-5",
        6: "sm:grid-cols-6",
      }[columns] ?? "sm:grid-cols-3"
    : "sm:grid-cols-3 xl:grid-cols-6";

  return (
    <section className={cn("space-y-4", className)}>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-fuchsia-700 dark:text-fuchsia-300">
            Your progress
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
            Learning overview
          </h2>
        </div>
        <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
          {visibleStats.length} metrics
        </span>
      </div>
      <div className={cn("grid grid-cols-2 gap-3 sm:gap-4", columnClass)}>
        {visibleStats.map((stat, index) => (
          <StatCard
            key={stat.key ?? `${stat.label}-${index}`}
            stat={stat}
            value={stat.value}
            icon={stat.icon}
          />
        ))}
      </div>
    </section>
  );
}
