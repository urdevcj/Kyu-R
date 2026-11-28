import { useCallback, useEffect, useRef, useState } from 'react';
import PageHeader from '../components/layout/PageHeader';
import Badge from '../components/ui/Badge';
import {
  addAnnouncementComment,
  getAnnouncementComments,
  getAnnouncements,
  toggleAnnouncementHeart,
} from '../services/announcement.service';
import { useUiStore } from '../store';

function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function AnimatedNumber({ value }) {
  const [displayValue, setDisplayValue] = useState(value);
  const previousValue = useRef(value);

  useEffect(() => {
    const from = previousValue.current;
    const to = Number(value) || 0;
    previousValue.current = to;

    if (from === to) {
      setDisplayValue(to);
      return undefined;
    }

    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (media?.matches) {
      setDisplayValue(to);
      return undefined;
    }

    let frame;
    let start;

    const animate = (timestamp) => {
      if (start === undefined) start = timestamp;
      const progress = Math.min((timestamp - start) / 360, 1);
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
  const [commentDrafts, setCommentDrafts] = useState({});
  const [commentLoading, setCommentLoading] = useState({});
  const [commentSubmitting, setCommentSubmitting] = useState({});
  const [heartPending, setHeartPending] = useState({});
  const heartLocks = useRef(new Set());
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

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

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
    if (loadedComments[announcementId] || commentLoading[announcementId]) return;

    setCommentLoading((current) => ({ ...current, [announcementId]: true }));
    try {
      const comments = await getAnnouncementComments(announcementId);
      setCommentsByAnnouncement((current) => ({\n        ...current,\n        [announcementId]: [...comments, ...(current[announcementId] ?? []).filter((item) => !comments.some((loaded) => loaded.id === item.id))],\n      }));
      setLoadedComments((current) => ({ ...current, [announcementId]: true }));
    } catch (requestError) {
      toast.error(requestError?.message || 'Could not load comments.');
    } finally {
      setCommentLoading((current) => ({ ...current, [announcementId]: false }));
    }
  };

  const submitComment = async (event, announcementId) => {
    event.preventDefault();
    const body = (commentDrafts[announcementId] ?? '').trim();
    if (!body || commentSubmitting[announcementId]) return;

    setCommentSubmitting((current) => ({ ...current, [announcementId]: true }));
    try {
      const comment = await addAnnouncementComment(announcementId, body);
      setCommentsByAnnouncement((current) => ({
        ...current,
        [announcementId]: [...(current[announcementId] ?? []), comment],
      }));
      setLoadedComments((current) => ({ ...current, [announcementId]: true }));
      setAnnouncements((current) => current.map((item) => item.id === announcementId ? {
        ...item,
        commentCount: Number(item.commentCount ?? 0) + 1,
      } : item));
      setCommentDrafts((current) => ({ ...current, [announcementId]: '' }));
    } catch (requestError) {
      toast.error(requestError?.message || 'Could not post your comment.');
    } finally {
      setCommentSubmitting((current) => ({ ...current, [announcementId]: false }));
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <PageHeader
        title="Announcements"
        description="Important updates and notices from the Kyu-R team."
        actions={
          <button
            type="button"
            onClick={loadAnnouncements}
            disabled={loading}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-4 text-sm font-semibold text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-muted)] disabled:opacity-50"
          >
            <RefreshIcon />
            Refresh
          </button>
        }
      />

      {loading ? (
        <div className="space-y-3" aria-label="Loading announcements">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-36 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)]" />
          ))}
        </div>
      ) : error && announcements.length === 0 ? (
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-8 text-center">
          <p className="font-semibold text-[var(--color-text)]">Announcements are unavailable</p>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">{error}</p>
          <button onClick={loadAnnouncements} className="mt-4 rounded-xl bg-[var(--color-brand)] px-4 py-2 text-sm font-semibold text-white">Try again</button>
        </div>
      ) : announcements.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-brand-light)] text-[var(--color-brand)]">
            <AnnouncementIcon />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[var(--color-text)]">You're all caught up</h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">New announcements will appear here when they're published.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((announcement) => {
            const isCommentsOpen = expandedComments === announcement.id;
            const comments = commentsByAnnouncement[announcement.id] ?? [];

            return (
              <article key={announcement.id} className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] shadow-[var(--shadow-card)]">
                <div className="flex gap-3 p-4 sm:p-6">
                  <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-light)] text-[var(--color-brand)] sm:flex">
                    <AnnouncementIcon />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {announcement.isPinned && <Badge variant="warning">Pinned</Badge>}
                      <Badge variant="info">{announcement.audience === 'all' ? 'Everyone' : announcement.audience === 'teachers' ? 'Teachers' : 'Students'}</Badge>
                    </div>
                    <h2 className="mt-3 break-words font-display text-lg font-bold text-[var(--color-text)] sm:text-xl">{announcement.title}</h2>
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-[var(--color-text-muted)]">{announcement.body}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-subtle)]">
                      <span>Published {formatDate(announcement.publishedAt)}</span>
                      {announcement.expiresAt && <span>• Expires {formatDate(announcement.expiresAt)}</span>}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-3">
                      <button
                        type="button"
                        onClick={() => handleHeart(announcement)}
                        disabled={Boolean(heartPending[announcement.id])}
                        aria-pressed={Boolean(announcement.hasHearted)}
                        aria-label={announcement.hasHearted ? 'Remove heart' : 'Heart announcement'}
                        className={`group inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition-all duration-200 hover:bg-rose-500/10 active:scale-95 disabled:cursor-wait disabled:opacity-70 ${announcement.hasHearted ? 'text-rose-500' : 'text-[var(--color-text-muted)] hover:text-rose-500'}`}
                      >
                        <HeartIcon filled={announcement.hasHearted} />
                        <AnimatedNumber value={announcement.heartCount ?? 0} />
                        <span>{announcement.hasHearted ? 'Hearted' : 'Heart'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleComments(announcement.id)}
                        aria-expanded={isCommentsOpen}
                        className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-[var(--color-text-muted)] transition-all duration-200 hover:bg-[var(--color-brand-light)] hover:text-[var(--color-brand)] active:scale-95 ${isCommentsOpen ? 'bg-[var(--color-brand-light)] text-[var(--color-brand)]' : ''}`}
                      >
                        <CommentIcon />
                        <AnimatedNumber value={announcement.commentCount ?? 0} />
                        <span>Comments</span>
                      </button>
                    </div>

                    {isCommentsOpen && (
                      <section className="mt-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 sm:p-4" aria-label={`Comments for ${announcement.title}`}>
                        <form onSubmit={(event) => submitComment(event, announcement.id)} className="flex flex-col gap-2">
                          <label htmlFor={`comment-${announcement.id}`} className="text-sm font-semibold text-[var(--color-text)]">Join the conversation</label>
                          <textarea
                            id={`comment-${announcement.id}`}
                            value={commentDrafts[announcement.id] ?? ''}
                            onChange={(event) => setCommentDrafts((current) => ({ ...current, [announcement.id]: event.target.value }))}
                            maxLength={2000}
                            rows={2}
                            placeholder="Write a comment..."
                            className="w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-3 py-2.5 text-sm leading-6 text-[var(--color-text)] outline-none transition focus:border-[var(--color-brand)] focus:ring-2 focus:ring-[var(--color-brand)]/15"
                          />
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-xs text-[var(--color-text-subtle)]">{(commentDrafts[announcement.id] ?? '').length.toLocaleString()} / 2,000</span>
                            <button
                              type="submit"
                              disabled={Boolean(commentSubmitting[announcement.id]) || !(commentDrafts[announcement.id] ?? '').trim()}
                              className="inline-flex min-h-9 items-center justify-center rounded-xl bg-[var(--color-brand)] px-4 text-xs font-semibold text-white transition-all hover:-translate-y-0.5 hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {commentSubmitting[announcement.id] ? 'Posting…' : 'Post comment'}
                            </button>
                          </div>
                        </form>

                        <div className="mt-4 space-y-3 border-t border-[var(--color-border)] pt-3">
                          {commentLoading[announcement.id] ? (
                            <div className="space-y-2">
                              <div className="h-12 animate-pulse rounded-xl bg-[var(--color-bg-muted)]" />
                              <div className="h-12 animate-pulse rounded-xl bg-[var(--color-bg-muted)]" />
                            </div>
                          ) : comments.length === 0 ? (
                            <p className="py-3 text-center text-sm text-[var(--color-text-subtle)]">No comments yet. Be the first to comment.</p>
                          ) : comments.map((comment) => (
                            <div key={comment.id} className="flex gap-3">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-light)] text-xs font-bold text-[var(--color-brand)]">
                                {(comment.author?.displayName || comment.author?.username || 'U').slice(0, 1).toUpperCase()}
                              </div>
                              <div className="min-w-0 flex-1 rounded-xl bg-[var(--color-bg-subtle)] px-3 py-2">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                  <span className="text-xs font-bold text-[var(--color-text)]">{comment.author?.displayName || comment.author?.username || 'Kyu-R user'}</span>
                                  <time className="text-[11px] text-[var(--color-text-subtle)]">{formatDate(comment.createdAt)}</time>
                                </div>
                                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-[var(--color-text-muted)]">{comment.body}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                </div>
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
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="M4 11V7a2 2 0 0 1 2-2h3l8-3v20l-8-3H6a2 2 0 0 1-2-2v-3" /><path d="M9 19v2a2 2 0 0 0 2 2h1M18 9a3 3 0 0 1 0 6" /></svg>;
}

function HeartIcon({ filled }) {
  return <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`h-[18px] w-[18px] transition-transform duration-200 ${filled ? 'scale-110' : 'group-hover:scale-110'}`} aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></svg>;
}

function CommentIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" /></svg>;
}

function RefreshIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4" aria-hidden="true"><path d="M16.5 7.5A6.5 6.5 0 0 0 5 5L3.5 6.5M3.5 6.5V3.5m0 3h3M3.5 12.5A6.5 6.5 0 0 0 15 15l1.5-1.5m0 0v3m0-3h-3" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
