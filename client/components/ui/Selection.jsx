import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const ChevronIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
    <path d="M4 6l4 4 4-4" />
  </svg>
);

const CheckIcon = () => (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143z" clipRule="evenodd" />
  </svg>
);

function normalizeOptions(options) {
  return (Array.isArray(options) ? options : []).map((option) => {
    if (typeof option === "string" || typeof option === "number") {
      return { value: option, label: String(option), disabled: false, description: "" };
    }
    return {
      ...option,
      value: option?.value ?? "",
      label: String(option?.label ?? option?.name ?? option?.value ?? ""),
      disabled: Boolean(option?.disabled),
      description: option?.description ?? "",
    };
  }).filter((option) => option.value !== "");
}

export default function Selection({
  label,
  hint,
  error,
  options = [],
  value,
  onChange,
  multiple = false,
  placeholder,
  searchable = true,
  clearable = true,
  disabled = false,
  loading = false,
  emptyMessage = "No options found.",
  searchPlaceholder = "Search options...",
  size = "md",
  className,
  id: externalId,
  name,
}) {
  const generatedId = useId();
  const id = externalId ?? generatedId;
  const listboxId = `${id}-listbox`;
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const searchRef = useRef(null);
  const optionRefs = useRef([]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [panelStyle, setPanelStyle] = useState(null);
  const [panelHeight, setPanelHeight] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const updateViewport = () => setIsMobile(mediaQuery.matches);
    updateViewport();
    mediaQuery.addEventListener?.("change", updateViewport);
    return () => mediaQuery.removeEventListener?.("change", updateViewport);
  }, []);

  const normalizedOptions = useMemo(() => normalizeOptions(options), [options]);
  const selectedValues = multiple
    ? (Array.isArray(value) ? value : []).map(String)
    : value === "" || value === null || value === undefined ? [] : [String(value)];

  const selectedOptions = normalizedOptions.filter((option) => selectedValues.includes(String(option.value)));
  const filteredOptions = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return normalizedOptions;
    return normalizedOptions.filter((option) =>
      `${option.label} ${option.description}`.toLocaleLowerCase().includes(term)
    );
  }, [normalizedOptions, query]);

  const hasError = Boolean(error);
  const selectedLabel = multiple
    ? selectedOptions.length === 0
      ? placeholder ?? "Select options"
      : selectedOptions.length <= 2
        ? selectedOptions.map((option) => option.label).join(", ")
        : `${selectedOptions[0].label}, ${selectedOptions[1].label} +${selectedOptions.length - 2}`
    : selectedOptions[0]?.label ?? placeholder ?? "Select an option";

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      const target = event.target;
      if (!rootRef.current?.contains(target) && !panelRef.current?.contains(target)) {
        setOpen(false);
        setQuery("");
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        close();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useIsomorphicLayoutEffect(() => {
    if (!open || typeof window === "undefined") {
      setPanelStyle(null);
      setPanelHeight(0);
      return undefined;
    }

    const updatePosition = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const preferredHeight = Math.min(384, Math.floor(viewportHeight * 0.6));
      const availableBelow = Math.max(80, viewportHeight - rect.bottom - 12);
      const availableAbove = Math.max(80, rect.top - 12);
      const placeAbove = availableBelow < Math.min(240, preferredHeight) && availableAbove > availableBelow;
      const availableHeight = placeAbove ? availableAbove : availableBelow;
      const viewportWidth = Math.max(0, window.innerWidth - 16);
      const width = Math.min(Math.max(rect.width, Math.min(240, viewportWidth)), viewportWidth);
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
      const nextStyle = {
        position: "fixed",
        ...(placeAbove
          ? { bottom: viewportHeight - rect.top + 8 }
          : { top: rect.bottom + 8 }),
        left,
        width,
        maxHeight: Math.min(preferredHeight, availableHeight),
        zIndex: 2147483647,
      };

      setPanelStyle((current) => (
        current &&
        current.top === nextStyle.top &&
        current.bottom === nextStyle.bottom &&
        current.left === nextStyle.left &&
        current.width === nextStyle.width &&
        current.maxHeight === nextStyle.maxHeight
          ? current
          : nextStyle
      ));
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    const triggerObserver = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(updatePosition)
      : null;
    if (triggerRef.current) triggerObserver?.observe(triggerRef.current);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      triggerObserver?.disconnect();
    };
  }, [open]);

  useIsomorphicLayoutEffect(() => {
    if (!open || !panelRef.current) return undefined;
    const measurePanel = () => {
      if (panelRef.current) setPanelHeight(panelRef.current.getBoundingClientRect().height);
    };
    measurePanel();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measurePanel);
    observer.observe(panelRef.current);
    return () => observer.disconnect();
  }, [open, panelStyle, filteredOptions.length, multiple, loading]);

  useEffect(() => {
    if (!open) return undefined;
    const frame = requestAnimationFrame(() => {
      if (searchable) searchRef.current?.focus();
      else optionRefs.current[0]?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open, searchable]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function close() {
    setOpen(false);
    setQuery("");
    triggerRef.current?.focus();
  }

  function commit(option) {
    if (!option || option.disabled) return;
    if (multiple) {
      const exists = selectedValues.includes(String(option.value));
      const next = exists
        ? selectedOptions.filter((item) => String(item.value) !== String(option.value)).map((item) => item.value)
        : [...selectedOptions.map((item) => item.value), option.value];
      onChange?.(next);
      return;
    }
    onChange?.(option.value);
    close();
  }

  function clearSelection(event) {
    event.stopPropagation();
    onChange?.(multiple ? [] : "");
  }

  function handleTriggerKeyDown(event) {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen(true);
    }
  }

  function handleSearchKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, filteredOptions.length - 1));
      optionRefs.current[Math.min(activeIndex + 1, filteredOptions.length - 1)]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
      optionRefs.current[Math.max(activeIndex - 1, 0)]?.focus();
    } else if (event.key === "Enter" && filteredOptions[activeIndex]) {
      event.preventDefault();
      commit(filteredOptions[activeIndex]);
    }
  }

  const isEmpty = selectedValues.length === 0;
  const controlSize = size === "sm" ? "min-h-9 px-3 text-sm" : size === "lg" ? "min-h-12 px-4 text-base" : "min-h-11 px-4 text-sm";

  return (
    <div ref={rootRef} className={cn("relative flex w-full min-w-0 flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className={cn("text-sm font-medium text-[var(--md-sys-color-on-surface-variant)]", disabled && "opacity-50")}>
          {label}
        </label>
      )}

      <div className="relative">
        <button
          ref={triggerRef}
          id={id}
          type="button"
          name={name}
          disabled={disabled || loading}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${id}-error` : hint ? `${id}-hint` : undefined}
          onClick={() => setOpen((current) => !current)}
          onKeyDown={handleTriggerKeyDown}
          className={cn(
            "flex w-full items-center justify-between gap-3 rounded-[var(--md-sys-shape-corner-extra-small)] border bg-transparent text-left text-[var(--md-sys-color-on-surface)] outline-none transition-[border-color,box-shadow] duration-[var(--md-sys-motion-duration-short3)]",
            "border-[var(--md-sys-color-outline)] hover:border-[var(--md-sys-color-on-surface)] focus-visible:border-[var(--md-sys-color-primary)] focus-visible:ring-1 focus-visible:ring-[var(--md-sys-color-primary)]",
            "disabled:cursor-not-allowed disabled:opacity-50",
            controlSize,
            clearable ? "pr-20" : "pr-10",
            hasError && "border-[var(--md-sys-color-error)] focus-visible:border-[var(--md-sys-color-error)] focus-visible:ring-[var(--md-sys-color-error)]"
          )}
        >
          <span className={cn("min-w-0 flex-1 truncate", isEmpty ? "text-[var(--md-sys-color-on-surface-variant)]" : "text-[var(--md-sys-color-on-surface)]")}>
            {loading ? "Loading options..." : selectedLabel}
          </span>
          <span className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center justify-center text-[var(--md-sys-color-on-surface-variant)]">
            <ChevronIcon />
          </span>
        </button>

        {clearable && !isEmpty && !disabled && !loading && (
          <button
            type="button"
            aria-label="Clear selection"
            onClick={clearSelection}
            className="absolute right-10 top-1/2 z-10 flex size-8 -translate-y-1/2 shrink-0 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-on-surface)]/[0.08] hover:text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
          >
            <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m6 6 8 8M14 6l-8 8" /></svg>
          </button>
        )}
      </div>

      {open && !isMobile && (
        <div
          aria-hidden="true"
          className="kyu-selection-space w-full shrink-0"
          style={{ height: panelHeight + 8 }}
        />
      )}

      {open && isMobile && (
        <div
          ref={panelRef}
          className="kyu-selection-panel mt-2 flex max-h-[60vh] w-full flex-col overflow-hidden rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] p-2 text-[var(--md-sys-color-on-surface)] shadow-[var(--md-sys-elevation-level2)]"
        >
          {searchable && (
            <div className="relative mb-2 shrink-0">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4 4" /></svg>
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={searchPlaceholder}
                aria-label={`Search ${label ?? "options"}`}
                className="h-10 w-full rounded-[var(--md-sys-shape-corner-extra-small)] border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] pl-9 pr-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none placeholder:text-[var(--md-sys-color-on-surface-variant)] focus:border-[var(--md-sys-color-primary)] focus:ring-1 focus:ring-[var(--md-sys-color-primary)]"
              />
            </div>
          )}
          <div id={listboxId} role="listbox" aria-multiselectable={multiple || undefined} className="kyu-scroll-container min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {loading ? (
              <p className="px-3 py-6 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">Loading options...</p>
            ) : filteredOptions.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">{emptyMessage}</p>
            ) : filteredOptions.map((option, index) => {
              const selected = selectedValues.includes(String(option.value));
              return (
                <button
                  key={String(option.value)}
                  ref={(node) => { optionRefs.current[index] = node; }}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  disabled={option.disabled}
                  onClick={() => commit(option)}
                  onMouseEnter={() => setActiveIndex(index)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      const next = Math.min(index + 1, filteredOptions.length - 1);
                      setActiveIndex(next);
                      optionRefs.current[next]?.focus();
                    } else if (event.key === "ArrowUp") {
                      event.preventDefault();
                      if (index === 0) searchRef.current?.focus();
                      else {
                        const next = index - 1;
                        setActiveIndex(next);
                        optionRefs.current[next]?.focus();
                      }
                    } else if (event.key === "Escape") {
                      event.preventDefault();
                      close();
                    }
                  }}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between gap-3 rounded-[var(--md-sys-shape-corner-medium)] px-3 py-2 text-left text-sm transition-colors duration-[var(--md-sys-motion-duration-short3)]",
                    selected ? "bg-[var(--md-sys-color-secondary-container)] font-semibold text-[var(--md-sys-color-on-secondary-container)]" : "text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-on-surface)]/[0.08]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-inset",
                    option.disabled && "cursor-not-allowed opacity-40"
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{option.label}</span>
                    {option.description && <span className="mt-0.5 block truncate text-xs font-normal text-[var(--md-sys-color-on-surface-variant)]">{option.description}</span>}
                  </span>
                  {selected && <span className="shrink-0 text-[var(--md-sys-color-primary)]"><CheckIcon /></span>}
                </button>
              );
            })}
          </div>
          {multiple && (
            <div className="mt-3 flex shrink-0 items-center justify-between border-t border-[var(--md-sys-color-outline-variant)] pt-3 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              <span>{selectedOptions.length} selected</span>
              <button type="button" onClick={() => onChange?.([])} disabled={isEmpty} className="font-medium text-[var(--md-sys-color-primary)] hover:underline disabled:cursor-not-allowed disabled:opacity-40">Clear all</button>
            </div>
          )}
        </div>
      )}

      {open && !isMobile && panelStyle && typeof document !== "undefined" && createPortal(
        <div
          ref={panelRef}
          style={panelStyle}
          className={cn(
            "flex flex-col overflow-hidden rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] p-2 text-[var(--md-sys-color-on-surface)] shadow-[var(--md-sys-elevation-level3)]",
            "kyu-selection-panel"
          )}
        >
          {searchable && (
            <div className="relative mb-2 shrink-0">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4 4" /></svg>
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={searchPlaceholder}
                aria-label={`Search ${label ?? "options"}`}
                className="h-10 w-full rounded-[var(--md-sys-shape-corner-extra-small)] border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] pl-9 pr-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none placeholder:text-[var(--md-sys-color-on-surface-variant)] focus:border-[var(--md-sys-color-primary)] focus:ring-1 focus:ring-[var(--md-sys-color-primary)]"
              />
            </div>
          )}

          <div id={listboxId} role="listbox" aria-multiselectable={multiple || undefined} className="kyu-scroll-container min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {loading ? (
              <p className="px-3 py-6 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">Loading options...</p>
            ) : filteredOptions.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">{emptyMessage}</p>
            ) : filteredOptions.map((option, index) => {
              const selected = selectedValues.includes(String(option.value));
              return (
                <button
                  key={String(option.value)}
                  ref={(node) => { optionRefs.current[index] = node; }}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  disabled={option.disabled}
                  onClick={() => commit(option)}
                  onMouseEnter={() => setActiveIndex(index)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      const next = Math.min(index + 1, filteredOptions.length - 1);
                      setActiveIndex(next);
                      optionRefs.current[next]?.focus();
                    } else if (event.key === "ArrowUp") {
                      event.preventDefault();
                      if (index === 0) {
                        searchRef.current?.focus();
                      } else {
                        const next = index - 1;
                        setActiveIndex(next);
                        optionRefs.current[next]?.focus();
                      }
                    } else if (event.key === "Escape") {
                      event.preventDefault();
                      close();
                    }
                  }}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between gap-3 rounded-[var(--md-sys-shape-corner-medium)] px-3 py-2 text-left text-sm transition-colors duration-[var(--md-sys-motion-duration-short3)]",
                    selected ? "bg-[var(--md-sys-color-secondary-container)] font-semibold text-[var(--md-sys-color-on-secondary-container)]" : "text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-on-surface)]/[0.08]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-inset",
                    option.disabled && "cursor-not-allowed opacity-40"
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{option.label}</span>
                    {option.description && <span className="mt-0.5 block truncate text-xs font-normal text-[var(--md-sys-color-on-surface-variant)]">{option.description}</span>}
                  </span>
                  {selected && <span className="shrink-0 text-[var(--md-sys-color-primary)]"><CheckIcon /></span>}
                </button>
              );
            })}
          </div>

          {multiple && (
            <div className="mt-3 flex shrink-0 items-center justify-between border-t border-[var(--md-sys-color-outline-variant)] pt-3 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              <span>{selectedOptions.length} selected</span>
              <button type="button" onClick={() => onChange?.([])} disabled={isEmpty} className="font-medium text-[var(--md-sys-color-primary)] hover:underline disabled:cursor-not-allowed disabled:opacity-40">Clear all</button>
            </div>
          )}
        </div>,
        document.body
      )}

      {hasError ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-[var(--md-sys-color-error)]">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-[var(--md-sys-color-on-surface-variant)]">{hint}</p>
      ) : null}
    </div>
  );
}
