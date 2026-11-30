import useAuthStore from "@/store/authStore";
import { formatRelativeTime, formatCount } from "@/utils/formatters";
import { cn } from "@/utils/cn";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import SubjectTag from "@/components/ui/SubjectTag";
import SaveQuizButton from "@/components/quiz/SaveQuizButton";
import QuizOwnerActions from "@/components/quiz/QuizOwnerActions";
import QuizStatusBadge from "@/components/quiz/QuizStatusBadge";

const PlayIcon = () => (
  <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4">
    <path d="M5.75 4.75v10.5a.75.75 0 0 0 1.13.65l8.75-5.25a.75.75 0 0 0 0-1.3L6.88 4.1a.75.75 0 0 0-1.13.65Z" />
  </svg>
);

export default function QuizDetail({ quiz, onPlay, onDeleted, onStatusChange }) {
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
  const creatorName = owner?.displayName ?? "Unknown creator";
  const isOwner = user?.id === owner?.id;
  const stats = [
    { label: "Questions", value: formatCount(questionCount, "question") },
    { label: "Plays", value: formatCount(playCount, "play") },
    { label: "Created", value: formatRelativeTime(createdAt) },
    ...(updatedAt && updatedAt !== createdAt
      ? [{ label: "Updated", value: formatRelativeTime(updatedAt) }]
      : []),
  ];

  return (
    <article
      className={cn(
        "overflow-hidden rounded-[var(--surface-radius-lg)] border",
        "border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)]"
      )}
    >
      <div className="p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="md3-label-small mb-2 uppercase tracking-[0.1em] text-[var(--md-sys-color-primary)]">
                Community quiz
              </p>
              <h1 className="md3-headline-medium break-words text-[var(--md-sys-color-on-surface)] sm:text-3xl">
                {title || "Untitled quiz"}
              </h1>
            </div>

            <div className="flex w-full min-w-0 flex-wrap items-center justify-start gap-2 sm:w-auto sm:shrink-0 sm:justify-end">
              {!isOwner && <SaveQuizButton quizId={id} isSaved={isSaved} />}
              {isOwner && (
                <QuizOwnerActions
                  quiz={quiz}
                  onDeleted={onDeleted}
                  onStatusChange={onStatusChange}
                />
              )}
            </div>
          </div>

          {isOwner && status !== "published" && <QuizStatusBadge status={status} />}

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <SubjectTag subject={normalizedSubject} size="md" />
            <DifficultyBadge difficulty={difficulty} size="md" />
            {(Array.isArray(languages) ? languages : []).map((language) => {
              const languageName = typeof language === "string" ? language : language?.name;
              return languageName ? (
                <Badge key={languageName} variant="default" style="subtle" size="md">
                  {languageName}
                </Badge>
              ) : null;
            })}
          </div>
        </header>

        {description ? (
          <section
            aria-label="Quiz description"
            className="mt-7 border-t border-[var(--md-sys-color-outline-variant)] pt-5 sm:mt-8 sm:pt-6"
          >
            <h2 className="md3-label-medium mb-2 text-[var(--md-sys-color-on-surface-variant)]">
              About this quiz
            </h2>
            <p className="md3-body-large max-w-3xl whitespace-pre-wrap break-words text-[var(--md-sys-color-on-surface-variant)]">
              {description}
            </p>
          </section>
        ) : null}

        <section
          aria-label="Quiz information"
          className="mt-7 grid grid-cols-2 gap-0 overflow-hidden rounded-[var(--surface-radius-md)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] sm:mt-8 sm:grid-cols-4"
        >
          {stats.map((item, index) => (
            <div
              key={item.label}
              className={cn(
                "min-w-0 px-3 py-3.5 sm:px-4 sm:py-4",
                index % 2 === 1 && "border-l border-[var(--md-sys-color-outline-variant)] sm:border-l-0",
                index >= 2 && "border-t border-[var(--md-sys-color-outline-variant)] sm:border-t-0",
                index > 0 && "sm:border-l sm:border-[var(--md-sys-color-outline-variant)]"
              )}
            >
              <p className="md3-label-small uppercase tracking-[0.06em] text-[var(--md-sys-color-on-surface-variant)]">
                {item.label}
              </p>
              <p className="md3-title-medium mt-1 break-words text-[var(--md-sys-color-on-surface)]">
                {item.value}
              </p>
            </div>
          ))}
        </section>

        <footer className="mt-6 flex flex-col gap-5 border-t border-[var(--md-sys-color-outline-variant)] pt-5 sm:flex-row sm:items-center sm:justify-between sm:pt-6">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar src={owner?.avatarUrl} gravatarUrl={owner?.gravatarUrl} googlePhotoUrl={owner?.googlePhotoUrl} name={creatorName} size="md" />
            <div className="min-w-0">
              <p className="md3-title-small truncate text-[var(--md-sys-color-on-surface)]">
                {creatorName}
              </p>
              <p className="md3-body-small truncate text-[var(--md-sys-color-on-surface-variant)]">
                {owner?.username ? `@${owner.username}` : "Quiz creator"}
              </p>
            </div>
          </div>

          {status === "published" && onPlay && (
            <button
              type="button"
              onClick={onPlay}
              className={cn(
                "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--md-sys-shape-corner-medium)] px-6 py-3",
                "bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]",
                "md3-label-large transition-[filter,box-shadow] duration-150 hover:brightness-95",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)]",
                "active:brightness-90 sm:w-auto"
              )}
            >
              <PlayIcon />
              Play this quiz
            </button>
          )}
        </footer>
      </div>
    </article>
  );
}
