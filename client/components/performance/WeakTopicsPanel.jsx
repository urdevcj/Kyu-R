import { cn } from "@/utils/cn";
import ProgressBar from "@/components/ui/ProgressBar";
import SubjectTag from "@/components/ui/SubjectTag";

const WARNING_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 w-4 shrink-0"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"
      clipRule="evenodd"
    />
  </svg>
);

export default function WeakTopicsPanel({ topics, className }) {
  const sorted = [...topics].sort((a, b) => a.accuracy - b.accuracy);

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-4",
        "dark:border-neutral-800 dark:bg-neutral-900",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <span className="text-warning">{WARNING_ICON}</span>
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
            Topics to review
          </span>
          <p className="text-xs text-neutral-400 dark:text-neutral-500">
            Subjects where you score below 60%.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {sorted.map((topic) => (
          <div key={topic.subject} className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <SubjectTag subject={topic.subject} size="sm" />
                <span className="text-xs text-neutral-400 dark:text-neutral-500 shrink-0">
                  {topic.questionsAnswered}{" "}
                  {topic.questionsAnswered === 1 ? "question" : "questions"}
                </span>
              </div>

              <span className="shrink-0 text-sm font-bold tabular-nums text-error dark:text-error/90">
                {topic.accuracy}%
              </span>
            </div>

            <ProgressBar
              value={topic.accuracy}
              max={100}
              size="sm"
              color="error"
              aria-label={`${topic.subject}: ${topic.accuracy}% accuracy`}
            />

            {topic.missedCount != null && (
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Missed{" "}
                <span className="font-semibold text-error">
                  {topic.missedCount}
                </span>{" "}
                {topic.missedCount === 1 ? "question" : "questions"} in this
                topic.
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}