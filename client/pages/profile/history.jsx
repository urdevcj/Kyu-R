import { useEffect } from "react";
import PageHeader from "../../components/layout/PageHeader";
import { QuizHistoryList } from "../../components/profile/QuizHistoryList";
import { useProfile } from "../../hooks/useProfile";

export default function HistoryPage() {
  const { history, loading, fetchHistory } = useProfile();

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quiz History"
        description="All your past quiz sessions."
      />

      <QuizHistoryList history={history} loading={loading} />
    </div>
  );
}

HistoryPage.layout = "main";