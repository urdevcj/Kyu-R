import { useUiStore } from "../../store";

const LOGO_PATH = "M190 82 C190 113 225 116 245 139 C266 163 251 196 222 202 C196 207 177 188 184 166 C188 153 202 147 214 153";

export default function GlobalLoadingOverlay({ message }) {
  const globalLoading = useUiStore((state) => state.globalLoading);
  const visible = Boolean(message || globalLoading);
  if (!visible) return null;

  const label = message || globalLoading?.message || "Loading…";

  return (
    <main
      className="kyu-global-loading fixed inset-0 z-[99999] flex min-h-[100dvh] w-full items-center justify-center bg-[var(--color-bg)]"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      aria-busy="true"
    >
      <span className="sr-only">{label}</span>
      <svg
        className="kyu-global-loading-mark"
        viewBox="0 0 380 380"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <g className="kyu-global-loading-strokes" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round">
          <path className="kyu-global-loading-stroke kyu-global-loading-stroke-1" pathLength="1" d={LOGO_PATH} />
          <path className="kyu-global-loading-stroke kyu-global-loading-stroke-2" pathLength="1" d={LOGO_PATH} transform="rotate(90 190 190)" />
          <path className="kyu-global-loading-stroke kyu-global-loading-stroke-3" pathLength="1" d={LOGO_PATH} transform="rotate(180 190 190)" />
          <path className="kyu-global-loading-stroke kyu-global-loading-stroke-4" pathLength="1" d={LOGO_PATH} transform="rotate(270 190 190)" />
        </g>
        <g className="kyu-global-loading-dots" fill="currentColor">
          <circle className="kyu-global-loading-dot kyu-global-loading-dot-1" cx="190" cy="82" r="8" />
          <circle className="kyu-global-loading-dot kyu-global-loading-dot-2" cx="298" cy="190" r="8" />
          <circle className="kyu-global-loading-dot kyu-global-loading-dot-3" cx="190" cy="298" r="8" />
          <circle className="kyu-global-loading-dot kyu-global-loading-dot-4" cx="82" cy="190" r="8" />
        </g>
      </svg>
    </main>
  );
}
