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
    arrow: "bottom-[-0.25rem] left-1/2 -translate-x-1/2 border-t-[var(--kyu-purple)] border-l-transparent border-r-transparent border-b-transparent",
  },
  bottom: {
    getPosition: (trigger, tooltip) => ({
      top: trigger.bottom + 8,
      left: trigger.left + trigger.width / 2 - tooltip.width / 2,
    }),
    arrow: "top-[-0.25rem] left-1/2 -translate-x-1/2 border-b-[var(--kyu-purple)] border-l-transparent border-r-transparent border-t-transparent",
  },
  left: {
    getPosition: (trigger, tooltip) => ({
      top: trigger.top + trigger.height / 2 - tooltip.height / 2,
      left: trigger.left - tooltip.width - 8,
    }),
    arrow: "right-[-0.25rem] top-1/2 -translate-y-1/2 border-l-[var(--kyu-purple)] border-t-transparent border-b-transparent border-r-transparent",
  },
  right: {
    getPosition: (trigger, tooltip) => ({
      top: trigger.top + trigger.height / 2 - tooltip.height / 2,
      left: trigger.right + 8,
    }),
    arrow: "left-[-0.25rem] top-1/2 -translate-y-1/2 border-r-[var(--kyu-purple)] border-t-transparent border-b-transparent border-l-transparent",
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
  maxWidth = 240,
  children,
}) => {
  const [visible, setVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [resolvedPlacement, setResolvedPlacement] = useState(placement);

  const tooltipId = useId();
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const showTimerRef = useRef(null);
  const hideTimerRef = useRef(null);
  const exitTimerRef = useRef(null);

  const clearTimers = () => {
    clearTimeout(showTimerRef.current);
    clearTimeout(hideTimerRef.current);
    clearTimeout(exitTimerRef.current);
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
    showTimerRef.current = setTimeout(() => {
      setIsClosing(false);
      setVisible(true);
    }, delay);
  };

  const hide = () => {
    clearTimers();
    // Brief hide delay so moving from trigger to tooltip doesn't flicker.
    hideTimerRef.current = setTimeout(() => {
      setIsClosing(true);
      exitTimerRef.current = setTimeout(() => setVisible(false), 140);
    }, 100);
  };

  const handleTooltipMouseEnter = () => {
    clearTimers();
    setIsClosing(false);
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
      clearTimers();
      setVisible(false);
      setIsClosing(false);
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
              maxHeight: "min(50vh, 18rem)",
              overflowY: "auto",
              zIndex: 9999,
            }}
            className={cn(
              "kyu-tooltip-enter pointer-events-auto rounded-xl border px-3.5 py-2.5",
              "border-[color-mix(in_srgb,var(--kyu-purple)_72%,white)] bg-[var(--kyu-purple)] text-white",
              "text-[13px] font-medium leading-[1.45] tracking-[0.005em]",
              "shadow-[0_8px_24px_rgba(54,31,104,0.2),0_2px_5px_rgba(54,31,104,0.12)]",
              "whitespace-normal break-words selection:bg-white/25",
              isClosing && "kyu-tooltip-exit"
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