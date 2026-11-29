import { cn } from "@/utils/cn";
import AnswerChoice from "@/components/question/AnswerChoice";

export default function AnswerGrid({
  choices,
  selectedChoiceId,
  correctChoiceId,
  revealed,
  disabled,
  onSelect,
  className,
}) {
  return (
    <div
      role="group"
      aria-label="Answer choices"
      className={cn(
        "grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4",
        className
      )}
    >
      {(Array.isArray(choices) ? choices : []).filter(Boolean).map((choice, index) => {
        const isSelected = choice.id === selectedChoiceId;
        const isCorrect = revealed && isSelected && choice.id === correctChoiceId;
        const isIncorrect = revealed && isSelected && choice.id !== correctChoiceId;
        const isCorrectReveal = revealed && !isSelected && choice.id === correctChoiceId;

        return (
          <AnswerChoice
            key={choice.id}
            choice={choice}
            index={index}
            isSelected={isSelected}
            isCorrect={isCorrect}
            isIncorrect={isIncorrect}
            isCorrectReveal={isCorrectReveal}
            isDisabled={disabled || revealed}
            onClick={!disabled && !revealed ? () => onSelect(choice.id) : undefined}
          />
        );
      })}
    </div>
  );
}