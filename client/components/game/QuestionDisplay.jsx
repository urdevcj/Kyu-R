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
      <div className="flex flex-col gap-4 rounded-[1.5rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0 flex-1">
          <QuestionCounter
            current={currentIndex + 1}
            total={total}
            variant="default"
            showProgress
          />
        </div>

        {(subject || difficulty) && (
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            {subject && <SubjectTag subject={subject} size="sm" />}
            {difficulty && <DifficultyBadge difficulty={difficulty} size="sm" />}
          </div>
        )}
      </div>

      <h2
        className={cn(
          "rounded-[1.75rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] px-5 py-8 font-display text-xl font-semibold leading-relaxed text-[var(--md-sys-color-on-surface)] shadow-[0_0.5rem_1.5rem_rgb(20_20_40/0.035)] sm:px-7 sm:py-10 sm:text-2xl lg:text-[1.75rem]"
        )}
      >
        {text}
      </h2>
    </div>
  );
}