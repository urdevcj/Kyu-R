import useAuthStore from "@/store/authStore";
import { formatRelativeTime, formatCount } from "@/utils/formatters";
import { cn } from "@/utils/cn";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import SubjectTag from "@/components/ui/SubjectTag";
import Divider from "@/components/ui/Divider";
import SaveQuizButton from "@/components/quiz/SaveQuizButton";
import QuizOwnerActions from "@/components/quiz/QuizOwnerActions";
import QuizStatusBadge from "@/components/quiz/QuizStatusBadge";

export default function QuizDetail({ quiz, onPlay }) {
  const { user } = useAuthStore();

  if (!quiz || typeof quiz !== "object") return null;

  const {
    id,
    title,
    description,
    subject,
    difficulty,
    questionCount,
    playCount,
    languages,
    owner,
    status,
    createdAt,
    updatedAt,
    isSaved,
  } = quiz;

  const normalizedSubject = typeof subject === "string" ? subject : subject?.name ?? "Unknown Subject";
  const isOwner = user?.id === owner?.id;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl font-semibold leading-snug text-neutral-900 dark:text-neutral-50 sm:text-3xl">
            {title}
          </h1>

          <div className="flex shrink-0 items-center gap-2">
            {!isOwner && (
              <SaveQuizButton quizId={id} isSaved={isSaved} />
            )}
            {isOwner && (
              <QuizOwnerActions quizId={id} status={status} />
            )}
          </div>
        </div>

        {/* Status shown to owner only — published quizzes don't need a banner. */}
        {isOwner && status !== "published" && (
          <QuizStatusBadge status={status} />
        )}

        <div className="flex flex-wrap items-center gap-2">
          <SubjectTag subject={normalizedSubject} size="md" />
          <DifficultyBadge difficulty={difficulty} size="md" />
          {languages?.map((lang) => (
            <Badge key={lang} variant="default" style="subtle" size="md">
              {lang}
            </Badge>
          ))}
        </div>
      </div>

      <Divider decorative />

      {/* Description */}
      {description && (
        <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
          {description}
        </p>
      )}

      {/* Meta */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <MetaItem label="Questions" value={formatCount(questionCount, "question")} />
        <MetaItem label="Plays" value={formatCount(playCount, "play")} />
        <MetaItem label="Created" value={formatRelativeTime(createdAt)} />
        {updatedAt && updatedAt !== createdAt && (
          <MetaItem label="Updated" value={formatRelativeTime(updatedAt)} />
        )}
      </div>

      <Divider decorative />

      {/* Creator */}
      <div className="flex items-center gap-3">
        <Avatar
          src={owner?.avatarUrl}
          name={owner?.displayName ?? "Unknown"}
          size="md"
        />
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-neutral-900 dark:text-neutral-50">
            {owner?.displayName ?? "Unknown"}
          </span>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            @{owner?.username ?? "unknown"}
          </span>
        </div>
      </div>

      {/* Play CTA */}
      {status === "published" && onPlay && (
        <button
          type="button"
          onClick={onPlay}
          className={cn(
            "mt-2 w-full rounded-xl bg-brand py-3 text-sm font-semibold text-white transition-colors",
            "hover:bg-brand/90 active:bg-brand/80",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
            "sm:w-auto sm:px-8"
          )}
        >
          Play this quiz
        </button>
      )}
    </div>
  );
}

function MetaItem({ label, value }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
        {label}
      </span>
      <span className="text-sm font-medium text-neutral-900 dark:text-neutral-50">
        {value}
      </span>
    </div>
  );
}