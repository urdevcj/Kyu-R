import { cn } from "@/utils/cn";
import { formatRelativeTime } from "@/utils/formatters";

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function buildPath(points, width, height, padding) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  const coords = points.map(({ x, y }) => `${x},${y}`);
  return `M ${coords[0]} L ${coords.slice(1).join(" L ")}`;
}

function buildAreaPath(points, width, height, padding) {
  if (points.length < 2) return "";
  const linePath = buildPath(points, width, height, padding);
  const lastX = points[points.length - 1].x;
  const firstX = points[0].x;
  const bottom = height - padding.bottom;
  return `${linePath} L ${lastX},${bottom} L ${firstX},${bottom} Z`;
}

export default function ImprovementTrendChart({ data, className }) {
  if (!Array.isArray(data) || data.length === 0) {
    return (
      <div className={cn("rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900", className)}>
        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">Accuracy over time</span>
        <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">Play more quizzes to see your improvement trend.</p>
      </div>
    );
  }

  const width = 300;
  const height = 160;
  const padding = { top: 16, right: 12, bottom: 28, left: 32 };

  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const accuracies = data.map((d) => d.accuracy);
  const minAcc = Math.max(0, Math.min(...accuracies) - 10);
  const maxAcc = Math.min(100, Math.max(...accuracies) + 10);
  const accRange = maxAcc - minAcc || 1;

  const points = data.map((entry, index) => ({
    x: padding.left + (index / Math.max(data.length - 1, 1)) * chartWidth,
    y: padding.top + (1 - (entry.accuracy - minAcc) / accRange) * chartHeight,
    entry,
  }));

  // Y-axis labels at min, mid, and max.
  const yLabels = [
    { value: Math.round(maxAcc), y: padding.top },
    { value: Math.round((minAcc + maxAcc) / 2), y: padding.top + chartHeight / 2 },
    { value: Math.round(minAcc), y: padding.top + chartHeight },
  ];

  const linePath = buildPath(points, width, height, padding);
  const areaPath = buildAreaPath(points, width, height, padding);

  const latestAccuracy = accuracies[accuracies.length - 1];
  const earliestAccuracy = accuracies[0];
  const delta = latestAccuracy - earliestAccuracy;

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-4",
        "dark:border-neutral-800 dark:bg-neutral-900",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
            Accuracy over time
          </span>
          <p className="text-xs text-neutral-400 dark:text-neutral-500">
            {data.length} {data.length === 1 ? "session" : "sessions"} tracked.
          </p>
        </div>

        {data.length >= 2 && (
          <span
            className={cn(
              "shrink-0 text-sm font-bold tabular-nums",
              delta > 0
                ? "text-correct dark:text-correct/90"
                : delta < 0
                ? "text-error dark:text-error/90"
                : "text-neutral-400 dark:text-neutral-500"
            )}
          >
            {delta > 0 ? "+" : ""}{Math.round(delta)}%
          </span>
        )}
      </div>

      {/* SVG chart */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label={`Accuracy trend: started at ${earliestAccuracy}%, currently at ${latestAccuracy}%`}
      >
        {/* Y-axis grid lines and labels */}
        {yLabels.map(({ value, y }) => (
          <g key={value}>
            <line
              x1={padding.left}
              y1={y}
              x2={width - padding.right}
              y2={y}
              className="stroke-neutral-100 dark:stroke-neutral-800"
              strokeWidth={1}
            />
            <text
              x={padding.left - 4}
              y={y}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-neutral-400 dark:fill-neutral-500 text-[9px]"
              fontSize={9}
            >
              {value}%
            </text>
          </g>
        ))}

        {/* Area fill */}
        {areaPath && (
          <path
            d={areaPath}
            className="fill-brand/8 dark:fill-brand/12"
          />
        )}

        {/* Line */}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            className="stroke-brand"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data points */}
        {points.map(({ x, y, entry }, index) => (
          <g key={index}>
            <circle
              cx={x}
              cy={y}
              r={3}
              className="fill-brand stroke-white dark:stroke-neutral-900"
              strokeWidth={2}
            />
            {/* X-axis label for first and last points only */}
            {(index === 0 || index === data.length - 1) && (
              <text
                x={x}
                y={height - padding.bottom + 12}
                textAnchor={index === 0 ? "start" : "end"}
                className="fill-neutral-400 dark:fill-neutral-500 text-[9px]"
                fontSize={9}
              >
                {formatRelativeTime(entry.date)}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}