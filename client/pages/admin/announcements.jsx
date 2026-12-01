import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PageHeader from '../../components/layout/PageHeader';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Selection from '../../components/ui/Selection';
import Checkbox from '../../components/ui/Checkbox';
import DateTimePicker from '../../components/ui/DateTimePicker';
import { useModal } from '../../hooks/useModal';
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
  commentsDisabled: false,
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
  const { openModal, closeModal } = useModal();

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
      commentsDisabled: Boolean(item.commentsDisabled),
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
      commentsDisabled: form.commentsDisabled,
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
    openModal("confirm", {
      title: "Delete announcement",
      description: `Delete "${item.title}"? This cannot be undone.`,
      confirmLabel: "Delete",
      confirmVariant: "destructive",
      onConfirm: async () => {
        await performDelete(item);
      },
    });
  }

  async function performDelete(item) {
    if (busyItemIdsRef.current.has(item.id)) return;
    busyItemIdsRef.current.add(item.id);
    setBusyItemIds(new Set(busyItemIdsRef.current));
    try {
      await deleteAnnouncement(item.id);
      closeModal();
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editingId === item.id) resetForm();
      toast.success('Announcement deleted.');
    } catch (error) {
      closeModal();
      toast.error(error?.message || 'Could not delete announcement.');
    } finally {
      busyItemIdsRef.current.delete(item.id);
      setBusyItemIds(new Set(busyItemIdsRef.current));
    }
  }

  return (
    <div className="admin-page kyu-admin-announcements-motion mx-auto w-full max-w-6xl space-y-[clamp(1.25rem,3vw,2rem)]">
      <PageHeader title="Announcements" description="Create and manage updates shown to students and teachers." />

      <form onSubmit={handleSubmit} className="kyu-admin-announcement-form min-w-0 rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-[clamp(1rem,2.5vw,1.75rem)] shadow-[var(--md-sys-elevation-level1)]">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">{editingId ? 'Edit announcement' : 'Create announcement'}</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Choose who should see this update and when it goes live.</p>
          </div>
          {editingId && <Badge variant="info">Editing</Badge>}
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          <div className="min-w-0 md:col-span-2 xl:col-span-5">
            <Input id="announcement-title" label="Title" required minLength={3} maxLength={120} value={form.title} onChange={(event) => setField('title', event.target.value)} placeholder="e.g. Scheduled maintenance this weekend" fullWidth />
          </div>

          <div className="min-w-0 md:col-span-2 xl:col-span-5">
            <span className="mb-2 block text-sm font-medium text-[var(--md-sys-color-on-surface)]">Message</span>
            <AnnouncementRichTextEditor value={form.body} onChange={(value) => setField('body', value)} />
          </div>

          <Selection label="Audience" value={form.audience} onChange={(value) => setField('audience', value)} searchable={false} clearable={false} options={[{ value: 'all', label: 'Everyone' }, { value: 'students', label: 'Students only' }, { value: 'teachers', label: 'Teachers only' }]} />

          <Selection label="Status" value={form.status} onChange={(value) => setField('status', value)} searchable={false} clearable={false} options={[{ value: 'draft', label: 'Save as draft' }, { value: 'published', label: 'Publish now' }]} />

          <div className="min-w-0 xl:col-span-2">
            <DateTimePicker id="announcement-expiry" label="Expiry date (optional)" mode="datetime" value={form.expiresAt} onChange={(value) => setField('expiresAt', value)} min={getLocalDateTimeMinimum()} hint="Uses your local date and time." />
          </div>

          <div className="flex min-h-12 min-w-0 items-center rounded-[var(--md-sys-shape-corner-medium)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-3 md:self-end">
            <Checkbox label="Pin this announcement" checked={form.isPinned} onChange={(event) => setField('isPinned', event.target.checked)} />
          </div>
          <div className="flex min-h-12 min-w-0 items-center rounded-[var(--md-sys-shape-corner-medium)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-3 md:self-end">
            <Checkbox label="Disable comments" checked={form.commentsDisabled} onChange={(event) => setField('commentsDisabled', event.target.checked)} />
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 border-t border-[var(--md-sys-color-outline-variant)] pt-4 sm:flex-row sm:justify-end">
          {editingId && <Button type="button" variant="ghost" size="md" className="w-full sm:w-fit" onClick={resetForm}>Cancel edit</Button>}
          <Button type="submit" size="md" className="w-full sm:w-fit" loading={saving} disabled={saving || !form.title.trim() || !form.body.trim()}>{editingId ? 'Save changes' : form.status === 'published' ? 'Publish announcement' : 'Save draft'}</Button>
        </div>
      </form>

      <section className="kyu-admin-announcement-list min-w-0 space-y-4">
        <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">All announcements</h2>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">{items.length} announcements in total</p>
          </div>
          <div className="kyu-admin-announcement-filters flex max-w-full flex-wrap gap-1 rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] p-1" role="group" aria-label="Filter announcements by status">
            {['all', 'published', 'draft', 'archived'].map((status) => (
              <button key={status} type="button" onClick={() => setFilter(status)} aria-pressed={filter === status} className={`min-h-11 rounded-full px-3.5 text-xs font-semibold capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]/30 ${filter === status ? 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]' : 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-on-surface)]/[0.08]'}`}>{status}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="h-32 animate-pulse rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)]" />
        ) : filteredItems.length === 0 ? (
          <div className="kyu-admin-announcement-empty rounded-[var(--md-sys-shape-corner-large)] border border-dashed border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-low)] px-6 py-12 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">No announcements in this view yet.</div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item, index) => (
              <article key={`${filter}:${item.id}`} style={{ animationDelay: `${Math.min(index, 7) * 42}ms` }} className="kyu-admin-announcement-item min-w-0 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 shadow-[var(--md-sys-elevation-level1)] transition-shadow hover:shadow-[var(--md-sys-elevation-level2)] sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={item.status === 'published' ? 'success' : item.status === 'draft' ? 'warning' : 'default'}>{item.status}</Badge>
                      <Badge variant="info">{item.audience === 'all' ? 'Everyone' : item.audience === 'teachers' ? 'Teachers' : 'Students'}</Badge>
                      {item.isPinned && <Badge variant="warning">Pinned</Badge>}
                      {item.commentsDisabled && <Badge variant="warning">Comments disabled</Badge>}
                    </div>
                    <h3 className="mt-2 break-words text-base font-semibold tracking-tight text-[var(--color-text)]">{item.title}</h3>
                    <AnnouncementRichText html={item.body} className="mt-1 line-clamp-3 break-words text-sm leading-6 text-[var(--color-text-muted)]" />
                    <p className="mt-3 text-xs text-[var(--color-text-subtle)]">Created {formatDate(item.createdAt)} · {item.expiresAt ? `Expires ${formatDate(item.expiresAt)}` : 'No expiry'}</p>
                  </div>
                  <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:shrink-0 sm:justify-end">
                    <Button type="button" variant="secondary" size="md" className="min-w-0 sm:flex-none" disabled={busyItemIds.has(item.id)} onClick={() => startEditing(item)}>Edit</Button>
                    {item.status !== 'published' && <Button type="button" size="md" className="min-w-0 flex-1 sm:flex-none" disabled={busyItemIds.has(item.id)} onClick={() => handleStatusChange(item, 'published')}>Publish</Button>}
                    {item.status === 'published' && <Button type="button" variant="secondary" size="md" className="min-w-0 flex-1 sm:flex-none" disabled={busyItemIds.has(item.id)} onClick={() => handleStatusChange(item, 'archived')}>Archive</Button>}
                    {item.status === 'archived' && <Button type="button" variant="secondary" size="md" className="min-w-0 flex-1 sm:flex-none" disabled={busyItemIds.has(item.id)} onClick={() => handleStatusChange(item, 'draft')}>Restore</Button>}
                    <Button type="button" variant="destructive-ghost" size="md" className="min-w-0 flex-1 sm:flex-none" disabled={busyItemIds.has(item.id)} onClick={() => handleDelete(item)}>Delete</Button>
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
