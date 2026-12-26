import { useEffect, useState } from "react";
import KyuIcon from "@/components/icons";
import { useModal } from "@/hooks/useModal";
import { cn } from "@/utils/cn";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

const VARIANT_CONFIG = {
  primary: {
    confirm: "primary",
    icon: <KyuIcon name="check" className="h-5 w-5" />,
  },
  destructive: {
    confirm: "destructive",
    icon: <KyuIcon name="warning" className="h-5 w-5" />,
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
    <Modal isOpen={isOpen} onClose={closeModal} title={title} size="sm">
      <div className="flex flex-col gap-5">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl",
              isDestructive
                ? "bg-[var(--kyu-error)]/10 text-[var(--kyu-error)]"
                : "bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]"
            )}
          >
            {variantConfig.icon}
          </span>
          {description && (
            <p className="min-w-0 pt-1 text-sm leading-relaxed text-[var(--kyu-muted)]">
              {description}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-[var(--kyu-border)] pt-4 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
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
