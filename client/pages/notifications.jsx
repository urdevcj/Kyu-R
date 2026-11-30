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

const TABS = [
  { id: 'announcement', label: 'Announcements', icon: MegaphoneIcon, unreadKey: 'announcements' },
  { id: 'reply', label: 'Replies', icon: MessageIcon, unreadKey: 'replies' },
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
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return new Intl.DateTimeFormat(undefined, { month: 'long', day: 'numeric', year: 'numeric' }).format(date);
}

export default function NotificationsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('announcement');
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState({ announcements: 0, replies: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);\n  const [pushEnabled, setPushEnabled] = useState(false);\n  const [pushBusy, setPushBusy] = useState(false);\n  const [pushSupported, setPushSupported] = useState(true);
  const { toast } = useUiStore();

  useEffect(() => {
    let active = true;
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      setPushSupported(false);
      return undefined;
    }
    getPushSubscription()
      .then((subscription) => { if (active) setPushEnabled(Boolean(subscription)); })
      .catch(() => { if (active) setPushSupported(false); });
    return () => { active = false; };
  }, []);

  const handleEnablePush = async () => {
    if (pushBusy) return;
    setPushBusy(true);
    try {
      await enableReplyPushNotifications();
      setPushEnabled(true);
      toast.success('Background reply notifications are enabled on this device.');
    } catch (error) {
      toast.error(error?.message || 'Could not enable background notifications.');
    } finally {
      setPushBusy(false);
    }
  };

  const handleDisablePush = async () => {
    if (pushBusy) return;
    setPushBusy(true);
    try {
      await disableReplyPushNotifications();
      setPushEnabled(false);
      toast.success('Background reply notifications are turned off on this device.');
    } catch (error) {
      toast.error(error?.message || 'Could not turn off background notifications.');
    } finally {
      setPushBusy(false);
    }
  };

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

  const visibleNotifications = useMemo(
    () => notifications.filter((item) => item.type === activeTab),
    [notifications, activeTab]
  );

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

  const handleTabKeyDown = (event, index) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = TABS.length - 1;
    else return;
    event.preventDefault();
    setActiveTab(TABS[nextIndex].id);
    document.getElementById('notification-tab-' + TABS[nextIndex].id)?.focus();
  };

  const handleOpen = async (item) => {
    if (pendingId) return;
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
      if (!item.announcementId) {
        toast.info('This announcement is no longer available.');
        return;
      }
      await router.push({
        pathname: '/announcements',
        query: {
          announcementId: item.announcementId,
          ...(item.type === 'reply' && item.commentId ? { commentId: item.commentId } : {}),
        },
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

  return (
    <div className="mx-auto w-full max-w-5xl px-[clamp(1rem,3vw,2rem)]">
      <button
        type="button"
        onClick={() => {
          if (typeof window !== "undefined" && window.history.length > 1) router.back();
          else router.push("/dashboard");
        }}
        className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
        aria-label="Go back to previous page"
        title="Go back"
      >
        <BackIcon />
        <span>Back</span>
      </button>
      <PageHeader
        title="Notifications"
        description="Stay up to date with announcements and conversations."
      />
      <section className="mt-5 flex flex-col gap-3 rounded-[1.5rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
            <BellIcon />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Background reply notifications</h2>
            <p className="mt-1 text-sm leading-5 text-[var(--md-sys-color-on-surface-variant)]">
              {pushEnabled
                ? 'This device can receive reply alerts when Kyu-R is closed.'
                : pushSupported
                  ? 'Get reply alerts even when Kyu-R is not open. Permission is requested only when you enable this.'
                  : 'Background push is not supported in this browser.'}
            </p>
          </div>
        </div>
        {pushSupported && (
          <button
            type="button"
            onClick={pushEnabled ? handleDisablePush : handleEnablePush}
            disabled={pushBusy}
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {pushBusy ? 'Please wait…' : pushEnabled ? 'Turn off' : 'Enable'}
          </button>
        )}
      </section>
      <section className="mt-6 overflow-hidden rounded-[1.75rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[var(--md-sys-color-outline-variant)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-[var(--md-sys-color-on-surface)]">Your activity</h2>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">
              {unread.total ? `${unread.total} unread notifications` : 'You’re all caught up'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={!unread.total || markingAll}
            className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-full px-4 text-sm font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/10 disabled:cursor-not-allowed disabled:opacity-45 sm:self-auto"
          >
            <CheckAllIcon />
            {markingAll ? 'Updating…' : 'Mark all as read'}
          </button>
        </div>

        <div className="flex border-b border-[var(--md-sys-color-outline-variant)] px-2 sm:px-4" role="tablist" aria-label="Notification categories">
          {TABS.map(({ id, label, icon: Icon, unreadKey }, index) => {
            const active = activeTab === id;
            const count = unread[unreadKey] ?? 0;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`notification-tab-${id}`}
                tabIndex={active ? 0 : -1}
                aria-selected={active}
                aria-controls="notification-panel"
                onClick={() => setActiveTab(id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`relative flex min-h-14 min-w-0 flex-1 items-center justify-center gap-2 border-b-[3px] px-2 text-sm font-semibold transition-[color,border-color,background-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--md-sys-color-primary)] sm:px-4 ${active ? 'border-[var(--md-sys-color-primary)] text-[var(--md-sys-color-primary)]' : 'border-transparent text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-low)]'}`}
              >
                <Icon />
                <span className="truncate">{label}</span>
                {count > 0 && <span className={`min-w-5 rounded-full px-1.5 py-0.5 text-[0.6875rem] tabular-nums ${'bg-[var(--md-sys-color-error)] text-[var(--md-sys-color-on-error)]'}`}>{count > 99 ? '99+' : count}</span>}
              </button>
            );
          })}
        </div>

        <div id="notification-panel" role="tabpanel" tabIndex={0} aria-labelledby={`notification-tab-${activeTab}`} aria-live="polite" className="min-h-[18rem]">
          {loading ? (
            <div className="flex min-h-[18rem] items-center justify-center">
              <span role="status" aria-label="Loading notifications" className="h-7 w-7 animate-spin rounded-full border-[0.1875rem] border-[var(--md-sys-color-primary)]/20 border-t-[var(--md-sys-color-primary)]" />
            </div>
          ) : !visibleNotifications.length ? (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
                {activeTab === 'announcement' ? <MegaphoneIcon large /> : <MessageIcon large />}
              </div>
              <h3 className="mt-4 text-base font-semibold text-[var(--md-sys-color-on-surface)]">
                {activeTab === 'announcement' ? 'No announcements yet' : 'No replies yet'}
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
                {activeTab === 'announcement'
                  ? 'New announcements for your account will appear here.'
                  : 'When someone replies to one of your comments, you’ll find it here.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--md-sys-color-outline-variant)]/70">
              {groupedNotifications.map((group) => (
                <section key={group.label} aria-label={group.label}>
                  <h3 className="px-5 pb-2 pt-5 text-xs font-bold uppercase tracking-[0.08em] text-[var(--md-sys-color-on-surface-variant)] sm:px-6">{group.label}</h3>
                  <ul className="space-y-1 px-2 pb-3 sm:px-3">
                    {group.items.map((item) => {
                      const actorName = item.actor?.displayName || item.actor?.username || 'Kyu-R';
                      const isReply = item.type === 'reply';
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleOpen(item)}
                            disabled={pendingId === item.id || !item.announcementId}
                            className={`group flex w-full min-w-0 items-start gap-3 rounded-2xl px-3 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--md-sys-color-primary)] disabled:cursor-not-allowed disabled:opacity-55 sm:gap-4 sm:px-4 ${!item.readAt ? 'bg-[var(--md-sys-color-secondary-container)]/55 hover:bg-[var(--md-sys-color-secondary-container)]' : 'hover:bg-[var(--md-sys-color-surface-container-low)]'}`}
                          >
                            {isReply
                              ? <Avatar name={actorName} userId={item.actor?.id} gravatarUrl={item.actor?.gravatarUrl} googlePhotoUrl={item.actor?.googlePhotoUrl} size="md" />
                              : <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]"><MegaphoneIcon /></span>}
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
                                  {isReply ? `${actorName} replied to your comment` : 'New announcement'}
                                </span>
                                {!item.readAt && <span className="h-2 w-2 rounded-full bg-[var(--md-sys-color-primary)]" aria-label="Unread" />}
                                <time className="ml-auto text-xs text-[var(--md-sys-color-on-surface-variant)]">{relativeTime(item.createdAt)}</time>
                              </span>
                              <span className="mt-1 block truncate text-sm font-medium text-[var(--md-sys-color-on-surface)]">{item.announcementTitle}</span>
                              <span className="mt-1 line-clamp-2 block break-words text-sm leading-5 text-[var(--md-sys-color-on-surface-variant)]">
                                {isReply ? item.message : 'Open the announcement to read the latest update.'}
                              </span>
                            </span>
                            <ChevronRightIcon />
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
      </section>
    </div>
  );
}

function MegaphoneIcon({ large = false }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={large ? 'h-7 w-7' : 'h-5 w-5'} aria-hidden="true"><path d="m3 11 18-5v12L3 13v-2Z" /><path d="M11.6 15.4 13 21h-3l-2-6.4M5 13.5v3.2a2 2 0 0 0 2 2h1" /></svg>;
}
function MessageIcon({ large = false }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={large ? 'h-7 w-7' : 'h-5 w-5'} aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 7.7 7.7 0 0 1-3.4-.8L4 20l1.3-4.2A7.5 7.5 0 1 1 20 11.5Z" /></svg>;
}
function CheckAllIcon() { return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><path d="m2.5 10 3.2 3.2 6.1-6.1M8.5 13.2l1.8 1.8 7.2-7.2" /></svg>; }
function ChevronRightIcon() { return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mt-3 h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)] transition-transform group-hover:translate-x-0.5" aria-hidden="true"><path d="m7 4 6 6-6 6" /></svg>; }

function BellIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function BackIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="M19 12H5m7 7-7-7 7-7" /></svg>; }
