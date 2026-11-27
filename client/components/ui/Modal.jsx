import { useEffect, useRef, useId } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";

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
  open = false,
  onClose,
  title,
  description,
  size = "md",
  dismissable = true,
  hideCloseButton = false,
  className,
  children,
}) => {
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

  // Save focus position before the modal opens so we can restore it on close.
  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement;
    }
  }, [open]);

  // Move focus into the panel when it opens, return it on close.
  useEffect(() => {
    if (!open || !panelRef.current) return;

    const firstFocusable = panelRef.current.querySelector(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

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

      const focusable = Array.from(
        panelRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );

      if (focusable.length === 0) return;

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
          "bg-black/50 backdrop-blur-sm",
          // Center on tablet and above; bottom-sheet on mobile
          "sm:items-center",
          // Entrance animation
          "animate-in fade-in duration-200"
        )}
      >
        {/* Panel */}
        <div
          ref={panelRef}
          tabIndex={-1}
          className={cn(
            "relative w-full rounded-t-2xl bg-white outline-none",
            "shadow-xl ring-1 ring-black/5",
            // Dark mode
            "dark:bg-neutral-900 dark:ring-white/10",
            // Rounded on all sides on tablet and above
            "sm:rounded-2xl",
            // Size cap
            sizeStyles[size],
            // Entrance animation — slides up on mobile, scales in on desktop
            "animate-in slide-in-from-bottom-4 duration-200",
            "sm:animate-in sm:zoom-in-95 sm:duration-200",
            // Safe area padding for mobile home indicator
            "pb-[env(safe-area-inset-bottom,0px)]",
            className
          )}
        >
          {/* Header */}
          {(title || !hideCloseButton) && (
            <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4">
              <div className="flex flex-col gap-1">
                {title && (
                  <h2
                    id={titleId}
                    className="text-base font-semibold text-neutral-900 dark:text-neutral-100"
                  >
                    {title}
                  </h2>
                )}
                {description && (
                  <p
                    id={descriptionId}
                    className="text-sm text-neutral-500 dark:text-neutral-400"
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
                    "shrink-0 rounded-lg p-1.5 -mt-1 -mr-1",
                    "text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                    "transition-colors duration-150",
                    "dark:text-neutral-500 dark:hover:text-neutral-300 dark:hover:bg-neutral-800",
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
          <div className="px-6 pb-6">{children}</div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;