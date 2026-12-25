import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Selection from '../../components/ui/Selection';
import Checkbox from '../../components/ui/Checkbox';
import DateTimePicker from '../../components/ui/DateTimePicker';
import { KyuIcon } from '../../components/icons';
import { useModal } from '../../hooks/useModal';
import { AnnouncementRichText, AnnouncementRichTextEditor } from '../../components/announcements/AnnouncementRichText';
import { useUiStore, useAuthStore } from '../../store';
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
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyItemIds, setBusyItemIds] = useState(() => new Set());
  const busyItemIdsRef = useRef(new Set());
  const announcementsRootRef = useRef(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [expiryEnabled, setExpiryEnabled] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const { toast } = useUiStore();
  const highestRole = useAuthStore((state) => state.highestRole);
  const currentUser = useAuthStore((state) => state.user);
  const isDeveloper = highestRole === 'Developer';
  const { openModal, closeModal } = useModal();

  const loadItems = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setItems(await getAllAnnouncements());
    } catch (error) {
      const message = error?.message || 'Could not load announcements.';
      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { loadItems(); }, [loadItems]);


  const filteredItems = useMemo(
    () => filter === 'all' ? items : items.filter((item) => item.status === filter),
    [filter, items]
  );

  const announcementStats = useMemo(() => ({
    total: items.length,
    published: items.filter((item) => item.status === 'published').length,
    drafts: items.filter((item) => item.status === 'draft').length,
    archived: items.filter((item) => item.status === 'archived').length,
  }), [items]);

  useEffect(() => {
    const root = announcementsRootRef.current;
    if (!root) return undefined;
    const targets = Array.from(root.querySelectorAll('[data-kyu-announcement-reveal]'));
    const pendingTargets = targets.filter((target) => !target.classList.contains('kyu-announcement-revealed'));
    if (!pendingTargets.length) return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
      || document.documentElement.dataset.reducedMotion === 'true';
    if (reducedMotion || !('IntersectionObserver' in window)) {
      pendingTargets.forEach((target) => target.classList.add('kyu-announcement-revealed'));
      return undefined;
    }

    pendingTargets.forEach((target, index) => {
      target.style.setProperty('--kyu-announcement-order', String(Math.min(index, 7)));
      target.classList.add('kyu-announcement-pending');
    });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('kyu-announcement-pending');
        entry.target.classList.add('kyu-announcement-revealed');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    pendingTargets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [filter, loading, filteredItems.length]);

  function setField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function canManageAnnouncement(item) {
    return isDeveloper || Boolean(currentUser?.uid && item.createdBy === currentUser.uid);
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
    setExpiryEnabled(Boolean(toLocalDateTimeInput(item.expiresAt)));
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
      || document.documentElement.dataset.reducedMotion === 'true';
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setExpiryEnabled(false);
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
      expiresAt: expiryEnabled && form.expiresAt
        ? new Date(form.expiresAt.includes('T') ? form.expiresAt : `${form.expiresAt}T00:00`).toISOString()
        : null,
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
    <div ref={announcementsRootRef} className="admin-page kyu-admin-announcements-motion mx-auto w-full max-w-6xl space-y-[clamp(1.5rem,3vw,2.25rem)]">
      <header className="kyu-announcement-heading" data-kyu-announcement-reveal>
        <div className="min-w-0">
          <p className="kyu-announcement-eyebrow">ADMINISTRATION / CONTENT</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl"><KyuIcon name="megaphone" className="size-6 shrink-0 text-[var(--md-sys-color-primary)]" />Announcements</h1>
            <span className="kyu-announcement-live-indicator"><span />Publishing console</span>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Publish updates for students and teachers.</p>
        </div>
      </header>

      <section className="kyu-announcement-metrics" aria-label="Announcement overview">
        {[
          { label: 'All announcements', value: announcementStats.total, code: 'ALL' },
          { label: 'Published', value: announcementStats.published, code: 'LIVE' },
          { label: 'Drafts', value: announcementStats.drafts, code: 'DRAFT' },
          { label: 'Archived', value: announcementStats.archived, code: 'ARCH' },
        ].map((metric, index) => (
          <div key={metric.code} className="kyu-announcement-metric" data-kyu-announcement-reveal style={{ '--kyu-announcement-order': index }}>
            <div className="flex items-center justify-between gap-2">
              <span className="kyu-announcement-metric-code">{metric.code}</span>
              <span className="kyu-announcement-metric-mark" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums tracking-tight text-[var(--md-sys-color-on-surface)]">{metric.value}</p>
            <p className="mt-1 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">{metric.label}</p>
          </div>
        ))}
      </section>

      <form onSubmit={handleSubmit} className="kyu-announcement-composer min-w-0" data-kyu-announcement-reveal>
        <div className="kyu-announcement-composer-head">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="kyu-announcement-section-code">{editingId ? 'EDIT / 01' : 'COMPOSE / 01'}</span>
              {editingId && <Badge variant="info">Editing</Badge>}
            </div>
            <h2 className="mt-2 text-lg font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-xl">{editingId ? 'Edit announcement' : 'Create announcement'}</h2>
            <p className="mt-1 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Write your update and choose its audience.</p>
          </div>
          <span className="kyu-announcement-composer-mark" aria-hidden="true">01</span>
        </div>

        <div className="kyu-announcement-composer-body">
          <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
            <div className="min-w-0 md:col-span-2">
              <Input id="announcement-title" label="Title" required minLength={3} maxLength={120} value={form.title} onChange={(event) => setField('title', event.target.value)} placeholder="e.g. Scheduled maintenance this weekend" fullWidth />
            </div>
            <div className="min-w-0 md:col-span-2">
              <span className="mb-2 block text-sm font-medium text-[var(--md-sys-color-on-surface)]">Message</span>
              <AnnouncementRichTextEditor value={form.body} onChange={(value) => setField('body', value)} />
            </div>
          </div>

          <div className="kyu-announcement-settings">
            <div className="kyu-announcement-settings-label">
              <span className="kyu-announcement-section-code">DELIVERY SETTINGS</span>
              <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Audience and publishing</span>
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Selection label="Audience" value={form.audience} onChange={(value) => setField('audience', value)} searchable={false} clearable={false} options={[{ value: 'all', label: 'Everyone' }, { value: 'students', label: 'Students only' }, { value: 'teachers', label: 'Teachers only' }]} />
              <Selection label="Status" value={form.status} onChange={(value) => setField('status', value)} searchable={false} clearable={false} options={[{ value: 'draft', label: 'Save as draft' }, { value: 'published', label: 'Publish now' }]} />
              <div className="min-w-0 sm:col-span-2 xl:col-span-2">
                <div className="kyu-announcement-toggle">
                  <Checkbox
                    label="Set an expiration date and time"
                    checked={expiryEnabled}
                    onChange={(event) => {
                      const checked = event.target.checked;
                      setExpiryEnabled(checked);
                      if (!checked) setField('expiresAt', '');
                    }}
                  />
                </div>
                {expiryEnabled && (
                  <div className="mt-3">
                    <DateTimePicker id="announcement-expiry" label="Expiry date and time" mode="datetime" value={form.expiresAt} onChange={(value) => setField('expiresAt', value)} min={getLocalDateTimeMinimum()} hint="Uses your local date and time." />
                  </div>
                )}
                {!expiryEnabled && (
                  <p className="mt-2 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">This announcement will not expire automatically.</p>
                )}
              </div>
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="kyu-announcement-toggle"><Checkbox label="Pin this announcement" checked={form.isPinned} onChange={(event) => setField('isPinned', event.target.checked)} /></div>
              <div className="kyu-announcement-toggle"><Checkbox label="Disable comments" checked={form.commentsDisabled} onChange={(event) => setField('commentsDisabled', event.target.checked)} /></div>
            </div>
          </div>

          <div className="kyu-announcement-composer-actions">
            {editingId && <Button type="button" variant="ghost" size="md" className="w-full sm:w-fit" onClick={resetForm}>Cancel edit</Button>}
            <Button type="submit" size="md" className="w-full sm:w-fit" loading={saving} disabled={saving || !form.title.trim() || !form.body.trim()} leftIcon={<KyuIcon name={editingId ? "checkCircle" : form.status === "published" ? "megaphone" : "file"} className="size-4" />}>{editingId ? 'Save changes' : form.status === 'published' ? 'Publish announcement' : 'Save draft'}</Button>
          </div>
        </div>
      </form>

      <section className="kyu-announcement-records min-w-0 space-y-4" aria-labelledby="announcement-records-title">
        <div className="kyu-announcement-records-head" data-kyu-announcement-reveal>
          <div className="min-w-0">
            <p className="kyu-announcement-eyebrow">CONTENT MANAGEMENT / 02</p>
            <h2 id="announcement-records-title" className="mt-2 text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">Announcements</h2>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">{items.length} {items.length === 1 ? 'record' : 'records'} total</p>
          </div>
          <div className="kyu-announcement-filters" role="group" aria-label="Filter announcements by status">
            {['all', 'published', 'draft', 'archived'].map((status) => (
              <button key={status} type="button" onClick={() => setFilter(status)} aria-pressed={filter === status} className="kyu-announcement-filter">{status}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="kyu-announcement-skeleton-stack" aria-label="Loading announcements" aria-busy="true">
            {[0, 1, 2].map((item) => <div key={item} className="kyu-announcement-skeleton" />)}
          </div>
        ) : loadError && items.length === 0 ? (
          <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-[var(--md-sys-color-error)]/25 bg-[var(--md-sys-color-error-container)] p-4 text-sm text-[var(--md-sys-color-on-error-container)] sm:flex-row sm:items-center sm:justify-between">
            <p>{loadError}</p>
            <Button type="button" size="sm" variant="secondary" onClick={loadItems}>Try again</Button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="kyu-admin-announcement-empty" data-kyu-announcement-reveal>
            <span className="kyu-announcement-empty-mark" aria-hidden="true"><KyuIcon name="megaphone" className="size-5" /></span>
            <h3 className="mt-3 font-semibold text-[var(--md-sys-color-on-surface)]">No announcements here</h3>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">No {filter === 'all' ? '' : filter + ' '}announcements yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <article key={filter + ':' + item.id} data-kyu-announcement-reveal className="kyu-announcement-record min-w-0">
                <div className="kyu-announcement-record-main">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={item.status === 'published' ? 'success' : item.status === 'draft' ? 'warning' : 'default'}>
                        <span className="inline-flex items-center gap-1.5">
                          <KyuIcon name={item.status === 'published' ? 'checkCircle' : item.status === 'draft' ? 'file' : 'archive'} className="size-3.5" />
                          {item.status}
                        </span>
                      </Badge>
                      <Badge variant="info">{item.audience === 'all' ? 'Everyone' : item.audience === 'teachers' ? 'Teachers' : 'Students'}</Badge>
                      {item.isPinned && <Badge variant="warning"><span className="inline-flex items-center gap-1.5"><KyuIcon name="pin" className="size-3.5" />Pinned</span></Badge>}
                      {item.commentsDisabled && <Badge variant="warning"><span className="inline-flex items-center gap-1.5"><KyuIcon name="message" className="size-3.5" />Comments disabled</span></Badge>}
                    </div>
                    <h3 className="mt-2 break-words text-base font-semibold tracking-tight text-[var(--md-sys-color-on-surface)]">{item.title}</h3>
                    <AnnouncementRichText html={item.body} className="mt-1 line-clamp-3 break-words text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]" />
                    <p className="mt-3 text-xs text-[var(--md-sys-color-on-surface-variant)]">Created {formatDate(item.createdAt)} <span aria-hidden="true">·</span> {item.expiresAt ? 'Expires ' + formatDate(item.expiresAt) : 'No expiry'}</p>
                  </div>
                  <div className="kyu-announcement-record-actions">
                    {canManageAnnouncement(item) ? <>
                      <Button type="button" variant="secondary" size="md" className="min-w-0" disabled={busyItemIds.has(item.id)} onClick={() => startEditing(item)} leftIcon={<KyuIcon name="create" className="size-4" />}>Edit</Button>
                      {item.status !== 'published' && <Button type="button" size="md" className="min-w-0" disabled={busyItemIds.has(item.id)} onClick={() => handleStatusChange(item, 'published')} leftIcon={<KyuIcon name="megaphone" className="size-4" />}>Publish</Button>}
                      {item.status === 'published' && <Button type="button" variant="secondary" size="md" className="min-w-0" disabled={busyItemIds.has(item.id)} onClick={() => handleStatusChange(item, 'archived')} leftIcon={<KyuIcon name="archive" className="size-4" />}>Archive</Button>}
                      {item.status === 'archived' && <Button type="button" variant="secondary" size="md" className="min-w-0" disabled={busyItemIds.has(item.id)} onClick={() => handleStatusChange(item, 'draft')} leftIcon={<KyuIcon name="refresh" className="size-4" />}>Restore</Button>}
                      <Button type="button" variant="destructive-ghost" size="md" className="min-w-0" disabled={busyItemIds.has(item.id)} onClick={() => handleDelete(item)} leftIcon={<KyuIcon name="trash" className="size-4" />}>Delete</Button>
                    </> : <span className="inline-flex items-center gap-1.5 self-center text-xs text-[var(--md-sys-color-on-surface-variant)]"><KyuIcon name="lock" className="size-3.5" />Created by another manager</span>}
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
