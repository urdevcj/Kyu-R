import { cn } from "@/utils/cn";

const UP_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M9.47 6.47a.75.75 0 0 1 1.06 0l3.75 3.75a.75.75 0 1 1-1.06 1.06L10 8.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06l3.75-3.75z"
      clipRule="evenodd"
    />
  </svg>
);

const DOWN_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06z"
      clipRule="evenodd"
    />
  </svg>
);

export default function QuestionReorderHandle({
  index,
  total,
  onReorder,
  disabled = false,
}) {
  const isFirst = index === 0;
  const isLast = index === total - 1;

  function handleMove(direction) {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    onReorder(index, targetIndex);
  }

  return (
    <div
      role="group"
      aria-label={`Reorder question ${index + 1}`}
      className="flex flex-col items-center gap-0.5 pt-2"
    >
      <button
        type="button"
        onClick={() => handleMove("up")}
        disabled={disabled || isFirst}
        aria-label={`Move question ${index + 1} up`}
        className={cn(
          "flex h-6 w-6 items-center justify-center rounded transition-colors",
          "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
          "dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-200",
          (disabled || isFirst) && "cursor-not-allowed opacity-30"
        )}
      >
        {UP_ICON}
      </button>

      <button
        type="button"
        onClick={() => handleMove("down")}
        disabled={disabled || isLast}
        aria-label={`Move question ${index + 1} down`}
        className={cn(
          "flex h-6 w-6 items-center justify-center rounded transition-colors",
          "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
          "dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-200",
          (disabled || isLast) && "cursor-not-allowed opacity-30"
        )}
      >
        {DOWN_ICON}
      </button>
    </div>
  );
}