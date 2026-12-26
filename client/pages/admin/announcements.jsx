import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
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
      <header className="relative isolate overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--kyu-purple)_20%,var(--kyu-border))] bg-[linear-gradient(112deg,var(--kyu-purple-soft),var(--kyu-card)_68%,var(--kyu-teal-soft))] p-5 shadow-[0_3px_0_rgba(94,53,177,0.06)] sm:rounded-3xl sm:p-7 lg:p-8" data-kyu-announcement-reveal>
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--kyu-purple)]/15 bg-[var(--kyu-card)]/85 px-3 py-1.5 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-[var(--kyu-purple)]"><KyuIcon name="megaphone" className="size-3.5" />Content and community</span>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[var(--kyu-ink)] sm:text-3xl lg:text-4xl">Announcements</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--kyu-muted)] sm:text-[0.95rem]">Create and manage official updates for the Kyu-R community.</p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-[var(--kyu-border)] bg-[var(--kyu-card)]/90 px-3.5 py-2.5 shadow-sm">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]" aria-hidden="true"><KyuIcon name="megaphone" className="size-4" /></span>
            <span><span className="block text-[0.625rem] font-bold uppercase tracking-wider text-[var(--kyu-muted)]">Publishing workspace</span><span className="block text-sm font-extrabold text-[var(--kyu-ink)]">Official updates</span></span>
          </div>
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 -z-0 size-52 rounded-full border-[1.5rem] border-[var(--kyu-purple)]/5 sm:-right-4 sm:size-64" />
      </header>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Announcement overview">
        {[
          { label: 'All announcements', value: announcementStats.total, icon: 'grid', tone: 'violet' },
          { label: 'Published', value: announcementStats.published, icon: 'checkCircle', tone: 'teal' },
          { label: 'Drafts', value: announcementStats.drafts, icon: 'file', tone: 'violet' },
          { label: 'Archived', value: announcementStats.archived, icon: 'archive', tone: 'teal' },
        ].map((metric, index) => (
          <article key={metric.label} className="min-w-0 rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-4 shadow-[0_2px_0_rgba(35,25,55,0.035)] sm:p-5" data-kyu-announcement-reveal style={{ '--kyu-announcement-order': index }}>
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-bold leading-5 text-[var(--kyu-muted)] sm:text-sm">{metric.label}</p>
              <span className={metric.tone === 'teal' ? "flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--kyu-teal-soft)] text-[var(--kyu-teal)]" : "flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]"} aria-hidden="true"><KyuIcon name={metric.icon} className="size-4" /></span>
            </div>
            <p className="mt-3 text-2xl font-extrabold leading-none tabular-nums tracking-tight text-[var(--kyu-ink)] sm:text-3xl">{metric.value}</p>
          </article>
        ))}
      </section>

      <form onSubmit={handleSubmit} className="min-w-0 overflow-hidden rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] shadow-[0_3px_0_rgba(35,25,55,0.04)]" data-kyu-announcement-reveal>
        <div className="flex items-center justify-between gap-4 border-b border-[var(--kyu-border)] bg-[var(--color-bg-muted)]/70 px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[0.625rem] font-extrabold uppercase tracking-[0.13em] text-[var(--kyu-purple)]">{editingId ? 'Edit announcement' : 'New announcement'}</span>
              {editingId && <Badge variant="info">Editing</Badge>}
            </div>
            <h2 className="mt-2 text-lg font-bold tracking-tight text-[var(--kyu-ink)] sm:text-xl">{editingId ? 'Edit announcement' : 'Create announcement'}</h2>
            <p className="mt-1 text-sm leading-6 text-[var(--kyu-muted)]">Write your update and choose its audience.</p>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]" aria-hidden="true"><KyuIcon name="create" className="size-5" /></span>
        </div>

        <div className="space-y-6 p-4 sm:p-6">
          <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
            <div className="min-w-0 md:col-span-2">
              <Input id="announcement-title" label="Title" required minLength={3} maxLength={120} value={form.title} onChange={(event) => setField('title', event.target.value)} placeholder="e.g. Scheduled maintenance this weekend" fullWidth />
            </div>
            <div className="min-w-0 md:col-span-2">
              <span className="mb-2 block text-sm font-medium text-[var(--kyu-ink)]">Message</span>
              <AnnouncementRichTextEditor value={form.body} onChange={(value) => setField('body', value)} />
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-[var(--kyu-border)] bg-[var(--color-bg-muted)]/60 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-[var(--kyu-ink)]">Delivery settings</span>
              <span className="text-xs text-[var(--kyu-muted)]">Audience and publishing</span>
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Selection label="Audience" value={form.audience} onChange={(value) => setField('audience', value)} searchable={false} clearable={false} options={[{ value: 'all', label: 'Everyone' }, { value: 'students', label: 'Students only' }, { value: 'teachers', label: 'Teachers only' }]} />
              <Selection label="Status" value={form.status} onChange={(value) => setField('status', value)} searchable={false} clearable={false} options={[{ value: 'draft', label: 'Save as draft' }, { value: 'published', label: 'Publish now' }]} />
              <div className="min-w-0 sm:col-span-2 xl:col-span-2">
                <div className="flex min-h-12 items-center rounded-xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] px-3.5 py-2.5">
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
                  <p className="mt-2 text-xs leading-relaxed text-[var(--kyu-muted)]">This announcement will not expire automatically.</p>
                )}
              </div>
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="kyu-announcement-toggle"><Checkbox label="Pin this announcement" checked={form.isPinned} onChange={(event) => setField('isPinned', event.target.checked)} /></div>
              <div className="kyu-announcement-toggle"><Checkbox label="Disable comments" checked={form.commentsDisabled} onChange={(event) => setField('commentsDisabled', event.target.checked)} /></div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-[var(--kyu-border)] pt-4 sm:flex-row sm:justify-end">
            {editingId && <Button type="button" variant="ghost" size="md" className="w-full sm:w-fit" onClick={resetForm}>Cancel edit</Button>}
            <Button type="submit" size="md" className="w-full sm:w-fit" loading={saving} disabled={saving || !form.title.trim() || !form.body.trim()} leftIcon={<KyuIcon name={editingId ? "checkCircle" : form.status === "published" ? "megaphone" : "file"} className="size-4" />}>{editingId ? 'Save changes' : form.status === 'published' ? 'Publish announcement' : 'Save draft'}</Button>
          </div>
        </div>
      </form>

      <section className="min-w-0 space-y-4" aria-labelledby="announcement-records-title">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between" data-kyu-announcement-reveal>
          <div className="min-w-0">
            <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.13em] text-[var(--kyu-purple)]">Content management</p>
            <h2 id="announcement-records-title" className="mt-2 text-xl font-bold tracking-tight text-[var(--kyu-ink)] sm:text-2xl">Announcements</h2>
            <p className="mt-1 text-sm text-[var(--kyu-muted)]">{items.length} {items.length === 1 ? 'record' : 'records'} total</p>
          </div>
          <div className="flex w-full items-center gap-1 overflow-x-auto rounded-xl border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] p-1 sm:w-auto" role="group" aria-label="Filter announcements by status">
            {['all', 'published', 'draft', 'archived'].map((status) => (
              <button key={status} type="button" onClick={() => setFilter(status)} aria-pressed={filter === status} className={filter === status ? "min-h-9 flex-1 rounded-lg bg-[var(--kyu-card)] px-3 text-xs font-bold capitalize text-[var(--kyu-purple)] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] sm:flex-none" : "min-h-9 flex-1 rounded-lg px-3 text-xs font-bold capitalize text-[var(--kyu-muted)] hover:text-[var(--kyu-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] sm:flex-none"}>{status}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="space-y-3" aria-label="Loading announcements" aria-busy="true">
            {[0, 1, 2].map((item) => <div key={item} className="h-40 animate-pulse rounded-2xl border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] motion-reduce:animate-none" />)}
          </div>
        ) : loadError && items.length === 0 ? (
          <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-[var(--kyu-error)]/25 bg-[var(--kyu-coral-soft)] p-4 text-sm text-[#702b35] sm:flex-row sm:items-center sm:justify-between">
            <p>{loadError}</p>
            <Button type="button" size="sm" variant="secondary" onClick={loadItems}>Try again</Button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--kyu-border)] bg-[var(--kyu-card)] px-5 py-10 text-center" data-kyu-announcement-reveal>
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]" aria-hidden="true"><KyuIcon name="megaphone" className="size-5" /></span>
            <h3 className="mt-3 font-semibold text-[var(--kyu-ink)]">No announcements here</h3>
            <p className="mt-1 text-sm text-[var(--kyu-muted)]">No {filter === 'all' ? '' : filter + ' '}announcements yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <article key={filter + ':' + item.id} id={"admin-announcement-" + item.id} data-kyu-announcement-reveal className={item.isPinned ? "min-w-0 overflow-hidden rounded-2xl border border-[var(--kyu-purple)]/35 bg-[var(--kyu-card)] shadow-[inset_3px_0_0_var(--kyu-purple),0_2px_0_rgba(35,25,55,0.035)]" : "min-w-0 overflow-hidden rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] shadow-[0_2px_0_rgba(35,25,55,0.035)]"}>
                <div className="space-y-4 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={item.status === 'published' ? 'success' : item.status === 'draft' ? 'warning' : 'default'}>
                        <span className="inline-flex items-center gap-1.5"><KyuIcon name={item.status === 'published' ? 'checkCircle' : item.status === 'draft' ? 'file' : 'archive'} className="size-3.5" />{item.status}</span>
                      </Badge>
                      <Badge variant="info">{item.audience === 'all' ? 'Everyone' : item.audience === 'teachers' ? 'Teachers' : 'Students'}</Badge>
                      {item.isPinned && <Badge variant="warning"><span className="inline-flex items-center gap-1.5"><KyuIcon name="pin" className="size-3.5" />Pinned</span></Badge>}
                      {item.commentsDisabled && <Badge variant="warning"><span className="inline-flex items-center gap-1.5"><KyuIcon name="message" className="size-3.5" />Comments disabled</span></Badge>}
                    </div>
                    <span className="text-xs font-semibold text-[var(--kyu-muted)]">{formatDate(item.createdAt)}</span>
                  </div>
                  <div className="min-w-0 rounded-xl bg-[var(--color-bg-muted)]/75 p-4 sm:p-5">
                    <h3 className="break-words text-lg font-extrabold leading-snug tracking-tight text-[var(--kyu-ink)]">{item.title}</h3>
                    <AnnouncementRichText html={item.body} className="mt-2 break-words text-sm leading-7 text-[var(--kyu-muted)]" />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--kyu-border)] pt-3 text-xs text-[var(--kyu-muted)]">
                    <span>{item.expiresAt ? 'Expires ' + formatDate(item.expiresAt) : 'No expiry'}</span>
                    <span>{item.commentsDisabled ? 'Discussion disabled' : 'Discussion enabled'}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2 border-t border-[var(--kyu-border)] pt-3">
                    {item.status === 'published' && <Link href={{ pathname: '/announcements/' + item.id + '/discussion', query: { from: 'linked' } }} className="inline-flex min-h-10 min-w-[8.5rem] items-center justify-center gap-2 rounded-xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] px-3.5 text-sm font-bold text-[var(--kyu-ink)] transition-colors hover:border-[var(--kyu-purple)]/35 hover:bg-[var(--kyu-purple-soft)] hover:text-[var(--kyu-purple)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]">
                      <KyuIcon name="message" className="size-4" />Discussion <span className="tabular-nums text-[var(--kyu-muted)]">{Number(item.commentCount ?? 0)}</span>
                    </Link>}
                    {canManageAnnouncement(item) ? <>
                      <Button type="button" variant="secondary" size="md" className="min-w-[6.5rem] justify-center" disabled={busyItemIds.has(item.id)} onClick={() => startEditing(item)} leftIcon={<KyuIcon name="create" className="size-4" />}>Edit</Button>
                      {item.status !== 'published' && <Button type="button" size="md" className="min-w-[6.5rem] justify-center" disabled={busyItemIds.has(item.id)} onClick={() => handleStatusChange(item, 'published')} leftIcon={<KyuIcon name="megaphone" className="size-4" />}>Publish</Button>}
                      {item.status === 'published' && <Button type="button" variant="secondary" size="md" className="min-w-[6.5rem] justify-center" disabled={busyItemIds.has(item.id)} onClick={() => handleStatusChange(item, 'archived')} leftIcon={<KyuIcon name="archive" className="size-4" />}>Archive</Button>}
                      {item.status === 'archived' && <Button type="button" variant="secondary" size="md" className="min-w-[6.5rem] justify-center" disabled={busyItemIds.has(item.id)} onClick={() => handleStatusChange(item, 'draft')} leftIcon={<KyuIcon name="refresh" className="size-4" />}>Restore</Button>}
                      <Button type="button" variant="destructive-ghost" size="md" className="min-w-[6.5rem] justify-center" disabled={busyItemIds.has(item.id)} onClick={() => handleDelete(item)} leftIcon={<KyuIcon name="trash" className="size-4" />}>Delete</Button>
                    </> : <span className="inline-flex min-h-10 items-center gap-1.5 text-xs text-[var(--kyu-muted)]"><KyuIcon name="lock" className="size-3.5" />Created by another manager</span>}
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
