import { useEffect, useMemo, useRef, useState, useId } from "react";
import { cn } from "@/utils/cn";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_FORMATTER = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" });
const DATE_FORMATTER = new Intl.DateTimeFormat(undefined, {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

function pad(value) {
  return String(value).padStart(2, "0");
}

function toDateString(date) {
  return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
}

function parseDate(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : null;
}

function parseValue(value, mode) {
  if (mode === "date") return { date: value || "", time: "" };
  if (mode === "time") return { date: "", time: value || "" };
  const [date = "", time = ""] = String(value || "").split("T");
  return { date, time: time.slice(0, 5) };
}

function composeValue(date, time, mode) {
  if (mode === "date") return date;
  if (mode === "time") return time;
  return date ? date + "T" + (time || "00:00") : "";
}

function shiftMonth(date, amount) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function getCalendarDays(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const previousMonthDays = new Date(year, month, 0).getDate();
  const cells = [];

  for (let index = 0; index < 42; index += 1) {
    const dayNumber = index - firstDay + 1;
    let date;
    let outsideMonth = false;

    if (dayNumber < 1) {
      date = new Date(year, month - 1, previousMonthDays + dayNumber);
      outsideMonth = true;
    } else if (dayNumber > daysInMonth) {
      date = new Date(year, month + 1, dayNumber - daysInMonth);
      outsideMonth = true;
    } else {
      date = new Date(year, month, dayNumber);
    }

    cells.push({ date, outsideMonth });
  }

  return cells;
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
      <rect x="3.75" y="5.25" width="16.5" height="15" rx="2.25" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 3.75v3M16 3.75v3M4 9.25h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 13h.01M12 13h.01M16 13h.01M8 16.5h.01M12 16.5h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}


function TimeWheelColumn({ idPrefix, label, items, value, onChange, ariaLabel }) {
  const scrollRef = useRef(null);
  const rowHeight = 44;
  const selectedIndex = Math.max(0, items.indexOf(value));

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = selectedIndex * rowHeight;
  }, [selectedIndex]);

  function handleScroll(event) {
    const nextIndex = Math.max(0, Math.min(items.length - 1, Math.round(event.currentTarget.scrollTop / rowHeight)));
    if (items[nextIndex] !== value) onChange(items[nextIndex]);
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
      <span className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">{label}</span>
      <div className="relative h-[176px] w-full overflow-hidden rounded-xl sm:h-[220px] bg-[var(--md-sys-color-surface-container-low)]">
        <div className="pointer-events-none absolute inset-x-1 top-1/2 z-10 h-11 -translate-y-1/2 rounded-lg border-y border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-primary)]/[0.07]" />
        <div
          ref={scrollRef}
          role="listbox"
          aria-label={ariaLabel || label}
          aria-activedescendant={idPrefix + "-" + value}
          onScroll={handleScroll}
          className="kyu-scroll-container relative h-full snap-y snap-mandatory overflow-y-auto overscroll-contain py-[88px] text-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => (
            <button
              key={String(item)}
              id={idPrefix + "-" + item}
              type="button"
              role="option"
              aria-selected={item === value}
              onClick={() => {
                onChange(item);
                const index = items.indexOf(item);
                scrollRef.current?.scrollTo({ top: index * rowHeight, behavior: "smooth" });
              }}
              className={cn(
                "relative z-20 flex h-11 w-full snap-center items-center justify-center text-base tabular-nums transition-[font-weight,color,opacity] duration-150",
                item === value
                  ? "font-bold text-[var(--md-sys-color-on-surface)]"
                  : "font-normal text-[var(--md-sys-color-on-surface-variant)] opacity-75 hover:opacity-100"
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
      <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 7.5v4.75l3.25 1.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Shared Material 3 date/time field.
 * datetime: YYYY-MM-DDTHH:mm; date: YYYY-MM-DD; time: HH:mm.
 * Values are local wall-clock strings. They are never converted to UTC.
 */
export default function DateTimePicker({
  id,
  label,
  hint,
  error,
  value,
  defaultValue = "",
  onChange,
  mode = "datetime",
  min,
  max,
  minuteStep = 1,
  disabled = false,
  readOnly = false,
  required = false,
  className,
  dateLabel = "Date",
  timeLabel = "Time",
  calendarTitle = "Choose a date",
}) {
  const generatedId = useId();
  const baseId = id || generatedId;
  const calendarGridRef = useRef(null);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = isControlled ? value : internalValue;
  const parts = useMemo(() => parseValue(currentValue, mode), [currentValue, mode]);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [yearPickerOpen, setYearPickerOpen] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);
  const [draftTime, setDraftTime] = useState(parts.time);
  const [wheelHour, setWheelHour] = useState(9);
  const [wheelMinute, setWheelMinute] = useState("00");
  const [wheelPeriod, setWheelPeriod] = useState("AM");
  const [visibleMonth, setVisibleMonth] = useState(() => parseDate(parts.date) || new Date());
  const [draftDate, setDraftDate] = useState(parts.date);
  const [activeDate, setActiveDate] = useState(parts.date || toDateString(new Date()));

  const today = toDateString(new Date());
  const minParts = parseValue(min, mode);
  const maxParts = parseValue(max, mode);
  const minDate = minParts.date || (mode === "date" && min ? min : "");
  const maxDate = maxParts.date || (mode === "date" && max ? max : "");
  const currentYear = new Date().getFullYear();
  const calendarMinYear = Math.max(currentYear, minDate ? Number(minDate.slice(0, 4)) : currentYear);
  const calendarMaxYear = Math.min(currentYear + 30, maxDate ? Number(maxDate.slice(0, 4)) : currentYear + 30);
  const calendarMinMonth = new Date(calendarMinYear, minDate && Number(minDate.slice(0, 4)) === calendarMinYear ? Number(minDate.slice(5, 7)) - 1 : 0, 1);
  const calendarMaxMonth = new Date(calendarMaxYear, maxDate && Number(maxDate.slice(0, 4)) === calendarMaxYear ? Number(maxDate.slice(5, 7)) - 1 : 11, 1);
  const minTime = mode === "time" ? min : parts.date && parts.date === minDate ? minParts.time : "";
  const maxTime = mode === "time" ? max : parts.date && parts.date === maxDate ? maxParts.time : "";
  const dateId = baseId + "-date";
  const timeId = baseId + "-time";
  const hintId = baseId + "-hint";
  const errorId = baseId + "-error";
  const describedBy = error ? errorId : hint ? hintId : undefined;

  useEffect(() => {
    if (!calendarOpen) return;
    const selected = parseDate(parts.date) || new Date();
    setDraftDate(parts.date);
    setVisibleMonth(selected);
    setActiveDate(parts.date || today);
    setYearPickerOpen(false);
  }, [calendarOpen, parts.date, today]);

  useEffect(() => {
    if (!timeOpen) return;
    const initial = parts.time || "00:00";
    setDraftTime(initial);
    const [rawHour, rawMinute] = initial.split(":").map(Number);
    setWheelHour(rawHour % 12 || 12);
    setWheelMinute(pad(rawMinute));
    setWheelPeriod(rawHour >= 12 ? "PM" : "AM");
  }, [timeOpen, parts.time]);

  const wheelMinutes = useMemo(() => {
    const step = Math.max(1, Math.min(60, Number(minuteStep) || 1));
    return Array.from({ length: Math.ceil(60 / step) }, (_, index) => pad(index * step));
  }, [minuteStep]);

  function getWheelTime() {
    const hour = (wheelHour % 12) + (wheelPeriod === "PM" ? 12 : 0);
    return pad(hour) + ":" + wheelMinute;
  }

  const calendarDays = useMemo(() => getCalendarDays(visibleMonth), [visibleMonth]);

  useEffect(() => {
    if (!calendarOpen) return;
    const activeButton = calendarGridRef.current?.querySelector(`[data-date="${activeDate}"]`);
    activeButton?.focus();
  }, [activeDate, calendarOpen]);
  const monthLabel = MONTH_FORMATTER.format(visibleMonth);
  const selectedDateLabel = parseDate(parts.date)
    ? DATE_FORMATTER.format(parseDate(parts.date))
    : "No date selected";

  function commit(nextParts) {
    const nextValue = composeValue(nextParts.date, nextParts.time, mode);
    if (!isControlled) setInternalValue(nextValue);
    onChange?.(nextValue);
  }

  function updateDate(nextDate) {
    if (readOnly || disabled) return;
    if (mode === "datetime") {
      setTimeOpen(false);
      commit({ date: nextDate, time: nextDate ? (parts.time || "00:00") : "" });
      return;
    }
    commit({ ...parts, date: nextDate });
  }

  function updateTime(nextTime) {
    if (readOnly || disabled) return;
    commit({ ...parts, time: nextTime });
  }

  function isDateDisabled(dateString) {
    return Boolean((minDate && dateString < minDate) || (maxDate && dateString > maxDate));
  }

  function moveActiveDate(amount) {
    const current = parseDate(activeDate) || new Date();
    const next = new Date(current.getFullYear(), current.getMonth(), current.getDate() + amount);
    const nextString = toDateString(next);
    if (isDateDisabled(nextString)) return;
    setActiveDate(nextString);
    setVisibleMonth(next);
  }

  function handleCalendarKeyDown(event) {
    const movement = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    if (movement !== undefined) {
      event.preventDefault();
      moveActiveDate(movement);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const current = parseDate(activeDate) || new Date();
      const offset = current.getDay();
      moveActiveDate(event.key === "Home" ? -offset : 6 - offset);
    }
  }

  function applyCalendarDate() {
    if (!draftDate || isDateDisabled(draftDate)) return;
    updateDate(draftDate);
    setCalendarOpen(false);
  }

  const showDate = mode !== "time";
  const showTime = mode !== "date";

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      {label && (
        <label className="text-sm font-medium text-[var(--md-sys-color-on-surface)]" htmlFor={showDate ? dateId : timeId}>
          {label}
          {required && <span className="ml-1 text-[var(--md-sys-color-error)]" aria-hidden="true">*</span>}
        </label>
      )}

      <div className={cn("grid min-w-0 gap-3", showDate && showTime ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1")}>
        {showDate && (
          <div className="min-w-0">
            <label htmlFor={dateId} className="mb-1.5 block text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">{dateLabel}</label>
            <div className={cn(
              "group flex min-w-0 items-center gap-2 rounded-[var(--md-sys-shape-corner-small)] border bg-[var(--md-sys-color-surface)] px-3 transition-[border-color,box-shadow,background-color] duration-150",
              error ? "border-[var(--md-sys-color-error)]" : "border-[var(--md-sys-color-outline)] hover:border-[var(--md-sys-color-on-surface)]",
              "focus-within:border-[var(--md-sys-color-primary)] focus-within:ring-1 focus-within:ring-[var(--md-sys-color-primary)]",
              (disabled || readOnly) && "bg-[var(--md-sys-color-surface-container)] opacity-60"
            )}>
              <span className="shrink-0 text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true"><CalendarIcon /></span>
              <input
                id={dateId}
                type="text"
                value={parts.date ? (parseDate(parts.date) ? DATE_FORMATTER.format(parseDate(parts.date)) : parts.date) : "Select date"}
                readOnly
                tabIndex={-1}
                aria-invalid={Boolean(error)}
                aria-describedby={describedBy}
                className="pointer-events-none h-11 min-w-0 flex-1 cursor-default select-none bg-transparent text-sm text-[var(--md-sys-color-on-surface)] outline-none"
              />
              <button
                type="button"
                aria-label={calendarTitle}
                title={calendarTitle}
                disabled={disabled || readOnly}
                onClick={() => setCalendarOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-on-surface)]/[0.08] hover:text-[var(--md-sys-color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CalendarIcon />
              </button>
            </div>
          </div>
        )}

        {showTime && (
          <div className="min-w-0">
            <label htmlFor={timeId} className="mb-1.5 block text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">{timeLabel}</label>
            <div className={cn(
              "flex min-w-0 items-center gap-2 rounded-[var(--md-sys-shape-corner-small)] border bg-[var(--md-sys-color-surface)] px-3 transition-[border-color,box-shadow,background-color] duration-150",
              error ? "border-[var(--md-sys-color-error)]" : "border-[var(--md-sys-color-outline)] hover:border-[var(--md-sys-color-on-surface)]",
              "focus-within:border-[var(--md-sys-color-primary)] focus-within:ring-1 focus-within:ring-[var(--md-sys-color-primary)]",
              (disabled || readOnly) && "bg-[var(--md-sys-color-surface-container)] opacity-60"
            )}>
              <span className="shrink-0 text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true"><ClockIcon /></span>
              <button
                id={timeId}
                type="button"
                disabled={disabled || readOnly || (mode === "datetime" && !parts.date)}
                aria-haspopup="dialog"
                aria-expanded={timeOpen}
                aria-describedby={describedBy}
                onClick={() => setTimeOpen(true)}
                className="flex h-11 min-w-0 flex-1 items-center justify-between gap-2 bg-transparent text-left text-sm text-[var(--md-sys-color-on-surface)] outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] disabled:cursor-not-allowed"
              >
                <span className={parts.date ? (parts.time ? "" : "text-[var(--md-sys-color-on-surface-variant)]") : "text-[var(--md-sys-color-on-surface-variant)]"}>{parts.date ? (parts.time || "00:00") : "Select a date first"}</span>
                <span className="text-xs font-medium text-[var(--md-sys-color-primary)]">Choose</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-[var(--md-sys-color-error)]">{error}</p>
      ) : hint ? (
        <p id={hintId} className="text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">{hint}</p>
      ) : null}

      {showDate && (
        <Modal
          open={calendarOpen}
          onClose={() => setCalendarOpen(false)}
          title={calendarTitle}
          description={selectedDateLabel}
          size="md"
          className="kyu-scroll-container h-auto max-h-[min(85dvh,48rem)] w-full max-w-none overflow-y-auto rounded-t-[var(--md-sys-shape-corner-extra-large)] sm:max-h-[min(90dvh,48rem)] sm:max-w-md sm:rounded-[var(--md-sys-shape-corner-extra-large)]"
        >
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setVisibleMonth((current) => shiftMonth(current, -1))}
                aria-label="Previous month"
                disabled={shiftMonth(visibleMonth, -1) < calendarMinMonth}
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-on-surface)]/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] disabled:cursor-not-allowed disabled:opacity-30">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true"><path d="m14.5 5-7 7 7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
              <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
                <span className="text-base font-semibold text-[var(--md-sys-color-on-surface)]">{new Intl.DateTimeFormat(undefined, { month: "long" }).format(visibleMonth)}</span>
                <button
                  type="button"
                  aria-label="Choose year"
                  aria-expanded={yearPickerOpen}
                  onClick={() => setYearPickerOpen((current) => !current)}
                  className="inline-flex h-10 min-w-[6.5rem] items-center justify-center gap-1 rounded-lg border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3 text-sm font-semibold tabular-nums text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
                >
                  {visibleMonth.getFullYear()}
                  <svg viewBox="0 0 20 20" className={cn("h-4 w-4 transition-transform", yearPickerOpen && "rotate-180")} fill="none" aria-hidden="true"><path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </div>
              <button type="button" onClick={() => setVisibleMonth((current) => shiftMonth(current, 1))} aria-label="Next month"
                disabled={shiftMonth(visibleMonth, 1) > calendarMaxMonth}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-on-surface)]/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] disabled:cursor-not-allowed disabled:opacity-30">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true"><path d="m9.5 5 7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>

            {yearPickerOpen ? (
              <div role="listbox" aria-label="Choose calendar year" className="kyu-scroll-container grid max-h-[min(50dvh,22rem)] grid-cols-3 gap-2 overflow-y-auto overscroll-contain rounded-xl bg-[var(--md-sys-color-surface-container-low)] p-2 sm:grid-cols-4">
                {Array.from({ length: Math.max(0, calendarMaxYear - calendarMinYear + 1) }, (_, index) => calendarMinYear + index).map((year) => (
                  <button
                    key={year}
                    type="button"
                    role="option"
                    aria-selected={year === visibleMonth.getFullYear()}
                    onClick={() => {
                      setVisibleMonth((current) => {
                        const month = Math.min(current.getMonth(), year === calendarMaxYear ? calendarMaxMonth.getMonth() : 11);
                        return new Date(year, Math.max(month, year === calendarMinYear ? calendarMinMonth.getMonth() : 0), 1);
                      });
                      setYearPickerOpen(false);
                    }}
                    className={cn(
                      "flex min-h-11 items-center justify-center rounded-lg text-sm font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]",
                      year === visibleMonth.getFullYear()
                        ? "bg-[var(--md-sys-color-primary)] font-semibold text-[var(--md-sys-color-on-primary)]"
                        : "text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-on-surface)]/[0.08]"
                    )}
                  >{year}</button>
                ))}
              </div>
            ) : (
            <div className="max-w-full overflow-x-auto scrollbar-hide"><div ref={calendarGridRef} role="grid" aria-label={monthLabel} onKeyDown={handleCalendarKeyDown} className="grid w-full min-w-0 grid-cols-7 gap-0">
              {WEEKDAYS.map((day) => (
                <div key={day} role="columnheader" className="flex h-10 w-full items-center justify-center text-xs font-medium text-[var(--md-sys-color-on-surface-variant)] sm:h-12">{day}</div>
              ))}
              {calendarDays.map(({ date, outsideMonth }) => {
                const dateString = toDateString(date);
                const selected = dateString === draftDate;
                const isToday = dateString === today;
                const unavailable = isDateDisabled(dateString);
                return (
                  <button
                    key={dateString}
                    type="button"
                    role="gridcell"
                    aria-label={DATE_FORMATTER.format(date)}
                    aria-selected={selected}
                    aria-current={isToday ? "date" : undefined}
                    data-date={dateString}
                    disabled={unavailable}
                    tabIndex={dateString === activeDate ? 0 : -1}
                    onFocus={() => setActiveDate(dateString)}
                    onClick={() => {
                      setDraftDate(dateString);
                      setActiveDate(dateString);
                      if (outsideMonth) setVisibleMonth(date);
                    }}
                    className={cn(
                      "relative mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm tabular-nums transition-colors focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] sm:h-12 sm:w-12",
                      selected ? "bg-[var(--md-sys-color-primary)] font-semibold text-[var(--md-sys-color-on-primary)]" : "text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-on-surface)]/[0.08]",
                      outsideMonth && !selected && "text-[var(--md-sys-color-on-surface-variant)] opacity-45",
                      isToday && !selected && "font-semibold ring-1 ring-inset ring-[var(--md-sys-color-primary)]",
                      unavailable && "cursor-not-allowed opacity-25 hover:bg-transparent"
                    )}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div></div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--md-sys-color-outline-variant)] pt-4">
              <Button type="button" variant="ghost" size="md" onClick={() => {
                setYearPickerOpen(false);
                const todayDate = new Date();
                const todayString = toDateString(todayDate);
                if (!isDateDisabled(todayString)) {
                  setDraftDate(todayString);
                  setActiveDate(todayString);
                  setVisibleMonth(todayDate);
                }
              }}>Today</Button>
              <div className="flex flex-1 justify-end gap-2">
                <Button type="button" variant="ghost" size="md" onClick={() => { setYearPickerOpen(false); setCalendarOpen(false); }}>Cancel</Button>
                <Button type="button" variant="primary" size="md" onClick={applyCalendarDate} disabled={!draftDate || isDateDisabled(draftDate)}>Apply</Button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {showTime && (
        <Modal
          open={timeOpen}
          onClose={() => setTimeOpen(false)}
          title={timeLabel || "Choose a time"}
          description="Enter a time and confirm your selection."
          size="sm"
          className="flex h-auto max-h-[min(85dvh,36rem)] w-full max-w-none flex-col overflow-hidden rounded-t-[var(--md-sys-shape-corner-extra-large)] sm:max-h-[min(90dvh,36rem)] sm:max-w-sm sm:rounded-[var(--md-sys-shape-corner-extra-large)]"
          contentClassName="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          <div className="flex flex-col gap-5">
            <div className="rounded-[var(--md-sys-shape-corner-large)] bg-[var(--md-sys-color-secondary-container)] px-5 py-5 text-center">
              <p className="text-xs font-medium text-[var(--md-sys-color-on-secondary-container)]">Selected time</p>
              <p className="mt-2 font-display text-4xl font-semibold tabular-nums tracking-tight text-[var(--md-sys-color-on-secondary-container)]">{getWheelTime()}</p>
            </div>
            <div className="flex items-start gap-2 sm:gap-3" aria-label="Scroll to choose a time">
              <TimeWheelColumn idPrefix={baseId + "-hour"} label="Hour" ariaLabel="Hour" items={Array.from({ length: 12 }, (_, index) => index + 1)} value={wheelHour} onChange={setWheelHour} />
              <TimeWheelColumn idPrefix={baseId + "-minute"} label="Minute" ariaLabel="Minute" items={wheelMinutes} value={wheelMinute} onChange={setWheelMinute} />
              <TimeWheelColumn idPrefix={baseId + "-period"} label="Period" ariaLabel="AM or PM" items={["AM", "PM"]} value={wheelPeriod} onChange={setWheelPeriod} />
            </div>
            <p className="text-center text-xs text-[var(--md-sys-color-on-surface-variant)]">Scroll up or down to adjust. The bold value is selected.</p>
            <div className="sticky bottom-0 -mx-5 flex flex-col-reverse gap-2 border-t border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] px-5 pb-1 pt-4 sm:-mx-6 sm:flex-row sm:justify-end sm:px-6">
              <Button type="button" variant="ghost" size="md" className="w-full sm:w-fit" onClick={() => setTimeOpen(false)}>Cancel</Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                className="w-full sm:w-fit"
                disabled={!/^([01]\d|2[0-3]):[0-5]\d$/.test(getWheelTime()) || Boolean((minTime && getWheelTime() < minTime) || (maxTime && getWheelTime() > maxTime))}
                onClick={() => { updateTime(getWheelTime()); setTimeOpen(false); }}
              >Apply time</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
