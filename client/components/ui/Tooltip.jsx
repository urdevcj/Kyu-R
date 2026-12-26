import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";

const GAP = 10;
const VIEWPORT_MARGIN = 8;
const EXIT_DURATION = 140;
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const PLACEMENTS = {
  top: {
    opposite: "bottom",
    getPosition: (trigger, tooltip) => ({
      top: trigger.top - tooltip.height - GAP,
      left: trigger.left + trigger.width / 2 - tooltip.width / 2,
    }),
    origin: "center bottom",
    arrow:
      "bottom-[-0.25rem] border-t-[var(--kyu-ink)] border-l-transparent border-r-transparent border-b-transparent",
  },
  bottom: {
    opposite: "top",
    getPosition: (trigger, tooltip) => ({
      top: trigger.bottom + GAP,
      left: trigger.left + trigger.width / 2 - tooltip.width / 2,
    }),
    origin: "center top",
    arrow:
      "top-[-0.25rem] border-b-[var(--kyu-ink)] border-l-transparent border-r-transparent border-t-transparent",
  },
  left: {
    opposite: "right",
    getPosition: (trigger, tooltip) => ({
      top: trigger.top + trigger.height / 2 - tooltip.height / 2,
      left: trigger.left - tooltip.width - GAP,
    }),
    origin: "right center",
    arrow:
      "right-[-0.25rem] border-l-[var(--kyu-ink)] border-t-transparent border-b-transparent border-r-transparent",
  },
  right: {
    opposite: "left",
    getPosition: (trigger, tooltip) => ({
      top: trigger.top + trigger.height / 2 - tooltip.height / 2,
      left: trigger.right + GAP,
    }),
    origin: "left center",
    arrow:
      "left-[-0.25rem] border-r-[var(--kyu-ink)] border-t-transparent border-b-transparent border-l-transparent",
  },
};

const getAvailableSpace = (placement, trigger) => {
  switch (placement) {
    case "top":
      return trigger.top - GAP - VIEWPORT_MARGIN;
    case "bottom":
      return window.innerHeight - trigger.bottom - GAP - VIEWPORT_MARGIN;
    case "left":
      return trigger.left - GAP - VIEWPORT_MARGIN;
    case "right":
      return window.innerWidth - trigger.right - GAP - VIEWPORT_MARGIN;
    default:
      return 0;
  }
};

const clampPosition = (position, tooltip) => ({
  top: Math.max(
    VIEWPORT_MARGIN,
    Math.min(
      position.top,
      window.innerHeight - tooltip.height - VIEWPORT_MARGIN
    )
  ),
  left: Math.max(
    VIEWPORT_MARGIN,
    Math.min(
      position.left,
      window.innerWidth - tooltip.width - VIEWPORT_MARGIN
    )
  ),
});

const getMaxWidth = (maxWidth) =>
  typeof maxWidth === "number"
    ? `min(${maxWidth}px, calc(100vw - 1rem))`
    : `min(${maxWidth}, calc(100vw - 1rem))`;

const Tooltip = ({
  content,
  placement = "top",
  delay = 300,
  disabled = false,
  maxWidth = 240,
  children,
}) => {
  const [visible, setVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, arrowOffset: 0 });
  const [resolvedPlacement, setResolvedPlacement] = useState(
    PLACEMENTS[placement] ? placement : "top"
  );

  const tooltipId = useId();
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const showTimerRef = useRef(null);
  const hideTimerRef = useRef(null);
  const exitTimerRef = useRef(null);
  const frameRef = useRef(null);
  const triggerHoveredRef = useRef(false);
  const tooltipHoveredRef = useRef(false);
  const triggerFocusedRef = useRef(false);
  const dismissedRef = useRef(false);

  const clearTimers = useCallback(() => {
    window.clearTimeout(showTimerRef.current);
    window.clearTimeout(hideTimerRef.current);
    window.clearTimeout(exitTimerRef.current);
  }, []);

  const computePosition = useCallback(() => {
    if (!triggerRef.current || !tooltipRef.current) return;

    const trigger = triggerRef.current.getBoundingClientRect();
    const tooltip = tooltipRef.current.getBoundingClientRect();
    const preferred = PLACEMENTS[placement] ? placement : "top";
    const candidates = [
      preferred,
      PLACEMENTS[preferred].opposite,
      ...Object.keys(PLACEMENTS).filter(
        (candidate) =>
          candidate !== preferred &&
          candidate !== PLACEMENTS[preferred].opposite
      ),
    ];

    const fits = (candidate) => {
      const next = PLACEMENTS[candidate].getPosition(trigger, tooltip);
      return (
        next.top >= VIEWPORT_MARGIN &&
        next.left >= VIEWPORT_MARGIN &&
        next.top + tooltip.height <= window.innerHeight - VIEWPORT_MARGIN &&
        next.left + tooltip.width <= window.innerWidth - VIEWPORT_MARGIN
      );
    };

    const resolved =
      candidates.find(fits) ||
      candidates.reduce((best, candidate) =>
        getAvailableSpace(candidate, trigger) >
        getAvailableSpace(best, trigger)
          ? candidate
          : best
      );

    const next = PLACEMENTS[resolved].getPosition(trigger, tooltip);
    const clamped = clampPosition(next, tooltip);
    const isVertical = resolved === "top" || resolved === "bottom";
    const anchor = isVertical
      ? trigger.left + trigger.width / 2 - clamped.left
      : trigger.top + trigger.height / 2 - clamped.top;
    const arrowLimit = Math.max(
      12,
      (isVertical ? tooltip.width : tooltip.height) - 12
    );

    setResolvedPlacement(resolved);
    setPosition({
      ...clamped,
      arrowOffset: Math.max(12, Math.min(anchor, arrowLimit)),
    });
  }, [placement]);

  // Measure before paint, then keep the popup anchored during scrolling,
  // viewport changes, and dynamic content/trigger size changes.
  useIsomorphicLayoutEffect(() => {
    if (!visible) return undefined;

    const schedulePosition = () => {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = window.requestAnimationFrame(computePosition);
    };

    computePosition();
    window.addEventListener("scroll", schedulePosition, true);
    window.addEventListener("resize", schedulePosition);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(schedulePosition)
        : null;

    if (observer) {
      if (triggerRef.current) observer.observe(triggerRef.current);
      if (tooltipRef.current) observer.observe(tooltipRef.current);
    }

    return () => {
      window.removeEventListener("scroll", schedulePosition, true);
      window.removeEventListener("resize", schedulePosition);
      window.cancelAnimationFrame(frameRef.current);
      observer?.disconnect();
    };
  }, [visible, computePosition]);

  const show = useCallback(() => {
    if (
      disabled ||
      content === null ||
      content === undefined ||
      content === false ||
      content === "" ||
      dismissedRef.current
    ) {
      return;
    }

    clearTimers();
    setIsClosing(false);
    showTimerRef.current = window.setTimeout(() => {
      setVisible(true);
    }, Math.max(0, Number(delay) || 0));
  }, [clearTimers, content, delay, disabled]);

  const hide = useCallback(() => {
    clearTimers();

    if (
      triggerHoveredRef.current ||
      tooltipHoveredRef.current ||
      triggerFocusedRef.current
    ) {
      return;
    }

    hideTimerRef.current = window.setTimeout(() => {
      if (
        triggerHoveredRef.current ||
        tooltipHoveredRef.current ||
        triggerFocusedRef.current
      ) {
        return;
      }

      setIsClosing(true);
      exitTimerRef.current = window.setTimeout(() => {
        setVisible(false);
        setIsClosing(false);
      }, EXIT_DURATION);
    }, 100);

    dismissedRef.current = false;
  }, [clearTimers]);

  const handleTriggerMouseEnter = (event) => {
    triggerHoveredRef.current = true;
    show();
    children.props.onMouseEnter?.(event);
  };

  const handleTriggerMouseLeave = (event) => {
    triggerHoveredRef.current = false;
    hide();
    children.props.onMouseLeave?.(event);
  };

  const handleTriggerFocus = (event) => {
    triggerFocusedRef.current = true;
    show();
    children.props.onFocus?.(event);
  };

  const handleTriggerBlur = (event) => {
    triggerFocusedRef.current = false;
    hide();
    children.props.onBlur?.(event);
  };

  const handleTooltipMouseEnter = () => {
    tooltipHoveredRef.current = true;
    clearTimers();
    setIsClosing(false);
  };

  const handleTooltipMouseLeave = () => {
    tooltipHoveredRef.current = false;
    hide();
  };

  useEffect(() => {
    if (!visible) return undefined;

    const handleDocumentKeyDown = (event) => {
      if (event.key !== "Escape") return;

      dismissedRef.current = true;
      clearTimers();
      setIsClosing(true);
      exitTimerRef.current = window.setTimeout(() => {
        setVisible(false);
        setIsClosing(false);
      }, EXIT_DURATION);
    };

    document.addEventListener("keydown", handleDocumentKeyDown);
    return () => document.removeEventListener("keydown", handleDocumentKeyDown);
  }, [visible, clearTimers]);

  useEffect(() => {
    if (
      !disabled &&
      content !== null &&
      content !== undefined &&
      content !== false &&
      content !== ""
    ) {
      return;
    }

    clearTimers();
    setVisible(false);
    setIsClosing(false);
  }, [clearTimers, content, disabled]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const childRef = isValidElement(children)
    ? children.props?.ref ?? children.ref
    : null;
  const mergedRef = useCallback((node) => {
    triggerRef.current = node;

    if (typeof childRef === "function") {
      childRef(node);
    } else if (childRef && typeof childRef === "object") {
      childRef.current = node;
    }
  }, [childRef]);

  if (!isValidElement(children)) return children ?? null;

  const describedBy = [
    children.props["aria-describedby"],
    visible ? tooltipId : null,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  const trigger = cloneElement(children, {
    ref: mergedRef,
    "aria-describedby": describedBy,
    onMouseEnter: handleTriggerMouseEnter,
    onMouseLeave: handleTriggerMouseLeave,
    onFocus: handleTriggerFocus,
    onBlur: handleTriggerBlur,
    onKeyDown: (event) => children.props.onKeyDown?.(event),
  });

  return (
    <>
      {trigger}

      {visible &&
        createPortal(
          <div
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            data-placement={resolvedPlacement}
            onMouseEnter={handleTooltipMouseEnter}
            onMouseLeave={handleTooltipMouseLeave}
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              maxWidth: getMaxWidth(maxWidth),
              maxHeight: "min(18rem, calc(100dvh - 1rem))",
              overflowY: "auto",
              overscrollBehavior: "contain",
              zIndex: 9999,
              transformOrigin: PLACEMENTS[resolvedPlacement].origin,
              backgroundColor: "var(--kyu-ink)",
              color: "var(--kyu-card)",
              borderColor:
                "color-mix(in srgb, var(--kyu-purple) 32%, var(--kyu-ink))",
            }}
            className={cn(
              "kyu-tooltip-enter pointer-events-auto relative rounded-xl border px-3.5 py-2.5",
              "text-[13px] font-semibold leading-[1.5] tracking-[0.005em]",
              "shadow-[0_8px_24px_rgba(37,33,61,0.2),0_2px_5px_rgba(37,33,61,0.12)]",
              "whitespace-normal break-words selection:bg-white/25",
              "motion-reduce:animate-none",
              isClosing && "kyu-tooltip-exit"
            )}
          >
            {content}

            <span
              aria-hidden="true"
              style={
                resolvedPlacement === "top" || resolvedPlacement === "bottom"
                  ? { left: position.arrowOffset, transform: "translateX(-50%)" }
                  : { top: position.arrowOffset, transform: "translateY(-50%)" }
              }
              className={cn(
                "absolute h-0 w-0 border-4",
                PLACEMENTS[resolvedPlacement].arrow
              )}
            />
          </div>,
          document.body
        )}
    </>
  );
};

export default Tooltip;
