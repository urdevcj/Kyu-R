import { useEffect } from "react";
import { useRouter } from "next/router";
import PageHeader from "../components/layout/PageHeader";
import { QuizGrid } from "../components/quiz/QuizGrid";
import { useAuthStore } from "../store";
import { useModal } from "../hooks/useModal";
import { useQuizLibrary } from "../hooks/useQuizLibrary";
import { useScheduledAccess } from "../hooks/useScheduledAccess";
import { ROUTES } from "../utils/constants";
import { cn } from "../utils/cn";

export default function DashboardPage() {
  const router = useRouter();
  const { user, highestRole } = useAuthStore();
  const { openModal } = useModal();
  const { quizzes, loading, fetchQuizzes } = useQuizLibrary();
  const { allowed, checked } = useScheduledAccess();

  useEffect(() => {
    fetchQuizzes({ limit: 8 });
  }, []);

  return (
    <div className="space-y-8">
      <div className="rounded-[var(--radius-card)] bg-[var(--color-brand)] px-6 py-8 text-white">
        <p className="text-sm font-medium opacity-80">
          Welcome back
        </p>
        <h1 className="font-display font-bold text-2xl mt-1">
          {user?.displayName ?? "Player"}
        </h1>
        <p className="text-sm opacity-70 mt-1">{highestRole}</p>

        <div className="flex flex-wrap gap-3 mt-6">
          <button
            onClick={() => openModal("quickJoin")}
            className="px-5 py-2.5 rounded-[var(--radius-btn)] bg-white text-[var(--color-brand)] text-sm font-semibold hover:bg-opacity-90 transition-colors touch-target"
          >
            Quick Join
          </button>
          <button
            onClick={() => router.push(ROUTES.ROOM_CREATE)}
            className="px-5 py-2.5 rounded-[var(--radius-btn)] bg-white bg-opacity-20 text-white text-sm font-semibold hover:bg-opacity-30 transition-colors touch-target"
          >
            Host Game
          </button>
        </div>
      </div>

      {checked && !allowed && (
        <div className="rounded-[var(--radius-card)] border border-[var(--color-warning)] bg-[var(--color-warning-bg)] px-5 py-4">
          <p className="text-sm font-medium text-[var(--color-warning)]">
            Platform access is currently outside the scheduled window. Quiz sessions are unavailable at this time.
          </p>
        </div>
      )}

      <section>
        <PageHeader
          title="Recent Quizzes"
          actions={
            <button
              onClick={() => router.push(ROUTES.LIBRARY)}
              className="text-sm font-medium text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] transition-colors"
            >
              View all
            </button>
          }
        />
        <QuizGrid quizzes={quizzes} loading={loading} />
      </section>
    </div>
  );
}

DashboardPage.layout = "main";