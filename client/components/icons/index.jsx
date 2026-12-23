const ICONS = {
  home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10Z"/><path d="M2 11 12 3"/></>,
  megaphone: <><path d="m3 11 18-6v14L3 13v-2Z"/><path d="m7 14 2 6h4l-2-7"/></>,
  openBook: <><path d="M12 6.5C9.8 4.8 6.6 4.2 3 5v14c3.6-.8 6.8-.2 9 1.5 2.2-1.7 5.4-2.3 9-1.5V5c-3.6-.8-6.8-.2-9 1.5Z"/><path d="M12 6.5v14M6 8h2m-2 3h3m7-3h2m-2 3h3"/></>,
  create: <><path d="M5 3h9l5 5v7M14 3v5h5M5 3v18h8"/><path d="m15 19 5-5 2 2-5 5-3 1 1-3Z"/></>,
  performance: <><path d="M4 20V13h4v7M10 20V8h4v12M16 20V4h4v16"/><path d="m4 9 5-4 4 2 7-5"/></>,
  trophy: <><path d="M7 4h10v5a5 5 0 0 1-10 0V4ZM12 14v5m-4 2h8"/><path d="M7 6H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4"/></>,
  user: <><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></>,
  shield: <><path d="M12 3 20 6v5c0 5-3.3 8.2-8 10-4.7-1.8-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/></>,
  grid: <><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/></>,
  users: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.5V20"/></>,
  book: <><path d="M5 3h13a2 2 0 0 1 2 2v16H7a3 3 0 0 1-3-3V5a2 2 0 0 1 1-2Z"/><path d="M4 17a3 3 0 0 1 3-3h13M8 7h7m-7 3h5"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></>,
  settings: <><path d="m9.7 3.6.5-1h3.6l.5 1 1.5.7 1-.5 2.6 2.6-.5 1 .7 1.5 1 .5v3.6l-1 .5-.7 1.5.5 1-2.6 2.6-1-.5-1.5.7-.5 1h-3.6l-.5-1-1.5-.7-1 .5-2.6-2.6.5-1-.7-1.5-1-.5V9.4l1-.5.7-1.5-.5-1 2.6-2.6 1 .5 1.5-.7Z"/><circle cx="12" cy="11.2" r="3"/></>,
  flag: <><path d="M5 21V4"/><path d="M5 5c6-4 8 4 14 0v10c-6 4-8-4-14 0"/></>,
  chart: <><path d="M3 20h18M5 17l5-5 3 2 6-7"/><path d="M15 7h4v4"/></>,
  researcher: <><circle cx="10" cy="9" r="5"/><path d="M2.5 21a7.5 7.5 0 0 1 12-6"/><circle cx="17" cy="16" r="3"/><path d="m19.2 18.2 2.3 2.3"/></>,
  menu: <><path d="M4 6h16M7 12h13M4 18h16"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
  checkAll: <><path d="m2 12 3 3 6-6m-3 6 3 3 9-10"/></>,
  unread: <><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></>,
  chevronRight: <path d="m9 5 7 7-7 7"/>,
  checkCircle: <><circle cx="12" cy="12" r="9"/><path d="m7 12 3.2 3.2L17 8"/></>,
  message: <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 7.7 7.7 0 0 1-3.4-.8L4 20l1.3-4.2A7.5 7.5 0 1 1 20 11.5Z"/>,
  error: <><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/></>,
  warning: <><path d="M10.3 3.8 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L14 3.8a2 2 0 0 0-3.7 0Z"/><path d="M12 9v4m0 3h.01"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.2 4.2"/></>,
  quiz: <><path d="M5 3h9l5 5v13H5V3Z"/><path d="M14 3v5h5M8 11h6M8 14h2"/><path d="M14 17a2 2 0 1 1 3-1.7c0 1.2-1.5 1.3-1.5 2.4m0 2h.01"/></>,
  play: <><path d="M6 4.8v14.4a1 1 0 0 0 1.5.86l11-7.2a1 1 0 0 0 0-1.72l-11-7.2A1 1 0 0 0 6 4.8Z"/></>,
  sparkles: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/></>,
  plus: <><circle cx="12" cy="12" r="9"/><path d="M12 7v10m-5-5h10"/></>,
  lightbulb: <><path d="M9 18h6m-5 4h4M12 3a7 7 0 0 0-4 12.75c.62.4 1 1.04 1 1.75h6c0-.71.38-1.35 1-1.75A7 7 0 0 0 12 3Z"/><path d="M9 9.5a3 3 0 0 1 3-3"/></>,
  review: <><path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4M8 12h7M8 15h4"/><path d="m14 17 1.5 1.5L19 15"/></>,
  share: <><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.5m-7.6 7.4 7.6 4.5"/></>,
  replay: <><path d="M20 8V4l-2 2a8 8 0 1 0 2 8"/><path d="M20 4h-4"/></>,
  chevronLeft: <path d="m15 5-7 7 7 7"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></>,
  refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2"/></>,
  connectionLost: <><path d="m3 3 18 18M8.6 8.6A5 5 0 0 0 6 13M15.4 8.6A5 5 0 0 1 18 13M12 6V3M12 20v-2"/><path d="M9 17h6"/></>,
  trend: <><path d="M3 18 9 12l4 3 8-9"/><path d="M15 6h6v6"/></>,
  flame: <><path d="M13 3c.7 3-2.3 4.3-1.4 6.2.5 1.1 1.8 1.2 2.5.3.6-.8.5-1.8.4-2.5 2.6 1.8 4.2 4.2 4.2 7a6.7 6.7 0 0 1-13.4 0c0-2.4 1.3-4.7 3.7-6.6-.1 2.4 0 3.3.8 3.8C10.6 8.4 13.7 7.1 13 3Z"/></>
  medalGold: <><path d="M8 3h8l2 5-2 3H8L6 8l2-5Z"/><path d="m8 11-2 10 6-3 6 3-2-10"/><path d="m12 5 .8 1.5 1.7.2-1.2 1.2.3 1.7L12 8.8l-1.6.8.3-1.7-1.2-1.2 1.7-.2L12 5Z"/></>,
  medalSilver: <><path d="M7 3h10l2 5-3 4H8L5 8l2-5Z"/><path d="m8 12-2 9 6-3 6 3-2-9"/><path d="M9 7h6M10 9h4"/></>,
  medalBronze: <><path d="M8 3h8l3 5-3 4H8L5 8l3-5Z"/><path d="m8 12-2 9 6-3 6 3-2-9"/><path d="m12 6 1.7 1.7L12 9.4l-1.7-1.7L12 6Z"/></>
  copy: <><rect x="8" y="7" width="12" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h2"/></>,
  check: <path d="m5 12 4.2 4L19 6"/>,
  add: <path d="M12 5v14m-7-7h14"/>,
  minus: <path d="M5 12h14"/>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/></>,
  star: <path d="m12 3 2.6 5.4 5.9.9-4.25 4.2 1 5.9L12 16.6l-5.25 2.8 1-5.9L3.5 9.3l5.9-.9L12 3Z"/>,
  userRemove: <><circle cx="9" cy="8" r="4"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M17 11v6m-3-3h6"/></>
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
  upload: <><path d="M12 15V3m-5 5 5-5 5 5"/><path d="M4 14v5h16v-5"/></>,
  unpublish: <><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M4 14v5h16v-5"/></>,
  trash: <><path d="M4 7h16M10 11v6m4-6v6"/><path d="M6 7l1 14h10l1-14M9 7V4h6v3"/></>
  chevronDown: <path d="m5 9 7 7 7-7"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h.01m4-.01h.01m4 0h.01M8 18h.01"/></>,
  difficultyEasy: <><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></>,
  difficultyMedium: <><circle cx="6" cy="12" r="2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="2" fill="currentColor" stroke="none"/></>,
  difficultyHard: <><path d="m12 3 9 9-9 9-9-9 9-9Z"/><path d="M8 12h8m-4-4v8"/></>,
  difficultyExpert: <><path d="M12 2v4m0 12v4M2 12h4m12 0h4m-3.5-8.5-2.8 2.8M8.3 15.7l-2.8 2.8m13 0-2.8-2.8M8.3 8.3 5.5 5.5"/><circle cx="12" cy="12" r="4"/></>
  userAdd: <><circle cx="9" cy="8" r="4"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M18 11v6m-3-3h6"/></>,
  logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>
};
export function KyuIcon({ name, className = "h-5 w-5", strokeWidth = 1.8, title, ariaLabel }) {
  const content = ICONS[name];
  if (!content) return null;
  const label = ariaLabel || title;
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} focusable="false" data-kyu-icon={name}>{label && <title>{label}</title>}{content}</svg>;
}
export default KyuIcon;
