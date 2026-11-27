const PST_TIMEZONE = 'Asia/Manila';

export function nowPST() {
  return new Date(new Date().toLocaleString('en-US', { timeZone: PST_TIMEZONE }));
}

export function toPST(date) {
  return new Date(date.toLocaleString('en-US', { timeZone: PST_TIMEZONE }));
}

export function isWithinWindow(startTime, endTime) {
  const now = nowPST();
  return now >= new Date(startTime) && now <= new Date(endTime);
}

export function formatPST(date) {
  return date.toLocaleString('en-US', {
    timeZone:    PST_TIMEZONE,
    year:        'numeric',
    month:       '2-digit',
    day:         '2-digit',
    hour:        '2-digit',
    minute:      '2-digit',
    second:      '2-digit',
    hour12:      false,
  });
}