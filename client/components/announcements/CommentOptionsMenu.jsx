import { useEffect, useRef, useState } from "react";
import KyuIcon from "@/components/icons";

export default function CommentOptionsMenu({ options = [], label = "More comment options" }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (!options.length) return null;

  return (
    <div ref={rootRef} className="kyu-comment-options relative">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="inline-flex size-9 items-center justify-center rounded-full text-[var(--kyu-muted)] transition-colors hover:bg-[var(--color-bg-muted)] hover:text-[var(--kyu-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)]"
      >
        <KyuIcon name="more" className="size-5" />
      </button>
      {open && (
        <div
          role="menu"
          aria-label={label}
          className="absolute right-0 top-full z-30 mt-1.5 min-w-40 overflow-hidden rounded-xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-1 shadow-[var(--shadow-modal)]"
        >
          {options.map((option) => (
            <button
              key={option.label}
              type="button"
              role="menuitem"
              disabled={option.disabled}
              onClick={() => {
                setOpen(false);
                option.onSelect?.();
              }}
              className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-[var(--color-bg-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--kyu-purple)] disabled:cursor-wait disabled:opacity-60 ${option.danger ? "text-[var(--kyu-error)]" : "text-[var(--kyu-ink)]"}`}
            >
              {option.icon && <KyuIcon name={option.icon} className="size-4 shrink-0" />}
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
