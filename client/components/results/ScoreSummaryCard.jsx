import { cn } from "@/utils/cn";
import { formatScore, formatCount } from "@/utils/formatters";

const STAT_CONFIG = [
  {
    key: "score",
    label: "Final score",
    format: (v) => formatScore(v),
    color: "bg-clip-text text-transparent bg-brand-gradient",
  },
  {
    key: "rank",
    label: "Rank",
    format: (v, ctx) =>
      ctx.totalPlayers != null ? `#${v} of ${ctx.totalPlayers}` : `#${v}`,
    color: (v) => (v === 1 ? "text-warning dark:text-warning/90" : "text-neutral-900 dark:text-neutral-50"),
  },
  {
    key: "accuracy",
    label: "Accuracy",
    format: (v) => `${v}%`,
    color: (v) =>
      v >= 80
        ? "text-correct dark:text-correct/90"
        : v >= 50
        ? "text-neutral-900 dark:text-neutral-50"
        : "text-error dark:text-error/90",
  },
  {
    key: "correctCount",
    label: "Correct",
    format: (v, ctx) =>
      ctx.totalQuestions != null
        ? `${v} / ${ctx.totalQuestions}`
        : String(v),
    color: "text-neutral-900 dark:text-neutral-50",
  },
];

export default function ScoreSummaryCard({
  score,
  rank,
  totalPlayers,
  correctCount,
  totalQuestions,
  quizTitle,
  gameMode,
  className,
}) {
  const accuracy =
    totalQuestions > 0
      ? Math.round((correctCount / totalQuestions) * 100)
      : 0;

  const ctx = { totalPlayers, totalQuestions };

  const values = { score, rank, accuracy, correctCount };

  return (
    <div
      className={cn(
        "relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-[0_0.5rem_1.75rem_rgb(20_20_40/0.055)] sm:p-6",
        "dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-brand-gradient" aria-hidden="true" />\n      {/* Quiz info */}
      {(quizTitle || gameMode) && (
        <div className="flex flex-col gap-0.5">
          {quizTitle && (
            <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50 leading-snug">
              {quizTitle}
            </span>
          )}
          {gameMode && (
            <span className="text-xs text-neutral-400 dark:text-neutral-500 capitalize">
              {gameMode} mode
            </span>
          )}
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-x-5 gap-y-6 rounded-xl border border-neutral-100 bg-neutral-50/80 p-4 dark:border-neutral-800 dark:bg-neutral-800/40 sm:p-5">
        {STAT_CONFIG.map((stat) => {
          const value = values[stat.key];
          if (value == null) return null;

          const formatted = stat.format(value, ctx);
          const colorClass =
            typeof stat.color === "function"
              ? stat.color(value)
              : stat.color;

          return (
            <div key={stat.key} className="flex flex-col gap-0.5">
              <span className="text-xs font-medium uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
                {stat.label}
              </span>
              <span
                className={cn(
                  "text-2xl font-bold tabular-nums leading-none sm:text-3xl",
                  colorClass
                )}
              >
                {formatted}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}