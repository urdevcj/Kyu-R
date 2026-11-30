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
    <div className={cn("flex flex-col gap-5", className)}>
      {/* Progress and meta */}
      <div className="flex flex-col gap-4">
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
      <h2
        className={cn(
          "rounded-[1.75rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-5 py-7 text-xl font-semibold leading-relaxed text-[var(--md-sys-color-on-surface)] shadow-sm sm:px-7 sm:py-9",
          "sm:px-6 sm:py-7 sm:text-2xl lg:text-[1.75rem]"
        )}
      >
        {text}
      </h2>
    </div>
  );
}