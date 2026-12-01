import { useCallback, useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import {
  createResearcherProfile, deleteResearcherProfile, getResearcherProfiles,
  updateResearcherProfile,
} from "../../services/researcher.service";
import { useUiStore } from "../../store";

const EMPTY = {
  account: null, slug: "", role: "", summary: "", fields: "", contributions: "",
  biography: "", interests: "", expertise: "", methodology: "", education: "",
  affiliations: "", awards: "", projects: "[]", publications: "[]", links: "[]",
  customSections: "[]", featured: false, sortOrder: "0", published: false,
};
const LINE_FIELDS = ["fields","contributions","interests","expertise","education","affiliations","awards"];
const JSON_FIELDS = ["projects","publications","links","customSections"];
const LABELS = {
  fields:"Research fields", contributions:"Role and contributions", interests:"Research interests",
  expertise:"Areas of expertise", education:"Education", affiliations:"Affiliations", awards:"Awards and recognition",
};

function fromProfile(profile) {
  const next = { ...EMPTY, ...profile, userId: profile.userId, account: profile.account ?? null };
  for (const key of LINE_FIELDS) next[key] = (profile[key] ?? []).join("\n");
  for (const key of JSON_FIELDS) next[key] = JSON.stringify(profile[key] ?? [], null, 2);
  next.sortOrder = String(profile.sortOrder ?? 0);
  return next;
}
function toPayload(form, creating) {
  const payload = {
    slug: form.slug.trim().toLowerCase(), role: form.role.trim(), summary: form.summary.trim(),
    biography: form.biography.trim() || null, methodology: form.methodology.trim() || null,
    featured: Boolean(form.featured), sortOrder: Number(form.sortOrder) || 0, published: Boolean(form.published),
  };
  for (const key of LINE_FIELDS) payload[key] = form[key].split("\n").map((item) => item.trim()).filter(Boolean);
  for (const key of JSON_FIELDS) {
    try {
      const value = JSON.parse(form[key] || "[]");
      if (!Array.isArray(value)) throw new Error();
      payload[key] = value;
    } catch {
      throw new Error(`${key} must be valid JSON containing an array.`);
    }
  }
  return payload;
}

export default function AdminResearchersPage() {
  const { toast } = useUiStore();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const profiles = await getResearcherProfiles();
      setItems(profiles);
      if (profiles.length) {
        setEditingId(profiles[0].id);
        setForm(fromProfile(profiles[0]));
      }
    } catch (error) { toast.error(error?.message || "Could not load your researcher profile."); }
    finally { setLoading(false); }
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  function setField(key, value) { setForm((current) => ({ ...current, [key]: value })); }
  function reset() { setForm(EMPTY); setEditingId(null); }
  function edit(item) { setEditingId(item.id); setForm(fromProfile(item)); setAccountQuery(""); window.scrollTo({top:0,behavior:"smooth"}); }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const payload = toPayload(form);
      if (editingId) await updateResearcherProfile(editingId, payload);
      else await createResearcherProfile(payload);
      toast.success(editingId ? "Researcher profile updated." : "Researcher profile created.");
      reset();
      await load();
    } catch (error) { toast.error(error?.message || "Could not save researcher profile."); }
    finally { setSaving(false); }
  }
  async function remove(item) {
    if (!window.confirm(`Delete the researcher directory profile for ${item.account?.displayName || item.account?.username || "this account"}? The Kyu-R account itself will not be deleted.`)) return;
    try {
      await deleteResearcherProfile(item.id);
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editingId === item.id) reset();
      toast.success("Researcher directory profile deleted.");
    } catch (error) { toast.error(error?.message || "Could not delete profile."); }
  }

  return (
    <div className="admin-page mx-auto w-full max-w-6xl space-y-7">
      <PageHeader title="My researcher profile" description="Manage your own researcher directory profile. Your account identity and profile settings remain controlled through Profile Settings." />

      <form onSubmit={submit} className="space-y-6 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold">{editingId ? "Edit your researcher profile" : "Create your researcher profile"}</h2>
          <p className="mt-1 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">This profile is automatically linked to your signed-in Kyu-R account. Name, username, profile photo, and account bio are read-only and remain managed in Profile Settings.</p>
        </div>

        {editingId && form.account && (
          <div className="rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">Linked account · read only</p>
            <p className="mt-1 text-sm font-semibold">{form.account.displayName || form.account.username}</p>
            <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">@{form.account.username}</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Profile URL slug" value={form.slug} onChange={(e) => setField("slug",e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-"))} placeholder="jane-doe" required fullWidth />
          <Input label="Researcher role" value={form.role} onChange={(e) => setField("role",e.target.value)} placeholder="e.g. Research Lead" required maxLength={120} fullWidth />
        </div>
        <Textarea label="Short introduction" value={form.summary} onChange={(e) => setField("summary",e.target.value)} required maxLength={500} rows={3} fullWidth />
        <div className="grid gap-4 sm:grid-cols-2">
          {LINE_FIELDS.map((key) => <Textarea key={key} label={LABELS[key]} value={form[key]} onChange={(e) => setField(key,e.target.value)} rows={3} hint="Enter one item per line." fullWidth />)}
        </div>
        <Textarea label="Biography" value={form.biography} onChange={(e) => setField("biography",e.target.value)} rows={5} fullWidth />
        <Textarea label="Research approach / methodology" value={form.methodology} onChange={(e) => setField("methodology",e.target.value)} rows={4} fullWidth />
        <div className="grid gap-4 sm:grid-cols-2">
          {JSON_FIELDS.map((key) => <Textarea key={key} label={key === "customSections" ? "Custom sections (JSON)" : `${key[0].toUpperCase()+key.slice(1)} (JSON)`} value={form[key]} onChange={(e) => setField(key,e.target.value)} rows={5} hint="Optional. Must be a valid JSON array." fullWidth />)}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Display order" type="number" value={form.sortOrder} onChange={(e) => setField("sortOrder",e.target.value)} fullWidth />
          <div className="flex flex-wrap items-center gap-5 rounded-xl border border-[var(--md-sys-color-outline-variant)] p-3">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={(e) => setField("featured",e.target.checked)} /> Featured</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.published} onChange={(e) => setField("published",e.target.checked)} /> Published</label>
          </div>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-[var(--md-sys-color-outline-variant)] pt-4 sm:flex-row sm:justify-end">
          {editingId && <Button type="button" variant="ghost" onClick={reset} disabled={saving}>Cancel</Button>}
          <Button type="submit" loading={saving} disabled={saving || !form.slug.trim() || !form.role.trim() || !form.summary.trim()}>{editingId ? "Save changes" : "Create profile"}</Button>
        </div>
      </form>

      <section className="space-y-3">
        <div><h2 className="text-lg font-semibold">Your profile status</h2><p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Your draft is only visible to you until published.</p></div>
        {loading ? <p role="status" className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Loading researcher profiles…</p> : items.length ? (
          <div className="grid gap-3 md:grid-cols-2">
            {items.map((item) => <article key={item.id} className="flex min-w-0 items-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4">
              {item.account?.avatarUrl ? <img src={item.account.avatarUrl} alt="" className="size-12 rounded-full object-cover"/> : <span className="size-12 rounded-full bg-[var(--md-sys-color-secondary-container)]"/>}
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.account?.displayName || item.account?.username || "Account unavailable"}</p><p className="truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">{item.role} · /{item.slug}</p><p className="mt-1 text-xs">{item.published ? "Published" : "Draft"}{item.featured ? " · Featured" : ""}</p></div>
              <div className="flex shrink-0 gap-1"><Button size="sm" variant="secondary" onClick={() => edit(item)}>Edit</Button><Button size="sm" variant="ghost" onClick={() => remove(item)}>Delete</Button></div>
            </article>)}
          </div>
        ) : <div className="rounded-xl border border-dashed border-[var(--md-sys-color-outline-variant)] p-6 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">You have not created your researcher profile yet.</div>}
      </section>
    </div>
  );
}
AdminResearchersPage.layout = "admin";
