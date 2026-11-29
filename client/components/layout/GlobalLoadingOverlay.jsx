import { useUiStore } from "../../store";

export default function GlobalLoadingOverlay() {
  const globalLoading = useUiStore((state) => state.globalLoading);
  if (!globalLoading) return null;

  return <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-[var(--color-bg)]/75 px-5 backdrop-blur-md" role="alert" aria-live="assertive" aria-busy="true">
    <div className="flex w-full max-w-xs flex-col items-center rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg)] p-8 text-center shadow-2xl">
      <div className="relative flex h-14 w-14 items-center justify-center"><span className="absolute inset-0 rounded-full border-[3px] border-[var(--color-brand)]/15" /><span className="absolute inset-0 animate-spin rounded-full border-[3px] border-[var(--color-brand)] border-t-transparent" /><span className="h-2.5 w-2.5 rounded-full bg-[var(--color-brand)]" /></div>
      <p className="mt-5 text-base font-bold text-[var(--color-text)]">{globalLoading.message}</p>
      <p className="mt-1 text-sm text-[var(--color-text-muted)]">This should only take a moment.</p>
    </div>
  </div>;
}
