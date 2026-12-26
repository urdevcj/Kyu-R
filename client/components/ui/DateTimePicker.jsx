import { useEffect, useMemo, useRef, useState, useId } from "react";
import KyuIcon from "@/components/icons";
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
  return <KyuIcon name="calendar" className="h-5 w-5" />;
}

function TimeWheelColumn({ idPrefix, label, items, value, onChange, ariaLabel }) {
  const scrollRef = useRef(null);
  const rowHeight = 48;
  const selectedIndex = Math.max(0, items.indexOf(value));
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!initializedRef.current && scrollRef.current) {
      scrollRef.current.scrollTop = selectedIndex * rowHeight;
      initializedRef.current = true;
    }
  }, [selectedIndex]);

  function handleScroll(event) {
    const nextIndex = Math.max(0, Math.min(items.length - 1, Math.round(event.currentTarget.scrollTop / rowHeight)));
    if (items[nextIndex] !== value) onChange(items[nextIndex]);
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
      <span className="text-xs font-medium text-[var(--kyu-muted)]">{label}</span>
      <div className="relative h-[192px] w-full overflow-hidden rounded-xl border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] sm:h-[220px]">
        <div className="pointer-events-none absolute inset-x-1 top-1/2 z-10 h-12 -translate-y-1/2 rounded-lg border border-[var(--kyu-purple)]/25 bg-[var(--kyu-purple)]/[0.09] shadow-[0_1px_3px_rgba(75,35,130,0.06)]" />
        <div
          ref={scrollRef}
          role="listbox"
          aria-label={ariaLabel || label}
          aria-activedescendant={idPrefix + "-" + value}
          onScroll={handleScroll}
          className="kyu-scroll-container relative h-full snap-y snap-mandatory overflow-y-auto overscroll-contain py-[96px] text-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                "relative z-20 flex h-12 w-full snap-center items-center justify-center text-base tabular-nums transition-[color,opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                item === value
                  ? "scale-105 font-semibold text-[var(--kyu-purple)] opacity-100"
                  : "scale-100 font-medium text-[var(--kyu-muted)] opacity-65 hover:opacity-100"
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
  return <KyuIcon name="clock" className="h-5 w-5" />;
}
/**
 * Shared Kyu-R date/time field.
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
        <label className="text-sm font-medium text-[var(--kyu-ink)]" htmlFor={showDate ? dateId : timeId}>
          {label}
          {required && <span className="ml-1 text-[var(--kyu-error)]" aria-hidden="true">*</span>}
        </label>
      )}

      <div className={cn("grid min-w-0 gap-3", showDate && showTime ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1")}>
        {showDate && (
          <div className="min-w-0">
            <label htmlFor={dateId} className="mb-1.5 block text-xs font-medium text-[var(--kyu-muted)]">{dateLabel}</label>
            <div className={cn(
              "group flex min-w-0 items-center gap-2 rounded-[var(--control-radius)] border bg-[var(--kyu-card)] px-3 shadow-sm transition-[border-color,box-shadow,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
              error ? "border-[var(--kyu-error)]" : "border-[var(--kyu-border-strong)] hover:border-[var(--kyu-purple)]",
              "focus-within:border-[var(--kyu-purple)] focus-within:ring-2 focus-within:ring-[var(--kyu-purple)]/20",
              (disabled || readOnly) && "bg-[var(--color-bg-muted)] opacity-60"
            )}>
              <span className="shrink-0 text-[var(--kyu-muted)]" aria-hidden="true"><CalendarIcon /></span>
              <input
                id={dateId}
                type="text"
                value={parts.date ? (parseDate(parts.date) ? DATE_FORMATTER.format(parseDate(parts.date)) : parts.date) : "Select date"}
                readOnly
                tabIndex={-1}
                aria-invalid={Boolean(error)}
                aria-describedby={describedBy}
                className="pointer-events-none h-11 min-w-0 flex-1 cursor-default select-none bg-transparent text-sm text-[var(--kyu-ink)] outline-none"
              />
              <button
                type="button"
                aria-label={calendarTitle}
                title={calendarTitle}
                disabled={disabled || readOnly}
                onClick={() => setCalendarOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--kyu-muted)] transition-[color,background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--kyu-purple)]/10 hover:text-[var(--kyu-purple)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none motion-reduce:transform-none"
              >
                <CalendarIcon />
              </button>
            </div>
          </div>
        )}

        {showTime && (
          <div className="min-w-0">
            <label htmlFor={timeId} className="mb-1.5 block text-xs font-medium text-[var(--kyu-muted)]">{timeLabel}</label>
            <div className={cn(
              "flex min-w-0 items-center gap-2 rounded-[var(--control-radius)] border bg-[var(--kyu-card)] px-3 shadow-sm transition-[border-color,box-shadow,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
              error ? "border-[var(--kyu-error)]" : "border-[var(--kyu-border-strong)] hover:border-[var(--kyu-ink)]",
              "focus-within:border-[var(--kyu-purple)] focus-within:ring-2 focus-within:ring-[var(--kyu-purple)]/20",
              (disabled || readOnly) && "bg-[var(--color-bg-muted)] opacity-60"
            )}>
              <span className="shrink-0 text-[var(--kyu-muted)]" aria-hidden="true"><ClockIcon /></span>
              <button
                id={timeId}
                type="button"
                disabled={disabled || readOnly || (mode === "datetime" && !parts.date)}
                aria-haspopup="dialog"
                aria-expanded={timeOpen}
                aria-describedby={describedBy}
                onClick={() => setTimeOpen(true)}
                className="flex h-11 min-w-0 flex-1 items-center justify-between gap-2 bg-transparent text-left text-sm text-[var(--kyu-ink)] outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] disabled:cursor-not-allowed"
              >
                <span className={parts.date ? (parts.time ? "" : "text-[var(--kyu-muted)]") : "text-[var(--kyu-muted)]"}>{parts.date ? (parts.time || "00:00") : "Select a date first"}</span>
                <span className="text-xs font-medium text-[var(--kyu-purple)]">Choose</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-[var(--kyu-error)]">{error}</p>
      ) : hint ? (
        <p id={hintId} className="text-xs leading-relaxed text-[var(--kyu-muted)]">{hint}</p>
      ) : null}

      {showDate && (
        <Modal
          open={calendarOpen}
          onClose={() => setCalendarOpen(false)}
          title={calendarTitle}
          description={selectedDateLabel}
          size="md"
          className="kyu-scroll-container !m-[-1rem] !h-[100dvh] !max-h-[100dvh] !w-[calc(100%+2rem)] !max-w-none !rounded-none !border-0 bg-[var(--kyu-card)] sm:!m-auto sm:!h-auto sm:!max-h-[min(90dvh,48rem)] sm:!w-full sm:!max-w-md sm:!rounded-2xl sm:!border"
        >
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setVisibleMonth((current) => shiftMonth(current, -1))}
                aria-label="Previous month"
                disabled={shiftMonth(visibleMonth, -1) < calendarMinMonth}
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--kyu-muted)] transition-colors hover:bg-[var(--kyu-ink)]/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] disabled:cursor-not-allowed disabled:opacity-30">
                <KyuIcon name="chevronLeft" className="h-5 w-5" />
              </button>
              <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
                <span className="text-base font-semibold text-[var(--kyu-ink)]">{new Intl.DateTimeFormat(undefined, { month: "long" }).format(visibleMonth)}</span>
                <button
                  type="button"
                  aria-label="Choose year"
                  aria-expanded={yearPickerOpen}
                  onClick={() => setYearPickerOpen((current) => !current)}
                  className="inline-flex h-10 min-w-[6.5rem] items-center justify-center gap-1 rounded-lg border border-[var(--kyu-border-strong)] bg-[var(--kyu-card)] px-3 text-sm font-medium tabular-nums text-[var(--kyu-ink)] transition-[border-color,background-color,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--kyu-purple)] hover:bg-[var(--kyu-purple)]/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] active:scale-[0.98] motion-reduce:transition-none"
                >
                  {visibleMonth.getFullYear()}
                  <KyuIcon name="chevronDown" className={cn("h-4 w-4 transition-transform", yearPickerOpen && "rotate-180")} />
                </button>
              </div>
              <button type="button" onClick={() => setVisibleMonth((current) => shiftMonth(current, 1))} aria-label="Next month"
                disabled={shiftMonth(visibleMonth, 1) > calendarMaxMonth}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--kyu-muted)] transition-colors hover:bg-[var(--kyu-ink)]/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] disabled:cursor-not-allowed disabled:opacity-30">
                <KyuIcon name="chevronRight" className="h-5 w-5" />
              </button>
            </div>

            {yearPickerOpen ? (
              <div role="listbox" aria-label="Choose calendar year" className="kyu-scroll-container grid max-h-[min(50dvh,22rem)] grid-cols-3 gap-2 overflow-y-auto overscroll-contain rounded-xl bg-[var(--color-bg-muted)] p-2 sm:grid-cols-4">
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
                      "flex min-h-11 items-center justify-center rounded-lg text-sm font-medium tabular-nums transition-[background-color,color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] active:scale-95 motion-reduce:transition-none",
                      year === visibleMonth.getFullYear()
                        ? "bg-[var(--kyu-purple)] font-semibold text-white shadow-sm"
                        : "text-[var(--kyu-ink)] hover:bg-[var(--kyu-purple)]/[0.08]"
                    )}
                  >{year}</button>
                ))}
              </div>
            ) : (
            <div className="max-w-full overflow-x-auto scrollbar-hide"><div ref={calendarGridRef} role="grid" aria-label={monthLabel} onKeyDown={handleCalendarKeyDown} className="grid w-full min-w-0 grid-cols-7 gap-0">
              {WEEKDAYS.map((day) => (
                <div key={day} role="columnheader" className="flex h-11 w-full items-center justify-center text-xs font-medium text-[var(--kyu-muted)] sm:h-12">{day}</div>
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
                      "relative mx-auto flex h-11 w-full max-w-12 items-center justify-center rounded-full text-sm tabular-nums transition-[background-color,color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] active:scale-95 motion-reduce:transition-none sm:h-12 sm:w-12",
                      selected ? "scale-100 bg-[var(--kyu-purple)] font-semibold text-white shadow-[0_2px_6px_rgba(75,35,130,0.22)]" : "text-[var(--kyu-ink)] hover:bg-[var(--kyu-purple)]/[0.09]",
                      outsideMonth && !selected && "text-[var(--kyu-muted)] opacity-45",
                      isToday && !selected && "font-semibold ring-1 ring-inset ring-[var(--kyu-purple)]",
                      unavailable && "cursor-not-allowed opacity-25 hover:bg-transparent"
                    )}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div></div>
            )}

            <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--kyu-border)] bg-[var(--kyu-card)] pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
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
          className="!m-[-1rem] !h-[100dvh] !max-h-[100dvh] !w-[calc(100%+2rem)] !max-w-none flex-col overflow-hidden !rounded-none !border-0 sm:!m-auto sm:!h-auto sm:!max-h-[min(90dvh,36rem)] sm:!w-full sm:!max-w-sm sm:!rounded-2xl sm:!border"
          contentClassName="min-h-0 flex-1 overflow-y-auto overscroll-contain !px-4 !py-4 sm:!px-6 sm:!py-6"
        >
          <div className="flex flex-col gap-5">
            <div className="rounded-[1.125rem] border border-[var(--kyu-purple)]/15 bg-[var(--kyu-purple)]/[0.07] px-5 py-5 text-center transition-colors duration-200 motion-reduce:transition-none">
              <p className="text-xs font-medium text-[var(--kyu-muted)]">Selected time</p>
              <p className="mt-2 font-display text-4xl font-semibold tabular-nums tracking-tight text-[var(--kyu-purple)]">{getWheelTime()}</p>
            </div>
            <div className="flex items-start gap-2 sm:gap-3" aria-label="Scroll to choose a time">
              <TimeWheelColumn idPrefix={baseId + "-hour"} label="Hour" ariaLabel="Hour" items={Array.from({ length: 12 }, (_, index) => index + 1)} value={wheelHour} onChange={setWheelHour} />
              <TimeWheelColumn idPrefix={baseId + "-minute"} label="Minute" ariaLabel="Minute" items={wheelMinutes} value={wheelMinute} onChange={setWheelMinute} />
              <TimeWheelColumn idPrefix={baseId + "-period"} label="Period" ariaLabel="AM or PM" items={["AM", "PM"]} value={wheelPeriod} onChange={setWheelPeriod} />
            </div>
            <p className="text-center text-xs text-[var(--kyu-muted)]">Scroll up or down to adjust. The highlighted value is selected.</p>
            <div className="sticky bottom-0 -mx-4 flex flex-col-reverse gap-2 border-t border-[var(--kyu-border)] bg-[var(--color-bg-muted)] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:-mx-6 sm:flex-row sm:justify-end sm:px-6">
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
