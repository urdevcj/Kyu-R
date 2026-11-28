import { cn } from "@/utils/cn";
import { formatScore, formatCount } from "@/utils/formatters";

const STAT_DEFINITIONS = [
  { key: "quizzesPlayed", label: "Quizzes played", hint: "Learning sessions", format: (v) => formatCount(v, "quiz"), icon: "play" },
  { key: "quizzesCreated", label: "Quizzes created", hint: "Your contributions", format: (v) => formatCount(v, "quiz"), icon: "create" },
  { key: "totalScore", label: "Total score", hint: "Points earned", format: (v) => formatScore(v), icon: "score" },
  { key: "averageAccuracy", label: "Avg. accuracy", hint: "Correct answers", format: (v) => `${v}%`, icon: "accuracy" },
  { key: "bestStreak", label: "Best streak", hint: "Personal best", format: (v) => formatCount(v, "correct"), icon: "streak" },
  { key: "totalSessions", label: "Sessions", hint: "Times played", format: (v) => formatCount(v, "session"), icon: "sessions" },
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
  return <article className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[var(--color-brand)]/30 hover:shadow-lg sm:p-5">
    <div className="flex items-start justify-between gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-brand-light)] text-[var(--color-brand)] transition-transform duration-200 group-hover:scale-105"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">{ICON_PATHS[stat.icon]}</svg></div><span className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--color-brand)]/50" /></div>
    <p className="mt-5 text-2xl font-extrabold tracking-tight tabular-nums text-[var(--color-text)] sm:text-3xl">{value}</p><p className="mt-1 text-sm font-semibold text-[var(--color-text)]">{stat.label}</p><p className="mt-0.5 text-xs text-[var(--color-text-subtle)]">{stat.hint}</p>
  </article>;
}

export default function ProfileStats({ stats, className }) {
  const visibleStats = STAT_DEFINITIONS.filter((def) => stats?.[def.key] != null);
  if (!visibleStats.length) return null;
  return <section className={cn("space-y-3", className)}>
    <div className="flex items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-brand)]">Your progress</p><h2 className="mt-1 font-display text-lg font-bold text-[var(--color-text)]">Learning overview</h2></div><span className="text-xs text-[var(--color-text-subtle)]">{visibleStats.length} metrics</span></div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">{visibleStats.map((stat) => <StatCard key={stat.key} stat={stat} value={stat.format(stats[stat.key], stats)} />)}</div>
  </section>;
}
