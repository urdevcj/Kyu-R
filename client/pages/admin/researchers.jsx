import { useCallback, useEffect, useRef, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import { createResearcherProfile, deleteResearcherProfile, getResearcherProfiles, updateResearcherProfile } from "../../services/researcher.service";
import { useUiStore } from "../../store";

const EMPTY = {
  account: null, slug: "", role: "", summary: "", academicStrand: "", fullName: "",
  fields: [], contributions: [], interests: [], expertise: [], biography: "",
  methodology: "", projects: [], publications: [], links: [], featured: false, published: false,
};
const inputClass = "mt-1 w-full rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3 py-2.5 text-sm text-[var(--md-sys-color-on-surface)] outline-none transition focus:border-[var(--md-sys-color-primary)] focus:ring-2 focus:ring-[var(--md-sys-color-primary)]/20";
const hintClass = "mt-1.5 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]";

function Field({ label, hint, children, required = false }) {
  return <label className="block min-w-0"><span className="text-sm font-medium">{label}{required ? " *" : ""}</span>{children}{hint && <span className={hintClass}>{hint}</span>}</label>;
}

function ListEditor({ label, hint, items, onChange, placeholder, multiline = false }) {
  return (
    <div className="space-y-2">
      <div><h3 className="text-sm font-medium">{label}</h3>{hint && <p className={hintClass}>{hint}</p>}</div>
      {items.map((item, index) => (
        <div key={index} className="flex min-w-0 items-start gap-2">
          {multiline
            ? <textarea className={inputClass} rows={2} value={item} onChange={(event) => onChange(items.map((value, i) => i === index ? event.target.value : value))} placeholder={placeholder} />
            : <input className={inputClass} value={item} onChange={(event) => onChange(items.map((value, i) => i === index ? event.target.value : value))} placeholder={placeholder} />}
          <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))} aria-label={`Remove ${label} item ${index + 1}`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-error-container)]">×</button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, ""])} className="min-h-10 rounded-full px-3 text-sm font-medium text-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-secondary-container)]">+ Add {label.toLowerCase()}</button>
    </div>
  );
}

function ObjectListEditor({ label, hint, items, onChange, fields, addLabel }) {
  function update(index, key, value) {
    onChange(items.map((item, i) => i === index ? { ...item, [key]: value } : item));
  }
  return (
    <div className="space-y-3">
      <div><h3 className="text-sm font-medium">{label}</h3>{hint && <p className={hintClass}>{hint}</p>}</div>
      {items.map((item, index) => (
        <div key={index} className="space-y-3 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3">
          {fields.map((field) => <Field key={field.key} label={field.label} hint={field.hint}>{field.multiline
            ? <textarea className={inputClass} rows={2} value={item[field.key] || ""} onChange={(event) => update(index, field.key, event.target.value)} placeholder={field.placeholder} />
            : <input className={inputClass} value={item[field.key] || ""} onChange={(event) => update(index, field.key, event.target.value)} placeholder={field.placeholder} />}</Field>)}
          <div className="flex justify-end"><button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))} className="min-h-9 rounded-full px-3 text-xs font-medium text-[var(--md-sys-color-error)] hover:bg-[var(--md-sys-color-error-container)]">Remove entry</button></div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, Object.fromEntries(fields.map((field) => [field.key, ""]))])} className="min-h-10 rounded-full px-3 text-sm font-medium text-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-secondary-container)]">+ {addLabel}</button>
    </div>
  );
}

function asText(value) { return typeof value === "string" ? value : ""; }
function cleanStrings(items) { return (Array.isArray(items) ? items : []).map(asText).map((item) => item.trim()).filter(Boolean); }
function normalizeObjects(items) {
  return (Array.isArray(items) ? items : [])
    .filter((item) => item && typeof item === "object" && !Array.isArray(item))
    .map((item) => Object.fromEntries(
      Object.entries(item).map(([key, value]) => [key, asText(value)])
    ));
}
function cleanObjects(items) {
  return normalizeObjects(items)
    .map((item) => Object.fromEntries(Object.entries(item).map(([key, value]) => [key, value.trim()])))
    .filter((item) => Object.values(item).some(Boolean));
}
function fromProfile(profile) {
  return {
    ...EMPTY, ...profile, account: profile.account ?? null,
    slug: asText(profile.slug), role: asText(profile.role), summary: asText(profile.summary),
    biography: asText(profile.biography), methodology: asText(profile.methodology),
    fields: Array.isArray(profile.fields) ? profile.fields : [],
    contributions: Array.isArray(profile.contributions) ? profile.contributions : [],
    interests: Array.isArray(profile.interests) ? profile.interests : [],
    expertise: Array.isArray(profile.expertise) ? profile.expertise : [],
    projects: normalizeObjects(profile.projects),
    publications: normalizeObjects(profile.publications),
    links: normalizeObjects(profile.links),
    academicStrand: asText(profile.academicStrand), fullName: asText(profile.fullName),
  };
}
function toPayload(form) {
  return {
    slug: asText(form.slug).trim().toLowerCase(), role: asText(form.role).trim(), summary: asText(form.summary).trim(),
    academicStrand: asText(form.academicStrand).trim() || null,
    fullName: asText(form.fullName).trim() || null,
    fields: cleanStrings(form.fields), contributions: cleanStrings(form.contributions),
    interests: cleanStrings(form.interests), expertise: cleanStrings(form.expertise),
    biography: asText(form.biography).trim() || null, methodology: asText(form.methodology).trim() || null,
    projects: cleanObjects(form.projects), publications: cleanObjects(form.publications), links: cleanObjects(form.links),
    featured: false, published: Boolean(form.published),
  };
}

export default function AdminResearchersPage() {
  const { toast } = useUiStore();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [publicationConfirmed, setPublicationConfirmed] = useState(false);
  const [activeSection, setActiveSection] = useState("introduction");
  const workspaceRef = useRef(null);
  const sections = [
    { id: "introduction", number: "01", label: "Introduction", description: "Identity and focus" },
    { id: "academic", number: "02", label: "Academic background", description: "Interests and skills" },
    { id: "contributions", number: "03", label: "Contributions", description: "Projects and methods" },
    { id: "achievements", number: "04", label: "Achievements", description: "Publications and links" },
    { id: "visibility", number: "05", label: "Review & visibility", description: "Publication controls" },
  ];

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const profiles = await getResearcherProfiles();
      const ownProfiles = Array.isArray(profiles) ? profiles : [];
      setItems(ownProfiles);
      if (ownProfiles.length) {
        setEditingId(ownProfiles[0].id);
        setForm(fromProfile(ownProfiles[0]));
      } else {
        setEditingId(null);
        setForm(EMPTY);
        setPublicationConfirmed(false);
      }
    } catch (error) {
      toast.error(error?.message || "Could not load your researcher profile.");
    } finally {
      setLoading(false);
    }
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const root = workspaceRef.current;
    if (!root) return undefined;
    const targets = [...root.querySelectorAll("[data-research-profile-section]")];
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || document.documentElement.dataset.reducedMotion === "true";
    if (reduced || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("kyu-profile-section-visible"));
      return undefined;
    }
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("kyu-profile-section-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -48px 0px" });
    const activeObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]?.target.id) setActiveSection(visible[0].target.id);
    }, { rootMargin: "-18% 0px -68% 0px", threshold: 0 });
    targets.forEach((target) => { revealObserver.observe(target); activeObserver.observe(target); });
    return () => { revealObserver.disconnect(); activeObserver.disconnect(); };
  }, [loading, items.length]);

  function setField(key, value) { setForm((current) => ({ ...current, [key]: value })); }
  function reset() { setForm(EMPTY); setEditingId(null); setPublicationConfirmed(false); }
  function edit(item) {
    setEditingId(item.id); setForm(fromProfile(item)); setPublicationConfirmed(false);
    workspaceRef.current?.scrollIntoView({ behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth", block: "start" });
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    if (form.published && !publicationConfirmed) {
      toast.error("Please confirm that you reviewed the information and are comfortable making it public.");
      return;
    }
    setSaving(true);
    try {
      const payload = toPayload(form);
      if (editingId) await updateResearcherProfile(editingId, payload);
      else await createResearcherProfile(payload);
      toast.success(editingId ? "Researcher profile updated." : "Researcher profile created.");
      reset();
      await load();
    } catch (error) {
      toast.error(error?.message || "Could not save researcher profile.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item) {
    if (!window.confirm("Delete your researcher directory profile? Your Kyu-R account will not be deleted.")) return;
    try {
      await deleteResearcherProfile(item.id);
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editingId === item.id) reset();
      toast.success("Researcher profile deleted.");
    } catch (error) {
      toast.error(error?.message || "Could not delete profile.");
    }
  }

  return (
    <main className="kyu-admin-research-profile mx-auto w-full max-w-6xl" ref={workspaceRef}>
      <header className="kyu-profile-heading" data-profile-heading>
        <div><span className="kyu-profile-eyebrow">RESEARCHER WORKSPACE</span><h1>My Researcher Profile</h1><p>Manage the research identity and contributions you choose to share.</p></div>
        <div className={`kyu-profile-state ${loading ? "is-loading" : items[0]?.published ? "is-published" : items.length ? "is-draft" : "is-empty"}`}><span className="kyu-profile-state-dot" />{loading ? "Loading profile" : items[0]?.published ? "Public profile" : items.length ? "Private draft" : "Not created"}</div>
      </header>
      <div className="kyu-profile-workspace">
        <aside className="kyu-profile-sidebar" aria-label="Profile editor sections">
          <div className="kyu-profile-sidebar-top"><span className="kyu-profile-sidebar-label">PROFILE SETUP</span><strong>{editingId ? "Edit your profile" : "Create your profile"}</strong><p>Move between sections at any time. Your changes are saved when you submit.</p></div>
          <nav className="kyu-profile-nav">
            {sections.map((section) => (
              <button key={section.id} type="button" className={`kyu-profile-nav-item ${activeSection === section.id ? "is-active" : ""}`} onClick={() => {
                const target = workspaceRef.current?.querySelector(`#${section.id}`);
                target?.scrollIntoView({ behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth", block: "start" });
                setActiveSection(section.id);
              }} aria-current={activeSection === section.id ? "location" : undefined}>
                <span className="kyu-profile-nav-number">{section.number}</span><span className="kyu-profile-nav-copy"><strong>{section.label}</strong><small>{section.description}</small></span><span className="kyu-profile-nav-indicator" />
              </button>
            ))}
          </nav>
          <div className="kyu-profile-sidebar-note"><span aria-hidden="true">ⓘ</span><p>Only publish details and research materials you have permission to share.</p></div>
        </aside>
        <div className="kyu-profile-editor-column">
          <form onSubmit={submit} className="kyu-profile-form">
            <div className="kyu-profile-form-intro"><div><span className="kyu-profile-eyebrow">PROFILE DETAILS</span><h2>{editingId ? "Edit your researcher profile" : "Create your researcher profile"}</h2><p>Your profile is linked to your signed-in Kyu-R account. Account name, username, and profile photo are managed separately in Profile Settings.</p></div>{editingId && <span className="kyu-profile-readonly-tag">ACCOUNT LINKED</span>}</div>

        {editingId && form.account && <div className="flex items-center gap-3 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3">
          {form.account.avatarUrl ? <img src={form.account.avatarUrl} alt="" className="size-11 rounded-full object-cover" /> : <span className="size-11 rounded-full bg-[var(--md-sys-color-secondary-container)]" />}
          <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">Linked Kyu-R account · read only</p><p className="truncate text-sm font-semibold">{form.account.displayName || form.account.username}</p></div>
        </div>}

        <section id="introduction" data-research-profile-section className="kyu-profile-section">
          <div className="kyu-profile-section-heading"><span>01</span><div><h3>Researcher introduction</h3><p>Help visitors understand your role and the kind of research you are involved in.</p></div></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" hint="Optional. If entered, your full name will be publicly visible on your researcher profile. It is not taken from your Google or Kyu-R account. Only add it if you are comfortable sharing it publicly."><Input value={form.fullName} onChange={(event) => setField("fullName", event.target.value)} placeholder="Your full name" maxLength={120} fullWidth /></Field>
            <Field label="Profile URL" hint="Use a public name or nickname you are comfortable displaying." required><Input value={form.slug} onChange={(event) => setField("slug", event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-"))} placeholder="your-researcher-name" required fullWidth /></Field>
            <Field label="Research role" hint="Describe your actual role, such as Co-Researcher or Data Analyst." required><Input value={form.role} onChange={(event) => setField("role", event.target.value)} placeholder="e.g. Co-Researcher" required maxLength={120} fullWidth /></Field>
          </div>
          <Field label="Short introduction" hint="Briefly explain your research focus. Do not include your address, phone number, or daily routine." required><Textarea value={form.summary} onChange={(event) => setField("summary", event.target.value)} required maxLength={500} rows={3} fullWidth /></Field>
          <ListEditor label="Research fields" hint="Broad subjects related to your work, such as environmental science, education, or information technology." items={form.fields} onChange={(value) => setField("fields", value)} placeholder="e.g. Environmental Science" />
        </section>

        <section id="academic" data-research-profile-section className="kyu-profile-section">
          <div className="kyu-profile-section-heading"><span>02</span><div><h3>Academic background</h3><p>Keep this general. Never enter student numbers, exact section, class schedule, or private school documents.</p></div></div>
          <Field label="Track, strand, or pathway" hint="Optional. Enter the wording used by your school. This supports the existing SHS tracks and strands as well as the Strengthened SHS tracks and elective pathways."><Input value={form.academicStrand} onChange={(event) => setField("academicStrand", event.target.value)} placeholder="e.g. Academic · STEM, TVL · ICT, TechPro · Automotive" maxLength={80} fullWidth /></Field>
          <ListEditor label="Research interests" hint="Topics you would like to understand or investigate further." items={form.interests} onChange={(value) => setField("interests", value)} placeholder="e.g. sustainable communities" />
          <ListEditor label="Relevant skills" hint="Only list skills you have practiced. These are not professional qualifications." items={form.expertise} onChange={(value) => setField("expertise", value)} placeholder="e.g. Survey design" />
        </section>

        <section id="contributions" data-research-profile-section className="kyu-profile-section">
          <div className="kyu-profile-section-heading"><span>03</span><div><h3>Research contributions</h3><p>Describe your own work, not only what the group accomplished. Do not disclose confidential participant information or unpublished raw data.</p></div></div>
          <ListEditor label="Individual contributions" hint="Examples: reviewed related literature, prepared survey questions, collected approved data, or helped analyze results." items={form.contributions} onChange={(value) => setField("contributions", value)} placeholder="Describe one contribution" multiline />
          <Field label="Research approach" hint="Optional. Explain the general approach without sharing confidential details."><Textarea value={form.methodology} onChange={(event) => setField("methodology", event.target.value)} rows={3} fullWidth /></Field>
          <ObjectListEditor label="Research projects" hint="Only identify projects you are allowed to share. Never upload raw datasets, participant responses, or restricted documents." items={form.projects} onChange={(value) => setField("projects", value)} addLabel="Add project" fields={[
            { key: "title", label: "Project title", placeholder: "Research project title" },
            { key: "description", label: "Your involvement", placeholder: "Briefly describe the project and your contribution", multiline: true },
            { key: "url", label: "Public project link", hint: "Optional. Use a link that does not expose private files.", placeholder: "https://..." },
          ]} />
        </section>

        <section id="achievements" data-research-profile-section className="kyu-profile-section">
          <div className="kyu-profile-section-heading"><span>04</span><div><h3>Achievements and resources</h3><p>Everything here is optional. Publications, awards, and external links are not required for a complete profile.</p></div></div>
          <ObjectListEditor label="Publications and presentations" hint="A school research presentation may be included. Do not link private school drives or restricted documents." items={form.publications} onChange={(value) => setField("publications", value)} addLabel="Add publication or presentation" fields={[
            { key: "title", label: "Title", placeholder: "Research title or presentation" },
            { key: "citation", label: "Details", placeholder: "Optional event, date, or context" },
            { key: "url", label: "Public link", placeholder: "https://..." },
          ]} />
          <ObjectListEditor label="Public research links" hint="Check link-sharing permissions before publishing." items={form.links} onChange={(value) => setField("links", value)} addLabel="Add public link" fields={[
            { key: "label", label: "Link label", placeholder: "e.g. Research poster" },
            { key: "url", label: "URL", placeholder: "https://..." },
          ]} />
          <Field label="Short biography" hint="Optional. Keep it focused on your research journey, not private family, contact, or location details."><Textarea value={form.biography} onChange={(event) => setField("biography", event.target.value)} rows={3} maxLength={1200} fullWidth /></Field>
        </section>

        <section id="visibility" data-research-profile-section className="kyu-profile-section">
          <div className="kyu-profile-section-heading"><span>05</span><div><h3>Review and visibility</h3><p>Drafts are not shown in the public directory. Publishing makes the information in this profile publicly viewable.</p></div></div>
          <div className="rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3">
            <p className="text-sm font-semibold">Before publishing</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">
              <li>Check that every detail is accurate.</li><li>Remove personal contact details, student numbers, private documents, and sensitive information.</li>
              <li>Make sure project details and links are approved for public sharing.</li><li>Do not include identifiable participant information or confidential research data.</li>
            </ul>
          </div>
          <label className="flex min-h-11 items-start gap-3 rounded-xl border border-[var(--md-sys-color-outline-variant)] p-3 text-sm">
            <input className="mt-1 size-4" type="checkbox" checked={form.published} onChange={(event) => { setField("published", event.target.checked); setPublicationConfirmed(false); }} />
            <span><strong>Publish my researcher profile</strong><span className={hintClass + " block"}>When saved, your profile can appear in Kyu-R's public researcher directory.</span></span>
          </label>
          {form.published && <label className="flex items-start gap-3 rounded-xl bg-[var(--md-sys-color-secondary-container)] p-3 text-sm text-[var(--md-sys-color-on-secondary-container)]">
            <input className="mt-1 size-4" type="checkbox" checked={publicationConfirmed} onChange={(event) => setPublicationConfirmed(event.target.checked)} />
            <span>I reviewed this profile and understand that its information will be publicly visible. I have permission to share the research details and links included here.</span>
          </label>}
        </section>

          <div className="kyu-profile-savebar"><div className="kyu-profile-save-copy"><span className="kyu-profile-save-dot" />{form.published ? "Publishing requires your confirmation" : "Your changes remain private until saved"}</div><div className="kyu-profile-save-actions">
            {editingId && <Button type="button" variant="ghost" onClick={reset} disabled={saving}>Cancel</Button>}
            <Button type="submit" loading={saving} disabled={saving || !asText(form.slug).trim() || !asText(form.role).trim() || !asText(form.summary).trim() || (form.published && !publicationConfirmed)}>{editingId ? "Save changes" : "Create profile"}</Button>
          </div></div>
          </form>
          <section className="kyu-profile-status-panel" data-profile-status>
            <div className="kyu-profile-status-heading"><div><span className="kyu-profile-eyebrow">DIRECTORY STATUS</span><h2>Your profile status</h2><p>Manage the profile currently associated with your account.</p></div></div>
        {loading ? <p role="status" className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Loading your researcher profile…</p> : items.length ? (
          <div className="kyu-profile-status-card">
            <p className="text-sm font-semibold">{items[0].account?.displayName || items[0].account?.username || "Your Kyu-R account"}</p>
            <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">{items[0].role} · /{items[0].slug}</p>
            <p className="mt-1 text-xs">{items[0].published ? "Published in the public directory" : "Saved as a private draft"}</p>
            <div className="kyu-profile-status-actions"><Button size="sm" variant="secondary" onClick={() => edit(items[0])}>Edit profile</Button><Button size="sm" variant="ghost" onClick={() => remove(items[0])}>Delete researcher profile</Button></div>
          </div>
        ) : <div className="rounded-xl border border-dashed border-[var(--md-sys-color-outline-variant)] p-6 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">You have not created your researcher profile yet.</div>}
          </section>
        </div>
      </div>
    </main>
  );
}
AdminResearchersPage.layout = "admin";
