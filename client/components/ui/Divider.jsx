import { cn } from "@/utils/cn";

const orientationStyles = {
  horizontal: "w-full flex-row items-center",
  vertical:   "h-full flex-col justify-center",
};

const lineStyles = {
  horizontal: "h-px w-full",
  vertical:   "w-px h-full",
};

const spacingStyles = {
  sm: {
    horizontal: "my-2",
    vertical:   "mx-2",
  },
  md: {
    horizontal: "my-4",
    vertical:   "mx-4",
  },
  lg: {
    horizontal: "my-6",
    vertical:   "mx-6",
  },
  none: {
    horizontal: "",
    vertical:   "",
  },
};

const Divider = ({
  orientation = "horizontal",
  spacing = "md",
  label,
  labelAlign = "center",
  decorative = true,
  className,
}) => {
  const isHorizontal = orientation === "horizontal";

  // Vertical dividers with a label are uncommon and visually awkward —
  // treat label as unsupported in that case and render the line only.
  const showLabel = label && isHorizontal;

  const labelAlignClass = {
    start:  "justify-start",
    center: "justify-center",
    end:    "justify-end",
  }[labelAlign] ?? "justify-center";

  return (
    <div
      role={decorative ? "none" : "separator"}
      aria-orientation={!decorative ? orientation : undefined}
      className={cn(
        "flex shrink-0",
        orientationStyles[orientation],
        spacingStyles[spacing][orientation],
        className
      )}
    >
      {showLabel ? (
        <>
          {/* Left line */}
          <span
            aria-hidden="true"
            className={cn(
              "shrink-0 bg-[var(--md-sys-color-outline-variant)]",
              // Start-aligned label gets no left line
              labelAlign === "start" ? "hidden" : "flex-1 h-px"
            )}
          />

          {/* Label */}
          <span
            className={cn(
              "shrink-0 px-3 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]",
              // When lines are present, the label sits between them.
              // When start/end-aligned, only one line exists so no extra
              // margin is needed on the adjacent side.
              labelAlign === "start" && "pl-0 pr-3",
              labelAlign === "end"   && "pl-3 pr-0"
            )}
          >
            {label}
          </span>

          {/* Right line */}
          <span
            aria-hidden="true"
            className={cn(
              "shrink-0 bg-[var(--md-sys-color-outline-variant)]",
              labelAlign === "end" ? "hidden" : "flex-1 h-px"
            )}
          />
        </>
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "bg-[var(--md-sys-color-outline-variant)]",
            lineStyles[orientation]
          )}
        />
      )}
    </div>
  );
};

export default Divider;