import { useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import QuizGrid from "../../components/quiz/QuizGrid";
import QuizFilters from "../../components/quiz/QuizFilters";
import QuizSearchBar from "../../components/quiz/QuizSearchBar";
import { useQuizLibrary } from "../../hooks/useQuizLibrary";
import { getActiveSubjects } from "../../services/subject.service";
import { getActiveLanguages } from "../../services/language.service";
import { useUiStore } from "../../store";

export default function LibraryPage() {
  const [subjects, setSubjects] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [subjectsLoading, setSubjectsLoading] = useState(true);
  const { toast } = useUiStore();
  const {
    quizzes,
    loading,
    hasMore,
    filters,
    fetchQuizzes,
    fetchNextPage,
    applyFilter,
    search,
    resetFilters,
  } = useQuizLibrary();

  useEffect(() => {
    let active = true;

    async function loadLibraryData() {
      fetchQuizzes({ page: 1 });
      setSubjectsLoading(true);
      try {
        const [result, languageResult] = await Promise.all([getActiveSubjects(), getActiveLanguages()]);
        if (active) {
          setSubjects(Array.isArray(result) ? result : []);
          setLanguages(Array.isArray(languageResult) ? languageResult : []);
        }
      } catch (error) {
        if (active) {
          setSubjects([]);
          setLanguages([]);
          toast?.error?.(error?.message || "Could not load subjects.");
        }
      } finally {
        if (active) setSubjectsLoading(false);
      }
    }

    loadLibraryData();
    return () => { active = false; };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quiz Library"
        description="Explore quizzes created by the community."
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <QuizSearchBar
            value={filters.search}
            onChange={(value) => search(value)}
            onClear={() => search("")}
          />
        </div>
        <QuizFilters
          filters={filters}
          subjects={subjects}
          languages={languages}
          loading={subjectsLoading || loading}
          onFilter={applyFilter}
          onReset={resetFilters}
        />
      </div>

      <QuizGrid quizzes={quizzes} loading={loading} />

      {hasMore && (
        <div className="flex justify-center pt-2">
          <button
            onClick={fetchNextPage}
            disabled={loading}
            className="px-6 py-2.5 rounded-[var(--radius-btn)] border border-[var(--color-border)] text-sm font-medium text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors touch-target"
          >
            {loading ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}

LibraryPage.layout = "main";