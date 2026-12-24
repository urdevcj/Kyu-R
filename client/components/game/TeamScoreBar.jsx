import { cn } from "@/utils/cn";
import { formatScore } from "@/utils/formatters";

const TEAM_CONFIG = {
  red: {
    label: "Red Team",
    bar: "bg-answer-a",
    text: "text-answer-a",
    track: "bg-answer-a/15 dark:bg-answer-a/10",
  },
  blue: {
    label: "Blue Team",
    bar: "bg-answer-b",
    text: "text-answer-b",
    track: "bg-answer-b/15 dark:bg-answer-b/10",
  },
  green: {
    label: "Green Team",
    bar: "bg-answer-c",
    text: "text-answer-c",
    track: "bg-answer-c/15 dark:bg-answer-c/10",
  },
  orange: {
    label: "Orange Team",
    bar: "bg-answer-d",
    text: "text-answer-d",
    track: "bg-answer-d/15 dark:bg-answer-d/10",
  },
};

export default function TeamScoreBar({
  teams,
  className,
}) {
  const totalScore = teams.reduce((sum, t) => sum + (t.score ?? 0), 0);

  return (
    <div
      role="group"
      aria-label="Team scores"
      className={cn("flex flex-col gap-4 rounded-2xl border border-neutral-200/80 bg-white/80 p-4 dark:border-neutral-800 dark:bg-neutral-900/70", className)}
    >
      {/* Stacked proportion bar */}
      <div
        role="img"
        aria-label={teams
          .map((t) => {
            const config = TEAM_CONFIG[t.color] ?? TEAM_CONFIG.red;
            return `${config.label}: ${t.score ?? 0} points`;
          })
          .join(", ")}
        className="flex h-3.5 w-full overflow-hidden rounded-full bg-neutral-100 shadow-inner dark:bg-neutral-800"
      >
        {totalScore > 0
          ? teams.map((team, index) => {
              const config = TEAM_CONFIG[team.color] ?? TEAM_CONFIG.red;
              const widthPercent =
                totalScore > 0
                  ? ((team.score ?? 0) / totalScore) * 100
                  : 100 / teams.length;

              return (
                <div
                  key={team.id ?? index}
                  className={cn(
                    "h-full transition-all duration-500 ease-out",
                    config.bar,
                    index > 0 && "border-l-2 border-white dark:border-neutral-950"
                  )}
                  style={{ width: `${widthPercent}%` }}
                  aria-hidden="true"
                />
              );
            })
          : null}
      </div>

      {/* Team score rows */}
      <div className="flex flex-col gap-2">
        {teams.map((team, index) => {
          const config = TEAM_CONFIG[team.color] ?? TEAM_CONFIG.red;
          const widthPercent =
            totalScore > 0
              ? ((team.score ?? 0) / totalScore) * 100
              : 100 / teams.length;

          return (
            <div key={team.id ?? index} className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "h-2.5 w-2.5 shrink-0 rounded-full",
                      config.bar
                    )}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    {team.name ?? config.label}
                  </span>
                </div>

                <span
                  className={cn(
                    "text-xs font-bold tabular-nums",
                    config.text
                  )}
                >
                  {formatScore(team.score ?? 0)}
                </span>
              </div>

              {/* Per-team progress bar */}
              <div
                className={cn(
                  "h-1.5 w-full overflow-hidden rounded-full",
                  config.track
                )}
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500 ease-out",
                    config.bar
                  )}
                  style={{ width: `${widthPercent}%` }}
                  aria-hidden="true"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}