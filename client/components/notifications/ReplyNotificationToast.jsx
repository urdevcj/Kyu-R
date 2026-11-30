import { useEffect } from "react";
import Avatar from "../ui/Avatar";

export default function ReplyNotificationToast({ notification, onDismiss, onOpen }) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(notification.id), 8000);
    return () => window.clearTimeout(timer);
  }, [notification.id, onDismiss]);

  const actorName = notification.actor?.displayName || notification.actor?.username || "Someone";

  return (
    <section
      role="group"
      aria-label="New reply notification"
      aria-live="polite"
      aria-atomic="true"
      className="kyu-reply-toast pointer-events-auto w-full overflow-hidden rounded-[1.5rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] shadow-[var(--md-sys-elevation-level3)]"
    >
      <div className="flex items-start gap-3 p-4">
        <Avatar
          name={actorName}
          userId={notification.actor?.id}
          gravatarUrl={notification.actor?.gravatarUrl}
          googlePhotoUrl={notification.actor?.googlePhotoUrl}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <p className="min-w-0 flex-1 truncate text-sm font-semibold">{actorName} replied to you</p>
            <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--md-sys-color-primary)]" aria-hidden="true" />
          </div>
          <p className="mt-0.5 truncate text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
            {notification.announcementTitle || "Announcement"}
          </p>
          <p className="mt-2 line-clamp-2 break-words text-sm leading-5 text-[var(--md-sys-color-on-surface-variant)]">
            {notification.message || "You have a new reply."}
          </p>
          <button
            type="button"
            onClick={() => onOpen(notification)}
            className="mt-3 inline-flex min-h-9 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-4 text-xs font-semibold text-[var(--md-sys-color-on-primary)] transition-[filter,transform] hover:brightness-110 active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface-container-high)]"
          >
            View reply
          </button>
        </div>
        <button
          type="button"
          onClick={() => onDismiss(notification.id)}
          aria-label="Dismiss reply notification"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-surface-container-highest)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
        >
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
            <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="h-1 bg-[var(--md-sys-color-surface-container-highest)]">
        <div className="kyu-reply-toast-progress h-full w-full origin-left bg-[var(--md-sys-color-primary)]" />
      </div>
    </section>
  );
}
