import Link from "next/link";
import { ROUTES } from "@/utils/constants";
import { formatRelativeTime } from "@/utils/formatters";
import { cn } from "@/utils/cn";
import Avatar from "@/components/ui/Avatar";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import SubjectTag from "@/components/ui/SubjectTag";
import SaveQuizButton from "@/components/quiz/SaveQuizButton";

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

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-xl border border-neutral-200 bg-white transition-shadow",
        "hover:shadow-md focus-within:shadow-md",
        "dark:border-neutral-800 dark:bg-neutral-900",
        className
      )}
    >
      {/* Save button sits in the corner without breaking the card's link flow. */}
      {showSave && (
        <div className="absolute right-3 top-3 z-10">
          <SaveQuizButton quizId={id} isSaved={isSaved} />
        </div>
      )}

      <Link
        href={ROUTES.QUIZ_DETAIL(id)}
        className="flex flex-1 flex-col gap-3 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 rounded-xl"
      >
        <div className="flex flex-col gap-1 pr-8">
          <h2 className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-900 dark:text-neutral-50">
            {title}
          </h2>

          {description && (
            <p className="line-clamp-2 text-xs text-neutral-500 dark:text-neutral-400">
              {description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <SubjectTag subject={subject} size="sm" />
          <DifficultyBadge difficulty={difficulty} size="sm" />
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-neutral-100 pt-3 dark:border-neutral-800">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar
              src={owner?.avatarUrl}
              name={owner?.displayName ?? "Unknown"}
              size="xs"
            />
            <span className="truncate text-xs text-neutral-500 dark:text-neutral-400">
              {owner?.displayName ?? "Unknown"}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3 text-xs text-neutral-400 dark:text-neutral-500">
            <span>{questionCount} {questionCount === 1 ? "question" : "questions"}</span>
            {playCount > 0 && <span>{playCount} {playCount === 1 ? "play" : "plays"}</span>}
          </div>
        </div>
      </Link>

      <div className="px-4 pb-3 pt-0">
        <span className="text-xs text-neutral-400 dark:text-neutral-500">
          {formatRelativeTime(createdAt)}
        </span>
      </div>
    </article>
  );
}