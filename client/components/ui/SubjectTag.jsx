import { cn } from "@/utils/cn";
import Badge from "@/components/ui/Badge";

// Keep subject identity consistent across library, gameplay, review, and analytics.
const subjectColors = {
  "Mathematics": "blue",
  "Basic Mathematics": "blue",
  "Algebra": "blue",
  "Geometry": "blue",
  "Pre-Calculus": "blue",
  "Calculus": "blue",
  "Statistics": "blue",
  "Probability": "blue",
  "Science": "emerald",
  "Biology": "emerald",
  "Chemistry": "emerald",
  "Physics": "emerald",
  "General Science": "emerald",
  "Earth Science": "cyan",
  "Geology": "cyan",
  "Weather and Climate": "cyan",
  "Astronomy": "cyan",
  "Environmental Science": "cyan",
  "Philippine History": "orange",
  "World History": "orange",
  "Geography": "orange",
  "Culture and Society": "orange",
  "Civics and Social Studies": "orange",
  "Araling Panlipunan": "orange",
  "Computer Fundamentals": "violet",
  "Programming": "violet",
  "Information Technology": "violet",
  "Digital Literacy": "violet",
  "Computing Concepts": "violet",
  "English Language Arts": "pink",
  "Filipino": "pink",
  "Wikang Filipino": "pink",
  "Edukasyon sa Pagpapakatao": "rose",
  "EsP": "rose",
  "General Knowledge": "neutral",
  "General Trivia": "neutral",
  "Current Knowledge": "neutral",
  "Arts and Literature": "neutral",
  "Language": "neutral",
  "Miscellaneous": "neutral",
};

// Explicit utility classes keep every color available in production builds.
// Solid colors use deeper tones to preserve readable white text.
const colorClasses = {
  blue: {
    subtle: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300",
    solid: "border-blue-700 bg-blue-700 text-white dark:border-blue-700 dark:bg-blue-700",
    dot: "bg-blue-600 dark:bg-blue-400",
  },
  emerald: {
    subtle: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    solid: "border-emerald-700 bg-emerald-700 text-white dark:border-emerald-700 dark:bg-emerald-700",
    dot: "bg-emerald-600 dark:bg-emerald-400",
  },
  cyan: {
    subtle: "border-cyan-200 bg-cyan-50 text-cyan-800 dark:border-cyan-800 dark:bg-cyan-950 dark:text-cyan-300",
    solid: "border-cyan-700 bg-cyan-700 text-white dark:border-cyan-700 dark:bg-cyan-700",
    dot: "bg-cyan-600 dark:bg-cyan-400",
  },
  orange: {
    subtle: "border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-300",
    solid: "border-orange-700 bg-orange-700 text-white dark:border-orange-700 dark:bg-orange-700",
    dot: "bg-orange-600 dark:bg-orange-400",
  },
  violet: {
    subtle: "border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-300",
    solid: "border-violet-700 bg-violet-700 text-white dark:border-violet-700 dark:bg-violet-700",
    dot: "bg-violet-600 dark:bg-violet-400",
  },
  pink: {
    subtle: "border-pink-200 bg-pink-50 text-pink-800 dark:border-pink-800 dark:bg-pink-950 dark:text-pink-300",
    solid: "border-pink-700 bg-pink-700 text-white dark:border-pink-700 dark:bg-pink-700",
    dot: "bg-pink-600 dark:bg-pink-400",
  },
  rose: {
    subtle: "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-300",
    solid: "border-rose-700 bg-rose-700 text-white dark:border-rose-700 dark:bg-rose-700",
    dot: "bg-rose-600 dark:bg-rose-400",
  },
  neutral: {
    subtle: "border-neutral-200 bg-neutral-100 text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
    solid: "border-neutral-700 bg-neutral-700 text-white dark:border-neutral-700 dark:bg-neutral-700",
    dot: "bg-neutral-500 dark:bg-neutral-400",
  },
};

const sizeStyles = {
  sm: "sm",
  md: "md",
  lg: "lg",
};

const getColorClasses = (subject) =>
  colorClasses[subjectColors[subject]] ?? colorClasses.neutral;

const SubjectTag = ({
  subject = "",
  style = "subtle",
  size = "md",
  removable = false,
  onRemove,
  dotOnly = false,
  className,
}) => {
  const label = typeof subject === "string" ? subject.trim() : "";
  const colors = getColorClasses(label);
  const safeStyle = style === "solid" ? "solid" : "subtle";
  const safeSize = sizeStyles[size] ? size : "md";

  if (dotOnly) {
    return (
      <span
        role="img"
        aria-label={label || "Unknown subject"}
        title={label || "Unknown subject"}
        className={cn(
          "inline-block shrink-0 rounded-full",
          safeSize === "sm" ? "h-2 w-2" : safeSize === "lg" ? "h-3 w-3" : "h-2.5 w-2.5",
          colors.dot,
          className
        )}
      />
    );
  }

  const subjectDot = (
    <span
      aria-hidden="true"
      className={cn(
        "h-2 w-2 shrink-0 rounded-full",
        safeStyle === "solid" ? "bg-white/85" : colors.dot
      )}
    />
  );

  return (
    <Badge
      style={safeStyle}
      size={safeSize}
      icon={subjectDot}
      removable={removable}
      onRemove={onRemove}
      className={cn(
        "kyu-subject-tag max-w-full border font-extrabold tracking-[-0.01em]",
        "shadow-[0_1px_0_rgb(15_23_42/0.04)]",
        colors[safeStyle],
        className
      )}
    >
      {label || "Unknown"}
    </Badge>
  );
};

export default SubjectTag;
