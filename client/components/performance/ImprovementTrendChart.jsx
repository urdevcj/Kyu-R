import { cn } from "@/utils/cn";
import { formatRelativeTime } from "@/utils/formatters";

function buildPath(points) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  return points.map(({ x, y }, index) => `${index === 0 ? "M" : "L"} ${x} ${y}`).join(" ");
}

function buildAreaPath(points, bottom) {
  if (points.length < 2) return "";
  return `${buildPath(points)} L ${points[points.length - 1].x} ${bottom} L ${points[0].x} ${bottom} Z`;
}

function safeDateLabel(value) {
  if (!value) return "Recorded session";
  try {
    return formatRelativeTime(value);
  } catch {
    return "Recorded session";
  }
}

export default function ImprovementTrendChart({ data, className }) {
  const entries = Array.isArray(data)
    ? data.filter((entry) => entry && entry.accuracy != null && entry.accuracy !== "" && Number.isFinite(Number(entry.accuracy)))
    : [];

  if (entries.length === 0) {
    return (
      <section
        aria-labelledby="accuracy-trend-title"
        className={cn("rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4 sm:p-5", className)}
      >
        <h3 id="accuracy-trend-title" className="text-sm font-bold text-[var(--color-text)]">
          Accuracy over time
        </h3>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          Complete more quiz sessions to build your accuracy history.
        </p>
      </section>
    );
  }

  const width = 320;
  const height = 184;
  const padding = { top: 14, right: 12, bottom: 32, left: 38 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const bottom = height - padding.bottom;

  // Keep a consistent 0–100% scale so changes are not visually exaggerated.
  const points = entries.map((entry, index) => ({
    x: padding.left + (index / Math.max(entries.length - 1, 1)) * chartWidth,
    y: padding.top + (1 - Math.min(100, Math.max(0, Number(entry.accuracy))) / 100) * chartHeight,
    entry,
    accuracy: Math.min(100, Math.max(0, Number(entry.accuracy))),
  }));

  const yLabels = [
    { value: 100, y: padding.top },
    { value: 50, y: padding.top + chartHeight / 2 },
    { value: 0, y: bottom },
  ];
  const linePath = buildPath(points);
  const areaPath = buildAreaPath(points, bottom);
  const earliestAccuracy = points[0].accuracy;
  const latestAccuracy = points[points.length - 1].accuracy;
  const delta = latestAccuracy - earliestAccuracy;
  const deltaLabel = `${delta > 0 ? "+" : ""}${delta.toFixed(delta % 1 === 0 ? 0 : 1)} percentage points`;

  return (
    <section
      aria-labelledby="accuracy-trend-title"
      className={cn(
        "kyu-performance-trend-chart kyu-performance-chart-surface flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--md-sys-color-outline-variant)]",
        "bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5",
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="accuracy-trend-title" className="text-sm font-bold text-[var(--color-text)]">
            Accuracy over time
          </h3>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            {entries.length} {entries.length === 1 ? "recorded point" : "recorded points"}
          </p>
        </div>
        {entries.length >= 2 && (
          <div className="text-right">
            <p className={cn(
              "text-sm font-bold tabular-nums",
              delta > 0 ? "text-correct" : delta < 0 ? "text-error" : "text-[var(--color-text-muted)]"
            )}>
              {delta > 0 ? "+" : ""}{delta.toFixed(delta % 1 === 0 ? 0 : 1)} pp
            </p>
            <p className="text-[10px] text-[var(--color-text-muted)]">First to latest</p>
          </div>
        )}
      </div>

      <div className="w-full min-w-0">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="kyu-performance-trend-svg block h-auto w-full overflow-visible"
          role="img"
          aria-label={`Accuracy history on a zero to one hundred percent scale. First recorded accuracy ${earliestAccuracy} percent; latest recorded accuracy ${latestAccuracy} percent; change ${deltaLabel}.`}
        >
          <title>Accuracy over time</title>
          <desc>Each point represents one recorded accuracy value, plotted in the order supplied by the performance history.</desc>

          {yLabels.map(({ value, y }) => (
            <g key={value}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                className="stroke-[var(--color-border)]"
                strokeWidth="1"
                strokeDasharray={value === 0 ? undefined : "3 4"}
              />
              <text
                x={padding.left - 7}
                y={y}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-[var(--color-text-muted)]"
                fontSize="10"
              >
                {value}%
              </text>
            </g>
          ))}

          {areaPath && <path d={areaPath} className="kyu-performance-trend-area fill-[var(--color-brand)]/10" />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              className="kyu-performance-trend-line stroke-[var(--color-brand)]"
              pathLength="1"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {points.map(({ x, y, accuracy, entry }, index) => (
            <g key={entry.id ?? `${entry.date ?? "point"}-${index}`} style={{ "--performance-point-index": index }}>
              <circle cx={x} cy={y} r="6" className="kyu-performance-trend-point-halo fill-[var(--color-brand)]/15" />
              <circle cx={x} cy={y} r="3" className="kyu-performance-trend-point fill-[var(--color-brand)] stroke-[var(--color-surface)]" strokeWidth="1.5" />
              {(index === 0 || index === points.length - 1) && (
                <text
                  x={x}
                  y={height - 9}
                  textAnchor={index === 0 ? "start" : "end"}
                  className="fill-[var(--color-text-muted)]"
                  fontSize="9"
                >
                  {safeDateLabel(entry.date)}
                </text>
              )}
              <title>{`${accuracy}% accuracy — ${safeDateLabel(entry.date)}`}</title>
            </g>
          ))}
        </svg>
      </div>

      <p className="text-[11px] leading-relaxed text-[var(--color-text-muted)]">
        The vertical axis always runs from 0% to 100%, so the chart does not magnify small changes.
      </p>
    </section>
  );
}
