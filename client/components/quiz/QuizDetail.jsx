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
    <article className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] shadow-sm">
      <div aria-hidden="true" className="h-1.5 w-full bg-brand-gradient" />

      <div className="p-4 sm:p-7 lg:p-9">
        <header className="flex flex-col gap-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-fuchsia-700 dark:text-fuchsia-300">
                Community quiz
              </p>
              <h1 className="break-words text-2xl font-bold leading-tight tracking-tight text-[var(--color-text)] sm:text-3xl lg:text-4xl">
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
          <section aria-label="Quiz description" className="mt-7 border-t border-[var(--color-border)] pt-6">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">About this quiz</h2>
            <p className="max-w-3xl whitespace-pre-wrap break-words text-sm leading-7 text-[var(--color-text-muted)] sm:text-base">
              {description}
            </p>
          </section>
        ) : null}

        <section aria-label="Quiz information" className="mt-7 grid grid-cols-2 gap-3 border-y border-[var(--color-border)] py-5 sm:grid-cols-4 sm:gap-4">
          {stats.map((item) => (
            <div key={item.label} className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-3 shadow-sm sm:px-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-subtle)] sm:text-[11px]">{item.label}</p>
              <p className="mt-1 break-words text-sm font-semibold text-[var(--color-text)] sm:text-base">{item.value}</p>
            </div>
          ))}
        </section>

        <footer className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar src={owner?.avatarUrl} name={creatorName} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--color-text)]">{creatorName}</p>
              <p className="truncate text-xs text-[var(--color-text-muted)]">
                {owner?.username ? `@${owner.username}` : "Quiz creator"}
              </p>
            </div>
          </div>

          {status === "published" && onPlay && (
            <button
              type="button"
              onClick={onPlay}
              className={cn(
                "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-gradient px-7 py-3 text-sm font-semibold text-white shadow-sm transition",
                "hover:brightness-[0.97] active:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
                "sm:w-auto"
              )}
            >
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4">
                <path d="M5.75 4.75v10.5a.75.75 0 0 0 1.13.65l8.75-5.25a.75.75 0 0 0 0-1.3L6.88 4.1a.75.75 0 0 0-1.13.65Z" />
              </svg>
              Play this quiz
            </button>
          )}
        </footer>
      </div>
    </article>
  );
}
