import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import PageHeader from '../components/layout/PageHeader';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import Selection from '../components/ui/Selection';
import Modal from '../components/ui/Modal';
import { AnnouncementRichText } from '../components/announcements/AnnouncementRichText';
import {
  addAnnouncementComment,
  getAnnouncementComments,
  getAnnouncements,
  toggleAnnouncementHeart,
  toggleAnnouncementCommentHeart,
  deleteAnnouncementComment,
} from '../services/announcement.service';
import { reportAnnouncementComment } from '../services/report.service';
import { connectSocket, emit as emitSocket, on as onSocket, off as offSocket } from '../services/socket.service';
import { useAuthStore, useUiStore } from '../store';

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
  const numericValue = Number(value) || 0;
  const [displayValue, setDisplayValue] = useState(numericValue);
  const previousValue = useRef(numericValue);

  useEffect(() => {
    const from = previousValue.current;
    const to = numericValue;
    previousValue.current = to;
    if (from === to) return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) setDisplayValue(to);
    else setDisplayValue(to);

    return undefined;
  }, [numericValue]);

  const formatted = displayValue.toLocaleString();
  const increasing = numericValue >= previousValue.current;
  const direction = numericValue >= (displayValue === numericValue ? previousValue.current : displayValue)
    ? 'up'
    : 'down';

  return (
    <span className="inline-flex tabular-nums" aria-label={formatted}>
      {formatted.split('').map((character, index, characters) => {
        if (!/\\d/.test(character)) {
          return <span key={`separator-${index}`}>{character}</span>;
        }
        const digitPlace = characters.slice(index + 1).filter((item) => /\\d/.test(item)).length;
        return (
          <RollingDigit
            key={`digit-${digitPlace}`}
            digit={Number(character)}
            direction={direction}
          />
        );
      })}
    </span>
  );
}

function RollingDigit({ digit, direction }) {
  const [position, setPosition] = useState(10 + digit);
  const previousDigit = useRef(digit);

  useEffect(() => {
    if (previousDigit.current === digit) return;
    let nextPosition = position;
    if (direction === 'up') {
      nextPosition += (digit - previousDigit.current + 10) % 10 || 10;
    } else {
      nextPosition -= (previousDigit.current - digit + 10) % 10 || 10;
    }
    previousDigit.current = digit;
    setPosition(nextPosition);
  }, [digit, direction]);

  useEffect(() => {
    if (position < 10 || position > 29) {
      const normalized = 10 + ((position % 10) + 10) % 10;
      const frame = window.requestAnimationFrame(() => setPosition(normalized));
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
  }, [position]);

  return (
    <span className="inline-block h-[1em] overflow-hidden align-[-0.12em]" aria-hidden="true">
      <span
        className="flex flex-col"
        style={{
          transform: `translateY(-${position}em)`,
          transition: 'transform 420ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
      >
        {Array.from({ length: 30 }, (_, index) => (
          <span key={index} className="flex h-[1em] shrink-0 items-center justify-center">
            {index % 10}
          </span>
        ))}
      </span>
    </span>
  );
}

function AnnouncementExpandableBody({ html, announcementId, className = '' }) {
  const contentRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [contentHeight, setContentHeight] = useState(null);
  const [canExpand, setCanExpand] = useState(false);
  const panelId = `announcement-body-${announcementId}`;

  useEffect(() => {
    const element = contentRef.current;
    if (!element) return undefined;
    const measure = () => {
      const height = element.scrollHeight;
      setContentHeight(height);
      setCanExpand(height > 196);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [html]);

  return (
    <div className={className}>
      <div
        id={panelId}
        className={`kyu-announcement-body-reveal ${expanded ? 'is-expanded' : 'is-collapsed'}`}
        style={{ maxHeight: contentHeight === null ? 'none' : canExpand && !expanded ? '196px' : `${contentHeight}px` }}
        aria-hidden={canExpand && !expanded ? 'true' : undefined}
      >
        <div ref={contentRef}>
          <AnnouncementRichText html={html} className="break-words text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]" />
        </div>
      </div>
      {canExpand && (
        <button
          type="button"
          className="kyu-announcement-expand mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-bold text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'Show less' : 'Read full announcement'}
          <span className={`kyu-announcement-expand-icon ${expanded ? 'is-expanded' : ''}`} aria-hidden="true">⌄</span>
        </button>
      )}
    </div>
  );
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedComments, setExpandedComments] = useState(null);
  const [discussionClosing, setDiscussionClosing] = useState(false);
  const discussionCloseTimer = useRef(null);
  const [highlightedCommentId, setHighlightedCommentId] = useState(null);
  const [showDiscussionScrollTop, setShowDiscussionScrollTop] = useState(false);
  const discussionScrollRef = useRef(null);
  const router = useRouter();
  const discussionRouteId = router.query.announcementId ? String(router.query.announcementId) : null;
  const isDiscussionPage = router.pathname === '/announcements/[announcementId]/discussion' && Boolean(discussionRouteId);
  const hasAnnouncementDeepLink = router.pathname === '/announcements' && Boolean(router.query.announcementId);
  const discussionReturnPath = router.query.from === 'linked' && discussionRouteId
    ? `/announcements?announcementId=${encodeURIComponent(discussionRouteId)}`
    : '/announcements';
  const [commentsByAnnouncement, setCommentsByAnnouncement] = useState({});
  const [loadedComments, setLoadedComments] = useState({});
  const [commentPages, setCommentPages] = useState({});
  const [reportTarget, setReportTarget] = useState(null);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [deletePending, setDeletePending] = useState(null);
  const dialogRef = useRef(null);
  const reportTargetRef = useRef(null);
  reportTargetRef.current = reportTarget;
  const { user: currentUser, highestRole } = useAuthStore();
  const [commentDrafts, setCommentDrafts] = useState({});
  const [remoteCommentingCount, setRemoteCommentingCount] = useState(0);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyOpen, setReplyOpen] = useState({});
  const [replySubmitting, setReplySubmitting] = useState({});
  const [commentHeartPending, setCommentHeartPending] = useState({});
  const [commentLoading, setCommentLoading] = useState({});
  const [commentSubmitting, setCommentSubmitting] = useState({});
  const [heartPending, setHeartPending] = useState({});
  const [heartMotion, setHeartMotion] = useState(null);
  const heartMotionTimer = useRef(null);
  const heartLocks = useRef(new Set());
  const commentLoadLocks = useRef(new Set());
  const commentRealtimeLocks = useRef(new Set());
  const commentRealtimePending = useRef(new Set());
  const commentSubmitLocks = useRef(new Set());
  const commentHeartLocks = useRef(new Set());
  const commentHeartEventSuppressions = useRef(new Map());
  const { toast } = useUiStore();

  const closeDiscussion = () => {
    if (!expandedComments) return;
    window.clearTimeout(discussionCloseTimer.current);
    setDiscussionClosing(true);
    discussionCloseTimer.current = window.setTimeout(() => {
      setExpandedComments(null);
      setDiscussionClosing(false);
      discussionCloseTimer.current = null;
    }, 270);
  };

  useEffect(() => () => {
    window.clearTimeout(discussionCloseTimer.current);
    window.clearTimeout(heartMotionTimer.current);
  }, []);

  const openDiscussion = (announcementId, from = 'feed') => {
    const source = document.getElementById(`announcement-${announcementId}`);
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      || document.documentElement.dataset.reducedMotion === 'true';
    const navigate = () => router.push({
      pathname: `/announcements/${announcementId}/discussion`,
      query: { from },
    });

    if (source && document.startViewTransition && !reducedMotion) {
      source.style.viewTransitionName = 'kyu-announcement-post';
      document.startViewTransition(navigate);
      return;
    }
    navigate();
  };

  const returnFromDiscussion = () => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      || document.documentElement.dataset.reducedMotion === 'true';
    if (router.query.from !== 'linked' && document.startViewTransition && !reducedMotion) {
      const transition = document.startViewTransition(() => router.push(
        `/announcements?announcementId=${encodeURIComponent(discussionRouteId)}&from=transition`
      ));
      transition.finished.then(() => router.replace('/announcements', undefined, { shallow: true, scroll: false })).catch(() => {});
      return;
    }
    router.push(discussionReturnPath);
  };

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

  useEffect(() => {
    let disposed = false;
    let registered = false;
    const handleAnnouncementChange = async () => {
      if (disposed) return;
      try {
        const updatedAnnouncements = await getAnnouncements();
        if (!disposed) setAnnouncements(updatedAnnouncements);
      } catch (error) {
        if (!disposed) console.warn('[announcements] Could not refresh live announcement data:', error?.message ?? error);
      }
    };
    const register = () => {
      if (disposed || registered) return;
      registered = true;
      onSocket('announcements:changed', handleAnnouncementChange);
    };

    connectSocket().then(register).catch((error) => {
      if (!disposed) console.warn('[announcements] Live announcement connection unavailable:', error?.message ?? error);
    });

    return () => {
      disposed = true;
      if (registered) offSocket('announcements:changed', handleAnnouncementChange);
    };
  }, [loadAnnouncements]);

  useEffect(() => {
    let disposed = false;
    let registered = false;
    const handleDiscussionChange = async (payload = {}) => {
      if (disposed || (typeof payload.event === 'string' && payload.event.startsWith('HEART_'))) return;
      try {
        const updatedAnnouncements = await getAnnouncements();
        if (!disposed) setAnnouncements(updatedAnnouncements);
      } catch (requestError) {
        if (!disposed) console.warn('[announcements] Could not refresh announcement counts:', requestError?.message ?? requestError);
      }
    };
    const register = () => {
      if (disposed || registered) return;
      registered = true;
      onSocket('announcements:comments:changed', handleDiscussionChange);
    };
    connectSocket().then(register).catch((connectionError) => {
      if (!disposed) console.warn('[announcements] Live comment count connection unavailable:', connectionError?.message ?? connectionError);
    });
    return () => {
      disposed = true;
      if (registered) offSocket('announcements:comments:changed', handleDiscussionChange);
    };
  }, []);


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
    window.clearTimeout(heartMotionTimer.current);
    setHeartMotion({ id, type: optimisticHeart ? 'like' : 'unlike', key: `${id}-${Date.now()}` });
    heartMotionTimer.current = window.setTimeout(() => setHeartMotion(null), optimisticHeart ? 1050 : 1120);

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

  const toggleComments = async (announcementId, targetCommentId = null) => {
    if (expandedComments === announcementId && !targetCommentId) {
      closeDiscussion();
      return;
    }

    window.clearTimeout(discussionCloseTimer.current);
    setDiscussionClosing(false);
    setExpandedComments(announcementId);
    if (commentLoadLocks.current.has(announcementId)) return;

    const existingComments = commentsByAnnouncement[announcementId] ?? [];
    const alreadyLoaded = Boolean(loadedComments[announcementId]);
    if (alreadyLoaded && !targetCommentId) return;
    if (alreadyLoaded && targetCommentId && existingComments.some((item) => item.id === targetCommentId)) {
      setHighlightedCommentId(targetCommentId);
      return;
    }

    commentLoadLocks.current.add(announcementId);
    setCommentLoading((current) => ({ ...current, [announcementId]: true }));
    try {
      let allComments = existingComments;
      let pageState = commentPages[announcementId] ?? null;
      if (!alreadyLoaded) {
        const page = await getAnnouncementComments(announcementId);
        allComments = page.comments;
        pageState = { hasMore: page.hasMore, nextCursor: page.nextCursor };
      }

      let pageCount = 0;
      while (targetCommentId && !allComments.some((item) => item.id === targetCommentId) && pageState?.hasMore && pageCount < 100) {
        const page = await getAnnouncementComments(announcementId, pageState.nextCursor);
        allComments = [...page.comments, ...allComments];
        pageState = { hasMore: page.hasMore, nextCursor: page.nextCursor };
        pageCount += 1;
      }

      setCommentsByAnnouncement((current) => ({ ...current, [announcementId]: allComments }));
      setCommentPages((current) => ({ ...current, [announcementId]: pageState ?? { hasMore: false, nextCursor: null } }));
      setLoadedComments((current) => ({ ...current, [announcementId]: true }));

      if (targetCommentId && allComments.some((item) => item.id === targetCommentId)) {
        setHighlightedCommentId(targetCommentId);
      } else if (targetCommentId) {
        toast.info('That comment is no longer available in this discussion.');
      }
    } catch (requestError) {
      toast.error(requestError?.message || 'Could not load comments.');
    } finally {
      commentLoadLocks.current.delete(announcementId);
      setCommentLoading((current) => ({ ...current, [announcementId]: false }));
    }
  };

  const deepLinkHandledRef = useRef(null);
  useEffect(() => {
    if (!router.isReady || !announcements.length || !router.query.announcementId) return;
    const announcementId = String(router.query.announcementId);
    const commentId = router.query.commentId ? String(router.query.commentId) : null;
    if (!announcements.some((item) => item.id === announcementId)) return;
    const key = `${announcementId}:${commentId ?? ''}:${isDiscussionPage ? 'page' : 'feed'}`;
    if (deepLinkHandledRef.current === key) return;
    deepLinkHandledRef.current = key;
    if (isDiscussionPage) {
      toggleComments(announcementId, commentId);
      return;
    }
    if (commentId) {
      router.replace({
        pathname: `/announcements/${announcementId}/discussion`,
        query: { commentId, from: 'linked' },
      });
      return;
    }
    window.requestAnimationFrame(() => {
      document.getElementById(`announcement-${announcementId}`)?.scrollIntoView({
        behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center',
      });
    });
  }, [router.isReady, router.pathname, router.query.announcementId, router.query.commentId, announcements, toggleComments, isDiscussionPage]);

  useEffect(() => {
    if (!highlightedCommentId) return undefined;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(`announcement-comment-${highlightedCommentId}`)?.scrollIntoView({
        behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center',
      });
    });
    const timeout = window.setTimeout(() => setHighlightedCommentId(null), 4000);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
    };
  }, [highlightedCommentId, commentsByAnnouncement]);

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
    const commentList = dialogRef.current?.querySelector('.kyu-comment-list');
    const scrollArea = isDiscussionPage
      ? discussionScrollRef.current
      : dialogRef.current?.querySelector('.kyu-discussion-body');
    const scrollRect = scrollArea?.getBoundingClientRect();
    const wasAtBottom = Boolean(scrollArea && scrollArea.scrollHeight - scrollArea.clientHeight - scrollArea.scrollTop <= 96);
    const visibleAnchorCandidates = [...(commentList?.querySelectorAll('[id^="announcement-comment-"]') ?? [])]
      .filter((element) => !scrollRect || element.getBoundingClientRect().bottom > scrollRect.top)
      .map((element) => ({
        id: element.id.replace('announcement-comment-', ''),
        top: element.getBoundingClientRect().top,
      }));

    setDeletePending(comment.id);
    try {
      const result = await deleteAnnouncementComment(announcementId, comment.id);
      const deletedIds = new Set(result?.deletedIds ?? []);
      setCommentsByAnnouncement((current) => ({
        ...current,
        [announcementId]: (current[announcementId] ?? [])
          .filter((item) => !deletedIds.has(item.id))
          .map((item) => item.id === comment.id && result?.retainedComment
            ? { ...item, body: null, isDeleted: true, author: null, heartCount: 0, hasHearted: false, authorHasHearted: false }
            : item),
      }));
      setAnnouncements((current) => current.map((item) => item.id === announcementId ? {
        ...item,
        commentCount: Math.max(0, Number(item.commentCount ?? 0) - 1),
      } : item));

      if (deletedIds.size > 0 && !result?.retainedComment && scrollArea) {
        window.requestAnimationFrame(() => {
          if (!scrollArea.isConnected) return;
          const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

          if (wasAtBottom) {
            scrollArea.scrollTo({ top: scrollArea.scrollHeight, behavior });
            return;
          }

          const anchor = visibleAnchorCandidates.find((candidate) => !deletedIds.has(candidate.id));
          const anchorElement = anchor
            ? document.getElementById(`announcement-comment-${anchor.id}`)
            : null;
          if (anchorElement) {
            const nextTop = anchorElement.getBoundingClientRect().top;
            scrollArea.scrollTo({
              top: scrollArea.scrollTop + nextTop - anchor.top,
              behavior: 'auto',
            });
          }
        });
      }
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
    if (!expandedComments || isDiscussionPage) return undefined;
    const dialog = dialogRef.current;
    const focusable = () => [...(dialog?.querySelectorAll('button:not([disabled]), textarea:not([disabled]), input:not([disabled]), summary, a[href], [tabindex="0"]') ?? [])]
      .filter((element) => element.offsetParent !== null);
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = window.requestAnimationFrame(() => dialog?.querySelector('[data-dialog-close]')?.focus());
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (reportTargetRef.current) setReportTarget(null);
        else closeDiscussion();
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
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [expandedComments, isDiscussionPage]);

  const handleComposerKeyDown = (event) => {
    if (
      event.key !== 'Enter' ||
      event.shiftKey ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.nativeEvent?.isComposing ||
      event.keyCode === 229
    ) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  };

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
        [announcementId]: (current[announcementId] ?? []).some((item) => item.id === comment.id)
          ? current[announcementId]
          : [...(current[announcementId] ?? []), comment],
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
    const expectedEvent = previousLiked ? 'HEART_DELETE' : 'HEART_INSERT';
    const suppressionKey = `${comment.id}:${expectedEvent}`;
    const previousSuppression = commentHeartEventSuppressions.current.get(suppressionKey);
    if (previousSuppression) window.clearTimeout(previousSuppression);
    commentHeartEventSuppressions.current.set(suppressionKey, window.setTimeout(() => {
      commentHeartEventSuppressions.current.delete(suppressionKey);
    }, 10000));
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
      const suppressionTimer = commentHeartEventSuppressions.current.get(suppressionKey);
      if (suppressionTimer) window.clearTimeout(suppressionTimer);
      commentHeartEventSuppressions.current.delete(suppressionKey);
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

  const activeAnnouncement = isDiscussionPage
    ? announcements.find((item) => item.id === discussionRouteId) ?? null
    : null;
  const visibleAnnouncements = hasAnnouncementDeepLink
    ? announcements.filter((item) => String(item.id) === discussionRouteId)
    : announcements;
  const activeComments = activeAnnouncement ? (commentsByAnnouncement[activeAnnouncement.id] ?? []) : [];

  const activeAnnouncementId = activeAnnouncement?.id ?? null;
  const hasActiveCommentDraft = Boolean(
    activeAnnouncementId && (
      (commentDrafts[activeAnnouncementId] ?? '').trim() ||
      activeComments.some((item) => (replyDrafts[item.id] ?? '').trim())
    )
  );

  useEffect(() => {
    if (!activeAnnouncementId || !hasActiveCommentDraft || activeAnnouncement?.commentsDisabled) return undefined;
    let disposed = false;
    let heartbeat = null;
    const announceTyping = () => emitSocket('announcements:commenting', {
      announcementId: activeAnnouncementId,
      typing: true,
    });

    connectSocket().then(() => {
      if (disposed) return;
      announceTyping();
      heartbeat = window.setInterval(announceTyping, 2000);
    }).catch((requestError) => {
      if (!disposed) console.warn('[announcements] Typing indicator unavailable:', requestError?.message ?? requestError);
    });

    return () => {
      disposed = true;
      window.clearInterval(heartbeat);
      emitSocket('announcements:commenting', {
        announcementId: activeAnnouncementId,
        typing: false,
      });
    };
  }, [activeAnnouncementId, hasActiveCommentDraft, activeAnnouncement?.commentsDisabled]);

  useEffect(() => {
    if (!activeAnnouncementId) {
      setRemoteCommentingCount(0);
      return undefined;
    }
    let disposed = false;
    const handleCommentingChange = (payload = {}) => {
      if (payload.announcementId !== activeAnnouncementId) return;
      setRemoteCommentingCount(Math.max(0, Number(payload.count) || 0));
    };
    onSocket('announcements:commenting:changed', handleCommentingChange);
    connectSocket().catch((requestError) => {
      if (!disposed) console.warn('[announcements] Typing indicator listener unavailable:', requestError?.message ?? requestError);
    });
    return () => {
      disposed = true;
      offSocket('announcements:commenting:changed', handleCommentingChange);
      setRemoteCommentingCount(0);
    };
  }, [activeAnnouncementId]);


  useEffect(() => {
    if (!activeAnnouncement) return undefined;
    const announcementId = activeAnnouncement.id;
    const discussionIsVisible = isDiscussionPage || expandedComments === announcementId;
    if (!discussionIsVisible || !loadedComments[announcementId]) return undefined;

    let disposed = false;
    const refreshDiscussion = async () => {
      if (disposed) return;
      try {
        const existing = commentsByAnnouncement[announcementId] ?? [];
        const loadedRootCount = existing.filter((item) => !item.parentCommentId).length;
        let page = await getAnnouncementComments(announcementId);
        let refreshedComments = page.comments;
        let pageState = { hasMore: page.hasMore, nextCursor: page.nextCursor };
        let fetchedRoots = refreshedComments.filter((item) => !item.parentCommentId).length;
        let pageCount = 0;

        while (fetchedRoots < loadedRootCount && pageState.hasMore && pageCount < 100) {
          page = await getAnnouncementComments(announcementId, pageState.nextCursor);
          refreshedComments = [...page.comments, ...refreshedComments];
          pageState = { hasMore: page.hasMore, nextCursor: page.nextCursor };
          fetchedRoots += page.comments.filter((item) => !item.parentCommentId).length;
          pageCount += 1;
        }

        if (disposed) return;
        setCommentsByAnnouncement((current) => ({ ...current, [announcementId]: refreshedComments }));
        setCommentPages((current) => ({ ...current, [announcementId]: pageState }));
        setLoadedComments((current) => ({ ...current, [announcementId]: true }));
        const latestAnnouncements = await getAnnouncements();
        if (!disposed) setAnnouncements(latestAnnouncements);
      } catch (requestError) {
        console.warn('[announcements] Live discussion refresh failed:', requestError?.message ?? requestError);
      }
    };

    const handleCommentChange = async (payload = {}) => {
      if (disposed || payload.announcementId !== announcementId) return;

      if (payload.commentId && (payload.event === 'DELETE' || (payload.event === 'UPDATE' && payload.deletedAt))) {
        setCommentsByAnnouncement((current) => ({
          ...current,
          [announcementId]: payload.event === 'DELETE'
            ? (current[announcementId] ?? []).filter((item) => String(item.id) !== String(payload.commentId))
            : (current[announcementId] ?? []).map((item) => String(item.id) === String(payload.commentId)
              ? { ...item, body: null, isDeleted: true, author: null, heartCount: 0, hasHearted: false, authorHasHearted: false }
              : item),
        }));
        return;
      }

      if (typeof payload.event === 'string' && payload.event.startsWith('HEART_') && payload.commentId) {
        const isOwnReaction = payload.userId && String(payload.userId) === String(currentUser?.uid ?? currentUser?.id ?? '');
        const suppressionKey = `${payload.commentId}:${payload.event}`;
        const suppressionTimer = isOwnReaction ? commentHeartEventSuppressions.current.get(suppressionKey) : null;
        if (suppressionTimer) {
          window.clearTimeout(suppressionTimer);
          commentHeartEventSuppressions.current.delete(suppressionKey);
          return;
        }

        const delta = payload.event === 'HEART_INSERT' ? 1 : payload.event === 'HEART_DELETE' ? -1 : 0;
        if (delta !== 0) {
          setCommentsByAnnouncement((current) => ({
            ...current,
            [announcementId]: (current[announcementId] ?? []).map((item) => item.id === payload.commentId
              ? {
                  ...item,
                  heartCount: Math.max(0, Number(item.heartCount ?? 0) + delta),
                  ...(payload.userId && String(item.userId) === String(payload.userId)
                    ? { authorHasHearted: payload.event === 'HEART_INSERT' }
                    : {}),
                  ...(isOwnReaction ? { hasHearted: payload.event === 'HEART_INSERT' } : {}),
                }
              : item),
          }));
        }
        return;
      }

      if (commentRealtimeLocks.current.has(announcementId)) {
        commentRealtimePending.current.add(announcementId);
        return;
      }

      commentRealtimeLocks.current.add(announcementId);
      try {
        do {
          commentRealtimePending.current.delete(announcementId);
          await refreshDiscussion();
        } while (!disposed && commentRealtimePending.current.has(announcementId));
      } finally {
        commentRealtimeLocks.current.delete(announcementId);
      }
    };

    let registered = false;
    const register = () => {
      if (disposed || registered) return;
      registered = true;
      onSocket('announcements:comments:changed', handleCommentChange);
    };

    connectSocket().then(register).catch((error) => {
      if (!disposed) console.warn('[announcements] Live discussion connection unavailable:', error?.message ?? error);
    });

    return () => {
      disposed = true;
      if (registered) offSocket('announcements:comments:changed', handleCommentChange);
    };
  }, [activeAnnouncement?.id, isDiscussionPage, expandedComments, loadedComments, commentsByAnnouncement, currentUser?.uid]);

  const reportReasons = [
    { value: 'Spam or misleading', label: 'Spam or misleading', description: 'Unwanted or deceptive content' },
    { value: 'Harassment or bullying', label: 'Harassment or bullying', description: 'Targeted abuse or intimidation' },
    { value: 'Hate or discrimination', label: 'Hate or discrimination', description: 'Attacks based on identity' },
    { value: 'Inappropriate content', label: 'Inappropriate content', description: 'Explicit or unsuitable material' },
    { value: 'Threats or violence', label: 'Threats or violence', description: 'Threatening or violent content' },
    { value: 'Other reason', label: 'Other', description: 'Something else that needs review' },
  ];

  return (
    <div
      ref={isDiscussionPage ? discussionScrollRef : null}
      onScroll={isDiscussionPage ? (event) => setShowDiscussionScrollTop(event.currentTarget.scrollTop > 360) : undefined}
      className={isDiscussionPage ? "kyu-discussion-scroll block h-[100dvh] w-full overflow-y-auto overscroll-y-contain px-3 py-3 sm:px-6 sm:py-4" : "mx-auto w-full max-w-4xl space-y-[clamp(1rem,2.5vw,1.5rem)] pb-8"}
    >
      {!isDiscussionPage && !hasAnnouncementDeepLink && <PageHeader
        title="Announcements"
        description="Updates from the Kyu-R community."
        actions={
          <button
            type="button"
            onClick={loadAnnouncements}
            disabled={loading}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-4 text-sm font-medium text-[var(--md-sys-color-primary)] transition-[color,background-color,transform] duration-200 hover:bg-[var(--md-sys-color-primary)]/[0.08] active:scale-[.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 disabled:opacity-50"
          >
            <RefreshIcon />
            Refresh
          </button>
        }
      />}

      {!isDiscussionPage && !hasAnnouncementDeepLink && <div className="flex min-w-0 items-center gap-3 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-4 py-4 sm:px-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
          <AnnouncementIcon />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Community updates</p>
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">News and reminders from the team.</p>
        </div>
      </div>}

      {!isDiscussionPage && (loading ? (
        <div className="kyu-announcement-loading space-y-4" aria-label="Loading announcements">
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
        <div className="kyu-announcement-state rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-6 text-center sm:p-8">
          <p className="font-semibold text-[var(--md-sys-color-on-surface)]">Announcements are unavailable</p>
          <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">{error}</p>
          <button onClick={loadAnnouncements} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-medium text-[var(--md-sys-color-on-primary)] transition-colors hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2">Try again</button>
        </div>
      ) : visibleAnnouncements.length === 0 ? (
        <div className="kyu-announcement-state rounded-[var(--md-sys-shape-corner-extra-large)] border border-dashed border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-6 py-12 text-center sm:py-16">
          <div className="mx-auto flex aspect-square w-[clamp(3rem,8vw,3.5rem)] items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]"><AnnouncementIcon /></div>
          <h2 className="mt-4 font-display text-lg font-semibold text-[var(--md-sys-color-on-surface)]">You're all caught up</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[var(--md-sys-color-on-surface-variant)]">New updates will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleAnnouncements.map((announcement, index) => {
            const isCommentsOpen = expandedComments === announcement.id;
            const audience = announcement.audience === 'all' ? 'Everyone' : announcement.audience === 'teachers' ? 'Teachers' : 'Students';

            return (
              <article
                id={`announcement-${announcement.id}`}
                key={announcement.id}
                style={{
                  animationDelay: `${Math.min(index, 6) * 55}ms`,
                  viewTransitionName: router.query.from === 'transition' && String(announcement.id) === discussionRouteId
                    ? 'kyu-announcement-post'
                    : 'none',
                }}
                className="kyu-feed-enter kyu-announcement-card kyu-social-post group relative min-w-0 overflow-clip rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] shadow-[var(--md-sys-elevation-level1)] transition-[box-shadow,transform] duration-300 hover:shadow-[var(--md-sys-elevation-level2)]"
              >
                {heartMotion?.id === announcement.id && (
                  <div key={heartMotion.key} className={`kyu-heart-burst kyu-heart-burst--${heartMotion.type}`} aria-hidden="true">
                    <svg viewBox="0 0 100 100" className="kyu-heart-burst-shape" focusable="false">
                      <defs><clipPath id={`kyu-heart-clip-${heartMotion.key}`}><path d="M50 86 15 52C-2 34 10 8 31 8c9 0 15 5 19 13C54 13 61 8 70 8c21 0 33 26 15 44Z" /></clipPath></defs>
                      <path className="kyu-heart-burst-outline" d="M50 86 15 52C-2 34 10 8 31 8c9 0 15 5 19 13C54 13 61 8 70 8c21 0 33 26 15 44Z" />
                      <g clipPath={`url(#kyu-heart-clip-${heartMotion.key})`}>
                        <rect className="kyu-heart-burst-fill" x="0" y="0" width="100" height="100" />
                      </g>
                      <path className="kyu-heart-crack" d="m50 25-7 17 9 7-10 13 8 8" />
                    </svg>
                    <i className="kyu-heart-shard kyu-heart-shard--one" />
                    <i className="kyu-heart-shard kyu-heart-shard--two" />
                    <i className="kyu-heart-shard kyu-heart-shard--three" />
                    <i className="kyu-heart-drain-drop" />
                  </div>
                )}
                <div className="p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
                      <AnnouncementIcon />
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold tracking-tight text-[var(--md-sys-color-on-surface)]">Kyu-R Team</span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--md-sys-color-primary-container)] px-2.5 py-1 text-xs font-semibold text-[var(--md-sys-color-on-primary-container)]">
                          <VerifiedIcon /> Official
                        </span>
                        {announcement.isPinned && <Badge variant="warning">Pinned</Badge>}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                        <RelativeTime value={announcement.createdAt} />
                        <span aria-hidden="true">·</span>
                        <span>{audience}</span>
                        <span aria-hidden="true">·</span>
                        <GlobeIcon />
                      </div>
                    </div>
                    {announcement.isPinned && <div className="rounded-xl bg-[var(--md-sys-color-tertiary-container)] p-2 text-[var(--md-sys-color-on-tertiary-container)]" title="Pinned announcement"><PinIcon /></div>}
                  </div>

                  {((announcement.title ?? '').trim() || String(announcement.body ?? '').replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/gi, ' ').trim()) && (
                    <div className="kyu-social-post-copy mt-4 min-w-0">
                      {(announcement.title ?? '').trim() && <h2 className="break-words text-base font-extrabold leading-snug tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-lg">{announcement.title.trim()}</h2>}
                      {String(announcement.body ?? '').replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/gi, ' ').trim() && <AnnouncementExpandableBody announcementId={announcement.id} html={announcement.body} className={(announcement.title ?? '').trim() ? 'mt-2' : ''} />}
                    </div>
                  )}
                    {announcement.expiresAt && (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[var(--md-sys-color-surface-container)] px-2.5 py-1.5 text-[0.6875rem] font-medium text-[var(--md-sys-color-on-surface-variant)]">
                        <ClockIcon /> Expires {formatDate(announcement.expiresAt)}
                      </div>
                    )}
                  </div>

                <div className="mx-4 border-t border-[var(--md-sys-color-outline-variant)] sm:mx-5" />
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm text-[var(--md-sys-color-on-surface-variant)] sm:px-5">
                  <div className="flex min-w-0 items-center gap-2">
                    {Number(announcement.heartCount ?? 0) > 0 && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-white"><HeartMiniIcon /></span>
                    )}
                    <span>{Number(announcement.heartCount ?? 0) > 0 ? <><AnimatedNumber value={announcement.heartCount} /> {Number(announcement.heartCount) === 1 ? 'like' : 'likes'}</> : 'Be the first to react'}</span>
                  </div>
                  <button type="button" onClick={() => openDiscussion(announcement.id, hasAnnouncementDeepLink ? 'linked' : 'feed')} className="shrink-0 rounded-md transition-colors hover:bg-[var(--md-sys-color-primary)] hover:text-[var(--md-sys-color-on-primary)] active:bg-[var(--md-sys-color-primary)]/90 active:text-[var(--md-sys-color-on-primary)]">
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
                    onClick={() => openDiscussion(announcement.id, hasAnnouncementDeepLink ? 'linked' : 'feed')}
                    aria-expanded={isCommentsOpen}
                    className={`flex min-h-11 items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08] ${isCommentsOpen ? 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]' : 'text-[var(--md-sys-color-on-surface-variant)]'}`}
                  >
                    <CommentIcon /> Comment
                  </button>
                </div>


              </article>
            );
          })}
        </div>
      ))}
      {isDiscussionPage && !activeAnnouncement && (
        <div className="mx-auto w-full max-w-[78rem] rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-6 py-14 text-center">
          <h1 className="text-lg font-bold text-[var(--md-sys-color-on-surface)]">{loading ? "Loading discussion…" : "Discussion unavailable"}</h1>
          <p className="mt-2 text-sm text-[var(--md-sys-color-on-surface-variant)]">{loading ? "Loading announcement…" : "This announcement is unavailable."}</p>
          <button type="button" onClick={returnFromDiscussion} className="mt-5 inline-flex min-h-10 items-center rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-primary)]">Back to announcements</button>
        </div>
      )}
      {activeAnnouncement && (
        <div
          onClick={(event) => { if (!isDiscussionPage && event.target === event.currentTarget) closeDiscussion(); }}
          data-state={discussionClosing ? "closing" : "opening"}
          className={isDiscussionPage ? "kyu-discussion-page flex min-h-[calc(100dvh-0.5rem)] w-full flex-col bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)]" : "kyu-modal-overlay kyu-announcement-overlay fixed inset-0 z-[1000] flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 sm:p-6"}
        >
          <section
            ref={dialogRef}
            style={{ viewTransitionName: isDiscussionPage ? 'kyu-announcement-post' : 'none' }}
            {...(!isDiscussionPage ? { role: "dialog", "aria-modal": true } : {})}
            aria-labelledby="announcement-comments-title"
            data-state={isDiscussionPage ? undefined : discussionClosing ? "closing" : "opening"}
            className={isDiscussionPage ? "kyu-discussion-panel relative mx-auto flex w-full flex-col" : "kyu-modal-panel kyu-announcement-panel relative flex h-[min(92dvh,56rem)] min-h-0 w-full max-w-4xl flex-col overflow-hidden rounded-t-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] shadow-[0_24px_80px_-20px_rgba(0,0,0,0.38),0_8px_24px_-12px_rgba(0,0,0,0.18)] sm:h-[min(88dvh,56rem)] sm:rounded-[var(--md-sys-shape-corner-extra-large)]"}
          >
            <header className="kyu-discussion-header flex shrink-0 items-center justify-between gap-3 border-b border-[var(--md-sys-color-outline-variant)] px-3 py-3 sm:px-4">
              <div className="min-w-0">
                <h2 id="announcement-comments-title" className="text-lg font-bold tracking-tight">Discussion</h2>
                <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">{Number(activeAnnouncement.commentCount ?? 0).toLocaleString()} comments</p>
              </div>
              {isDiscussionPage ? <button type="button" onClick={returnFromDiscussion} className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"><BackIcon /> Back to announcements</button> : <button data-dialog-close type="button" onClick={() => { closeDiscussion(); setReportTarget(null); }} aria-label="Close comments" className="flex size-10 shrink-0 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-on-surface)]/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"><CloseIcon /></button>}
            </header>

            <div className="kyu-discussion-post-summary kyu-discussion-context border-b border-[var(--md-sys-color-outline-variant)] px-3 py-4 sm:px-4 sm:py-5">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]"><AnnouncementIcon /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold">Kyu-R Team</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--md-sys-color-primary-container)] px-2 py-0.5 text-[0.625rem] font-semibold text-[var(--md-sys-color-on-primary-container)]"><VerifiedIcon /> Official</span>
                    {activeAnnouncement.isPinned && <Badge variant="warning">Pinned</Badge>}
                  </div>
                  <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]"><RelativeTime value={activeAnnouncement.createdAt} /> · {activeAnnouncement.audience === 'all' ? 'Everyone' : activeAnnouncement.audience === 'teachers' ? 'Teachers' : 'Students'}</p>
                </div>
              </div>
              {((activeAnnouncement.title ?? '').trim() || String(activeAnnouncement.body ?? '').replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/gi, ' ').trim()) && (
                <div className="kyu-social-post-copy mt-3 min-w-0 pl-0.5">
                  {(activeAnnouncement.title ?? '').trim() && <h3 className="break-words text-base font-bold leading-snug">{activeAnnouncement.title.trim()}</h3>}
                  {String(activeAnnouncement.body ?? '').replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/gi, ' ').trim() && <AnnouncementRichText html={activeAnnouncement.body} className={`${(activeAnnouncement.title ?? '').trim() ? 'mt-1' : ''} break-words text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]`} />}
                </div>
              )}
            </div>

            <div
              onScroll={!isDiscussionPage ? (event) => setShowDiscussionScrollTop(event.currentTarget.scrollTop > 360) : undefined}
              className={isDiscussionPage ? "kyu-discussion-body px-3 py-4 sm:px-4 sm:py-5" : "kyu-discussion-body kyu-scroll-container min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6"}
            >
              {activeAnnouncement.commentsDisabled ? (
                <div className="flex items-start gap-3 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-4 py-3">
                  <CommentIcon />
                  <div><p className="text-sm font-semibold">Comments are turned off</p><p className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">The announcement owner has disabled new comments and replies. Existing discussion remains available.</p></div>
                </div>
              ) : (
              <form onSubmit={(event) => submitComment(event, activeAnnouncement.id)} className="kyu-discussion-composer flex items-start gap-2.5">
                <Avatar name={currentUser?.displayName || currentUser?.email || 'You'} size="sm" className="mt-1" />
                <div className="min-w-0 flex-1">
                  <label htmlFor={`comment-${activeAnnouncement.id}`} className="sr-only">Write a comment</label>
                  <textarea id={`comment-${activeAnnouncement.id}`} value={commentDrafts[activeAnnouncement.id] ?? ''} onChange={(event) => setCommentDrafts((current) => ({ ...current, [activeAnnouncement.id]: event.target.value }))} onKeyDown={handleComposerKeyDown} maxLength={2000} rows={2} placeholder="Add to the discussion…" className="kyu-comment-composer-field w-full resize-y rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-4 py-3 text-sm leading-6 outline-none transition-[border-color,box-shadow,min-height] duration-300 placeholder:text-[var(--md-sys-color-on-surface-variant)] focus:border-[var(--md-sys-color-primary)] focus:ring-1 focus:ring-[var(--md-sys-color-primary)]" />
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">{(commentDrafts[activeAnnouncement.id] ?? '').length}/2,000</span>
                    <button type="submit" disabled={Boolean(commentSubmitting[activeAnnouncement.id]) || !(commentDrafts[activeAnnouncement.id] ?? '').trim()} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[var(--md-sys-color-primary)] px-4 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-transform hover:brightness-95 active:scale-[.98] disabled:opacity-50">{commentSubmitting[activeAnnouncement.id] ? 'Posting…' : 'Post comment'} <SendIcon /></button>
                  </div>
                </div>
              </form>
              )}

              {remoteCommentingCount > 0 && (
                <div className="kyu-comment-typing-indicator mt-3 flex min-h-7 items-center px-1" role="status" aria-live="polite">
                  <span className="kyu-comment-typing-shimmer text-xs font-semibold">
                    {remoteCommentingCount === 1
                      ? 'Someone is commenting'
                      : `${remoteCommentingCount} people are commenting`}
                  </span>
                  <span className="kyu-comment-typing-shimmer kyu-comment-typing-dots ml-0.5 text-xs font-semibold" aria-hidden="true">...</span>
                </div>
              )}

              <div className="kyu-comment-list mt-2 space-y-0">
                {commentLoading[activeAnnouncement.id] && activeComments.length === 0 ? (
                  <div className="space-y-3 py-2"><div className="h-16 animate-pulse rounded-2xl bg-[var(--md-sys-color-surface-container)]" /><div className="h-16 animate-pulse rounded-2xl bg-[var(--md-sys-color-surface-container)]" /></div>
                ) : activeComments.filter((comment) => !comment.parentCommentId).length === 0 ? (
                  <div className="rounded-[var(--md-sys-shape-corner-large)] border border-dashed border-[var(--md-sys-color-outline-variant)] px-4 py-10 text-center">
                    <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]"><CommentIcon /></div>
                    <p className="mt-2 text-sm font-semibold">No comments yet</p>
                    <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">Be the first to start the conversation.</p>
                  </div>
                ) : activeComments.filter((comment) => !comment.parentCommentId).map((comment, commentIndex) => {
                  const author = comment.author?.displayName || comment.author?.username || 'Kyu-R user';
                  const isReplyOpen = Boolean(replyOpen[comment.id]);
                  const renderReplies = (rootId) => {
                    const collectReplies = (parentId, parentComment) => activeComments
                      .filter((item) => item.parentCommentId === parentId)
                      .flatMap((reply) => [
                        { reply, replyingTo: parentComment },
                        ...collectReplies(reply.id, reply),
                      ]);

                    return collectReplies(rootId, comment).map(({ reply, replyingTo }, replyIndex) => {
                      const replyAuthor = reply.author?.displayName || reply.author?.username || 'Kyu-R user';
                      const replyTarget = replyingTo?.author?.username || replyingTo?.author?.displayName || 'deleted comment';
                      const replyTargetIsDeleted = Boolean(replyingTo?.isDeleted);
                      const replyTargetLabel = String(replyTarget).replace(/^@/, '');
                      const isNestedReplyOpen = Boolean(replyOpen[reply.id]);

                      return (
                        <div id={`announcement-comment-${reply.id}`} key={reply.id} style={{ animationDelay: `${Math.min(replyIndex, 7) * 34}ms` }} className={`kyu-comment-item-enter kyu-discussion-reply flex min-w-0 items-start gap-2.5 transition-[background-color,box-shadow] duration-300 ${highlightedCommentId === reply.id ? "bg-[var(--md-sys-color-primary-container)]/45 ring-2 ring-[var(--md-sys-color-primary)] ring-offset-2 ring-offset-[var(--md-sys-color-surface)]" : ""}`}>
                          {!reply.isDeleted && (reply.userId ? <Link href={`/players/${encodeURIComponent(reply.userId)}`} aria-label={`View ${replyAuthor} profile`} className="mt-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"><Avatar name={replyAuthor} userId={reply.userId} googlePhotoUrl={reply.author?.googlePhotoUrl} size="xs" /></Link> : <Avatar name={replyAuthor} userId={reply.userId} googlePhotoUrl={reply.author?.googlePhotoUrl} size="xs" className="mt-1" />)}
                          <div className="min-w-0 flex-1">
                            <div className={`kyu-discussion-message rounded-[1.1rem] rounded-tl-md px-3 py-2.5 ${reply.isDeleted ? 'bg-[var(--md-sys-color-surface-container-low)]' : 'bg-[var(--md-sys-color-surface-container)]'}`}>
                              {reply.isDeleted ? (
                                <p className="text-sm italic text-[var(--md-sys-color-on-surface-variant)]">This comment was deleted{activeComments.some((item) => item.parentCommentId === reply.id) ? '. Replies remain in this thread.' : ''}</p>
                              ) : (
                                <>
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">{reply.userId ? <Link href={`/players/${encodeURIComponent(reply.userId)}`} className="text-xs font-bold hover:text-[var(--md-sys-color-primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]" aria-label={`View ${replyAuthor} profile`}>{replyAuthor}</Link> : <span className="text-xs font-bold">{replyAuthor}</span>}<RelativeTime value={reply.createdAt} className="ml-2 text-[0.625rem] text-[var(--md-sys-color-on-surface-variant)]" /></div>
                                    {renderActions(reply)}
                                  </div>
                                  <p className="mt-1 text-[0.6875rem] font-medium text-[var(--md-sys-color-primary)]">{replyTargetIsDeleted ? 'Replying to a deleted comment' : `Replying to @${replyTargetLabel}`}</p>
                                  <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-5">{reply.body}</p>
                                </>
                              )}
                            </div>
                            {!reply.isDeleted && <div className="mt-1 flex flex-wrap items-center gap-3 pl-2">
                              {activeAnnouncement.commentsDisabled ? (
                                <button type="button" onClick={() => handleCommentHeart(activeAnnouncement.id, reply)} disabled={Boolean(commentHeartPending[reply.id])} aria-pressed={Boolean(reply.hasHearted)} aria-label={reply.hasHearted ? 'Unlike comment' : 'Like comment'} className={`inline-flex min-h-8 items-center gap-1 rounded-full px-2 text-xs font-semibold hover:bg-rose-500/10 disabled:opacity-50 ${reply.hasHearted ? 'text-rose-500' : 'text-[var(--md-sys-color-on-surface-variant)]'}`}><HeartIcon filled={reply.hasHearted} />{Number(reply.heartCount ?? 0) > 0 ? reply.heartCount : 'Like'}</button>
                              ) : (<>
                              <button type="button" onClick={() => setReplyOpen((current) => ({ ...current, [reply.id]: !current[reply.id] }))} aria-expanded={isNestedReplyOpen} className="text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:text-[var(--md-sys-color-primary)] active:text-[var(--md-sys-color-primary)] focus-visible:text-[var(--md-sys-color-primary)] focus-visible:outline-none">Reply</button>
                              <button type="button" onClick={() => handleCommentHeart(activeAnnouncement.id, reply)} disabled={Boolean(commentHeartPending[reply.id])} aria-pressed={Boolean(reply.hasHearted)} className={`inline-flex min-h-7 items-center gap-1 rounded-full px-2 text-xs font-semibold hover:bg-rose-500/10 disabled:opacity-50 ${reply.hasHearted ? 'text-rose-500' : 'text-[var(--md-sys-color-on-surface-variant)]'}`}><HeartIcon filled={reply.hasHearted} />{Number(reply.heartCount ?? 0) > 0 ? reply.heartCount : 'Like'}</button>
                              </>)}
                            </div>}
                            {!activeAnnouncement.commentsDisabled && !reply.isDeleted && (
                              <div className={`kyu-discussion-disclosure ${isNestedReplyOpen ? 'is-open' : ''}`} aria-hidden={!isNestedReplyOpen} inert={!isNestedReplyOpen ? '' : undefined}>
                                <div className="kyu-discussion-disclosure-inner">
                              <form onSubmit={(event) => submitComment(event, activeAnnouncement.id, reply.id)} className="kyu-reply-composer mt-2 flex items-start gap-2">
                                <Avatar name={currentUser?.displayName || 'You'} size="xs" className="mt-1" />
                                <div className="min-w-0 flex-1">
                                  <label htmlFor={`reply-${reply.id}`} className="sr-only">Reply to {replyAuthor}</label>
                                  <textarea id={`reply-${reply.id}`} value={replyDrafts[reply.id] ?? ''} onChange={(event) => setReplyDrafts((current) => ({ ...current, [reply.id]: event.target.value }))} onKeyDown={handleComposerKeyDown} maxLength={2000} rows={2} placeholder={`Reply to ${replyAuthor}…`} className="w-full resize-y rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-3 py-2.5 text-sm outline-none focus:border-[var(--md-sys-color-primary)] focus:ring-1 focus:ring-[var(--md-sys-color-primary)]" />
                                  <div className="mt-1 flex justify-end"><button type="submit" disabled={Boolean(replySubmitting[reply.id]) || !(replyDrafts[reply.id] ?? '').trim()} className="inline-flex min-h-9 items-center rounded-full bg-[var(--md-sys-color-primary)] px-3 text-xs font-semibold text-[var(--md-sys-color-on-primary)] disabled:opacity-50">{replySubmitting[reply.id] ? 'Sending…' : 'Post reply'}</button></div>
                                </div>
                              </form>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    });
                  };
                  const renderActions = (item) => {
                    const ownComment = item.userId === currentUser?.uid;
                    const mayDelete = ownComment || highestRole === 'Developer';
                    return (
                      <details className="relative shrink-0">
                        <summary aria-label="Comment options" className="flex size-8 cursor-pointer list-none items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-on-surface)]/[0.08] [&::-webkit-details-marker]:hidden"><MoreIcon /></summary>
                        <div className="absolute right-0 top-full z-20 mt-1 min-w-40 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] p-1 shadow-[var(--md-sys-elevation-level2)]">
                          {mayDelete && <button type="button" onClick={() => removeComment(activeAnnouncement.id, item)} className="flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm text-[var(--md-sys-color-error)] hover:bg-[var(--md-sys-color-error)]/[0.08]"><TrashIcon /> Delete comment</button>}
                          {!ownComment && <button type="button" onClick={() => { setReportTarget({ announcementId: activeAnnouncement.id, comment: item }); setReportReason(''); setReportDetails(''); }} className="flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-[var(--md-sys-color-on-surface)]/[0.08]"><FlagIcon /> Report comment</button>}
                        </div>
                      </details>
                    );
                  };
                  const threadReplies = renderReplies(comment.id);
                  return (
                    <article id={`announcement-comment-${comment.id}`} key={comment.id} style={{ animationDelay: `${Math.min(commentIndex, 7) * 42}ms` }} className={`kyu-comment-item-enter kyu-discussion-comment flex items-start gap-2.5 transition-[background-color,box-shadow] duration-300 ${highlightedCommentId === comment.id ? "bg-[var(--md-sys-color-primary-container)]/45 ring-2 ring-[var(--md-sys-color-primary)] ring-offset-2 ring-offset-[var(--md-sys-color-surface)]" : ""}`}>
                      {!comment.isDeleted && (comment.userId ? <Link href={`/players/${encodeURIComponent(comment.userId)}`} aria-label={`View ${author} profile`} className="mt-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"><Avatar name={author} userId={comment.userId} googlePhotoUrl={comment.author?.googlePhotoUrl} size="sm" /></Link> : <Avatar name={author} userId={comment.userId} googlePhotoUrl={comment.author?.googlePhotoUrl} size="sm" className="mt-1" />)}
                      <div className="min-w-0 flex-1">
                        <div className={`kyu-discussion-message rounded-[1.15rem] rounded-tl-md px-3.5 py-3 ${comment.isDeleted ? 'bg-[var(--md-sys-color-surface-container-low)]' : 'bg-[var(--md-sys-color-surface-container-high)]'}`}>
                          {comment.isDeleted ? (
                            <p className="text-sm italic text-[var(--md-sys-color-on-surface-variant)]">This comment was deleted{threadReplies.length > 0 ? '. Replies remain in this thread.' : ''}</p>
                          ) : (
                            <>
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  {comment.userId ? <Link href={`/players/${encodeURIComponent(comment.userId)}`} className="text-xs font-bold hover:text-[var(--md-sys-color-primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]" aria-label={`View ${author} profile`}>{author}</Link> : <span className="text-xs font-bold">{author}</span>}
                                  <RelativeTime value={comment.createdAt} className="ml-2 text-[0.625rem] text-[var(--md-sys-color-on-surface-variant)]" />
                                </div>
                                {renderActions(comment)}
                              </div>
                              <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">{comment.body}</p>
                            </>
                          )}
                        </div>
                        {!comment.isDeleted && (
                          <div className="mt-1 flex flex-wrap items-center gap-3 pl-2">
                            {activeAnnouncement.commentsDisabled ? (
                              <button type="button" onClick={() => handleCommentHeart(activeAnnouncement.id, comment)} disabled={Boolean(commentHeartPending[comment.id])} aria-pressed={Boolean(comment.hasHearted)} aria-label={comment.hasHearted ? 'Unlike comment' : 'Like comment'} className={`inline-flex min-h-8 items-center gap-1 rounded-full px-2 text-xs font-semibold transition-colors hover:bg-rose-500/10 disabled:opacity-50 ${comment.hasHearted ? 'text-rose-500' : 'text-[var(--md-sys-color-on-surface-variant)]'}`}><HeartIcon filled={comment.hasHearted} />{Number(comment.heartCount ?? 0) > 0 ? comment.heartCount : 'Like'}</button>
                            ) : (<>
                            <button type="button" onClick={() => setReplyOpen((current) => ({ ...current, [comment.id]: !current[comment.id] }))} aria-expanded={isReplyOpen} className="text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:text-[var(--md-sys-color-primary)] active:text-[var(--md-sys-color-primary)] focus-visible:text-[var(--md-sys-color-primary)] focus-visible:outline-none">Reply</button>
                            <button type="button" onClick={() => handleCommentHeart(activeAnnouncement.id, comment)} disabled={Boolean(commentHeartPending[comment.id])} aria-pressed={Boolean(comment.hasHearted)} className={`inline-flex min-h-8 items-center gap-1 rounded-full px-2 text-xs font-semibold transition-colors hover:bg-rose-500/10 disabled:opacity-50 ${comment.hasHearted ? 'text-rose-500' : 'text-[var(--md-sys-color-on-surface-variant)]'}`}><HeartIcon filled={comment.hasHearted} />{Number(comment.heartCount ?? 0) > 0 ? comment.heartCount : 'Like'}</button>
                            </>)}
                            {comment.authorHasHearted && <span className="text-[0.625rem] font-semibold text-rose-500">Liked by the author</span>}
                          </div>
                        )}

                        {!activeAnnouncement.commentsDisabled && !comment.isDeleted && (
                          <div className={`kyu-discussion-disclosure ${isReplyOpen ? 'is-open' : ''}`} aria-hidden={!isReplyOpen} inert={!isReplyOpen ? '' : undefined}>
                            <div className="kyu-discussion-disclosure-inner">
                          <form onSubmit={(event) => submitComment(event, activeAnnouncement.id, comment.id)} className="kyu-reply-composer mt-3 flex items-start gap-2">
                            <Avatar name={currentUser?.displayName || 'You'} size="xs" className="mt-1" />
                            <div className="min-w-0 flex-1">
                              <label htmlFor={`reply-${comment.id}`} className="sr-only">Write a reply</label>
                              <textarea id={`reply-${comment.id}`} value={replyDrafts[comment.id] ?? ''} onChange={(event) => setReplyDrafts((current) => ({ ...current, [comment.id]: event.target.value }))} onKeyDown={handleComposerKeyDown} maxLength={2000} rows={2} placeholder={`Reply to ${author}…`} className="w-full resize-y rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-3 py-2.5 text-sm outline-none focus:border-[var(--md-sys-color-primary)] focus:ring-1 focus:ring-[var(--md-sys-color-primary)]" />
                              <div className="mt-1 flex justify-end"><button type="submit" disabled={Boolean(replySubmitting[comment.id]) || !(replyDrafts[comment.id] ?? '').trim()} className="inline-flex min-h-9 items-center rounded-full bg-[var(--md-sys-color-primary)] px-3 text-xs font-semibold text-[var(--md-sys-color-on-primary)] disabled:opacity-50">{replySubmitting[comment.id] ? 'Sending…' : 'Post reply'}</button></div>
                            </div>
                          </form>
                            </div>
                          </div>
                        )}

                        {threadReplies.length > 0 && (
                          <div className="kyu-discussion-thread mt-3 ml-3 min-w-0 space-y-0 border-l-2 border-[var(--md-sys-color-outline-variant)] pl-3 sm:ml-4 sm:pl-4">
                            {threadReplies}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
              {commentPages[activeAnnouncement.id]?.hasMore && (
                <div className="flex justify-center pt-4">
                  <button type="button" onClick={() => loadMoreComments(activeAnnouncement.id)} disabled={Boolean(commentLoading[activeAnnouncement.id])} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--md-sys-color-outline-variant)] px-4 text-sm font-semibold text-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-primary)]/[0.08] disabled:opacity-50">{commentLoading[activeAnnouncement.id] ? 'Loading…' : 'Load more comments'}</button>
                </div>
              )}
            </div>

            <Modal
              open={Boolean(reportTarget)}
              onClose={() => setReportTarget(null)}
              title="Report comment"
              description="Choose the reason that best describes the issue. Reports are reviewed by the moderation team."
              size="md"
              dismissable={false}
              hideCloseButton
            >
              <div className="mt-1">
                <Selection label="Report reason" options={reportReasons} value={reportReason} onChange={setReportReason} placeholder="Select a reason" searchable={false} clearable={false} />
              </div>
              <label htmlFor="report-comment-details" className="mt-4 block text-sm font-medium">Additional details <span className="font-normal text-[var(--md-sys-color-on-surface-variant)]">(optional)</span></label>
              <textarea id="report-comment-details" value={reportDetails} onChange={(event) => setReportDetails(event.target.value)} maxLength={350} rows={3} placeholder="Add context for the moderator…" className="mt-1.5 w-full resize-y rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3 py-2.5 text-sm outline-none focus:border-[var(--md-sys-color-primary)] focus:ring-1 focus:ring-[var(--md-sys-color-primary)]" />
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setReportTarget(null)} disabled={reportSubmitting} className="min-h-10 rounded-full px-4 text-sm font-semibold text-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-primary)]/[0.08] disabled:opacity-50">Cancel</button>
                <button type="button" onClick={submitCommentReport} disabled={!reportReason || reportSubmitting} className="min-h-10 rounded-full bg-[var(--md-sys-color-primary)] px-4 text-sm font-semibold text-[var(--md-sys-color-on-primary)] disabled:opacity-50">{reportSubmitting ? 'Submitting…' : 'Submit report'}</button>
              </div>
            </Modal>
          </section>
        </div>
      )}
      {activeAnnouncement && !reportTarget && (
        <button
          type="button"
          onClick={() => {
            const scrollArea = isDiscussionPage
              ? discussionScrollRef.current
              : dialogRef.current?.querySelector('.kyu-discussion-body');
            scrollArea?.scrollTo({
              top: 0,
              behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            });
          }}
          aria-label="Scroll to top"
          title="Back to top"
          aria-hidden={!showDiscussionScrollTop}
          tabIndex={showDiscussionScrollTop ? 0 : -1}
          disabled={!showDiscussionScrollTop}
          className={`kyu-discussion-top-button fixed bottom-5 left-1/2 ${isDiscussionPage ? 'z-[60]' : 'z-[1010]'} flex size-11 -translate-x-1/2 items-center justify-center rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-primary)] shadow-[var(--md-sys-elevation-level3)] transition-[opacity,transform,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none hover:bg-[var(--md-sys-color-secondary-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] ${showDiscussionScrollTop ? "translate-y-0 scale-100 opacity-100 pointer-events-auto" : "translate-y-4 scale-90 opacity-0 pointer-events-none"}`}
        >
          <UpIcon />
        </button>
      )}
    </div>
  );
}

AnnouncementsPage.layout = 'main';

function UpIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden="true"><path d="m18 15-6-6-6 6" /></svg>; }
function BackIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true"><path d="m15 18-6-6 6-6M9 12h12" /></svg>; }
function CloseIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>; }
function MoreIcon() { return <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden="true"><circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" /></svg>; }
function TrashIcon() { return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true"><path d="M3 5h14M8 5V3h4v2m3 0-.7 12H5.7L5 5m3 3v6m4-6v6" /></svg>; }
function FlagIcon() { return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true"><path d="M4 18V3m0 1c5-3 7 3 12 0v9c-5 3-7-3-12 0" /></svg>; }
function LoadingIcon() { return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="size-4 animate-spin" aria-hidden="true"><circle cx="10" cy="10" r="7" opacity=".25" /><path d="M17 10a7 7 0 0 0-7-7" strokeLinecap="round" /></svg>; }
function AnnouncementIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="M4 11V7a2 2 0 0 1 2-2h3l8-3v20l-8-3H6a2 2 0 0 1-2-2v-3" /><path d="M9 19v2a2 2 0 0 0 2 2h1M18 9a3 3 0 0 1 0 6" /></svg>;
}
function HeartIcon({ filled }) {
  return <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" className={`kyu-instagram-heart h-[1.25rem] w-[1.25rem] ${filled ? 'is-liked' : ''}`} aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" /></svg>;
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
