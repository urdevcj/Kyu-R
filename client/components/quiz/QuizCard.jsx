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
        "group relative flex h-full min-w-0 flex-col overflow-hidden rounded-[var(--surface-radius-md)]",
        "border border-[var(--kyu-border)] bg-[var(--kyu-card)]",
        "transition-[border-color,background-color] duration-200",
        "hover:border-[var(--kyu-border-strong)] hover:bg-[var(--color-bg-muted)]",
        "focus-within:border-[var(--kyu-purple)]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-5">
        <span className="kyu-type-label-small uppercase tracking-[0.08em] text-[var(--kyu-muted)]">
          Community quiz
        </span>
      </div>

      <Link
        href={detailHref}
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-4 p-4 pt-3 sm:px-5 sm:pb-5",
          "rounded-b-[var(--surface-radius-md)] focus-visible:outline-none",
          "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--kyu-purple)]"
        )}
      >
        <div className="min-w-0">
          <h2 className="kyu-type-title-large line-clamp-2 break-words text-[var(--kyu-ink)] transition-colors group-hover:text-[var(--kyu-purple)]">
            {title || "Untitled quiz"}
          </h2>

          {description ? (
            <p className="kyu-type-body-medium mt-2 line-clamp-2 break-words text-[var(--kyu-muted)]">
              {description}
            </p>
          ) : (
            <p className="kyu-type-body-small mt-2 italic text-[var(--kyu-muted)]">
              No description provided.
            </p>
          )}
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <SubjectTag subject={subject} size="sm" />
          <DifficultyBadge difficulty={difficulty} size="sm" />
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--kyu-border)] pt-3 text-[var(--kyu-muted)]">
          <span className="kyu-type-body-small inline-flex items-center gap-1.5">
            {QUESTION_ICON}
            <span className="font-semibold tabular-nums text-[var(--kyu-ink)]">{questions}</span>
            <span>{questions === 1 ? "question" : "questions"}</span>
          </span>
          <span className="kyu-type-body-small inline-flex items-center gap-1.5">
            {PLAY_ICON}
            <span className="font-semibold tabular-nums text-[var(--kyu-ink)]">{plays}</span>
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
              <p className="kyu-type-label-medium truncate text-[var(--kyu-ink)]">
                {creatorName}
              </p>
              <p className="kyu-type-body-small text-[var(--kyu-muted)]">Creator</p>
            </div>
          </div>

          <time
            className="kyu-type-body-small shrink-0 text-right text-[var(--kyu-muted)]"
          >
            {formatRelativeTime(createdAt)}
          </time>
        </div>
      </Link>
    </article>
  );
}
