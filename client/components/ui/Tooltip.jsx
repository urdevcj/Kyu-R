import {
  useState,
  useRef,
  useId,
  useEffect,
  useCallback,
  cloneElement,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";

const PLACEMENT = {
  top: {
    getPosition: (trigger, tooltip) => ({
      top: trigger.top - tooltip.height - 8,
      left: trigger.left + trigger.width / 2 - tooltip.width / 2,
    }),
    arrow: "bottom-[-4px] left-1/2 -translate-x-1/2 border-t-neutral-900 dark:border-t-neutral-100 border-l-transparent border-r-transparent border-b-transparent",
  },
  bottom: {
    getPosition: (trigger, tooltip) => ({
      top: trigger.bottom + 8,
      left: trigger.left + trigger.width / 2 - tooltip.width / 2,
    }),
    arrow: "top-[-4px] left-1/2 -translate-x-1/2 border-b-neutral-900 dark:border-b-neutral-100 border-l-transparent border-r-transparent border-t-transparent",
  },
  left: {
    getPosition: (trigger, tooltip) => ({
      top: trigger.top + trigger.height / 2 - tooltip.height / 2,
      left: trigger.left - tooltip.width - 8,
    }),
    arrow: "right-[-4px] top-1/2 -translate-y-1/2 border-l-neutral-900 dark:border-l-neutral-100 border-t-transparent border-b-transparent border-r-transparent",
  },
  right: {
    getPosition: (trigger, tooltip) => ({
      top: trigger.top + trigger.height / 2 - tooltip.height / 2,
      left: trigger.right + 8,
    }),
    arrow: "left-[-4px] top-1/2 -translate-y-1/2 border-r-neutral-900 dark:border-r-neutral-100 border-t-transparent border-b-transparent border-l-transparent",
  },
};

// Clamps the tooltip position so it never escapes the viewport.
const clampPosition = (pos, tooltipRect) => {
  const margin = 8;
  return {
    top: Math.max(
      margin,
      Math.min(pos.top, window.innerHeight - tooltipRect.height - margin)
    ),
    left: Math.max(
      margin,
      Math.min(pos.left, window.innerWidth - tooltipRect.width - margin)
    ),
  };
};

const Tooltip = ({
  content,
  placement = "top",
  delay = 300,
  disabled = false,
  maxWidth = 220,
  children,
}) => {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [resolvedPlacement, setResolvedPlacement] = useState(placement);

  const tooltipId = useId();
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const showTimerRef = useRef(null);
  const hideTimerRef = useRef(null);

  const clearTimers = () => {
    clearTimeout(showTimerRef.current);
    clearTimeout(hideTimerRef.current);
  };

  const computePosition = useCallback(() => {
    if (!triggerRef.current || !tooltipRef.current) return;

    const trigger = triggerRef.current.getBoundingClientRect();
    const tooltip = tooltipRef.current.getBoundingClientRect();

    // Try the preferred placement first. If the tooltip would clip a viewport
    // edge, flip to the opposite side.
    let resolved = placement;

    if (placement === "top" && trigger.top - tooltip.height - 8 < 0) {
      resolved = "bottom";
    } else if (
      placement === "bottom" &&
      trigger.bottom + tooltip.height + 8 > window.innerHeight
    ) {
      resolved = "top";
    } else if (placement === "left" && trigger.left - tooltip.width - 8 < 0) {
      resolved = "right";
    } else if (
      placement === "right" &&
      trigger.right + tooltip.width + 8 > window.innerWidth
    ) {
      resolved = "left";
    }

    const raw = PLACEMENT[resolved].getPosition(trigger, tooltip);
    const clamped = clampPosition(raw, tooltip);

    setResolvedPlacement(resolved);
    setPosition(clamped);
  }, [placement]);

  // Recompute on scroll or resize while visible.
  useEffect(() => {
    if (!visible) return;

    computePosition();

    window.addEventListener("scroll", computePosition, true);
    window.addEventListener("resize", computePosition);

    return () => {
      window.removeEventListener("scroll", computePosition, true);
      window.removeEventListener("resize", computePosition);
    };
  }, [visible, computePosition]);

  const show = () => {
    if (disabled || !content) return;
    clearTimers();
    showTimerRef.current = setTimeout(() => setVisible(true), delay);
  };

  const hide = () => {
    clearTimers();
    // Brief hide delay so moving from trigger to tooltip doesn't flicker.
    hideTimerRef.current = setTimeout(() => setVisible(false), 100);
  };

  const handleTooltipMouseEnter = () => {
    clearTimers();
  };

  const handleTooltipMouseLeave = () => {
    hide();
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  // Keyboard: Escape dismisses the tooltip while the trigger is focused.
  const handleKeyDown = (e) => {
    if (e.key === "Escape" && visible) {
      setVisible(false);
    }
  };

  if (!children) return null;

  const trigger = cloneElement(children, {
    ref: triggerRef,
    "aria-describedby": visible ? tooltipId : undefined,
    onMouseEnter: (e) => {
      show();
      children.props.onMouseEnter?.(e);
    },
    onMouseLeave: (e) => {
      hide();
      children.props.onMouseLeave?.(e);
    },
    onFocus: (e) => {
      show();
      children.props.onFocus?.(e);
    },
    onBlur: (e) => {
      hide();
      children.props.onBlur?.(e);
    },
    onKeyDown: (e) => {
      handleKeyDown(e);
      children.props.onKeyDown?.(e);
    },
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
            onMouseEnter={handleTooltipMouseEnter}
            onMouseLeave={handleTooltipMouseLeave}
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              maxWidth,
              zIndex: 9999,
            }}
            className={cn(
              "pointer-events-auto rounded-xl border border-neutral-700/80 px-3 py-2",
              "bg-neutral-900 text-white shadow-[0_12px_32px_-12px_rgba(15,23,42,0.55)] dark:border-neutral-200/80 dark:bg-neutral-100 dark:text-neutral-900",
              "text-xs font-medium leading-snug",
              "animate-in fade-in zoom-in-95 duration-150"
            )}
          >
            {content}

            {/* Arrow */}
            <span
              aria-hidden="true"
              className={cn(
                "absolute h-0 w-0 border-4",
                PLACEMENT[resolvedPlacement].arrow
              )}
            />
          </div>,
          document.body
        )}
    </>
  );
};

export default Tooltip;