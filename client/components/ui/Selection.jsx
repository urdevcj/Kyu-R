import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/utils/cn";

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
  const searchRef = useRef(null);
  const optionRefs = useRef([]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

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
      if (!rootRef.current?.contains(event.target)) {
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
          hasError && "border-[var(--md-sys-color-error)] focus-visible:border-[var(--md-sys-color-error)] focus-visible:ring-[var(--md-sys-color-error)]"
        )}
      >
        <span className={cn("min-w-0 flex-1 truncate", isEmpty ? "text-[var(--md-sys-color-on-surface-variant)]" : "text-[var(--md-sys-color-on-surface)]")}>
          {loading ? "Loading options..." : selectedLabel}
        </span>
        <span className="flex shrink-0 items-center gap-1 text-[var(--md-sys-color-on-surface-variant)]">
          {clearable && !isEmpty && !disabled && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear selection"
              onClick={clearSelection}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  clearSelection(event);
                }
              }}
              className="flex size-8 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-on-surface)]/[0.08] hover:text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
            >
              <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m6 6 8 8M14 6l-8 8" /></svg>
            </span>
          )}
          <ChevronIcon />
        </span>
      </button>

      {open && (
        <>
          <button type="button" aria-label="Close selection panel" tabIndex={-1} onClick={close} className="fixed inset-0 z-40 bg-black/35 sm:hidden" />
          <div className={cn(
            "fixed inset-x-0 bottom-0 z-50 flex max-h-[min(82dvh,42rem)] flex-col rounded-t-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] px-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-4 text-[var(--md-sys-color-on-surface)] shadow-[var(--md-sys-elevation-level3)]",
            "kyu-selection-panel",
            "sm:absolute sm:inset-x-0 sm:bottom-auto sm:top-full sm:mt-2 sm:max-h-[min(24rem,60vh)] sm:rounded-[var(--md-sys-shape-corner-large)] sm:p-2 sm:shadow-[var(--md-sys-elevation-level2)]"
          )}>
            <div className="mb-3 flex items-center justify-between gap-3 sm:hidden">
              <span className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{label ?? "Choose an option"}</span>
              <button type="button" onClick={close} className="rounded-full px-3 py-2 text-sm font-medium text-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-primary)]/[0.08]">Done</button>
            </div>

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

            <div id={listboxId} role="listbox" aria-multiselectable={multiple || undefined} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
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
          </div>
        </>
      )}

      {hasError ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-[var(--md-sys-color-error)]">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-[var(--md-sys-color-on-surface-variant)]">{hint}</p>
      ) : null}
    </div>
  );
}
