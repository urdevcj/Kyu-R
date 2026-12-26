import Link from "next/link";
import { ROUTES } from "@/utils/constants";
import { formatRelativeTime } from "@/utils/formatters";
import { cn } from "@/utils/cn";
import Avatar from "@/components/ui/Avatar";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import SubjectTag from "@/components/ui/SubjectTag";
import { KyuIcon } from "@/components/icons";

function QuizStat({ icon, value, label }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 rounded-lg bg-[var(--color-bg-muted)] px-2.5 py-2 text-xs text-[var(--kyu-muted)]">
      {icon}
      <strong className="font-extrabold tabular-nums text-[var(--kyu-ink)]">{value}</strong>
      <span>{label}</span>
    </span>
  );
}

export default function QuizCard({ quiz, className, returnTo }) {
  const {
    id,
    title,
    description,
    subject,
    difficulty,
    questionCount,
    playCount,
    owner,
    createdAt,
  } = quiz;

  const questions = Number(questionCount) || 0;
  const plays = Number(playCount) || 0;
  const creatorName = owner?.displayName ?? "Unknown";
  const detailHref = returnTo
    ? { pathname: ROUTES.QUIZ_DETAIL(id), query: { from: returnTo } }
    : ROUTES.QUIZ_DETAIL(id);

  return (
    <article className={cn("h-full min-w-0", className)}>
      <Link
        href={detailHref}
        aria-label={`Explore quiz: ${title || "Untitled quiz"}`}
        className={cn(
          "kyu-quiz-library-card group relative flex h-full min-w-0 flex-col overflow-hidden rounded-[1.4rem]",
          "border border-[var(--kyu-border)] bg-[var(--kyu-card)]",
          "shadow-[0_3px_0_color-mix(in_srgb,var(--kyu-ink)_5%,transparent)]",
          "transition-[border-color,box-shadow,transform] duration-200 ease-out",
          "hover:-translate-y-1 hover:border-[var(--kyu-purple)] hover:shadow-[0_12px_28px_color-mix(in_srgb,var(--kyu-purple)_13%,transparent)]",
          "active:translate-y-0 active:scale-[.99]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-page)]"
        )}
      >
        <div className="relative flex min-h-[5.5rem] items-center justify-between gap-3 overflow-hidden bg-[var(--kyu-purple-soft)] px-5 py-4">
          <div className="pointer-events-none absolute -right-5 -top-10 h-28 w-28 rounded-full border-[1.2rem] border-[var(--kyu-purple)]/[.06]" aria-hidden="true" />
          <div className="relative flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--kyu-card)] text-[var(--kyu-purple)] shadow-sm">
              <KyuIcon name="quiz" className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[0.65rem] font-extrabold uppercase tracking-[.1em] text-[var(--kyu-purple)]">Community quiz</span>
              <span className="mt-1 block truncate text-xs font-semibold text-[var(--kyu-muted)]">{subject || "Explore a new topic"}</span>
            </span>
          </div>
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--kyu-card)] text-[var(--kyu-purple)] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">
            <KyuIcon name="arrowRight" className="h-4 w-4" />
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col p-5">
          <div className="min-w-0">
            <h2 className="line-clamp-2 break-words text-lg font-extrabold leading-snug tracking-[-.025em] text-[var(--kyu-ink)] transition-colors group-hover:text-[var(--kyu-purple)]">
              {title || "Untitled quiz"}
            </h2>
            {description && (
              <p className="mt-2 line-clamp-2 break-words text-sm leading-6 text-[var(--kyu-muted)]">
                {description}
              </p>
            )}
          </div>

          <div className="mt-4 flex min-w-0 flex-wrap items-center gap-2">
            <SubjectTag subject={subject} size="sm" />
            <DifficultyBadge difficulty={difficulty} size="sm" />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <QuizStat icon={<KyuIcon name="quiz" className="h-3.5 w-3.5" />} value={questions} label={questions === 1 ? "question" : "questions"} />
            <QuizStat icon={<KyuIcon name="play" className="h-3.5 w-3.5" />} value={plays} label={plays === 1 ? "play" : "plays"} />
          </div>

          <div className="mt-auto flex min-w-0 items-center justify-between gap-3 border-t border-[var(--kyu-border)] pt-4 mt-5">
            <div className="flex min-w-0 items-center gap-2.5">
              <Avatar
                src={owner?.avatarUrl}
                isDeletedAccount={owner?.isDeletedAccount}
                googlePhotoUrl={owner?.googlePhotoUrl}
                name={creatorName}
                size="sm"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[var(--kyu-ink)]">{creatorName}</p>
                <p className="text-xs text-[var(--kyu-muted)]">Quiz creator</p>
              </div>
            </div>
            <time className="shrink-0 text-right text-xs text-[var(--kyu-muted)]">
              {formatRelativeTime(createdAt)}
            </time>
          </div>
        </div>
      </Link>
    </article>
  );
}
