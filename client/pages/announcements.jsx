import { memo, useCallback, useEffect, useRef, useState } from 'react';
import PageHeader from '../components/layout/PageHeader';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import Selection from '../components/ui/Selection';
import { AnnouncementRichText } from '../components/announcements/AnnouncementRichText';
import {
  addAnnouncementComment,
  getAnnouncementComments,
  getAnnouncements,
  toggleAnnouncementHeart,
  toggleAnnouncementCommentHeart,
} from '../services/announcement.service';
import { useUiStore } from '../store';

function formatRelativeTime(value, now = Date.now()) {
  if (!value) return '';
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return '';
  const seconds = Math.max(0, Math.floor((now - timestamp) / 1000));
  if (seconds < 60) return `${seconds || 1} ${seconds === 1 ? 'second' : 'seconds'} ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'min' : 'mins'} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hr' : 'hrs'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} d ago`;
  const months = Math.floor(days / 30.4375);
  if (months < 12) return `${months} mo ago`;
  const years = Math.floor(days / 365.25);
  return `${years} ${years === 1 ? 'yr' : 'yrs'} ago`;
}

let relativeTimeNow = Date.now();
const relativeTimeSubscribers = new Set();
let relativeTimeInterval = null;

function notifyRelativeTimeSubscribers() {
  relativeTimeNow = Date.now();
  relativeTimeSubscribers.forEach((subscriber) => subscriber());
}

function subscribeToRelativeTime(subscriber) {
  relativeTimeSubscribers.add(subscriber);
  if (relativeTimeSubscribers.size === 1) {
    relativeTimeNow = Date.now();
    relativeTimeInterval = window.setInterval(notifyRelativeTimeSubscribers, 15_000);
    document.addEventListener('visibilitychange', notifyRelativeTimeSubscribers);
  }

  return () => {
    relativeTimeSubscribers.delete(subscriber);
    if (relativeTimeSubscribers.size === 0) {
      window.clearInterval(relativeTimeInterval);
      relativeTimeInterval = null;
      document.removeEventListener('visibilitychange', notifyRelativeTimeSubscribers);
    }
  };
}

const RelativeTime = memo(function RelativeTime({ value, className }) {
  const [now, setNow] = useState(relativeTimeNow);

  useEffect(() => subscribeToRelativeTime(() => setNow(relativeTimeNow)), []);

  return (
    <time dateTime={value || undefined} className={className}>
      {formatRelativeTime(value, now)}
    </time>
  );
});

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function AnimatedNumber({ value }) {
  const [displayValue, setDisplayValue] = useState(Number(value) || 0);
  const previousValue = useRef(Number(value) || 0);

  useEffect(() => {
    const from = previousValue.current;
    const to = Number(value) || 0;
    previousValue.current = to;
    if (from === to) return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setDisplayValue(to);
      return undefined;
    }

    let frame;
    let start;
    const animate = (timestamp) => {
      if (start === undefined) start = timestamp;
      const progress = Math.min((timestamp - start) / 380, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(from + (to - from) * eased));
      if (progress < 1) frame = window.requestAnimationFrame(animate);
    };
    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [value]);

  return <span className="tabular-nums">{displayValue.toLocaleString()}</span>;
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedComments, setExpandedComments] = useState(null);
  const [commentsByAnnouncement, setCommentsByAnnouncement] = useState({});
  const [loadedComments, setLoadedComments] = useState({});
  const [commentPages, setCommentPages] = useState({});
  const [reportTarget, setReportTarget] = useState(null);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [deletePending, setDeletePending] = useState(null);
  const dialogRef = useRef(null);
  const { user: currentUser, highestRole } = useAuthStore();
  const [commentDrafts, setCommentDrafts] = useState({});
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyOpen, setReplyOpen] = useState({});
  const [replySubmitting, setReplySubmitting] = useState({});
  const [commentHeartPending, setCommentHeartPending] = useState({});
  const [commentLoading, setCommentLoading] = useState({});
  const [commentSubmitting, setCommentSubmitting] = useState({});
  const [heartPending, setHeartPending] = useState({});
  const heartLocks = useRef(new Set());
  const commentLoadLocks = useRef(new Set());
  const commentSubmitLocks = useRef(new Set());
  const commentHeartLocks = useRef(new Set());
  const { toast } = useUiStore();

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setAnnouncements(await getAnnouncements());
    } catch (requestError) {
      setError(requestError?.message || 'Could not load announcements.');
      toast.error(requestError?.message || 'Could not load announcements.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { loadAnnouncements(); }, [loadAnnouncements]);


  const handleHeart = async (announcement) => {
    const id = announcement.id;
    if (heartLocks.current.has(id)) return;
    heartLocks.current.add(id);
    setHeartPending((current) => ({ ...current, [id]: true }));

    const previous = {
      hasHearted: Boolean(announcement.hasHearted),
      heartCount: Number(announcement.heartCount ?? 0),
    };
    const optimisticHeart = !previous.hasHearted;

    setAnnouncements((current) => current.map((item) => item.id === id ? {
      ...item,
      hasHearted: optimisticHeart,
      heartCount: Math.max(0, previous.heartCount + (optimisticHeart ? 1 : -1)),
    } : item));

    try {
      const result = await toggleAnnouncementHeart(id);
      setAnnouncements((current) => current.map((item) => item.id === id ? {
        ...item,
        hasHearted: Boolean(result.hasHearted),
        heartCount: Number(result.heartCount ?? 0),
      } : item));
    } catch (requestError) {
      setAnnouncements((current) => current.map((item) => item.id === id ? {
        ...item,
        hasHearted: previous.hasHearted,
        heartCount: previous.heartCount,
      } : item));
      toast.error(requestError?.message || 'Could not update your reaction.');
    } finally {
      heartLocks.current.delete(id);
      setHeartPending((current) => ({ ...current, [id]: false }));
    }
  };

  const toggleComments = async (announcementId) => {
    if (expandedComments === announcementId) {
      setExpandedComments(null);
      return;
    }

    setExpandedComments(announcementId);
    if (loadedComments[announcementId] || commentLoadLocks.current.has(announcementId)) return;

    commentLoadLocks.current.add(announcementId);
    setCommentLoading((current) => ({ ...current, [announcementId]: true }));
    try {
      const page = await getAnnouncementComments(announcementId);
      setCommentsByAnnouncement((current) => ({ ...current, [announcementId]: page.comments }));
      setCommentPages((current) => ({ ...current, [announcementId]: { hasMore: page.hasMore, nextCursor: page.nextCursor } }));
      setLoadedComments((current) => ({ ...current, [announcementId]: true }));
    } catch (requestError) {
      toast.error(requestError?.message || 'Could not load comments.');
    } finally {
      commentLoadLocks.current.delete(announcementId);
      setCommentLoading((current) => ({ ...current, [announcementId]: false }));
    }
  };

  const loadMoreComments = async (announcementId) => {
    const pageState = commentPages[announcementId];
    if (!pageState?.hasMore || commentLoadLocks.current.has(announcementId)) return;
    commentLoadLocks.current.add(announcementId);
    setCommentLoading((current) => ({ ...current, [announcementId]: true }));
    try {
      const page = await getAnnouncementComments(announcementId, pageState.nextCursor);
      setCommentsByAnnouncement((current) => {
        const existing = current[announcementId] ?? [];
        const incoming = page.comments.filter((item) => !existing.some((loaded) => loaded.id === item.id));
        return { ...current, [announcementId]: [...incoming, ...existing] };
      });
      setCommentPages((current) => ({ ...current, [announcementId]: { hasMore: page.hasMore, nextCursor: page.nextCursor } }));
    } catch (requestError) {
      toast.error(requestError?.message || 'Could not load more comments.');
    } finally {
      commentLoadLocks.current.delete(announcementId);
      setCommentLoading((current) => ({ ...current, [announcementId]: false }));
    }
  };

  const removeComment = async (announcementId, comment) => {
    if (deletePending || (comment.userId !== currentUser?.uid && highestRole !== 'Developer')) return;
    setDeletePending(comment.id);
    try {
      await deleteAnnouncementComment(announcementId, comment.id);
      const removedIds = new Set([comment.id]);
      if (!comment.parentCommentId) {
        (commentsByAnnouncement[announcementId] ?? []).forEach((item) => {
          if (item.parentCommentId === comment.id) removedIds.add(item.id);
        });
      }
      setCommentsByAnnouncement((current) => ({
        ...current,
        [announcementId]: (current[announcementId] ?? []).filter((item) => !removedIds.has(item.id)),
      }));
      setAnnouncements((current) => current.map((item) => item.id === announcementId ? {
        ...item,
        commentCount: Math.max(0, Number(item.commentCount ?? 0) - removedIds.size),
      } : item));
      toast.success('Comment deleted.');
    } catch (requestError) {
      toast.error(requestError?.message || 'Could not delete this comment.');
    } finally {
      setDeletePending(null);
    }
  };

  const submitCommentReport = async () => {
    if (!reportTarget || !reportReason || reportSubmitting) return;
    setReportSubmitting(true);
    try {
      await reportAnnouncementComment({
        announcementId: reportTarget.announcementId,
        commentId: reportTarget.comment.id,
        reason: reportReason,
        details: reportDetails,
      });
      setReportTarget(null);
      setReportReason('');
      setReportDetails('');
      toast.success('Report submitted for review.');
    } catch (requestError) {
      toast.error(requestError?.message || 'Could not submit this report.');
    } finally {
      setReportSubmitting(false);
    }
  };

  useEffect(() => {
    if (!expandedComments) return undefined;
    const dialog = dialogRef.current;
    const focusable = () => [...(dialog?.querySelectorAll('button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex="0"]') ?? [])]
      .filter((element) => element.offsetParent !== null);
    const previousFocus = document.activeElement;
    const frame = window.requestAnimationFrame(() => dialog?.querySelector('[data-dialog-close]')?.focus());
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (reportTarget) setReportTarget(null);
        else setExpandedComments(null);
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus?.();
    };
  }, [expandedComments, reportTarget]);

  const submitComment = async (event, announcementId, parentCommentId = null) => {
    event.preventDefault();
    const draftKey = parentCommentId || announcementId;
    const lockKey = parentCommentId ? `reply:${parentCommentId}` : `comment:${announcementId}`;
    const body = (parentCommentId ? replyDrafts[draftKey] ?? '' : commentDrafts[announcementId] ?? '').trim();
    const submitting = parentCommentId ? replySubmitting[draftKey] : commentSubmitting[announcementId];
    if (!body || submitting || commentSubmitLocks.current.has(lockKey)) return;

    commentSubmitLocks.current.add(lockKey);
    if (parentCommentId) {
      setReplySubmitting((current) => ({ ...current, [draftKey]: true }));
    } else {
      setCommentSubmitting((current) => ({ ...current, [announcementId]: true }));
    }
    try {
      const comment = await addAnnouncementComment(announcementId, body, parentCommentId);
      if (!comment?.id || comment.announcementId !== announcementId || (comment.parentCommentId ?? null) !== parentCommentId) {
        throw new Error('The server returned an invalid comment. Please refresh and try again.');
      }
      setCommentsByAnnouncement((current) => ({
        ...current,
        [announcementId]: [...(current[announcementId] ?? []), comment],
      }));
      setLoadedComments((current) => ({ ...current, [announcementId]: true }));
      setAnnouncements((current) => current.map((item) => item.id === announcementId ? {
        ...item,
        commentCount: Number(item.commentCount ?? 0) + 1,
      } : item));
      if (parentCommentId) {
        setReplyDrafts((current) => ({ ...current, [draftKey]: '' }));
        setReplyOpen((current) => ({ ...current, [draftKey]: false }));
      } else {
        setCommentDrafts((current) => ({ ...current, [announcementId]: '' }));
      }
    } catch (requestError) {
      toast.error(requestError?.message || (parentCommentId ? 'Could not post your reply.' : 'Could not post your comment.'));
    } finally {
      commentSubmitLocks.current.delete(lockKey);
      if (parentCommentId) {
        setReplySubmitting((current) => ({ ...current, [draftKey]: false }));
      } else {
        setCommentSubmitting((current) => ({ ...current, [announcementId]: false }));
      }
    }
  };

  const handleCommentHeart = async (announcementId, comment) => {
    if (commentHeartLocks.current.has(comment.id)) return;
    commentHeartLocks.current.add(comment.id);
    setCommentHeartPending((current) => ({ ...current, [comment.id]: true }));
    const previousLiked = Boolean(comment.hasHearted);
    const previousCount = Number(comment.heartCount ?? 0);
    setCommentsByAnnouncement((current) => ({
      ...current,
      [announcementId]: (current[announcementId] ?? []).map((item) => item.id === comment.id
        ? { ...item, hasHearted: !previousLiked, heartCount: Math.max(0, previousCount + (previousLiked ? -1 : 1)) }
        : item),
    }));
    try {
      const result = await toggleAnnouncementCommentHeart(announcementId, comment.id);
      setCommentsByAnnouncement((current) => ({
        ...current,
        [announcementId]: (current[announcementId] ?? []).map((item) => item.id === comment.id
          ? { ...item, hasHearted: Boolean(result.hasHearted), heartCount: Number(result.heartCount ?? 0), authorHasHearted: Boolean(result.authorHasHearted) }
          : item),
      }));
    } catch (requestError) {
      setCommentsByAnnouncement((current) => ({
        ...current,
        [announcementId]: (current[announcementId] ?? []).map((item) => item.id === comment.id
          ? { ...item, hasHearted: previousLiked, heartCount: previousCount }
          : item),
      }));
      toast.error(requestError?.message || 'Could not update the comment reaction.');
    } finally {
      commentHeartLocks.current.delete(comment.id);
      setCommentHeartPending((current) => ({ ...current, [comment.id]: false }));
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-[clamp(1rem,2.5vw,1.5rem)] pb-8">
      <PageHeader
        title="Announcements"
        description="The latest updates from your Kyu-R community."
        actions={
          <button
            type="button"
            onClick={loadAnnouncements}
            disabled={loading}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-4 text-sm font-medium text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 disabled:opacity-50"
          >
            <RefreshIcon />
            Refresh
          </button>
        }
      />

      <div className="flex min-w-0 items-center gap-3 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-4 py-4 sm:px-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
          <AnnouncementIcon />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Community updates</p>
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Updates, reminders, and important news in one place.</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4" aria-label="Loading announcements">
          {[1, 2, 3].map((item) => (
            <div key={item} className="space-y-4 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 animate-pulse rounded-full bg-[var(--md-sys-color-surface-container)]" />
                <div className="flex-1 space-y-2"><div className="h-3 w-32 animate-pulse rounded bg-[var(--md-sys-color-surface-container)]" /><div className="h-2.5 w-24 animate-pulse rounded bg-[var(--md-sys-color-surface-container)]" /></div>
              </div>
              <div className="h-5 w-3/4 animate-pulse rounded bg-[var(--md-sys-color-surface-container)]" />
              <div className="h-20 animate-pulse rounded-xl bg-[var(--md-sys-color-surface-container)]" />
            </div>
          ))}
        </div>
      ) : error && announcements.length === 0 ? (
        <div className="rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-6 text-center sm:p-8">
          <p className="font-semibold text-[var(--md-sys-color-on-surface)]">Announcements are unavailable</p>
          <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">{error}</p>
          <button onClick={loadAnnouncements} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-medium text-[var(--md-sys-color-on-primary)] transition-colors hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2">Try again</button>
        </div>
      ) : announcements.length === 0 ? (
        <div className="rounded-[var(--md-sys-shape-corner-extra-large)] border border-dashed border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-6 py-12 text-center sm:py-16">
          <div className="mx-auto flex aspect-square w-[clamp(3rem,8vw,3.5rem)] items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]"><AnnouncementIcon /></div>
          <h2 className="mt-4 font-display text-lg font-semibold text-[var(--md-sys-color-on-surface)]">You're all caught up</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[var(--md-sys-color-on-surface-variant)]">When the Kyu-R team shares something new, you'll find it here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((announcement, index) => {
            const isCommentsOpen = expandedComments === announcement.id;
            const comments = commentsByAnnouncement[announcement.id] ?? [];
            const audience = announcement.audience === 'all' ? 'Everyone' : announcement.audience === 'teachers' ? 'Teachers' : 'Students';

            return (
              <article
                key={announcement.id}
                style={{ animationDelay: `${Math.min(index, 6) * 55}ms` }}
                className="kyu-feed-enter group min-w-0 overflow-hidden rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] shadow-[var(--md-sys-elevation-level1)] transition-shadow duration-200 hover:shadow-[var(--md-sys-elevation-level2)]"
              >
                <div className="p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
                      <AnnouncementIcon />
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold tracking-tight text-[var(--md-sys-color-on-surface)]">Kyu-R Team</span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--md-sys-color-tertiary-container)] px-2.5 py-1 text-xs font-medium text-[var(--md-sys-color-on-tertiary-container)]">
                          <VerifiedIcon /> Official
                        </span>
                        {announcement.isPinned && <Badge variant="warning">Pinned</Badge>}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                        <RelativeTime value={announcement.publishedAt} />
                        <span aria-hidden="true">·</span>
                        <span>{audience}</span>
                        <span aria-hidden="true">·</span>
                        <GlobeIcon />
                      </div>
                    </div>
                    {announcement.isPinned && <div className="rounded-xl bg-[var(--md-sys-color-tertiary-container)] p-2 text-[var(--md-sys-color-on-tertiary-container)]" title="Pinned announcement"><PinIcon /></div>}
                  </div>

                  <div className="mt-4 pl-0 sm:pl-14">
                    <h2 className="break-words font-display text-lg font-extrabold leading-snug tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-xl">{announcement.title}</h2>
                    <AnnouncementRichText html={announcement.body} className="mt-2 break-words text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]" />
                    {announcement.expiresAt && (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[var(--md-sys-color-surface-container)] px-2.5 py-1.5 text-[0.6875rem] font-medium text-[var(--md-sys-color-on-surface-variant)]">
                        <ClockIcon /> Expires {formatDate(announcement.expiresAt)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mx-4 border-t border-[var(--md-sys-color-outline-variant)] sm:mx-5" />
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm text-[var(--md-sys-color-on-surface-variant)] sm:px-5">
                  <div className="flex min-w-0 items-center gap-2">
                    {Number(announcement.heartCount ?? 0) > 0 && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-white"><HeartMiniIcon /></span>
                    )}
                    <span>{Number(announcement.heartCount ?? 0) > 0 ? <><AnimatedNumber value={announcement.heartCount} /> {Number(announcement.heartCount) === 1 ? 'like' : 'likes'}</> : 'Be the first to react'}</span>
                  </div>
                  <button type="button" onClick={() => toggleComments(announcement.id)} className="shrink-0 rounded-md transition-colors hover:text-[var(--md-sys-color-primary)]">
                    <AnimatedNumber value={announcement.commentCount ?? 0} /> {Number(announcement.commentCount ?? 0) === 1 ? 'comment' : 'comments'}
                  </button>
                </div>

                <div className="mx-4 border-t border-[var(--md-sys-color-outline-variant)] sm:mx-5" />
                <div className="grid grid-cols-2 gap-2 px-3 py-2 sm:px-4">
                  <button
                    type="button"
                    onClick={() => handleHeart(announcement)}
                    disabled={Boolean(heartPending[announcement.id])}
                    aria-pressed={Boolean(announcement.hasHearted)}
                    aria-label={announcement.hasHearted ? 'Unlike announcement' : 'Like announcement'}
                    className={`group/action flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all duration-200 hover:bg-rose-500/10 active:scale-[.97] disabled:cursor-wait disabled:opacity-60 ${announcement.hasHearted ? 'bg-rose-500/10 text-rose-500' : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-rose-500'}`}
                  >
                    <HeartIcon filled={announcement.hasHearted} />
                    Like
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleComments(announcement.id)}
                    aria-expanded={isCommentsOpen}
                    className={`flex min-h-11 items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08] ${isCommentsOpen ? 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]' : 'text-[var(--md-sys-color-on-surface-variant)]'}`}
                  >
                    <CommentIcon /> Comment
                  </button>
                </div>

                {isCommentsOpen && (
                  <section className="kyu-comments-enter border-t border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-4 py-4 sm:px-5" aria-label={`Comments for ${announcement.title}`}>
                    <form onSubmit={(event) => submitComment(event, announcement.id)} className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-start">
                      <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]"><UserIcon /></div>
                      <div className="min-w-0 flex-1">
                        <label htmlFor={`comment-${announcement.id}`} className="sr-only">Write a comment</label>
                        <textarea
                          id={`comment-${announcement.id}`}
                          value={commentDrafts[announcement.id] ?? ''}
                          onChange={(event) => setCommentDrafts((current) => ({ ...current, [announcement.id]: event.target.value }))}
                          maxLength={2000}
                          rows={2}
                          placeholder="Write something..."
                          className="w-full resize-y rounded-[var(--md-sys-shape-corner-medium)] border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-4 py-3 text-sm leading-6 text-[var(--md-sys-color-on-surface)] outline-none transition-colors placeholder:text-[var(--md-sys-color-on-surface-variant)] focus:border-[var(--md-sys-color-primary)] focus:ring-1 focus:ring-[var(--md-sys-color-primary)]"
                        />
                        <div className="mt-2 flex items-center justify-between gap-3">
                          <span className="text-[0.6875rem] text-[var(--md-sys-color-on-surface-variant)]">{(commentDrafts[announcement.id] ?? '').length.toLocaleString()} / 2,000</span>
                          <button type="submit" disabled={Boolean(commentSubmitting[announcement.id]) || !(commentDrafts[announcement.id] ?? '').trim()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--md-sys-color-primary)] px-4 text-sm font-medium text-[var(--md-sys-color-on-primary)] transition-colors hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50">
                            {commentSubmitting[announcement.id] ? 'Posting…' : 'Post comment'} <SendIcon />
                          </button>
                        </div>
                      </div>
                    </form>

                    <div className="mt-4 space-y-3">
                      {commentLoading[announcement.id] ? (
                        <div className="space-y-3"><div className="h-14 animate-pulse rounded-2xl bg-[var(--md-sys-color-surface-container)]" /><div className="h-14 animate-pulse rounded-2xl bg-[var(--md-sys-color-surface-container)]" /></div>
                      ) : comments.length === 0 ? (
                        <div className="rounded-[var(--md-sys-shape-corner-large)] border border-dashed border-[var(--md-sys-color-outline-variant)] px-4 py-7 text-center">
                          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]"><CommentIcon /></div>
                          <p className="mt-2 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">No comments yet</p>
                          <p className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">Start the conversation.</p>
                        </div>
                      ) : comments.filter((comment) => !comment.parentCommentId).map((comment) => {
                        const author = comment.author?.displayName || comment.author?.username || 'Kyu-R user';
                        const replies = comments.filter((reply) => reply.parentCommentId === comment.id);
                        const isReplyOpen = Boolean(replyOpen[comment.id]);
                        return (
                          <div key={comment.id} className="space-y-2">
                            <div className="flex items-start gap-2.5">
                              <Avatar
                                name={author}
                                userId={comment.userId}
                                gravatarUrl={comment.author?.gravatarUrl}
                                googlePhotoUrl={comment.author?.googlePhotoUrl}
                                size="sm"
                                className="mt-0.5"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="rounded-[var(--md-sys-shape-corner-large)] rounded-tl-md bg-[var(--md-sys-color-surface-container-high)] px-3.5 py-2.5">
                                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                    <span className="text-xs font-extrabold text-[var(--md-sys-color-on-surface)]">{author}</span>
                                    <RelativeTime value={comment.createdAt} className="text-[0.625rem] text-[var(--md-sys-color-on-surface-variant)]" />
                                  </div>
                                  <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">{comment.body}</p>
                                </div>
                                <div className="mt-1 flex items-center gap-3 pl-2">
                                  <button type="button" onClick={() => setReplyOpen((current) => ({ ...current, [comment.id]: !current[comment.id] }))} aria-expanded={isReplyOpen} className="text-[0.6875rem] font-bold text-[var(--md-sys-color-on-surface-variant)] transition hover:text-[var(--md-sys-color-primary)]">Reply</button>
                                  <button type="button" onClick={() => handleCommentHeart(announcement.id, comment)} disabled={Boolean(commentHeartPending[comment.id])} aria-pressed={Boolean(comment.hasHearted)} aria-label={comment.hasHearted ? 'Unlike comment' : 'Like comment'} className={`inline-flex min-h-[1.75rem] items-center gap-1.5 rounded-md px-1 text-[0.6875rem] transition hover:bg-rose-500/10 disabled:opacity-50 ${comment.hasHearted ? 'text-rose-500' : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-rose-500'}`}>
                                    <HeartIcon filled={comment.hasHearted} />
                                    {Number(comment.heartCount ?? 0) > 0 && <span>{comment.heartCount}</span>}
                                  </button>
                                  {comment.authorHasHearted && <span className="text-[0.625rem] font-semibold text-rose-500">Liked by the author</span>}
                                </div>
                              </div>
                            </div>
                            {isReplyOpen && (
                              <form onSubmit={(event) => submitComment(event, announcement.id, comment.id)} className="ml-0 flex min-w-0 flex-col items-stretch gap-2 sm:ml-11 sm:flex-row sm:items-start">
                                <label htmlFor={`reply-${comment.id}`} className="sr-only">Write a reply</label>
                                <textarea id={`reply-${comment.id}`} value={replyDrafts[comment.id] ?? ''} onChange={(event) => setReplyDrafts((current) => ({ ...current, [comment.id]: event.target.value }))} maxLength={2000} rows={2} placeholder="Write a reply..." className="min-w-0 flex-1 resize-y rounded-[var(--md-sys-shape-corner-medium)] border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3 py-2 text-sm leading-5 text-[var(--md-sys-color-on-surface)] outline-none transition-colors placeholder:text-[var(--md-sys-color-on-surface-variant)] focus:border-[var(--md-sys-color-primary)] focus:ring-1 focus:ring-[var(--md-sys-color-primary)]" />
                                <button type="submit" disabled={Boolean(replySubmitting[comment.id]) || !(replyDrafts[comment.id] ?? '').trim()} className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-4 text-sm font-medium text-[var(--md-sys-color-on-primary)] disabled:opacity-50">{replySubmitting[comment.id] ? 'Sending…' : 'Reply'}</button>
                              </form>
                            )}
                            {replies.length > 0 && (
                              <div className="ml-0 space-y-2 border-l-2 border-[var(--md-sys-color-outline-variant)] pl-3 sm:ml-11">
                                {replies.map((reply) => {
                                  const replyAuthor = reply.author?.displayName || reply.author?.username || 'Kyu-R user';
                                  return (
                                    <div key={reply.id} className="flex items-start gap-2">
                                      <Avatar
                                        name={replyAuthor}
                                        userId={reply.userId}
                                        gravatarUrl={reply.author?.gravatarUrl}
                                        googlePhotoUrl={reply.author?.googlePhotoUrl}
                                        size="xs"
                                      />
                                      <div className="min-w-0 flex-1 rounded-xl rounded-tl-sm bg-[var(--md-sys-color-surface-container-low)] px-3 py-2">
                                        <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                                          <span className="text-[0.6875rem] font-extrabold text-[var(--md-sys-color-on-surface)]">{replyAuthor}</span>
                                          <RelativeTime value={reply.createdAt} className="text-[0.625rem] text-[var(--md-sys-color-on-surface-variant)]" />
                                        </div>
                                        <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{reply.body}</p>
                                        <div className="mt-1">
                                          <button type="button" onClick={() => handleCommentHeart(announcement.id, reply)} disabled={Boolean(commentHeartPending[reply.id])} aria-pressed={Boolean(reply.hasHearted)} aria-label={reply.hasHearted ? 'Unlike reply' : 'Like reply'} className={`inline-flex min-h-[1.5rem] items-center gap-1 rounded-md px-1 text-[0.625rem] transition hover:bg-rose-500/10 disabled:opacity-50 ${reply.hasHearted ? 'text-rose-500' : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-rose-500'}`}>
                                            <HeartIcon filled={reply.hasHearted} />
                                            {Number(reply.heartCount ?? 0) > 0 && <span>{reply.heartCount}</span>}
                                          </button>
                                          {reply.authorHasHearted && <span className="text-[0.625rem] font-semibold text-rose-500">Liked by the author</span>}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

AnnouncementsPage.layout = 'main';

function AnnouncementIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="M4 11V7a2 2 0 0 1 2-2h3l8-3v20l-8-3H6a2 2 0 0 1-2-2v-3" /><path d="M9 19v2a2 2 0 0 0 2 2h1M18 9a3 3 0 0 1 0 6" /></svg>;
}
function HeartIcon({ filled }) {
  return <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`h-[1.1875rem] w-[1.1875rem] transition-transform duration-300 ${filled ? 'scale-110 animate-[kyu-heart-pop_360ms_ease-out]' : 'group-hover/action:scale-110'}`} aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></svg>;
}
function HeartMiniIcon() { return <svg viewBox="0 0 16 16" fill="currentColor" className="h-3 w-3" aria-hidden="true"><path d="M8 14s-6-3.7-6-8a3.3 3.3 0 0 1 6-1.9A3.3 3.3 0 0 1 14 6c0 4.3-6 8-6 8Z" /></svg>; }
function CommentIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-[1.125rem] w-[1.125rem]" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" /></svg>; }
function RefreshIcon() { return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4" aria-hidden="true"><path d="M16.5 7.5A6.5 6.5 0 0 0 5 5L3.5 6.5M3.5 6.5V3.5m0 3h3M3.5 12.5A6.5 6.5 0 0 0 15 15l1.5-1.5m0 0v3m0-3h-3" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function VerifiedIcon() { return <svg viewBox="0 0 16 16" fill="currentColor" className="h-3 w-3" aria-hidden="true"><path d="m8 1 1.5 1 1.8-.1.8 1.6 1.6.8-.1 1.8 1 1.5-1 1.5.1 1.8-1.6.8-.8 1.6-1.8-.1-1.5 1-1.5-1-1.8.1-.8-1.6-1.6-.8.1-1.8-1-1.5 1-1.5-.1-1.8 1.6-.8.8-1.6 1.8.1L8 1Z" /><path d="m5 8 2 2 4-4" fill="none" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function GlobeIcon() { return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" className="h-3 w-3" aria-hidden="true"><circle cx="8" cy="8" r="6" /><path d="M2 8h12M8 2a10 10 0 0 1 0 12M8 2a10 10 0 0 0 0 12" /></svg>; }
function PinIcon() { return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><path d="m12.5 2 5 5-3 1-3.5 3.5-1 5-2-2-2-2-2-2 5-1L12.5 6l0-4Z" /><path d="m3 17 5-5" /></svg>; }
function ClockIcon() { return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" className="h-3 w-3" aria-hidden="true"><circle cx="8" cy="8" r="6" /><path d="M8 4.5V8l2.5 1.5" strokeLinecap="round" /></svg>; }
function UserIcon() { return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4" aria-hidden="true"><circle cx="10" cy="6.5" r="3" /><path d="M3.5 17a6.5 6.5 0 0 1 13 0" strokeLinecap="round" /></svg>; }
function SendIcon() { return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true"><path d="m14 2-5 12-2.5-5.5L1 6l13-4Z" /><path d="M6.5 8.5 14 2" /></svg>; }
