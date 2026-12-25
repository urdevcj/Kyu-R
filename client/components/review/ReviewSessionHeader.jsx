import Link from "next/link";
import KyuIcon from "@/components/icons";
import { ROUTES } from "@/utils/constants";
import { formatRelativeTime, formatCount } from "@/utils/formatters";
import { cn } from "@/utils/cn";

export default function ReviewSessionHeader({
  session,
  incorrectCount,
  totalCount,
  className,
}) {
  const { quizTitle, playedAt, gameMode } = session;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <Link
        href={ROUTES.HISTORY}
        className="inline-flex min-h-10 w-fit items-center gap-2 rounded-full border border-[var(--kyu-border)] bg-[var(--kyu-card)] px-4 text-sm font-semibold text-[var(--kyu-muted)] transition-colors hover:border-[var(--kyu-purple)]/40 hover:bg-[var(--kyu-purple-soft)] hover:text-[var(--kyu-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2"
      >
        <KyuIcon name="chevronLeft" className="h-4 w-4" />
        Back to history
      </Link>

      <header className="relative overflow-hidden rounded-[1.75rem] border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] p-5 sm:p-7">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-brand-gradient" aria-hidden="true" />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[var(--kyu-purple-soft)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[#30278f]">
              <KyuIcon name="review" className="h-4 w-4" />
              Answer review
            </div>
            <h1 className="break-words font-display text-2xl font-bold tracking-tight text-[var(--kyu-ink)] sm:text-3xl">
              {quizTitle ?? "Quiz review"}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--kyu-muted)]">
              Compare your answer with the correct one and read the explanation.
            </p>
          </div>

          {incorrectCount != null && (
            <div className="flex w-fit shrink-0 items-center gap-3 rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] px-4 py-3">
              <span className="font-display text-3xl font-bold tabular-nums text-[var(--kyu-purple)]">
                {incorrectCount}
              </span>
              <span className="max-w-20 text-xs font-semibold leading-4 text-[var(--kyu-muted)]">
                {incorrectCount === 1 ? "question to review" : "questions to review"}
              </span>
            </div>
          )}
        </div>

        <dl className="mt-5 grid gap-2 border-t border-[var(--kyu-border)] pt-4 sm:grid-cols-3">
          {playedAt && (
            <div className="rounded-xl bg-[var(--kyu-card)] px-3 py-2.5">
              <dt className="text-[0.6875rem] font-semibold uppercase tracking-wide text-[var(--kyu-muted)]">Played</dt>
              <dd className="mt-1 text-sm font-medium text-[var(--kyu-ink)]">{formatRelativeTime(playedAt)}</dd>
            </div>
          )}
          {gameMode && (
            <div className="rounded-xl bg-[var(--kyu-card)] px-3 py-2.5">
              <dt className="text-[0.6875rem] font-semibold uppercase tracking-wide text-[var(--kyu-muted)]">Mode</dt>
              <dd className="mt-1 text-sm font-medium capitalize text-[var(--kyu-ink)]">{gameMode}</dd>
            </div>
          )}
          {incorrectCount != null && totalCount != null && (
            <div className="rounded-xl bg-[var(--kyu-card)] px-3 py-2.5">
              <dt className="text-[0.6875rem] font-semibold uppercase tracking-wide text-[var(--kyu-muted)]">Review coverage</dt>
              <dd className="mt-1 text-sm font-medium text-[var(--kyu-ink)]">
                {formatCount(incorrectCount, "question")} of {formatCount(totalCount, "question")}
              </dd>
            </div>
          )}
        </dl>
      </header>
    </div>
  );
}
