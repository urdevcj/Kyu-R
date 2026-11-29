import { cn } from "@/utils/cn";

const sizeStyles = {
  xs: "h-3 w-3 border-[0.09375rem]",
  sm: "h-4 w-4 border-2",
  md: "h-5 w-5 border-2",
  lg: "h-6 w-6 border-[0.15625rem]",
  xl: "h-8 w-8 border-[0.1875rem]",
};

const colorStyles = {
  current:  "border-current border-t-transparent",
  brand:    "border-[var(--md-sys-color-primary)] border-t-transparent",
  white:    "border-white border-t-transparent",
  neutral:  "border-[var(--md-sys-color-outline)] border-t-transparent",
};

const Spinner = ({
  size = "md",
  color = "current",
  label = "Loading…",
  centered = false,
  className,
}) => {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn(
        centered && "flex items-center justify-center",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-block animate-spin rounded-full",
          "motion-reduce:animate-none motion-reduce:opacity-50",
          sizeStyles[size],
          colorStyles[color]
        )}
      />
    </span>
  );
};

// Full-page blocking spinner — used during initial auth resolution and
// hard navigation where the entire viewport should indicate loading.
export const PageSpinner = ({ label = "Loading…" }) => (
  <div
    role="status"
    aria-label={label}
    className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--md-sys-color-surface)]/80 backdrop-blur-sm"
  >
    <Spinner size="xl" color="brand" label={label} />
  </div>
);

export default Spinner;