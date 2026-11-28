import { cn } from "@/utils/cn";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import SubjectTag from "@/components/ui/SubjectTag";
import QuestionCounter from "@/components/question/QuestionCounter";

export default function QuestionDisplay({
  question,
  currentIndex,
  total,
  className,
}) {
  const { text = "", difficulty, subject } = question ?? {};

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {/* Progress and meta */}
      <div className="flex flex-col gap-3">
        <QuestionCounter
          current={currentIndex + 1}
          total={total}
          variant="game"
          showProgress
        />

        <div className="flex flex-wrap items-center gap-2">
          {subject && <SubjectTag subject={subject} size="sm" />}
          {difficulty && <DifficultyBadge difficulty={difficulty} size="sm" />}
        </div>
      </div>

      {/* Question text */}
      <div
        role="heading"
        aria-level={2}
        className={cn(
          "text-lg font-semibold leading-snug text-neutral-900 dark:text-neutral-50",
          "sm:text-xl lg:text-2xl"
        )}
      >
        {text}
      </div>
    </div>
  );
}