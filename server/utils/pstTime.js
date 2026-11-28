const PST_TIMEZONE = 'Asia/Manila';

export function nowPST() {
  return new Date(new Date().toLocaleString('en-US', { timeZone: PST_TIMEZONE }));
}

export function toPST(date) {
  return new Date(date.toLocaleString('en-US', { timeZone: PST_TIMEZONE }));
}

function parseClockTime(value) {
  if (typeof value !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    return null;
  }
  const [hour, minute] = value.split(':').map(Number);
  return hour * 60 + minute;
}

export function isWithinWindow(startTime, endTime) {
  const start = parseClockTime(startTime);
  const end = parseClockTime(endTime);
  if (start === null || end === null || start >= end) return false;

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: PST_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());

  const hour = Number(parts.find((part) => part.type === 'hour')?.value);
  const minute = Number(parts.find((part) => part.type === 'minute')?.value);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return false;

  const current = hour * 60 + minute;
  return current >= start && current <= end;
}

export function formatPST(date) {
  return date.toLocaleString('en-US', {
    timeZone: PST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}
