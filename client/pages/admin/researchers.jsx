import { useCallback, useEffect, useMemo, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import { searchUsers } from "../../services/user.service";
import {
  createResearcherProfile, deleteResearcherProfile, getResearcherProfiles,
  updateResearcherProfile,
} from "../../services/researcher.service";
import { useUiStore } from "../../store";

const EMPTY = {
  userId: "", account: null, slug: "", role: "", summary: "", fields: "", contributions: "",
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
  if (creating) payload.userId = form.userId;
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
  const [accountQuery, setAccountQuery] = useState("");
  const [accountResults, setAccountResults] = useState([]);
  const [searchingAccounts, setSearchingAccounts] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems(await getResearcherProfiles()); }
    catch (error) { toast.error(error?.message || "Could not load researcher profiles."); }
    finally { setLoading(false); }
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (editingId || accountQuery.trim().length < 2) { setAccountResults([]); return; }
    let active = true;
    const timer = window.setTimeout(async () => {
      setSearchingAccounts(true);
      try {
        const users = await searchUsers(accountQuery.trim());
        if (active) setAccountResults(users);
      } catch (error) {
        if (active) toast.error(error?.message || "Could not search accounts.");
      } finally { if (active) setSearchingAccounts(false); }
    }, 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [accountQuery, editingId, toast]);

  const usedUserIds = useMemo(() => new Set(items.filter((item) => item.id !== editingId).map((item) => item.userId)), [items, editingId]);
  function setField(key, value) { setForm((current) => ({ ...current, [key]: value })); }
  function reset() { setForm(EMPTY); setEditingId(null); setAccountQuery(""); setAccountResults([]); }
  function edit(item) { setEditingId(item.id); setForm(fromProfile(item)); setAccountQuery(""); window.scrollTo({top:0,behavior:"smooth"}); }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const payload = toPayload(form, !editingId);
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
      <PageHeader title="Researchers" description="Manage the public researcher directory. Account identity and profile settings remain controlled by each account's Profile Settings." />

      <form onSubmit={submit} className="space-y-6 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold">{editingId ? "Edit researcher profile" : "Add a researcher"}</h2>
          <p className="mt-1 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Only accounts with the Researcher role can be linked. Name, username, profile photo, and account bio are read-only and remain managed in Profile Settings.</p>
        </div>

        {!editingId && (
          <div className="space-y-2">
            <label htmlFor="researcher-account-search" className="block text-sm font-medium">Find existing Kyu-R account <span className="text-[var(--md-sys-color-error)]">*</span></label>
            <Input id="researcher-account-search" value={accountQuery} onChange={(event) => setAccountQuery(event.target.value)} placeholder="Search by username or display name (Researcher role only)" fullWidth />
            {searchingAccounts && <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Searching accounts…</p>}
            {accountResults.some((account) => account.roles?.includes("Researcher") && !usedUserIds.has(account.id)) && (
              <div className="max-h-56 overflow-y-auto rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]">
                {accountResults.filter((account) => account.roles?.includes("Researcher") && !usedUserIds.has(account.id)).map((account) => (
                  <button key={account.id} type="button" onClick={() => { setField("userId", account.id); setField("account", account); setAccountQuery(account.displayName || account.username); setAccountResults([]); }} className="flex min-h-14 w-full items-center gap-3 px-3 py-2 text-left hover:bg-[var(--md-sys-color-surface-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--md-sys-color-primary)]">
                    {account.avatarUrl ? <img src={account.avatarUrl} alt="" className="size-9 rounded-full object-cover"/> : <span className="size-9 rounded-full bg-[var(--md-sys-color-secondary-container)]"/>}
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{account.displayName || account.username}</span><span className="block truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">@{account.username}</span></span>
                    <span className="text-xs text-[var(--md-sys-color-primary)]">Researcher · Select</span>
                  </button>
                ))}
              </div>
            )}
            {!searchingAccounts && accountQuery.trim().length >= 2 && accountResults.length > 0 && !accountResults.some((account) => account.roles?.includes("Researcher") && !usedUserIds.has(account.id)) && (
              <p className="rounded-xl border border-[var(--md-sys-color-outline-variant)] p-3 text-sm text-[var(--md-sys-color-on-surface-variant)]">No eligible account found. Only accounts with the Researcher role can be linked.</p>
            )}
            {form.account && (
              <div className="flex items-center gap-3 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3">
                {form.account.avatarUrl ? <img src={form.account.avatarUrl} alt="" className="size-11 rounded-full object-cover"/> : <span className="size-11 rounded-full bg-[var(--md-sys-color-secondary-container)]"/>}
                <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{form.account.displayName || form.account.username}</p><p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">@{form.account.username}</p></div>
                <span className="text-xs font-medium text-[var(--md-sys-color-primary)]">Linked account</span>
              </div>
            )}
          </div>
        )}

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
          <Button type="submit" loading={saving} disabled={saving || (!editingId && !form.userId) || !form.slug.trim() || !form.role.trim() || !form.summary.trim()}>{editingId ? "Save researcher profile" : "Create researcher profile"}</Button>
        </div>
      </form>

      <section className="space-y-3">
        <div><h2 className="text-lg font-semibold">Directory profiles</h2><p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Drafts are visible here but not on the public Researchers page.</p></div>
        {loading ? <p role="status" className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Loading researcher profiles…</p> : items.length ? (
          <div className="grid gap-3 md:grid-cols-2">
            {items.map((item) => <article key={item.id} className="flex min-w-0 items-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4">
              {item.account?.avatarUrl ? <img src={item.account.avatarUrl} alt="" className="size-12 rounded-full object-cover"/> : <span className="size-12 rounded-full bg-[var(--md-sys-color-secondary-container)]"/>}
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.account?.displayName || item.account?.username || "Account unavailable"}</p><p className="truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">{item.role} · /{item.slug}</p><p className="mt-1 text-xs">{item.published ? "Published" : "Draft"}{item.featured ? " · Featured" : ""}</p></div>
              <div className="flex shrink-0 gap-1"><Button size="sm" variant="secondary" onClick={() => edit(item)}>Edit</Button><Button size="sm" variant="ghost" onClick={() => remove(item)}>Delete</Button></div>
            </article>)}
          </div>
        ) : <div className="rounded-xl border border-dashed border-[var(--md-sys-color-outline-variant)] p-6 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">No researcher profiles have been created yet.</div>}
      </section>
    </div>
  );
}
AdminResearchersPage.layout = "admin";
