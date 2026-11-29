import { useEffect, useState } from "react";
import useAuthStore from "@/store/authStore";
import { saveQuiz, unsaveQuiz } from "@/services/user.service";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/utils/cn";

export default function SaveQuizButton({ quizId, isSaved: initialIsSaved, className }) {
  const { user } = useAuthStore();
  const { addToast } = useToast();

  const [saved, setSaved] = useState(initialIsSaved ?? false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSaved(initialIsSaved ?? false);
  }, [quizId, initialIsSaved]);

  if (!user) return null;

  async function handleToggle(e) {
    e.preventDefault();
    e.stopPropagation();

    if (loading || !quizId) return;
    setLoading(true);

    const next = !saved;
    setSaved(next);

    try {
      await (next ? saveQuiz(quizId) : unsaveQuiz(quizId));
    } catch {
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
      disabled={loading || !quizId}
      aria-label={saved ? "Unsave quiz" : "Save quiz"}
      aria-pressed={saved}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-xl border border-transparent transition-all duration-200",
        "text-neutral-400 hover:border-fuchsia-200 hover:bg-fuchsia-50 hover:text-fuchsia-700",
        "dark:text-neutral-500 dark:hover:border-fuchsia-900/50 dark:hover:bg-fuchsia-950/30 dark:hover:text-fuchsia-300",
        saved && "border-fuchsia-200 bg-gradient-to-br from-pink-500/10 via-fuchsia-500/10 to-violet-500/10 text-fuchsia-700 hover:text-violet-700 dark:border-fuchsia-900/50 dark:from-pink-400/10 dark:via-fuchsia-400/10 dark:to-violet-400/10 dark:text-fuchsia-300",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500 focus-visible:ring-offset-1",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 3H3a1 1 0 0 0-1 1v13.586a.5.5 0 0 0 .854.353L10 11l7.146 6.939A.5.5 0 0 0 18 17.586V4a1 1 0 0 0-1-1z" />
      </svg>
    </button>
  );
}
