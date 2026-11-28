import { useState } from "react";
import useAuthStore from "@/store/authStore";
import { saveQuiz, unsaveQuiz } from "@/services/user.service";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/utils/cn";

export default function SaveQuizButton({ quizId, isSaved: initialIsSaved, className }) {
  const { user } = useAuthStore();
  const { addToast } = useToast();

  const [saved, setSaved] = useState(initialIsSaved ?? false);
  const [loading, setLoading] = useState(false);

  // Not rendered for guests — no account to save to.
  if (!user) return null;

  async function handleToggle(e) {
    // Prevent the card's Link from triggering when this button is clicked.
    e.preventDefault();
    e.stopPropagation();

    if (loading) return;
    setLoading(true);

    // Optimistic update so the UI responds instantly.
    const next = !saved;
    setSaved(next);

    try {
      await (next ? saveQuiz(quizId) : unsaveQuiz(quizId));
    } catch {
      // Revert on failure and let the user know.
      setSaved(!next);
      addToast({
        variant: "error",
        message: next
          ? "Couldn't save this quiz. Please try again."
          : "Couldn't unsave this quiz. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      aria-label={saved ? "Unsave quiz" : "Save quiz"}
      aria-pressed={saved}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
        "text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100",
        "dark:text-neutral-500 dark:hover:text-neutral-200 dark:hover:bg-neutral-800",
        saved && "text-brand hover:text-brand/80 dark:text-brand dark:hover:text-brand/80",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
    >
      <svg
        viewBox="0 0 20 20"
        className="h-4 w-4"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={1.5}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M17 3H3a1 1 0 0 0-1 1v13.586a.5.5 0 0 0 .854.353L10 11l7.146 6.939A.5.5 0 0 0 18 17.586V4a1 1 0 0 0-1-1z"
        />
      </svg>
    </button>
  );
}