import Link from "next/link";
import { ROUTES } from "@/utils/constants";
import { formatRelativeTime } from "@/utils/formatters";
import { cn } from "@/utils/cn";
import Avatar from "@/components/ui/Avatar";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import SubjectTag from "@/components/ui/SubjectTag";
import SaveQuizButton from "@/components/quiz/SaveQuizButton";

const QUESTION_ICON = (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="h-3.5 w-3.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5.75 3.75h8.5A1.75 1.75 0 0 1 16 5.5v9a1.75 1.75 0 0 1-1.75 1.75h-8.5A1.75 1.75 0 0 1 4 14.5v-9a1.75 1.75 0 0 1 1.75-1.75Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h6M7 10h6M7 13h3" />
  </svg>
);

const PLAY_ICON = (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="h-3.5 w-3.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5.75 4.75v10.5a.75.75 0 0 0 1.13.65l8.75-5.25a.75.75 0 0 0 0-1.3L6.88 4.1a.75.75 0 0 0-1.13.65Z" />
  </svg>
);

export default function QuizCard({ quiz, showSave = true, className }) {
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
    isSaved,
  } = quiz;

  const questions = Number(questionCount) || 0;
  const plays = Number(playCount) || 0;
  const creatorName = owner?.displayName ?? "Unknown";

  return (
    <article
      className={cn(
        "group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)]",
        "shadow-[0_1px_2px_rgb(20_20_40/0.03)] transition duration-200",
        "hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[0_12px_30px_rgb(20_20_40/0.08)]",
        "focus-within:border-brand/40 focus-within:shadow-[0_0_0_3px_rgb(124_58_237/0.10)]",
        className
      )}
    >
      <div aria-hidden="true" className="h-1 w-full bg-gradient-to-r from-brand/80 via-brand/35 to-transparent" />

      {showSave && (
        <div className="absolute right-3 top-4 z-10 rounded-full bg-[var(--color-bg-subtle)] shadow-sm ring-1 ring-[var(--color-border)]">
          <SaveQuizButton quizId={id} isSaved={isSaved} />
        </div>
      )}

      <Link
        href={ROUTES.QUIZ_DETAIL(id)}
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-5",
          "rounded-b-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
        )}
      >
        <div className="min-w-0 pr-9">
          <div className="mb-2 flex min-h-5 items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-subtle)]">
              Community quiz
            </span>
          </div>

          <h2 className="line-clamp-2 break-words text-base font-bold leading-snug tracking-tight text-[var(--color-text)] transition-colors group-hover:text-brand sm:text-[17px]">
            {title || "Untitled quiz"}
          </h2>

          {description ? (
            <p className="mt-2 line-clamp-2 break-words text-xs leading-relaxed text-[var(--color-text-muted)] sm:text-sm">
              {description}
            </p>
          ) : (
            <p className="mt-2 text-xs italic text-[var(--color-text-subtle)]">
              No description provided.
            </p>
          )}
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <SubjectTag subject={subject} size="sm" />
          <DifficultyBadge difficulty={difficulty} size="sm" />
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            {QUESTION_ICON}
            <span className="font-medium tabular-nums">{questions}</span>
            <span>{questions === 1 ? "question" : "questions"}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            {PLAY_ICON}
            <span className="font-medium tabular-nums">{plays}</span>
            <span>{plays === 1 ? "play" : "plays"}</span>
          </span>
        </div>

        <div className="flex min-w-0 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar
              src={owner?.avatarUrl}
              name={creatorName}
              size="sm"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--color-text)]">
                {creatorName}
              </p>
              <p className="text-[11px] text-[var(--color-text-subtle)]">Creator</p>
            </div>
          </div>

          <time
            dateTime={createdAt ? new Date(createdAt).toISOString?.() ?? undefined : undefined}
            className="shrink-0 text-right text-[11px] text-[var(--color-text-subtle)]"
          >
            {formatRelativeTime(createdAt)}
          </time>
        </div>
      </Link>
    </article>
  );
}
