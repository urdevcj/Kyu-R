import { cn } from "@/utils/cn";
import Badge from "@/components/ui/Badge";

// Subject color map — consistent color identity per subject group
// so the same subject always renders the same color across all surfaces.
const subjectColors = {
  // Mathematics
  "Mathematics":              "blue",
  "Basic Mathematics":        "blue",
  "Algebra":                  "blue",
  "Geometry":                 "blue",
  "Pre-Calculus":             "blue",
  "Calculus":                 "blue",
  "Statistics":               "blue",
  "Probability":              "blue",

  // Science
  "Science":                  "emerald",
  "Biology":                  "emerald",
  "Chemistry":                "emerald",
  "Physics":                  "emerald",
  "General Science":          "emerald",

  // Earth and Space Science
  "Earth Science":            "cyan",
  "Geology":                  "cyan",
  "Weather and Climate":      "cyan",
  "Astronomy":                "cyan",
  "Environmental Science":    "cyan",

  // History and Social Knowledge
  "Philippine History":       "orange",
  "World History":            "orange",
  "Geography":                "orange",
  "Culture and Society":      "orange",
  "Civics and Social Studies":"orange",
  "Araling Panlipunan":       "orange",

  // Technology and Computing
  "Computer Fundamentals":    "violet",
  "Programming":              "violet",
  "Information Technology":   "violet",
  "Digital Literacy":         "violet",
  "Computing Concepts":       "violet",

  // Language
  "English Language Arts":    "pink",
  "Filipino":                 "pink",
  "Wikang Filipino":          "pink",

  // EsP
  "Edukasyon sa Pagpapakatao":"rose",
  "EsP":                      "rose",

  // General Knowledge
  "General Knowledge":        "neutral",
  "General Trivia":           "neutral",
  "Current Knowledge":        "neutral",
  "Arts and Literature":      "neutral",
  "Language":                 "neutral",
  "Miscellaneous":            "neutral",
};

// Tailwind classes per color — defined explicitly so PurgeCSS
// never strips them from the build.
const colorClasses = {
  blue: {
    subtle: "bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950 dark:text-blue-400 dark:border-blue-800",
    solid:  "bg-blue-600 text-white dark:bg-blue-500",
    dot:    "bg-blue-500 dark:bg-blue-400",
  },
  emerald: {
    subtle: "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-800",
    solid:  "bg-emerald-600 text-white dark:bg-emerald-500",
    dot:    "bg-emerald-500 dark:bg-emerald-400",
  },
  cyan: {
    subtle: "bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-950 dark:text-cyan-400 dark:border-cyan-800",
    solid:  "bg-cyan-600 text-white dark:bg-cyan-500",
    dot:    "bg-cyan-500 dark:bg-cyan-400",
  },
  orange: {
    subtle: "bg-orange-50 text-orange-700 border border-orange-200 dark:bg-orange-950 dark:text-orange-400 dark:border-orange-800",
    solid:  "bg-orange-600 text-white dark:bg-orange-500",
    dot:    "bg-orange-500 dark:bg-orange-400",
  },
  violet: {
    subtle: "bg-violet-50 text-violet-700 border border-violet-200 dark:bg-violet-950 dark:text-violet-400 dark:border-violet-800",
    solid:  "bg-violet-600 text-white dark:bg-violet-500",
    dot:    "bg-violet-500 dark:bg-violet-400",
  },
  pink: {
    subtle: "bg-pink-50 text-pink-700 border border-pink-200 dark:bg-pink-950 dark:text-pink-400 dark:border-pink-800",
    solid:  "bg-pink-600 text-white dark:bg-pink-500",
    dot:    "bg-pink-500 dark:bg-pink-400",
  },
  rose: {
    subtle: "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950 dark:text-rose-400 dark:border-rose-800",
    solid:  "bg-rose-600 text-white dark:bg-rose-500",
    dot:    "bg-rose-500 dark:bg-rose-400",
  },
  neutral: {
    subtle: "bg-neutral-100 text-neutral-600 border border-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-700",
    solid:  "bg-neutral-500 text-white dark:bg-neutral-600",
    dot:    "bg-neutral-400 dark:bg-neutral-500",
  },
};

const getFallbackColor = () => colorClasses.neutral;

const getColorClasses = (subject = "") => {
  const color = subjectColors[subject];
  return color ? colorClasses[color] : getFallbackColor();
};

const SubjectTag = ({
  subject = "",
  style = "subtle",
  size = "md",
  removable = false,
  onRemove,
  dotOnly = false,
  className,
}) => {
  const colors = getColorClasses(subject);

  if (dotOnly) {
    return (
      <span
        aria-label={subject}
        title={subject}
        className={cn(
          "inline-block shrink-0 rounded-full",
          size === "sm" ? "h-2 w-2" : size === "lg" ? "h-3 w-3" : "h-2.5 w-2.5",
          colors.dot,
          className
        )}
      />
    );
  }

  return (
    <Badge
      style={style}
      size={size}
      removable={removable}
      onRemove={onRemove}
      className={cn(colors[style], className)}
    >
      {subject || "Unknown"}
    </Badge>
  );
};

export default SubjectTag;