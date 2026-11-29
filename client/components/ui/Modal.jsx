import { useEffect, useRef, useId } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";

const FOCUSABLE_SELECTOR = [
  "button:not(:disabled)",
  "a[href]",
  "input:not(:disabled):not([type=\"hidden\"])",
  "select:not(:disabled)",
  "textarea:not(:disabled)",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

const getFocusableElements = (container) =>
  Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      !element.matches(":disabled, [aria-disabled=\"true\"]") &&
      !element.closest("[hidden], [inert], [aria-hidden=\"true\"]")
  );

const sizeStyles = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  full: "max-w-full mx-4",
};

// Tracks how many modals are currently open so the body scroll lock
// is only released when the last one closes.
let openModalCount = 0;

const Modal = ({
  open: openProp = false,
  isOpen,
  onOpen,
  onClose,
  title,
  description,
  size = "md",
  dismissable = true,
  hideCloseButton = false,
  className,
  children,
}) => {
  const open = isOpen ?? openProp;
  const titleId = useId();
  const descriptionId = useId();
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const previousFocusRef = useRef(null);

  // Lock body scroll while open. Stacked modals each increment the counter
  // so the lock only releases when every modal is gone.
  useEffect(() => {
    if (!open) return;

    openModalCount++;
    document.body.style.overflow = "hidden";

    return () => {
      openModalCount--;
      if (openModalCount === 0) {
        document.body.style.overflow = "";
      }
    };
  }, [open]);

  // Notify callers after the modal has entered its open state.
  useEffect(() => {
    if (open) onOpen?.();
  }, [open, onOpen]);

  // Save focus position before the modal opens so we can restore it on close.
  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement;
    }
  }, [open]);

  // Move focus into the panel when it opens, return it on close.
  useEffect(() => {
    if (!open || !panelRef.current) return;

    const firstFocusable = getFocusableElements(panelRef.current)[0];

    // Slight delay so the panel has finished its entrance transition
    // before we move focus — avoids a flash of focus ring mid-animation.
    const timer = setTimeout(() => {
      (firstFocusable ?? panelRef.current).focus();
    }, 50);

    return () => {
      clearTimeout(timer);
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
      }
    };
  }, [open]);

  // Trap focus inside the panel while it's open.
  useEffect(() => {
    if (!open || !panelRef.current) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && dismissable) {
        e.stopPropagation();
        onClose?.();
        return;
      }

      if (e.key !== "Tab") return;

      const focusable = getFocusableElements(panelRef.current);

      if (focusable.length === 0) {
        e.preventDefault();
        panelRef.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, dismissable, onClose]);

  const handleOverlayClick = (e) => {
    // Only close if the click landed directly on the overlay, not bubbled
    // up from inside the panel.
    if (dismissable && e.target === overlayRef.current) {
      onClose?.();
    }
  };

  if (!open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descriptionId : undefined}
    >
      {/* Overlay */}
      <div
        ref={overlayRef}
        onClick={handleOverlayClick}
        className={cn(
          "fixed inset-0 z-50 flex items-end justify-center",
          "bg-[var(--md-sys-color-scrim)]/40",
          // Center on tablet and above; bottom-sheet on mobile
          "sm:items-center",
          // Entrance animation
          "kyu-modal-overlay"
        )}
      >
        {/* Panel */}
        <div
          ref={panelRef}
          tabIndex={-1}
          className={cn(
            "relative w-full overflow-hidden rounded-t-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] outline-none",
            "shadow-[var(--md-sys-elevation-level3)]",
            // Dark mode
            "",
            // Rounded on all sides on tablet and above
            "sm:rounded-[var(--md-sys-shape-corner-extra-large)]",
            // Size cap
            sizeStyles[size],
            // Entrance animation — slides up on mobile, scales in on desktop
            "kyu-modal-panel",
            // Safe area padding for mobile home indicator
            "pb-[env(safe-area-inset-bottom,0)]",
            className
          )}
        >
          {/* Header */}
          {(title || !hideCloseButton) && (
            <div className="flex items-start justify-between gap-4 border-b border-[var(--md-sys-color-outline-variant)] px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
              <div className="flex flex-col gap-1">
                {title && (
                  <h2
                    id={titleId}
                    className="text-lg font-semibold tracking-normal text-[var(--md-sys-color-on-surface)]"
                  >
                    {title}
                  </h2>
                )}
                {description && (
                  <p
                    id={descriptionId}
                    className="text-sm text-[var(--md-sys-color-on-surface-variant)]"
                  >
                    {description}
                  </p>
                )}
              </div>

              {!hideCloseButton && (
                <button
                  onClick={onClose}
                  disabled={!dismissable}
                  aria-label="Close"
                  className={cn(
                    "-mr-1 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                    "text-[var(--md-sys-color-on-surface-variant)] transition-colors duration-150 hover:bg-[var(--md-sys-color-on-surface)]/[0.08] hover:text-[var(--md-sys-color-on-surface)]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2",
                    "focus-visible:ring-offset-[var(--md-sys-color-surface-container-high)]",
                    !dismissable && "cursor-not-allowed opacity-30"
                  )}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-4 w-4"
                  >
                    <path d="M3 3l10 10M13 3L3 13" />
                  </svg>
                </button>
              )}
            </div>
          )}

          {/* Content */}
          <div className="px-5 pb-5 pt-5 sm:px-6 sm:pb-6">{children}</div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;