export default function GlobalLoadingOverlay({ message = "Loading…" }) {
  return (
    <main
      className="fixed inset-0 z-[99999] flex min-h-[100dvh] w-full items-center justify-center bg-[var(--color-bg)]"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      aria-busy="true"
    >
      <span className="sr-only">{message}</span>
      <span
        aria-hidden="true"
        className="h-9 w-9 animate-spin border-[3px] border-[var(--color-brand)] border-r-transparent"
      />
    </main>
  );
}
