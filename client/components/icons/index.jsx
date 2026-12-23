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
  plus: <><circle cx="12" cy="12" r="9"/><path d="M12 7v10m-5-5h10"/></>
};
export function KyuIcon({ name, className = "h-5 w-5", strokeWidth = 1.8, title, ariaLabel }) {
  const content = ICONS[name];
  if (!content) return null;
  const label = ariaLabel || title;
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} focusable="false" data-kyu-icon={name}>{label && <title>{label}</title>}{content}</svg>;
}
export default KyuIcon;
