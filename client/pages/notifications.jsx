import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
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
    <main className="kyu-notifications-page mx-auto w-full max-w-5xl px-[clamp(1rem,3vw,2rem)] pb-12">
      <header className="kyu-notifications-heading">
        <div>
          <p className="kyu-notifications-eyebrow">YOUR ACTIVITY</p>
          <h1>Notifications</h1>
          <p className="kyu-notifications-description">Announcements and replies that need your attention.</p>
        </div>
        <button
          type="button"
          onClick={handleMarkAllRead}
          disabled={!unread.total || markingAll}
          className="kyu-notifications-mark-all"
        >
          <CheckAllIcon />
          {markingAll ? 'Updating…' : 'Mark all as read'}
        </button>
      </header>

      <section className="kyu-notifications-overview" aria-label="Notification overview">
        <div className="kyu-notifications-count">
          <span className="kyu-notifications-count-number">{unread.total > 99 ? '99+' : unread.total}</span>
          <span>{unread.total === 1 ? 'unread notification' : 'unread notifications'}</span>
        </div>
        <button
          type="button"
          onClick={() => setUnreadOnly((value) => !value)}
          aria-pressed={unreadOnly}
          className={`kyu-notifications-unread-toggle ${unreadOnly ? 'is-active' : ''}`}
        >
          <UnreadIcon />
          Unread only
        </button>
      </section>

      <section className="kyu-notifications-content" aria-label="Notification inbox">
        <div className="kyu-notifications-filterbar">
          <div className="kyu-notifications-tabs" role="tablist" aria-label="Notification categories">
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
                  className={`kyu-notifications-tab ${active ? 'is-active' : ''}`}
                >
                  {label}
                  {count > 0 && <span className="kyu-notifications-tab-count">{count > 99 ? '99+' : count}</span>}
                </button>
              );
            })}
          </div>
          <span className="kyu-notifications-filter-context">
            {visibleNotifications.length} {visibleNotifications.length === 1 ? 'notification' : 'notifications'}
          </span>
        </div>

        <div
          id="notification-list-panel"
          role="tabpanel"
          tabIndex={0}
          aria-labelledby={`notification-filter-${activeFilter}`}
          aria-live="polite"
          className="kyu-notifications-list-panel"
        >
          {loading ? (
            <div className="kyu-notifications-skeleton" role="status" aria-label="Loading notifications">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="kyu-notifications-skeleton-row">
                  <span className="kyu-notifications-skeleton-avatar" />
                  <span className="kyu-notifications-skeleton-copy"><i /><b /><em /></span>
                </div>
              ))}
            </div>
          ) : !visibleNotifications.length ? (
            <EmptyState
              unreadOnly={unreadOnly}
              activeFilter={activeFilter}
              onClear={() => { setUnreadOnly(false); setActiveFilter('all'); }}
            />
          ) : (
            <div className="kyu-notifications-groups">
              {groupedNotifications.map((group) => (
                <section key={group.label} className="kyu-notifications-group" aria-label={group.label}>
                  <h2 className="kyu-notifications-date-heading">{group.label}</h2>
                  <ul className="kyu-notifications-list">
                    {group.items.map((item) => {
                      const actorName = item.actor?.displayName || item.actor?.username || 'A Kyu-R member';
                      const isReply = item.type === 'reply';
                      const isUnread = !item.readAt;
                      return (
                        <li key={item.id} className="kyu-notifications-list-item">
                          <button
                            type="button"
                            onClick={() => handleOpen(item)}
                            disabled={pendingId === item.id || !item.announcementId}
                            className={`kyu-notification-row ${isUnread ? 'is-unread' : 'is-read'}`}
                          >
                            <span className="kyu-notification-state" aria-hidden="true" />
                            <span className="kyu-notification-identity">
                              {isReply
                                ? <Avatar name={actorName} userId={item.actor?.id} googlePhotoUrl={item.actor?.googlePhotoUrl} size="md" />
                                : <span className="kyu-notification-announcement-icon"><MegaphoneIcon /></span>}
                            </span>
                            <span className="kyu-notification-copy">
                              <span className="kyu-notification-topline">
                                <span className="kyu-notification-title">
                                  {isReply ? <><strong>{actorName}</strong> replied to your comment</> : 'New announcement'}
                                </span>
                                <time dateTime={item.createdAt}>{relativeTime(item.createdAt)}</time>
                              </span>
                              <span className="kyu-notification-subject">{item.announcementTitle}</span>
                              <span className="kyu-notification-message">
                                {isReply ? item.message : 'There’s a new announcement available for you.'}
                              </span>
                            </span>
                            <span className="kyu-notification-open" aria-hidden="true"><ChevronRightIcon /></span>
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
    </main>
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
        : 'You’re all caught up';
  const description = unreadOnly
    ? 'There are no unread notifications in this view.'
    : activeFilter === 'announcement'
      ? 'New announcements for your account will appear here.'
      : activeFilter === 'reply'
        ? 'When someone replies to your comment, you’ll find it here.'
        : 'When there’s something new, you’ll see it here.';
  return (
    <div className="kyu-notifications-empty">
      <span className="kyu-notifications-empty-icon">
        {unreadOnly ? <CheckCircleIcon /> : activeFilter === 'reply' ? <MessageIcon /> : <BellIcon />}
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      {isFiltered && (
        <button type="button" onClick={onClear} className="kyu-notifications-clear">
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
