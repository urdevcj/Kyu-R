import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import Badge from "@/components/ui/Badge";

// Difficulty tiers match the scoring constants exactly.
// Easy=500, Medium=1000, Hard=1500, Expert=2000.
const difficultyConfig = {
  Easy: {
    variant: "success",
    icon: <KyuIcon name="difficultyEasy" className="h-full w-full" />,
  },
  Medium: {
    variant: "info",
    icon: <KyuIcon name="difficultyMedium" className="h-full w-full" />,
  },
  Hard: {
    variant: "warning",
    icon: <KyuIcon name="difficultyHard" className="h-full w-full" />,
  },
  Expert: {
    variant: "error",
    icon: <KyuIcon name="difficultyExpert" className="h-full w-full" />,
  },
};

// Dot-only size classes — matches SubjectTag dotOnly for visual consistency
// when both appear together on the same surface.
const dotSizeStyles = {
  sm: "h-2 w-2",
  md: "h-2.5 w-2.5",
  lg: "h-3 w-3",
};

// Dot color per variant — explicit strings, never constructed dynamically.
const dotColorStyles = {
  Easy:   "bg-emerald-500 dark:bg-emerald-400",
  Medium: "bg-blue-500 dark:bg-blue-400",
  Hard:   "bg-amber-500 dark:bg-amber-400",
  Expert: "bg-red-500 dark:bg-red-400",
};

// Points label per tier — shown optionally alongside the difficulty name
// so players immediately understand what a tier is worth.
const pointsLabel = {
  Easy:   "500 pts",
  Medium: "1000 pts",
  Hard:   "1500 pts",
  Expert: "2000 pts",
};

const DifficultyBadge = ({
  difficulty,
  style = "subtle",
  size = "md",
  showPoints = false,
  dotOnly = false,
  className,
}) => {
  const config = difficultyConfig[difficulty];

  // Unknown or missing difficulty — render a neutral fallback rather
  // than crashing or rendering nothing.
  if (!config) {
    return (
      <Badge
        variant="default"
        style="subtle"
        size={size}
        className={className}
      >
        {difficulty ?? "Unknown"}
      </Badge>
    );
  }

  if (dotOnly) {
    return (
      <span
        aria-label={`${difficulty} difficulty`}
        title={difficulty}
        className={cn(
          "inline-block shrink-0 rounded-full",
          dotSizeStyles[size],
          dotColorStyles[difficulty],
          className
        )}
      />
    );
  }

  const label = showPoints
    ? `${difficulty} · ${pointsLabel[difficulty]}`
    : difficulty;

  return (
    <Badge
      variant={config.variant}
      style={style}
      size={size}
      icon={config.icon}
      className={className}
    >
      {label}
    </Badge>
  );
};

export default DifficultyBadge;