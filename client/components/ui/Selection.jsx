import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import KyuIcon from "@/components/icons";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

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
      description: option?.description == null ? "" : String(option.description),
      meta: option?.meta == null ? "" : String(option.meta),
    };
  }).filter((option) => option.value !== "");
}

function findEnabledIndex(options, start, direction) {
  for (let index = start; index >= 0 && index < options.length; index += direction) {
    if (!options[index]?.disabled) return index;
  }
  return -1;
}

function OptionMark({ selected, multiple }) {
  return (
    <span className={cn(
      "flex size-6 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color,transform] duration-150",
      selected
        ? "scale-100 border-[var(--kyu-purple)] bg-[var(--kyu-purple)] text-white"
        : multiple
          ? "border-[var(--kyu-border-strong)] bg-[var(--kyu-card)] text-transparent"
          : "border-[var(--kyu-border)] bg-[var(--kyu-card)] text-transparent"
    )}>
      {selected && <KyuIcon name="check" className="size-3.5" />}
    </span>
  );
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
  const [activeIndex, setActiveIndex] = useState(-1);
  const [panelStyle, setPanelStyle] = useState(null);

  const normalizedOptions = useMemo(() => normalizeOptions(options), [options]);
  const selectedValues = multiple
    ? (Array.isArray(value) ? value : []).map(String)
    : value === "" || value === null || value === undefined ? [] : [String(value)];
  const selectedSet = useMemo(() => new Set(selectedValues), [selectedValues.join("\u0000")]);
  const selectedOptions = normalizedOptions.filter((option) => selectedSet.has(String(option.value)));
  const filteredOptions = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return normalizedOptions;
    return normalizedOptions.filter((option) =>
      `${option.label} ${option.description} ${option.meta}`.toLocaleLowerCase().includes(term)
    );
  }, [normalizedOptions, query]);

  const hasError = Boolean(error);
  const isEmpty = selectedValues.length === 0;
  const controlSize = size === "sm"
    ? "min-h-10 px-3 text-sm"
    : size === "lg"
      ? "min-h-13 px-4 text-base"
      : "min-h-12 px-3.5 text-sm";
  const selectedSummary = multiple
    ? selectedOptions.length === 0
      ? placeholder ?? "Choose options"
      : `${selectedOptions.length} selected`
    : selectedOptions[0]?.label ?? placeholder ?? "Choose an option";

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      const target = event.target;
      if (!rootRef.current?.contains(target) && !panelRef.current?.contains(target)) {
        setOpen(false);
        setQuery("");
        setActiveIndex(-1);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !event.defaultPrevented) close();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (disabled || loading) setOpen(false);
  }, [disabled, loading]);

  useIsomorphicLayoutEffect(() => {
    if (!open || typeof window === "undefined") {
      setPanelStyle(null);
      return undefined;
    }

    const updatePosition = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const visualViewport = window.visualViewport;
      const viewportHeight = visualViewport?.height ?? window.innerHeight;
      const viewportWidth = Math.min(window.innerWidth, visualViewport?.width ?? window.innerWidth);
      const viewportLeft = visualViewport?.offsetLeft ?? 0;
      const viewportTop = visualViewport?.offsetTop ?? 0;
      const availableWidth = Math.max(0, viewportWidth - 16);
      const width = Math.min(
        Math.max(rect.width, Math.min(280, availableWidth)),
        Math.min(440, availableWidth)
      );
      const left = Math.max(viewportLeft + 8, Math.min(rect.left, viewportLeft + viewportWidth - width - 8));
      const preferredHeight = Math.min(420, Math.floor(viewportHeight * 0.68));
      const availableBelow = Math.max(0, viewportTop + viewportHeight - rect.bottom - 12);
      const availableAbove = Math.max(0, rect.top - viewportTop - 12);
      const placeAbove = availableBelow < Math.min(220, preferredHeight) && availableAbove > availableBelow;
      const availableHeight = placeAbove ? availableAbove : availableBelow;
      const nextStyle = {
        position: "fixed",
        ...(placeAbove
          ? { bottom: Math.max(8, window.innerHeight - rect.top + 8) }
          : { top: rect.bottom + 8 }),
        left,
        width,
        maxHeight: Math.max(150, Math.min(preferredHeight, availableHeight || preferredHeight)),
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

    let frame = 0;
    const schedulePositionUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        updatePosition();
      });
    };

    updatePosition();
    window.addEventListener("resize", schedulePositionUpdate, { passive: true });
    window.addEventListener("scroll", schedulePositionUpdate, { passive: true, capture: true });
    window.visualViewport?.addEventListener("resize", schedulePositionUpdate, { passive: true });
    window.visualViewport?.addEventListener("scroll", schedulePositionUpdate, { passive: true });

    const triggerObserver = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(schedulePositionUpdate)
      : null;
    if (triggerRef.current) triggerObserver?.observe(triggerRef.current);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedulePositionUpdate);
      window.removeEventListener("scroll", schedulePositionUpdate, true);
      window.visualViewport?.removeEventListener("resize", schedulePositionUpdate);
      window.visualViewport?.removeEventListener("scroll", schedulePositionUpdate);
      triggerObserver?.disconnect();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const frame = requestAnimationFrame(() => {
      if (searchable) searchRef.current?.focus();
      else {
        const first = findEnabledIndex(filteredOptions, 0, 1);
        setActiveIndex(first);
        optionRefs.current[first]?.focus();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [open, searchable]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  function close() {
    setOpen(false);
    setQuery("");
    setActiveIndex(-1);
    triggerRef.current?.focus();
  }

  function commit(option) {
    if (!option || option.disabled) return;
    if (multiple) {
      const exists = selectedSet.has(String(option.value));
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
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
    }
  }

  function focusOption(index) {
    if (index < 0) return;
    setActiveIndex(index);
    optionRefs.current[index]?.focus();
  }

  function handleSearchKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusOption(findEnabledIndex(filteredOptions, activeIndex + 1, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusOption(findEnabledIndex(filteredOptions, activeIndex < 0 ? filteredOptions.length - 1 : activeIndex - 1, -1));
    } else if (event.key === "Enter" && filteredOptions[activeIndex] && !filteredOptions[activeIndex].disabled) {
      event.preventDefault();
      commit(filteredOptions[activeIndex]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }

  function handleOptionKeyDown(event, index) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusOption(findEnabledIndex(filteredOptions, index + 1, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const previous = findEnabledIndex(filteredOptions, index - 1, -1);
      if (previous < 0 && searchable) {
        setActiveIndex(-1);
        searchRef.current?.focus();
      } else {
        focusOption(previous);
      }
    } else if (event.key === "Home") {
      event.preventDefault();
      focusOption(findEnabledIndex(filteredOptions, 0, 1));
    } else if (event.key === "End") {
      event.preventDefault();
      focusOption(findEnabledIndex(filteredOptions, filteredOptions.length - 1, -1));
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }

  const visibleSelectedOptions = selectedOptions.slice(0, 2);
  const hiddenSelectedCount = Math.max(0, selectedOptions.length - visibleSelectedOptions.length);

  return (
    <div ref={rootRef} className={cn("relative flex w-full min-w-0 flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className={cn("text-sm font-bold text-[var(--kyu-ink)]", disabled && "opacity-50")}>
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
            "kyu-selection-trigger flex w-full items-center gap-3 rounded-[var(--control-radius)] border bg-[var(--kyu-card)] text-left text-[var(--kyu-ink)] outline-none transition-[border-color,box-shadow,background-color,transform] duration-150",
            "border-[var(--kyu-border-strong)] shadow-[0_2px_0_color-mix(in_srgb,var(--kyu-ink)_5%,transparent)] hover:border-[var(--kyu-purple)]",
            "focus-visible:border-[var(--kyu-purple)] focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)]/20",
            "disabled:cursor-not-allowed disabled:opacity-50",
            controlSize,
            open && "border-[var(--kyu-purple)] bg-[var(--kyu-purple-soft)]/35 shadow-[var(--shadow-control-focus)]",
            hasError && "border-[var(--kyu-error)] focus-visible:border-[var(--kyu-error)] focus-visible:ring-[var(--kyu-error)]"
          )}
        >
          {multiple ? (
            <span className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
              {visibleSelectedOptions.length > 0 ? (
                <>
                  {visibleSelectedOptions.map((option) => (
                    <span key={String(option.value)} className="max-w-[44%] truncate rounded-lg border border-[var(--kyu-purple)]/20 bg-[var(--kyu-purple-soft)] px-2 py-1 text-xs font-bold text-[var(--kyu-purple)]">{option.label}</span>
                  ))}
                  {hiddenSelectedCount > 0 && <span className="shrink-0 rounded-lg bg-[var(--color-bg-muted)] px-2 py-1 text-xs font-bold text-[var(--kyu-muted)]">+{hiddenSelectedCount}</span>}
                </>
              ) : <span className="truncate text-[var(--kyu-muted)]">{placeholder ?? "Choose options"}</span>}
            </span>
          ) : (
            <span className={cn("min-w-0 flex-1 truncate font-semibold", isEmpty ? "text-[var(--kyu-muted)]" : "text-[var(--kyu-ink)]")}>
              {loading ? "Loading options…" : selectedSummary}
            </span>
          )}
          {multiple && <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[var(--kyu-muted)]">{selectedOptions.length ? selectedSummary : ""}</span>}
          <span className="ml-auto flex shrink-0 items-center gap-2">
            {loading && <span className="size-4 animate-spin rounded-full border-2 border-[var(--kyu-purple)]/25 border-t-[var(--kyu-purple)]" aria-hidden="true" />}
            {clearable && !isEmpty && !disabled && !loading && (
              <span
                role="button"
                tabIndex={0}
                aria-label="Clear selection"
                onClick={clearSelection}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.stopPropagation();
                    onChange?.(multiple ? [] : "");
                  }
                }}
                className="flex size-7 items-center justify-center rounded-lg text-[var(--kyu-muted)] transition-colors hover:bg-[var(--kyu-purple-soft)] hover:text-[var(--kyu-purple)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]"
              >
                <KyuIcon name="close" className="size-4" />
              </span>
            )}
            <span className={cn("flex size-7 items-center justify-center rounded-lg bg-[var(--color-bg-muted)] text-[var(--kyu-muted)] transition-[background-color,color,transform] duration-150", open && "rotate-180 bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]")}>
              <KyuIcon name="chevronDown" className="size-4" />
            </span>
          </span>
        </button>
      </div>

      {open && panelStyle && typeof document !== "undefined" && createPortal(
        <div
          ref={panelRef}
          style={panelStyle}
          className="kyu-selection-panel flex flex-col overflow-hidden rounded-2xl border bg-[var(--kyu-card)] text-[var(--kyu-ink)]"
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--kyu-border)] px-4 pb-3 pt-3.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-[var(--kyu-ink)]">{label || (multiple ? "Choose options" : "Choose an option")}</p>
              <p className="mt-0.5 text-xs text-[var(--kyu-muted)]">
                {multiple ? `${selectedOptions.length} of ${normalizedOptions.length} selected` : `${normalizedOptions.length} available`}
              </p>
            </div>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]">
              <KyuIcon name={multiple ? "checkCircle" : "list"} className="size-[1.125rem]" />
            </span>
          </div>

          {searchable && (
            <div className="shrink-0 px-3 pb-2.5 pt-3">
              <div className="relative">
                <KyuIcon name="search" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--kyu-muted)]" />
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder={searchPlaceholder}
                  aria-label={`Search ${label ?? "options"}`}
                  className="h-11 w-full rounded-xl border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] pl-9 pr-3 text-sm font-medium text-[var(--kyu-ink)] outline-none placeholder:font-normal placeholder:text-[var(--kyu-muted)] focus:border-[var(--kyu-purple)] focus:bg-[var(--kyu-card)] focus:ring-2 focus:ring-[var(--kyu-purple)]/15"
                />
              </div>
              {query && <p className="mt-1.5 px-1 text-[11px] font-semibold text-[var(--kyu-muted)]">{filteredOptions.length} matching {filteredOptions.length === 1 ? "option" : "options"}</p>}
            </div>
          )}

          <div id={listboxId} role="listbox" aria-label={label || "Options"} aria-multiselectable={multiple || undefined} className="kyu-scroll-container min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2">
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-2 px-3 py-8 text-center">
                <span className="size-7 animate-spin rounded-full border-[3px] border-[var(--kyu-purple)]/20 border-t-[var(--kyu-purple)]" />
                <p className="text-sm font-semibold text-[var(--kyu-muted)]">Loading options…</p>
              </div>
            ) : filteredOptions.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--color-bg-muted)] text-[var(--kyu-muted)]"><KyuIcon name="search" className="size-5" /></span>
                <p className="text-sm font-bold text-[var(--kyu-ink)]">{emptyMessage}</p>
                {query && <button type="button" onClick={() => setQuery("")} className="min-h-9 rounded-lg px-3 text-xs font-bold text-[var(--kyu-purple)] transition-colors hover:bg-[var(--kyu-purple-soft)]">Clear search</button>}
              </div>
            ) : filteredOptions.map((option, index) => {
              const selected = selectedSet.has(String(option.value));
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
                  onKeyDown={(event) => handleOptionKeyDown(event, index)}
                  className={cn(
                    "kyu-selection-option group flex min-h-[3.5rem] w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left",
                    selected
                      ? "border-[var(--kyu-purple)]/20 bg-[var(--kyu-purple-soft)]/70 text-[var(--kyu-ink)]"
                      : "bg-transparent text-[var(--kyu-ink)] hover:border-[var(--kyu-border)] hover:bg-[var(--color-bg-muted)]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--kyu-focus)]",
                    option.disabled && "cursor-not-allowed opacity-40"
                  )}
                >
                  {option.icon && (
                    <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", selected ? "bg-[var(--kyu-purple)] text-white" : "bg-[var(--color-bg-muted)] text-[var(--kyu-muted)] group-hover:bg-[var(--kyu-purple-soft)] group-hover:text-[var(--kyu-purple)]")}>
                      {typeof option.icon === "string" ? <KyuIcon name={option.icon} className="size-4" /> : option.icon}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-sm font-bold leading-5">{option.label}</span>
                    {option.description && <span className="mt-0.5 block whitespace-normal break-words text-xs leading-4 text-[var(--kyu-muted)]">{option.description}</span>}
                    {option.meta && <span className="mt-1 inline-flex max-w-full rounded-md bg-[var(--color-bg-muted)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--kyu-muted)]">{option.meta}</span>}
                  </span>
                  <OptionMark selected={selected} multiple={multiple} />
                </button>
              );
            })}
          </div>

          {multiple && (
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--kyu-border)] bg-[var(--color-bg-muted)] px-3 py-2.5">
              <span className="text-xs font-bold tabular-nums text-[var(--kyu-muted)]">{selectedOptions.length} selected</span>
              <button
                type="button"
                onClick={() => onChange?.([])}
                disabled={isEmpty}
                className="min-h-9 rounded-lg px-3 text-xs font-extrabold text-[var(--kyu-purple)] transition-colors hover:bg-[var(--kyu-purple-soft)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Clear all
              </button>
            </div>
          )}
        </div>,
        document.body
      )}

      {hasError ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-semibold text-[var(--kyu-error)]">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-[var(--kyu-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}
