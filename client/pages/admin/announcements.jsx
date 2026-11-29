import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PageHeader from '../../components/layout/PageHeader';
import Badge from '../../components/ui/Badge';
import { AnnouncementRichText, AnnouncementRichTextEditor } from '../../components/announcements/AnnouncementRichText';
import { useUiStore } from '../../store';
import {
  createAnnouncement,
  deleteAnnouncement,
  getAllAnnouncements,
  updateAnnouncement,
} from '../../services/announcement.service';

const EMPTY_FORM = {
  title: '',
  body: '',
  audience: 'all',
  status: 'draft',
  isPinned: false,
  expiresAt: '',
};

function formatDate(value) {
  if (!value) return 'No expiry';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

function toLocalDateTimeInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function getLocalDateTimeMinimum() {
  const date = new Date(Date.now() + 60000);
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyItemIds, setBusyItemIds] = useState(() => new Set());
  const busyItemIdsRef = useRef(new Set());
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const { toast } = useUiStore();

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await getAllAnnouncements());
    } catch (error) {
      toast.error(error?.message || 'Could not load announcements.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { loadItems(); }, [loadItems]);

  const filteredItems = useMemo(
    () => filter === 'all' ? items : items.filter((item) => item.status === filter),
    [filter, items]
  );

  function setField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function startEditing(item) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      body: item.body,
      audience: item.audience,
      status: item.status,
      isPinned: item.isPinned,
      expiresAt: toLocalDateTimeInput(item.expiresAt),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);

    const payload = {
      title: form.title.trim(),
      body: form.body.trim(),
      audience: form.audience,
      status: form.status,
      isPinned: form.isPinned,
      expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
    };

    try {
      if (editingId) {
        await updateAnnouncement(editingId, payload);
        toast.success('Announcement updated.');
      } else {
        await createAnnouncement(payload);
        toast.success(payload.status === 'published' ? 'Announcement published.' : 'Draft saved.');
      }
      resetForm();
      await loadItems();
    } catch (error) {
      toast.error(error?.message || 'Could not save announcement.');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(item, status) {
    if (busyItemIdsRef.current.has(item.id)) return;
    busyItemIdsRef.current.add(item.id);
    setBusyItemIds(new Set(busyItemIdsRef.current));
    try {
      const updated = await updateAnnouncement(item.id, { status });
      if (!updated?.id || updated.id !== item.id) {
        throw new Error('The server did not return the updated announcement.');
      }
      setItems((current) => current.map((entry) => entry.id === item.id ? updated : entry));
      toast.success(status === 'published' ? 'Announcement published.' : status === 'archived' ? 'Announcement archived.' : 'Announcement moved to drafts.');
    } catch (error) {
      toast.error(error?.message || 'Could not update announcement.');
    } finally {
      busyItemIdsRef.current.delete(item.id);
      setBusyItemIds(new Set(busyItemIdsRef.current));
    }
  }

  async function handleDelete(item) {
    if (busyItemIdsRef.current.has(item.id)) return;
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    busyItemIdsRef.current.add(item.id);
    setBusyItemIds(new Set(busyItemIdsRef.current));
    try {
      await deleteAnnouncement(item.id);
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editingId === item.id) resetForm();
      toast.success('Announcement deleted.');
    } catch (error) {
      toast.error(error?.message || 'Could not delete announcement.');
    } finally {
      busyItemIdsRef.current.delete(item.id);
      setBusyItemIds(new Set(busyItemIdsRef.current));
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Announcements" description="Create and manage updates shown to students and teachers." />

      <form onSubmit={handleSubmit} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[var(--color-text)]">{editingId ? 'Edit announcement' : 'Create announcement'}</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Choose who should see this update and when it goes live.</p>
          </div>
          {editingId && <Badge variant="info">Editing</Badge>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-sm font-semibold text-[var(--color-text)]">Title</span>
            <input required minLength={3} maxLength={120} value={form.title} onChange={(event) => setField('title', event.target.value)} placeholder="e.g. Scheduled maintenance this weekend" className="min-h-12 w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3.5 text-sm text-[var(--color-text)] outline-none transition-colors placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-brand)] focus:ring-2 focus:ring-[var(--color-brand)]/15" />
          </label>

          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-semibold text-[var(--color-text)]">Message</span>
            <AnnouncementRichTextEditor value={form.body} onChange={(value) => setField('body', value)} />
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-[var(--color-text)]">Audience</span>
            <select value={form.audience} onChange={(event) => setField('audience', event.target.value)} className="min-h-12 w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none transition-colors focus:border-[var(--color-brand)] focus:ring-2 focus:ring-[var(--color-brand)]/15">
              <option value="all">Everyone</option>
              <option value="students">Students only</option>
              <option value="teachers">Teachers only</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-[var(--color-text)]">Status</span>
            <select value={form.status} onChange={(event) => setField('status', event.target.value)} className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-brand)] focus:ring-2 focus:ring-[var(--color-brand)]/15">
              <option value="draft">Save as draft</option>
              <option value="published">Publish now</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-[var(--color-text)]">Expiry date <span className="font-normal text-[var(--color-text-subtle)]">(optional)</span></span>
            <input type="datetime-local" value={form.expiresAt} onChange={(event) => setField('expiresAt', event.target.value)} min={getLocalDateTimeMinimum()} className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-brand)] focus:ring-2 focus:ring-[var(--color-brand)]/15" />
          </label>

          <label className="flex min-h-11 items-center gap-3 self-end rounded-xl border border-[var(--color-border)] px-3">
            <input type="checkbox" checked={form.isPinned} onChange={(event) => setField('isPinned', event.target.checked)} className="h-4 w-4 accent-[var(--color-brand)]" />
            <span className="text-sm font-medium text-[var(--color-text)]">Pin this announcement</span>
          </label>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {editingId && <button type="button" onClick={resetForm} className="min-h-11 rounded-full border border-[var(--color-border)] px-5 text-sm font-semibold text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]/30">Cancel edit</button>}
          <button type="submit" disabled={saving || !form.title.trim() || !form.body.trim()} className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--color-brand)] px-5 text-sm font-semibold text-white transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">{saving ? 'Saving…' : editingId ? 'Save changes' : form.status === 'published' ? 'Publish announcement' : 'Save draft'}</button>
        </div>
      </form>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--color-text)]">All announcements</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">{items.length} total</p>
          </div>
          <div className="flex flex-wrap gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] p-1">
            {['all', 'published', 'draft', 'archived'].map((status) => (
              <button key={status} type="button" onClick={() => setFilter(status)} className={`min-h-9 rounded-full px-3.5 text-xs font-semibold capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]/30 ${filter === status ? 'bg-[var(--color-brand)] text-white' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'}`}>{status}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="h-32 animate-pulse rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)]" />
        ) : filteredItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg)] px-6 py-12 text-center text-sm text-[var(--color-text-muted)]">No announcements in this view yet.</div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <article key={item.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={item.status === 'published' ? 'success' : item.status === 'draft' ? 'warning' : 'default'}>{item.status}</Badge>
                      <Badge variant="info">{item.audience === 'all' ? 'Everyone' : item.audience === 'teachers' ? 'Teachers' : 'Students'}</Badge>
                      {item.isPinned && <Badge variant="warning">Pinned</Badge>}
                    </div>
                    <h3 className="mt-2 break-words text-base font-semibold tracking-tight text-[var(--color-text)]">{item.title}</h3>
                    <AnnouncementRichText html={item.body} className="mt-1 line-clamp-3 break-words text-sm leading-6 text-[var(--color-text-muted)]" />
                    <p className="mt-3 text-xs text-[var(--color-text-subtle)]">Created {formatDate(item.createdAt)} · {item.expiresAt ? `Expires ${formatDate(item.expiresAt)}` : 'No expiry'}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                    <button type="button" disabled={busyItemIds.has(item.id)} onClick={() => startEditing(item)} className="min-h-9 rounded-full border border-[var(--color-border)] px-4 text-xs font-semibold text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]/30">Edit</button>
                    {item.status !== 'published' && <button type="button" disabled={busyItemIds.has(item.id)} onClick={() => handleStatusChange(item, 'published')} className="min-h-9 rounded-full bg-[var(--color-brand)] px-4 text-xs font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]/40">Publish</button>}
                    {item.status === 'published' && <button type="button" disabled={busyItemIds.has(item.id)} onClick={() => handleStatusChange(item, 'archived')} className="min-h-9 rounded-full border border-[var(--color-border)] px-4 text-xs font-semibold text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]/30">Archive</button>}
                    {item.status === 'archived' && <button type="button" disabled={busyItemIds.has(item.id)} onClick={() => handleStatusChange(item, 'draft')} className="min-h-9 rounded-lg border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-muted)]">Restore</button>}
                    <button type="button" disabled={busyItemIds.has(item.id)} onClick={() => handleDelete(item)} className="min-h-9 rounded-full border border-red-500/25 px-4 text-xs font-semibold text-red-600 transition-colors hover:bg-red-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30 dark:text-red-400">Delete</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

AdminAnnouncementsPage.layout = 'admin';
