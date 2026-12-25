import Link from "next/link";
import { ROUTES } from "@/utils/constants";
import { formatRelativeTime } from "@/utils/formatters";
import { cn } from "@/utils/cn";
import Avatar from "@/components/ui/Avatar";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import SubjectTag from "@/components/ui/SubjectTag";
import { KyuIcon } from "@/components/icons";

const QUESTION_ICON = <KyuIcon name="quiz" className="h-4 w-4" />;
const PLAY_ICON = <KyuIcon name="play" className="h-4 w-4" />;
const ARROW_ICON = <KyuIcon name="arrowRight" className="h-4 w-4" />;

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
    <article
      className={cn(
        "kyu-quiz-library-card group relative flex h-full min-w-0 flex-col overflow-hidden rounded-[1.35rem]",
        "border border-[var(--kyu-border)] bg-[var(--kyu-card)]",
        "transition-[border-color,box-shadow,transform] duration-200",
        "hover:-translate-y-0.5 hover:border-[var(--kyu-purple)] hover:shadow-[0_10px_28px_color-mix(in_srgb,var(--kyu-ink)_9%,transparent)]",
        "focus-within:border-[var(--kyu-purple)]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 px-5 pt-5">
        <span className="inline-flex min-w-0 items-center gap-2 text-xs font-bold uppercase tracking-[.08em] text-[var(--kyu-muted)]">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]">
            <KyuIcon name="quiz" className="h-4 w-4" />
          </span>
          Community quiz
        </span>
        <span className="shrink-0 text-[var(--kyu-muted)] transition-transform group-hover:translate-x-1" aria-hidden="true">
          {ARROW_ICON}
        </span>
      </div>

      <Link
        href={detailHref}
        aria-label={`View quiz: ${title || "Untitled quiz"}`}
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-4 p-5 pt-4",
          "rounded-b-[1.35rem] focus-visible:outline-none",
          "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--kyu-purple)]"
        )}
      >
        <div className="min-w-0">
          <h2 className="line-clamp-2 break-words text-lg font-extrabold leading-snug tracking-[-.025em] text-[var(--kyu-ink)] transition-colors group-hover:text-[var(--kyu-purple)]">
            {title || "Untitled quiz"}
          </h2>
          {description ? (
            <p className="mt-2 line-clamp-2 break-words text-sm leading-6 text-[var(--kyu-muted)]">
              {description}
            </p>
          ) : (
            <p className="mt-2 text-sm text-[var(--kyu-muted)]">No description provided.</p>
          )}
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <SubjectTag subject={subject} size="sm" />
          <DifficultyBadge difficulty={difficulty} size="sm" />
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--kyu-border)] pt-4 text-[var(--kyu-muted)]">
          <span className="inline-flex items-center gap-1.5 text-xs">
            {QUESTION_ICON}
            <span className="font-bold tabular-nums text-[var(--kyu-ink)]">{questions}</span>
            <span>{questions === 1 ? "question" : "questions"}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs">
            {PLAY_ICON}
            <span className="font-bold tabular-nums text-[var(--kyu-ink)]">{plays}</span>
            <span>{plays === 1 ? "play" : "plays"}</span>
          </span>
        </div>

        <div className="flex min-w-0 items-center justify-between gap-3">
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
              <p className="text-xs text-[var(--kyu-muted)]">Creator</p>
            </div>
          </div>
          <time className="shrink-0 text-right text-xs text-[var(--kyu-muted)]">
            {formatRelativeTime(createdAt)}
          </time>
        </div>
      </Link>
    </article>
  );
}
