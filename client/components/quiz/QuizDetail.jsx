import useAuthStore from "@/store/authStore";
import { formatRelativeTime, formatCount } from "@/utils/formatters";
import { cn } from "@/utils/cn";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import SubjectTag from "@/components/ui/SubjectTag";
import QuizOwnerActions from "@/components/quiz/QuizOwnerActions";
import QuizStatusBadge from "@/components/quiz/QuizStatusBadge";

const PlayIcon = () => (
  <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4">
    <path d="M5.75 4.75v10.5a.75.75 0 0 0 1.13.65l8.75-5.25a.75.75 0 0 0 0-1.3L6.88 4.1a.75.75 0 0 0-1.13.65Z" />
  </svg>
);

const normalizeDifficulty = (value) => {
  if (typeof value !== "string" || !value.trim()) return "Unknown";
  const normalized = value.trim().toLowerCase();
  const known = ["Easy", "Medium", "Hard", "Expert"];
  return known.find((item) => item.toLowerCase() === normalized) ?? value.trim();
};

export default function QuizDetail({ quiz, onPlay, onDeleted, onStatusChange }) {
  const { user } = useAuthStore();

  if (!quiz || typeof quiz !== "object") return null;

  const {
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
  } = quiz;

  const normalizedSubject = typeof subject === "string" ? subject : subject?.name ?? "Unknown Subject";
  const normalizedDifficulty = normalizeDifficulty(difficulty);
  const creatorName = owner?.displayName ?? "Unknown creator";
  const isOwner = user?.id === owner?.id;
  const stats = [
    { label: "Questions", value: formatCount(questionCount, "question"), mark: "Q" },
    { label: "Plays", value: formatCount(playCount, "play"), mark: "↗" },
    { label: "Created", value: formatRelativeTime(createdAt), mark: "＋" },
    ...(updatedAt && updatedAt !== createdAt
      ? [{ label: "Updated", value: formatRelativeTime(updatedAt), mark: "↻" }]
      : []),
  ];

  return (
    <article className="kyu-quiz-detail" aria-labelledby="quiz-detail-title">
      <div className="kyu-quiz-detail-main">
        <header className="kyu-quiz-detail-header">
          <div className="kyu-quiz-detail-heading">
            <div className="kyu-quiz-detail-kicker">
              <span className="kyu-quiz-detail-live-dot" aria-hidden="true" />
              <span>Community quiz</span>
            </div>
            <h1 id="quiz-detail-title" className="kyu-quiz-detail-title">
              {title || "Untitled quiz"}
            </h1>
            <div className="kyu-quiz-detail-tags">
              <SubjectTag subject={normalizedSubject} size="md" />
              {(Array.isArray(languages) ? languages : []).map((language) => {
                const languageName = typeof language === "string" ? language : language?.name;
                return languageName ? (
                  <Badge key={languageName} variant="default" style="subtle" size="md">
                    {languageName}
                  </Badge>
                ) : null;
              })}
            </div>
          </div>

          {isOwner && (
            <div className="kyu-quiz-detail-owner-actions">
              <QuizOwnerActions
                quiz={quiz}
                onDeleted={onDeleted}
                onStatusChange={onStatusChange}
              />
            </div>
          )}
        </header>

        {isOwner && status !== "published" && (
          <div className="kyu-quiz-detail-status">
            <QuizStatusBadge status={status} />
          </div>
        )}

        <section className="kyu-quiz-detail-description" aria-label="Quiz description">
          <div className="kyu-quiz-detail-section-label">About this quiz</div>
          <p>
            {description || "The creator hasn't added a description for this quiz yet."}
          </p>
        </section>

        <section className="kyu-quiz-detail-metrics" aria-label="Quiz information">
          {stats.map((item, index) => (
            <div
              key={item.label}
              className="kyu-quiz-detail-metric"
              style={{ "--quiz-metric-index": index }}
            >
              <span className="kyu-quiz-detail-metric-mark" aria-hidden="true">{item.mark}</span>
              <span className="kyu-quiz-detail-metric-copy">
                <span className="kyu-quiz-detail-metric-label">{item.label}</span>
                <strong>{item.value}</strong>
              </span>
            </div>
          ))}
        </section>
      </div>

      <aside className="kyu-quiz-detail-rail" aria-label="Quiz launch information">
        <div className="kyu-quiz-detail-difficulty">
          <span className="kyu-quiz-detail-section-label">Difficulty level</span>
          <div className="kyu-quiz-detail-difficulty-value">
            <DifficultyBadge difficulty={normalizedDifficulty} size="lg" />
          </div>
          <p>Check the challenge level before you begin.</p>
        </div>

        <div className="kyu-quiz-detail-creator">
          <span className="kyu-quiz-detail-section-label">Created by</span>
          <div className="kyu-quiz-detail-creator-row">
            <Avatar
              src={owner?.avatarUrl}
              isDeletedAccount={owner?.isDeletedAccount}
              googlePhotoUrl={owner?.googlePhotoUrl}
              name={creatorName}
              size="md"
            />
            <div className="kyu-quiz-detail-creator-copy">
              <strong title={creatorName}>{creatorName}</strong>
              <span>{owner?.username ? `@${owner.username}` : "Quiz creator"}</span>
            </div>
          </div>
        </div>

        {status === "published" && onPlay ? (
          <button type="button" onClick={onPlay} className="kyu-quiz-detail-play">
            <span className="kyu-quiz-detail-play-icon"><PlayIcon /></span>
            <span>Play this quiz</span>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
              <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ) : (
          <div className="kyu-quiz-detail-unavailable">
            This quiz isn't currently available to play.
          </div>
        )}
      </aside>
    </article>
  );
}
