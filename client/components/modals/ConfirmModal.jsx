import { useEffect, useState } from "react";
import { useModal } from "@/hooks/useModal";
import { cn } from "@/utils/cn";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

const VARIANT_CONFIG = {
  primary: {
    confirm: "primary",
    icon: null,
  },
  destructive: {
    confirm: "destructive",
    icon: (
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
};

export default function ConfirmModal() {
  const { modal, modalProps, closeModal } = useModal();
  const [loading, setLoading] = useState(false);
  const [lastModalProps, setLastModalProps] = useState({});
  const isOpen = modal === "confirm";

  useEffect(() => {
    if (isOpen) setLastModalProps(modalProps ?? {});
  }, [isOpen, modalProps]);

  const activeProps = isOpen ? (modalProps ?? {}) : lastModalProps;
  const {
    title,
    description,
    confirmLabel = "Confirm",
    confirmVariant = "primary",
    onConfirm,
  } = activeProps;

  async function handleConfirm() {
    if (loading || typeof onConfirm !== "function") return;
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
    }
  }

  const variantConfig =
    VARIANT_CONFIG[confirmVariant] ?? VARIANT_CONFIG.primary;

  const isDestructive = confirmVariant === "destructive";

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeModal}
      title={title}
      size="sm"
    >
      <div className="flex flex-col gap-5">
        {/* Warning icon for destructive actions */}
        {isDestructive && variantConfig.icon && (
          <div className="flex justify-center">
            <span
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-full",
                "bg-error/10 text-error dark:bg-error/15"
              )}
            >
              {variantConfig.icon}
            </span>
          </div>
        )}

        {description && (
          <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
            {description}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            size="md"
            className="w-full sm:w-fit"
            onClick={closeModal}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant={variantConfig.confirm}
            size="md"
            className="w-full sm:w-fit"
            onClick={handleConfirm}
            loading={loading}
            disabled={loading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}