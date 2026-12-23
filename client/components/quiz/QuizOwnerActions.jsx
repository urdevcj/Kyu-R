import { useState } from "react";
import KyuIcon from "@/components/icons";
import { useRouter } from "next/router";
import { publishQuiz, unpublishQuiz, deleteQuiz } from "@/services/quiz.service";
import { useToast } from "@/hooks/useToast";
import { useModal } from "@/hooks/useModal";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";

const EDIT_ICON = <KyuIcon name="create" className="h-4 w-4" />;

const PUBLISH_ICON = <KyuIcon name="upload" className="h-4 w-4" />;

const UNPUBLISH_ICON = <KyuIcon name="unpublish" className="h-4 w-4" />;

const DELETE_ICON = <KyuIcon name="trash" className="h-4 w-4" />;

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