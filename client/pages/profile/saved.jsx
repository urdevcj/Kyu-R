import { useEffect } from "react";
import { useRouter } from "next/router";
import { ROUTES } from "@/utils/constants";

export default function RemovedSavedQuizzesPage() {
  const router = useRouter();

  useEffect(() => {
    if (router.isReady) {
      void router.replace(ROUTES.PROFILE);
    }
  }, [router]);

  return (
    <p className="sr-only" role="status">
      Saved quizzes are no longer available. Redirecting to your profile.
    </p>
  );
}

RemovedSavedQuizzesPage.layout = "main";
