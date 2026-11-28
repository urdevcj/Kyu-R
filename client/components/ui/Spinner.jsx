import { cn } from "@/utils/cn";

const sizeStyles = {
  xs: "h-3 w-3 border-[1.5px]",
  sm: "h-4 w-4 border-2",
  md: "h-5 w-5 border-2",
  lg: "h-6 w-6 border-[2.5px]",
  xl: "h-8 w-8 border-[3px]",
};

const colorStyles = {
  current:  "border-current border-t-transparent",
  brand:    "border-brand border-t-transparent",
  white:    "border-white border-t-transparent",
  neutral:  "border-neutral-400 border-t-transparent dark:border-neutral-600 dark:border-t-transparent",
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
    className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm dark:bg-neutral-950/80"
  >
    <Spinner size="xl" color="brand" label={label} />
  </div>
);

export { Spinner };

export default Spinner;