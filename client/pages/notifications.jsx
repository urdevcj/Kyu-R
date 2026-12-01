import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import PageHeader from '../components/layout/PageHeader';
import Avatar from '../components/ui/Avatar';
import { useUiStore } from '../store';
import { connectSocket, on, off } from '../services/socket.service';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notification.service';

const FILTERS = [
  { id: 'all', label: 'All activity', unreadKey: 'total' },
  { id: 'announcement', label: 'Announcements', unreadKey: 'announcements' },
  { id: 'reply', label: 'Replies', unreadKey: 'replies' },
];

function relativeTime(value) {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return '';
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(timestamp);
}

function groupLabel(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'Earlier';
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return new Intl.DateTimeFormat(undefined, { month: 'long', day: 'numeric', year: 'numeric' }).format(date);
}

export default function NotificationsPage() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState('all');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState({ announcements: 0, replies: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);
  const { toast } = useUiStore();

  const refresh = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const result = await getNotifications();
      setNotifications(result.notifications);
      setUnread(result.unread);
    } catch (error) {
      toast.error(error?.message || 'Could not load notifications.');
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    let mounted = true;
    const handleRealtimeChange = () => {
      if (mounted) refresh(false);
    };
    refresh();
    connectSocket()
      .then(() => {
        if (mounted) on('notifications:changed', handleRealtimeChange);
      })
      .catch((error) => {
        console.warn('[notifications] Realtime connection unavailable; periodic refresh remains active.', error?.message ?? error);
      });
    const interval = window.setInterval(() => refresh(false), 60000);
    const onFocus = () => refresh(false);
    window.addEventListener('focus', onFocus);
    return () => {
      mounted = false;
      off('notifications:changed', handleRealtimeChange);
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [refresh]);

  const visibleNotifications = useMemo(() => notifications.filter((item) => {
    const matchesType = activeFilter === 'all' || item.type === activeFilter;
    return matchesType && (!unreadOnly || !item.readAt);
  }), [notifications, activeFilter, unreadOnly]);

  const groupedNotifications = useMemo(() => {
    const groups = [];
    for (const item of visibleNotifications) {
      const label = groupLabel(item.createdAt);
      const last = groups[groups.length - 1];
      if (!last || last.label !== label) groups.push({ label, items: [item] });
      else last.items.push(item);
    }
    return groups;
  }, [visibleNotifications]);

  const handleOpen = async (item) => {
    if (pendingId || !item.announcementId) return;
    setPendingId(item.id);
    try {
      if (!item.readAt) {
        await markNotificationRead(item.id);
        const readAt = new Date().toISOString();
        setNotifications((current) => current.map((notification) => notification.id === item.id
          ? { ...notification, readAt }
          : notification));
        setUnread((current) => ({
          ...current,
          [item.type === 'reply' ? 'replies' : 'announcements']: Math.max(
            0,
            current[item.type === 'reply' ? 'replies' : 'announcements'] - 1
          ),
          total: Math.max(0, current.total - 1),
        }));
      }
      await router.push(item.type === 'reply' && item.commentId
        ? {
          pathname: '/announcements/[announcementId]/discussion',
          query: { announcementId: item.announcementId, commentId: item.commentId },
        }
        : {
          pathname: '/announcements',
          query: { announcementId: item.announcementId },
        });
    } catch (error) {
      toast.error(error?.message || 'Could not open this notification.');
    } finally {
      setPendingId(null);
    }
  };

  const handleMarkAllRead = async () => {
    if (!unread.total || markingAll) return;
    setMarkingAll(true);
    try {
      await markAllNotificationsRead();
      const readAt = new Date().toISOString();
      setNotifications((current) => current.map((item) => ({ ...item, readAt: item.readAt ?? readAt })));
      setUnread({ announcements: 0, replies: 0, total: 0 });
      toast.success('All notifications marked as read.');
    } catch (error) {
      toast.error(error?.message || 'Could not update notifications.');
    } finally {
      setMarkingAll(false);
    }
  };

  const handleFilterKeyDown = (event, index) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % FILTERS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + FILTERS.length) % FILTERS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = FILTERS.length - 1;
    else return;
    event.preventDefault();
    setActiveFilter(FILTERS[nextIndex].id);
    document.getElementById('notification-filter-' + FILTERS[nextIndex].id)?.focus();
  };

  const activeUnreadCount = activeFilter === 'all'
    ? unread.total
    : unread[activeFilter === 'reply' ? 'replies' : 'announcements'];

  return (
    <div className="mx-auto w-full max-w-5xl px-[clamp(1rem,3vw,2rem)] pb-10">
      <PageHeader
        title="Notifications"
        description="A place for announcements and conversations that involve you."
        actions={(
          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={!unread.total || markingAll}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] px-4 text-sm font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/8 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <CheckAllIcon />
            {markingAll ? 'Updating…' : 'Mark all as read'}
          </button>
        )}
      />

      <section className="overflow-hidden rounded-3xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[var(--md-sys-color-outline-variant)] px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
              <BellIcon />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Your inbox</p>
              <p className="mt-0.5 text-sm text-[var(--md-sys-color-on-surface-variant)]">
                {unread.total > 0
                  ? `${unread.total} unread ${unread.total === 1 ? 'notification' : 'notifications'}`
                  : 'You’re all caught up'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setUnreadOnly((value) => !value)}
            aria-pressed={unreadOnly}
            className={`inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-full px-3.5 text-sm font-semibold transition-colors sm:self-auto ${unreadOnly
              ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]'
              : 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)]'}`}
          >
            <UnreadIcon />
            Unread only
            {unread.total > 0 && <span className="rounded-full bg-[var(--md-sys-color-surface-container-high)] px-2 py-0.5 text-xs tabular-nums">{unread.total > 99 ? '99+' : unread.total}</span>}
          </button>
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-[var(--md-sys-color-outline-variant)] px-3 pt-2 sm:px-5" role="tablist" aria-label="Notification categories">
          {FILTERS.map(({ id, label, unreadKey }, index) => {
            const active = activeFilter === id;
            const count = unread[unreadKey] ?? 0;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`notification-filter-${id}`}
                tabIndex={active ? 0 : -1}
                aria-selected={active}
                aria-controls="notification-list-panel"
                onClick={() => setActiveFilter(id)}
                onKeyDown={(event) => handleFilterKeyDown(event, index)}
                className={`relative inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-t-xl border-b-[3px] px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--md-sys-color-primary)] sm:px-4 ${active
                  ? 'border-[var(--md-sys-color-primary)] text-[var(--md-sys-color-primary)]'
                  : 'border-transparent text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-low)]'}`}
              >
                {label}
                {count > 0 && <span className={`min-w-5 rounded-full px-1.5 py-0.5 text-[0.6875rem] tabular-nums ${active ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]' : 'bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)]'}`}>{count > 99 ? '99+' : count}</span>}
              </button>
            );
          })}
        </div>

        <div id="notification-list-panel" role="tabpanel" tabIndex={0} aria-labelledby={`notification-filter-${activeFilter}`} aria-live="polite" className="min-h-[20rem]">
          {loading ? (
            <div className="space-y-1 p-4 sm:p-5" role="status" aria-label="Loading notifications">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="flex animate-pulse items-start gap-3 rounded-2xl px-3 py-4">
                  <span className="h-11 w-11 shrink-0 rounded-full bg-[var(--md-sys-color-surface-container-high)]" />
                  <span className="min-w-0 flex-1 space-y-2 pt-1">
                    <span className="block h-3 w-2/5 rounded-full bg-[var(--md-sys-color-surface-container-high)]" />
                    <span className="block h-3 w-3/4 rounded-full bg-[var(--md-sys-color-surface-container)]" />
                    <span className="block h-3 w-1/2 rounded-full bg-[var(--md-sys-color-surface-container)]" />
                  </span>
                </div>
              ))}
            </div>
          ) : !visibleNotifications.length ? (
            <EmptyState
              unreadOnly={unreadOnly}
              activeFilter={activeFilter}
              onClear={() => {
                setUnreadOnly(false);
                setActiveFilter('all');
              }}
            />
          ) : (
            <div className="divide-y divide-[var(--md-sys-color-outline-variant)]/60">
              {groupedNotifications.map((group) => (
                <section key={group.label} aria-label={group.label}>
                  <div className="flex items-center gap-3 px-5 pb-2 pt-5 sm:px-6">
                    <h3 className="text-xs font-bold uppercase tracking-[0.09em] text-[var(--md-sys-color-on-surface-variant)]">{group.label}</h3>
                    <span className="h-px flex-1 bg-[var(--md-sys-color-outline-variant)]/70" />
                  </div>
                  <ul className="space-y-1 px-2 pb-3 sm:px-3">
                    {group.items.map((item) => {
                      const actorName = item.actor?.displayName || item.actor?.username || 'A Kyu-R member';
                      const isReply = item.type === 'reply';
                      const isUnread = !item.readAt;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleOpen(item)}
                            disabled={pendingId === item.id || !item.announcementId}
                            className={`group relative flex w-full min-w-0 items-start gap-3 overflow-hidden rounded-2xl px-3 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--md-sys-color-primary)] disabled:cursor-not-allowed disabled:opacity-55 sm:gap-4 sm:px-4 ${isUnread
                              ? 'bg-[var(--md-sys-color-primary-container)]/35 hover:bg-[var(--md-sys-color-primary-container)]/55'
                              : 'hover:bg-[var(--md-sys-color-surface-container-low)]'}`}
                          >
                            {isUnread && <span className="absolute bottom-3 left-0 top-3 w-1 rounded-r-full bg-[var(--md-sys-color-primary)]" aria-hidden="true" />}
                            {isReply
                              ? <Avatar name={actorName} userId={item.actor?.id} googlePhotoUrl={item.actor?.googlePhotoUrl} size="md" />
                              : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]"><MegaphoneIcon /></span>}
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-start gap-x-2 gap-y-1">
                                <span className="min-w-0 flex-1 text-sm font-semibold leading-5 text-[var(--md-sys-color-on-surface)]">
                                  {isReply ? `${actorName} replied to your comment` : 'A new announcement is available'}
                                </span>
                                <time dateTime={item.createdAt} className="shrink-0 text-xs text-[var(--md-sys-color-on-surface-variant)]">{relativeTime(item.createdAt)}</time>
                              </span>
                              <span className="mt-1 block truncate text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{item.announcementTitle}</span>
                              <span className="mt-1 line-clamp-2 block break-words text-sm leading-5 text-[var(--md-sys-color-on-surface-variant)]">
                                {isReply ? item.message : 'Open this announcement to see what’s new.'}
                              </span>
                            </span>
                            <span className="mt-3 shrink-0 text-[var(--md-sys-color-on-surface-variant)] transition-transform group-hover:translate-x-0.5" aria-hidden="true"><ChevronRightIcon /></span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>

        {!loading && visibleNotifications.length > 0 && (
          <div className="border-t border-[var(--md-sys-color-outline-variant)] px-5 py-3 text-center text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Showing your {visibleNotifications.length} most recent {visibleNotifications.length === 1 ? 'notification' : 'notifications'}
            {activeUnreadCount > 0 && unreadOnly ? ' that are unread' : ''}
          </div>
        )}
      </section>
    </div>
  );
}

function EmptyState({ unreadOnly, activeFilter, onClear }) {
  const isFiltered = unreadOnly || activeFilter !== 'all';
  const title = unreadOnly
    ? 'You’re all caught up'
    : activeFilter === 'announcement'
      ? 'No announcements yet'
      : activeFilter === 'reply'
        ? 'No replies yet'
        : 'Nothing here yet';
  const description = unreadOnly
    ? 'There are no unread notifications in this view.'
    : activeFilter === 'announcement'
      ? 'New announcements for your account will show up here.'
      : activeFilter === 'reply'
        ? 'When someone replies to your comment, you’ll find it here.'
        : 'Updates and replies related to you will appear here.';
  return (
    <div className="flex min-h-[20rem] flex-col items-center justify-center px-6 py-14 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-[1.35rem] bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
        {unreadOnly ? <CheckCircleIcon /> : activeFilter === 'reply' ? <MessageIcon /> : <BellIcon />}
      </span>
      <h3 className="mt-5 text-base font-bold text-[var(--md-sys-color-on-surface)]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">{description}</p>
      {isFiltered && (
        <button type="button" onClick={onClear} className="mt-5 inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/8">
          Clear filters
        </button>
      )}
    </div>
  );
}

function BellIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>;
}
function MegaphoneIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="m3 11 18-5v12L3 13v-2Z" /><path d="M11.6 15.4 13 21h-3l-2-6.4M5 13.5v3.2a2 2 0 0 0 2 2h1" /></svg>;
}
function MessageIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 7.7 7.7 0 0 1-3.4-.8L4 20l1.3-4.2A7.5 7.5 0 1 1 20 11.5Z" /></svg>;
}
function CheckAllIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><path d="m2.5 10 3.2 3.2 6.1-6.1M8.5 13.2l1.8 1.8 7.2-7.2" /></svg>;
}
function UnreadIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><circle cx="10" cy="10" r="6.5" /><circle cx="10" cy="10" r="2" fill="currentColor" stroke="none" /></svg>;
}
function ChevronRightIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><path d="m7 4 6 6-6 6" /></svg>;
}
function CheckCircleIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true"><path d="M20 11.1V12a8 8 0 1 1-4.7-7.3" /><path d="m8.5 11.5 3 3L21 5" /></svg>;
}
