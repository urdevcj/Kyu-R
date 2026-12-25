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
        "kyu-quiz-card group relative flex h-full min-w-0 flex-col overflow-hidden rounded-[var(--surface-radius-md)]",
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
      </div>

      <Link
        href={detailHref}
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
              isDeletedAccount={owner?.isDeletedAccount}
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
