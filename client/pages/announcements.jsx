import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../components/layout/PageHeader';
import Badge from '../components/ui/Badge';
import { getAnnouncements } from '../services/announcement.service';
import { useUiStore } from '../store';

function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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
          {announcements.map((announcement) => (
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
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

AnnouncementsPage.layout = 'main';

function AnnouncementIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="M4 11V7a2 2 0 0 1 2-2h3l8-3v20l-8-3H6a2 2 0 0 1-2-2v-3" /><path d="M9 19v2a2 2 0 0 0 2 2h1M18 9a3 3 0 0 1 0 6" /></svg>;
}

function RefreshIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4" aria-hidden="true"><path d="M16.5 7.5A6.5 6.5 0 0 0 5 5L3.5 6.5M3.5 6.5V3.5m0 3h3M3.5 12.5A6.5 6.5 0 0 0 15 15l1.5-1.5m0 0v3m0-3h-3" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
