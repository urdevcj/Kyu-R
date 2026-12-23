import { useState } from "react";
import KyuIcon from "@/components/icons";
import { useRouter } from "next/router";
import { publishQuiz, unpublishQuiz, deleteQuiz } from "@/services/quiz.service";
import { useToast } from "@/hooks/useToast";
import { useModal } from "@/hooks/useModal";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";

const EDIT_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M5.433 13.917l1.262-3.155A4 4 0 0 1 7.58 9.42l6.92-6.918a2.121 2.121 0 0 1 3 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 0 1-.65-.65z" />
    <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0 0 10 3H4.75A2.75 2.75 0 0 0 2 5.75v9.5A2.75 2.75 0 0 0 4.75 18h9.5A2.75 2.75 0 0 0 17 15.25V10a.75.75 0 0 0-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5z" />
  </svg>
);

const PUBLISH_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M10 2a.75.75 0 0 1 .75.75v5.59l1.95-2.1a.75.75 0 1 1 1.1 1.02l-3.25 3.5a.75.75 0 0 1-1.1 0L6.2 7.26a.75.75 0 1 1 1.1-1.02l1.95 2.1V2.75A.75.75 0 0 1 10 2z" />
    <path d="M5.273 4.5a1.25 1.25 0 0 0-1.205.918l-1.523 5.52a2.25 2.25 0 0 0-.044.502v3.01c0 1.243 1.007 2.25 2.25 2.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-3.01a2.25 2.25 0 0 0-.044-.502l-1.523-5.52A1.25 1.25 0 0 0 14.727 4.5H5.273z" />
  </svg>
);

const UNPUBLISH_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
  </svg>
);

const DELETE_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5z" clipRule="evenodd" />
  </svg>
);

export default function QuizOwnerActions({ quiz, onDeleted, onStatusChange }) {
  const quizId = quiz?.id;
  const status = quiz?.status;
  const router = useRouter();
  const { addToast } = useToast();
  const { openModal, closeModal } = useModal();

  const [publishLoading, setPublishLoading] = useState(false);
  const [unpublishLoading, setUnpublishLoading] = useState(false);

  const isPublished = status === "published";

  async function handlePublish() {
    setPublishLoading(true);
    try {
      const updated = await publishQuiz(quizId);
      onStatusChange?.(updated);
      addToast({ variant: "success", message: "Quiz published successfully." });
    } catch (err) {
      addToast({
        variant: "error",
        message: err.message ?? "Failed to publish. Please try again.",
      });
    } finally {
      setPublishLoading(false);
    }
  }

  async function handleUnpublish() {
    setUnpublishLoading(true);
    try {
      const updated = await unpublishQuiz(quizId);
      onStatusChange?.(updated);
      addToast({ variant: "info", message: "Quiz removed from the library." });
    } catch (err) {
      addToast({
        variant: "error",
        message: err.message ?? "Failed to unpublish. Please try again.",
      });
    } finally {
      setUnpublishLoading(false);
    }
  }

  function handleDeleteRequest() {
    openModal("confirm", {
      title: "Delete quiz",
      description:
        "This will permanently delete the quiz and all its questions. This cannot be undone.",
      confirmLabel: "Delete",
      confirmVariant: "destructive",
      onConfirm: async () => {
        try {
          await deleteQuiz(quizId);
          closeModal();
          onDeleted?.();
          addToast({ variant: "success", message: "Quiz deleted." });
        } catch (err) {
          closeModal();
          addToast({
            variant: "error",
            message: err.message ?? "Failed to delete. Please try again.",
          });
        }
      },
    });
  }

  const anyLoading = publishLoading || unpublishLoading;

  return (
    <div className={cn("flex items-center gap-2")}>
      <Button
        variant="secondary"
        size="sm"
        leftIcon={EDIT_ICON}
        disabled={anyLoading}
        onClick={() => router.push(ROUTES.QUIZ_EDIT(quizId))}
      >
        Edit
      </Button>

      {isPublished ? (
        <Button
          variant="ghost"
          size="sm"
          leftIcon={UNPUBLISH_ICON}
          loading={unpublishLoading}
          disabled={anyLoading}
          onClick={handleUnpublish}
        >
          Unpublish
        </Button>
      ) : (
        <Button
          variant="primary"
          size="sm"
          leftIcon={PUBLISH_ICON}
          loading={publishLoading}
          disabled={anyLoading}
          onClick={handlePublish}
        >
          Publish
        </Button>
      )}

      <Button
        variant="destructive-ghost"
        size="sm"
        leftIcon={DELETE_ICON}
        disabled={anyLoading || isPublished}
        title={isPublished ? "Unpublish the quiz before deleting it." : undefined}
        onClick={handleDeleteRequest}
        aria-label="Delete quiz"
      >
        Delete
      </Button>
    </div>
  );
}