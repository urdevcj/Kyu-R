import { useEffect, useRef, useId, useState } from "react";
import KyuIcon from "@/components/icons";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";

const FOCUSABLE_SELECTOR = [
  "button:not(:disabled)",
  "a[href]",
  'input:not(:disabled):not([type="hidden"])',
  "select:not(:disabled)",
  "textarea:not(:disabled)",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

const getFocusableElements = (container) =>
  Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      !element.matches(':disabled, [aria-disabled="true"]') &&
      !element.closest('[hidden], [inert], [aria-hidden="true"]')
  );

const sizeStyles = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  full: "max-w-full mx-4",
};

// Keep body scrolling locked until the last stacked modal has closed.
let openModalCount = 0;
let previousBodyOverflow = "";
const openModalStack = [];

const Modal = ({
  open: openProp = false,
  isOpen,
  onOpen,
  onClose,
  title,
  ariaLabel,
  description,
  size = "md",
  dismissable = true,
  hideCloseButton = false,
  className,
  contentClassName,
  children,
}) => {
  const open = isOpen ?? openProp;
  const [mounted, setMounted] = useState(open);
  const [motionState, setMotionState] = useState(open ? "opening" : "closed");
  const titleId = useId();
  const descriptionId = useId();
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setMotionState("opening");
      return undefined;
    }

    if (!mounted) return undefined;

    setMotionState("closing");
    const timer = window.setTimeout(() => {
      setMounted(false);
      setMotionState("closed");
    }, 240);

    return () => window.clearTimeout(timer);
  }, [open, mounted]);

  useEffect(() => {
    if (!mounted) return;

    if (openModalCount === 0) {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    openModalCount += 1;

    return () => {
      openModalCount = Math.max(0, openModalCount - 1);
      if (openModalCount === 0) {
        document.body.style.overflow = previousBodyOverflow;
        previousBodyOverflow = "";
      }
    };
  }, [mounted]);

  useEffect(() => {
    if (open) onOpen?.();
  }, [open, onOpen]);

  useEffect(() => {
    if (open) previousFocusRef.current = document.activeElement;
  }, [open]);

  useEffect(() => {
    if (!mounted || !panelRef.current) return;

    const panel = panelRef.current;
    openModalStack.push(panel);
    const firstFocusable = getFocusableElements(panel)[0];

    const timer = window.setTimeout(() => {
      if (openModalStack[openModalStack.length - 1] === panel) {
        (firstFocusable ?? panel).focus();
      }
    }, 50);

    return () => {
      window.clearTimeout(timer);
      const wasTopModal = openModalStack[openModalStack.length - 1] === panel;
      const stackIndex = openModalStack.lastIndexOf(panel);
      if (stackIndex !== -1) openModalStack.splice(stackIndex, 1);

      const previousFocus = previousFocusRef.current;
      const nextTopModal = openModalStack[openModalStack.length - 1];
      if (
        wasTopModal &&
        previousFocus?.isConnected &&
        (!nextTopModal || nextTopModal.contains(previousFocus))
      ) {
        previousFocus.focus();
      }
    };
  }, [mounted]);

  useEffect(() => {
    if (!mounted || !panelRef.current) return;

    const handleKeyDown = (event) => {
      if (openModalStack[openModalStack.length - 1] !== panelRef.current) return;

      if (event.key === "Escape" && dismissable && open) {
        event.stopPropagation();
        onClose?.();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = getFocusableElements(panelRef.current);

      if (focusable.length === 0) {
        event.preventDefault();
        panelRef.current?.focus();
        return;
      }

      if (!panelRef.current.contains(document.activeElement)) {
        event.preventDefault();
        focusable[0].focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mounted, open, dismissable, onClose]);

  const handleOverlayClick = (event) => {
    if (dismissable && event.target === overlayRef.current) onClose?.();
  };

  if (!mounted) return null;

  return createPortal(
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className={cn(
        "fixed inset-0 z-[1000] flex items-center justify-center overflow-y-auto p-4 sm:p-6",
        "bg-[rgb(20_16_40/0.58)]",
        "kyu-modal-overlay"
      )}
      data-state={motionState}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal={open ? "true" : undefined}
        aria-labelledby={title ? titleId : undefined}
        aria-label={!title ? ariaLabel || "Dialog" : undefined}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          "relative my-auto flex max-h-[min(90dvh,48rem)] w-full flex-col overflow-hidden",
          "rounded-2xl border border-[color-mix(in_srgb,var(--kyu-purple)_14%,var(--kyu-border))] bg-[var(--kyu-card)]",
          "text-[var(--kyu-ink)] outline-none shadow-[var(--shadow-modal)]",
          "kyu-modal-panel",
          "pb-[env(safe-area-inset-bottom,0)]",
          sizeStyles[size],
          className
        )}
        data-state={motionState}
      >
        <div
          aria-hidden="true"
          className="h-1 w-full shrink-0 bg-[var(--kyu-purple)]"
        />

        {(title || description || !hideCloseButton) && (
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--kyu-border)] bg-[var(--kyu-card)] px-5 py-4 sm:px-6 sm:py-5">
            <div className="flex min-w-0 flex-col gap-1">
              {title && (
                <h2
                  id={titleId}
                  className="font-display text-lg font-semibold tracking-tight text-[var(--kyu-ink)] sm:text-xl"
                >
                  {title}
                </h2>
              )}
              {description && (
                <p
                  id={descriptionId}
                  className="max-w-prose text-sm leading-relaxed text-[var(--kyu-muted)]"
                >
                  {description}
                </p>
              )}
            </div>

            {!hideCloseButton && (
              <button
                type="button"
                onClick={onClose}
                disabled={!dismissable}
                aria-label="Close dialog"
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                  "text-[var(--kyu-muted)] transition-[background-color,color,transform] duration-200 ease-out",
                  "hover:enabled:bg-[var(--kyu-purple-soft)] hover:enabled:text-[var(--kyu-purple)]",
                  "active:enabled:scale-95 motion-reduce:transition-none",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2",
                  "focus-visible:ring-offset-[var(--kyu-card)]",
                  "disabled:cursor-not-allowed disabled:opacity-40"
                )}
              >
                <KyuIcon name="close" className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        <div
          className={cn(
            "min-h-0 overflow-y-auto overscroll-contain bg-[var(--kyu-card)] px-5 py-5 sm:px-6 sm:py-6",
            contentClassName
          )}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
