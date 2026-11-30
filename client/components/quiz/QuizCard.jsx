import Link from "next/link";
import { ROUTES } from "@/utils/constants";
import { formatRelativeTime } from "@/utils/formatters";
import { cn } from "@/utils/cn";
import Avatar from "@/components/ui/Avatar";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import SubjectTag from "@/components/ui/SubjectTag";
import SaveQuizButton from "@/components/quiz/SaveQuizButton";

const QUESTION_ICON = (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="h-4 w-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5.75 3.75h8.5A1.75 1.75 0 0 1 16 5.5v9a1.75 1.75 0 0 1-1.75 1.75h-8.5A1.75 1.75 0 0 1 4 14.5v-9a1.75 1.75 0 0 1 1.75-1.75Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h6M7 10h6M7 13h3" />
  </svg>
);

const PLAY_ICON = (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="h-4 w-4">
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
        "group relative flex h-full min-w-0 flex-col overflow-hidden rounded-[var(--surface-radius-md)]",
        "border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)]",
        "transition-[border-color,background-color] duration-200",
        "hover:border-[var(--md-sys-color-outline)] hover:bg-[var(--md-sys-color-surface-container-low)]",
        "focus-within:border-[var(--md-sys-color-primary)]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-5">
        <span className="md3-label-small uppercase tracking-[0.08em] text-[var(--md-sys-color-on-surface-variant)]">
          Community quiz
        </span>
        {showSave && (
          <SaveQuizButton
            quizId={id}
            isSaved={isSaved}
            className="shrink-0"
          />
        )}
      </div>

      <Link
        href={ROUTES.QUIZ_DETAIL(id)}
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-4 p-4 pt-3 sm:px-5 sm:pb-5",
          "rounded-b-[var(--surface-radius-md)] focus-visible:outline-none",
          "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--md-sys-color-primary)]"
        )}
      >
        <div className="min-w-0">
          <h2 className="md3-title-large line-clamp-2 break-words text-[var(--md-sys-color-on-surface)] transition-colors group-hover:text-[var(--md-sys-color-primary)]">
            {title || "Untitled quiz"}
          </h2>

          {description ? (
            <p className="md3-body-medium mt-2 line-clamp-2 break-words text-[var(--md-sys-color-on-surface-variant)]">
              {description}
            </p>
          ) : (
            <p className="md3-body-small mt-2 italic text-[var(--md-sys-color-on-surface-variant)]">
              No description provided.
            </p>
          )}
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <SubjectTag subject={subject} size="sm" />
          <DifficultyBadge difficulty={difficulty} size="sm" />
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--md-sys-color-outline-variant)] pt-3 text-[var(--md-sys-color-on-surface-variant)]">
          <span className="md3-body-small inline-flex items-center gap-1.5">
            {QUESTION_ICON}
            <span className="font-semibold tabular-nums text-[var(--md-sys-color-on-surface)]">{questions}</span>
            <span>{questions === 1 ? "question" : "questions"}</span>
          </span>
          <span className="md3-body-small inline-flex items-center gap-1.5">
            {PLAY_ICON}
            <span className="font-semibold tabular-nums text-[var(--md-sys-color-on-surface)]">{plays}</span>
            <span>{plays === 1 ? "play" : "plays"}</span>
          </span>
        </div>

        <div className="flex min-w-0 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar
              src={owner?.avatarUrl}
              gravatarUrl={owner?.gravatarUrl}
              googlePhotoUrl={owner?.googlePhotoUrl}
              name={creatorName}
              size="sm"
            />
            <div className="min-w-0">
              <p className="md3-label-medium truncate text-[var(--md-sys-color-on-surface)]">
                {creatorName}
              </p>
              <p className="md3-body-small text-[var(--md-sys-color-on-surface-variant)]">Creator</p>
            </div>
          </div>

          <time
            className="md3-body-small shrink-0 text-right text-[var(--md-sys-color-on-surface-variant)]"
          >
            {formatRelativeTime(createdAt)}
          </time>
        </div>
      </Link>
    </article>
  );
}
