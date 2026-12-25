import Head from "next/head";
import Link from "next/link";
import { ROUTES } from "../../utils/constants";
import { useEffect, useMemo, useRef, useState } from "react";
import { getPublicResearchers } from "../../services/researcher.service";
import { KyuIcon } from "@/components/icons";


function useAboutViewportReveal(containerRef, enabled = true, selector = "section, article, header, [data-kyu-info-reveal]") {
  useEffect(() => {
    const container = containerRef.current;
    if (!enabled || !container) return;
    const targets = Array.from(container.querySelectorAll(selector));
    if (!targets.length) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true";
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("kyu-info-reveal-pending");
        entry.target.classList.add("kyu-info-revealed");
        observer.unobserve(entry.target);
      });
    }, { root: null, rootMargin: "0px 0px -7% 0px", threshold: 0.08 });
    targets.forEach((target) => {
      if (target.closest("nav")) return;
      target.classList.add("kyu-info-reveal-pending");
      observer.observe(target);
    });
    return () => observer.disconnect();
  }, [containerRef, enabled, selector]);
}

const PAGE_DETAILS = {
  "about-us": { title: "About Us", description: "What Kyu-R is, what you can do with it, and how learning and quiz sessions come together." },
  researchers: { title: "Researchers", description: "Research and the people behind Kyu-R." },
  "privacy-policy": { title: "Privacy Policy", description: "How Kyu-R handles information." },
  "terms-of-use": { title: "Terms of Use", description: "Terms that apply when using Kyu-R." },
  "code-of-conduct": { title: "Code of Conduct", description: "Community standards for Kyu-R." },
  "content-guidelines": { title: "Content Guidelines", description: "Guidance for content shared on Kyu-R." },
  licenses: { title: "Licenses", description: "Licenses and acknowledgements." },
};

function ResearchersDirectory() {
  const directoryRef = useRef(null);
  useAboutViewportReveal(directoryRef, true, ":scope > div, :scope > p, :scope > ul > li, :scope > ul, :scope > section");
  const [researchers, setResearchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [search, setSearch] = useState("");
  const [fieldFilter, setFieldFilter] = useState("all");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    getPublicResearchers()
      .then((profiles) => { if (active) setResearchers(profiles); })
      .catch(() => { if (active) setLoadError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [retryCount]);

  const fields = useMemo(() => {
    return [...new Set(researchers.flatMap((researcher) => researcher.fields || []))].sort((a, b) => a.localeCompare(b));
  }, [researchers]);

  const filteredResearchers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return researchers.filter((researcher) => {
      const searchable = [researcher.fullName, researcher.account?.displayName, researcher.account?.username, researcher.role, researcher.summary, ...(researcher.fields || [])].join(" ").toLocaleLowerCase();
      const matchesSearch = !query || searchable.includes(query);
      const matchesField = fieldFilter === "all" || (researcher.fields || []).includes(fieldFilter);
      return matchesSearch && matchesField;
    });
  }, [researchers, search, fieldFilter]);

  return (
    <div ref={directoryRef} className="kyu-info-motion-content mx-auto w-full max-w-6xl">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">The people behind Kyu-R</p>
        <h2 className="mt-2 text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">Meet the research team.</h2>
      </div>
      <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
        This directory introduces the student researchers and contributors involved in Kyu-R, an educational platform developed as part of a Practical Research academic project. Each published profile explains a person's role, areas of work, and contributions. Profile details are shown only when they have been provided.
      </p>

      {loading ? (
        <div role="status" aria-live="polite" aria-atomic="true" aria-busy="true" className="mt-6 flex min-h-20 items-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-5 py-4 text-sm text-[var(--md-sys-color-on-surface-variant)]">
          <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]"><KyuIcon name="clock" className="size-4" /></span>
          Loading researcher directory…
        </div>
      ) : loadError ? (
        <section role="alert" aria-labelledby="researcher-directory-error" className="mt-6 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-5 py-6">
          <h3 id="researcher-directory-error" className="text-base font-semibold text-[var(--md-sys-color-on-surface)]">The researcher directory could not be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Try again to reload the published profiles.</p>
          <button type="button" onClick={() => setRetryCount((count) => count + 1)} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 motion-reduce:transition-none">
            Try again
          </button>
        </section>
      ) : researchers.length > 0 ? (
        <>
          <div className="mt-7 grid gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3 sm:grid-cols-[minmax(0,1fr)_220px] sm:p-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">Search researchers</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name, role, or field"
                className="min-h-11 w-full rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-4 text-sm text-[var(--md-sys-color-on-surface)] outline-none transition focus:border-[var(--md-sys-color-primary)] focus:ring-2 focus:ring-[var(--md-sys-color-primary)]/20"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">Research field</span>
              <select
                value={fieldFilter}
                onChange={(event) => setFieldFilter(event.target.value)}
                className="min-h-11 w-full rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none transition focus:border-[var(--md-sys-color-primary)] focus:ring-2 focus:ring-[var(--md-sys-color-primary)]/20"
              >
                <option value="all">All research fields</option>
                {fields.map((field) => <option key={field} value={field}>{field}</option>)}
              </select>
            </label>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <p role="status" aria-live="polite" aria-atomic="true" className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
              {filteredResearchers.length} {filteredResearchers.length === 1 ? "researcher" : "researchers"}
            </p>
          </div>

          {filteredResearchers.length > 0 ? (
            <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredResearchers.map((researcher) => (
                <li key={researcher.slug}>
                  <Link
                    href={`${ROUTES.ABOUT_US_PAGES.RESEARCHERS}/${encodeURIComponent(researcher.slug)}`}
                    className="group flex h-full min-h-[168px] min-w-0 gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)]/80 bg-[var(--md-sys-color-surface-container-low)] p-4 transition-[background-color,border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[var(--md-sys-color-primary)]/50 hover:bg-[var(--md-sys-color-surface-container)] hover:shadow-md active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] motion-reduce:transform-none motion-reduce:transition-none"
                  >
                    {researcher.account?.avatarUrl ? (
                      <img src={researcher.account.avatarUrl} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]" aria-hidden="true">
                        <KyuIcon name="user" className="h-7 w-7" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{researcher.fullName || researcher.account?.displayName || researcher.account?.username || "Kyu-R Researcher"}</span>
                      <span className="mt-1 block text-xs font-medium text-[var(--md-sys-color-primary)]">{researcher.role}</span>
                      <span className="mt-2 line-clamp-3 block text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{researcher.summary}</span>
                      {Array.isArray(researcher.fields) && researcher.fields.length > 0 && (
                        <span className="mt-3 flex flex-wrap gap-1.5">
                          {researcher.fields.slice(0, 3).map((field) => <span key={field} className="rounded-full bg-[var(--md-sys-color-secondary-container)] px-2 py-1 text-[10px] font-medium text-[var(--md-sys-color-on-secondary-container)]">{field}</span>)}
                          {researcher.fields.length > 3 && <span className="px-1 py-1 text-[10px] text-[var(--md-sys-color-on-surface-variant)]">+{researcher.fields.length - 3}</span>}
                        </span>
                      )}
                    </span>
                    <KyuIcon name="chevronRight" className="mt-1 h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--md-sys-color-primary)] motion-reduce:transition-none" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-[var(--md-sys-color-outline-variant)] px-5 py-8 text-center">
              <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">No matching researchers</p>
              <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Try another name or choose a different research field.</p>
              <button type="button" onClick={() => { setSearch(""); setFieldFilter("all"); }} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--md-sys-color-outline)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 motion-reduce:transition-none">
                Clear search and filters
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-[var(--md-sys-color-outline-variant)] px-5 py-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
            <KyuIcon name="userAdd" className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-base font-semibold">Researcher profiles are being prepared</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
            There are no published researcher profiles yet. Once a profile is added and published, it will automatically appear here with a dedicated page.
          </p>
        </div>
      )}

      <div className="mt-10 border-t border-[var(--md-sys-color-outline-variant)] pt-7 sm:mt-12 sm:pt-8">
        <h2 className="text-lg font-semibold">About these profiles</h2>
        <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">
          Roles and contributions are described as provided by each researcher or confirmed by the Kyu-R team. A profile does not imply academic credentials, institutional affiliation, or publication unless those details are explicitly listed.
        </p>
      </div>
    </div>
  );
}

function ContentGuidelinesContent() {
  const contentGuidelinesRef = useRef(null);
  const [activeSection, setActiveSection] = useState("content-overview");
  const sectionClass = "scroll-mt-24 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 sm:p-7";
  const headingClass = "text-lg font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-xl";
  const paragraphClass = "mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";
  const listClass = "mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";

  useEffect(() => {
    const container = contentGuidelinesRef.current;
    if (!container) return;

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true";
    const revealTargets = Array.from(container.querySelectorAll("[data-kyu-guidelines-reveal]"));
    let revealObserver = null;

    if (!reduceMotion && "IntersectionObserver" in window) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove("kyu-guidelines-reveal-pending");
          entry.target.classList.add("kyu-guidelines-revealed");
          revealObserver.unobserve(entry.target);
        });
      }, { root: null, rootMargin: "0px 0px -7% 0px", threshold: 0.08 });
      revealTargets.forEach((target) => {
        target.classList.add("kyu-guidelines-reveal-pending");
        revealObserver.observe(target);
      });
    }

    const navTargets = Array.from(new Set(
      Array.from(container.querySelectorAll('nav[aria-label="Content Guidelines sections"] a[href^="#"]'))
        .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
        .filter(Boolean)
    ));
    const initialHash = window.location.hash.slice(1);
    if (navTargets.some((target) => target.id === initialHash)) setActiveSection(initialHash);

    const sectionObserver = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) setActiveSection(visible[0].target.id);
    }, { root: null, rootMargin: "-12% 0px -72% 0px", threshold: 0 }) : null;
    navTargets.forEach((target) => sectionObserver?.observe(target));

    return () => {
      revealObserver?.disconnect();
      sectionObserver?.disconnect();
    };
  }, []);

  const handleSectionNavigation = (event, id) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true";
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
    setActiveSection(id);
  };

  return (
    <div ref={contentGuidelinesRef} className="kyu-guidelines-motion mx-auto w-full max-w-6xl">
      <div className="grid min-w-0 gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <details className="group rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 lg:hidden">
            <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[var(--md-sys-color-on-surface)] [&::-webkit-details-marker]:hidden">
              Publishing guide
              <span className="text-[var(--md-sys-color-primary)] transition-transform group-open:rotate-180" aria-hidden="true">⌄</span>
            </summary>
            <nav aria-label="Content Guidelines sections" className="mt-3 grid gap-1 border-t border-[var(--md-sys-color-outline-variant)] pt-3">
              {[
                ["Overview", "content-overview"],
                ["Publishing workflow", "publishing-workflow"],
                ["1. Start with the learner", "purpose-audience"],
                ["2. Clear quiz questions", "quiz-structure"],
                ["3. Fair answer choices", "answer-choices"],
                ["4. Explanations and sources", "explanations-sources"],
                ["5. Accuracy review", "accuracy-review"],
                ["6. Copyright and ownership", "copyright-permissions"],
                ["7. Privacy and information", "privacy-in-content"],
                ["8. Audience suitability", "age-appropriateness"],
                ["9. Accessibility", "accessibility"],
                ["10. Profiles and comments", "profiles-comments"],
                ["11. Publishing checklist", "publishing-checklist"],
                ["12. Corrections and reporting", "review-and-report"],
                ["13. Related policies", "related-policies"],
                ["14. References", "guideline-references"],
              ].map(([label, id]) => <a key={id} href={`#${id}`} onClick={(event) => handleSectionNavigation(event, id)} aria-current={activeSection === id ? "location" : undefined} className="rounded-lg px-2 py-2 text-sm text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-primary)]">{label}</a>)}
            </nav>
          </details>
          <nav aria-label="Content Guidelines sections" className="hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3 lg:block">
            <p className="px-3 pb-3 pt-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--md-sys-color-on-surface-variant)]">Publishing guide</p>
            <div className="grid gap-1">
              {[
                ["Overview", "content-overview"],
                ["Publishing workflow", "publishing-workflow"],
                ["1. Start with the learner", "purpose-audience"],
                ["2. Clear quiz questions", "quiz-structure"],
                ["3. Fair answer choices", "answer-choices"],
                ["4. Explanations and sources", "explanations-sources"],
                ["5. Accuracy review", "accuracy-review"],
                ["6. Copyright and ownership", "copyright-permissions"],
                ["7. Privacy and information", "privacy-in-content"],
                ["8. Audience suitability", "age-appropriateness"],
                ["9. Accessibility", "accessibility"],
                ["10. Profiles and comments", "profiles-comments"],
                ["11. Publishing checklist", "publishing-checklist"],
                ["12. Corrections and reporting", "review-and-report"],
                ["13. Related policies", "related-policies"],
                ["14. References", "guideline-references"],
              ].map(([label, id]) => <a key={id} href={`#${id}`} onClick={(event) => handleSectionNavigation(event, id)} aria-current={activeSection === id ? "location" : undefined} className="rounded-lg px-3 py-2 text-xs font-medium leading-5 text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-primary)]">{label}</a>)}
            </div>
          </nav>
        </aside>

        <main className="min-w-0 space-y-5 sm:space-y-6">
          <header data-kyu-guidelines-reveal id="content-overview" className="scroll-mt-24 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Kyu-R · Creator resources</p>
              <span className="rounded-full bg-[var(--md-sys-color-secondary-container)] px-3 py-1 text-[11px] font-semibold text-[var(--md-sys-color-on-secondary-container)]">Content quality</span>
            </div>
            <h2 className="mt-3 text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">Create content learners can trust.</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
              These guidelines help people create useful, accurate, accessible, and appropriate learning content on Kyu-R. They apply to quizzes, questions, answer choices, explanations, descriptions, images, researcher profiles, comments, and other material shared through the platform.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--md-sys-color-outline-variant)] pt-4 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              <span><strong className="text-[var(--md-sys-color-on-surface)]">Effective:</strong> December 1, 2026</span>
              <span><strong className="text-[var(--md-sys-color-on-surface)]">Last reviewed:</strong> December 1, 2026</span>
            </div>
          </header>

          <section data-kyu-guidelines-reveal id="publishing-workflow" aria-labelledby="workflow-heading" className="scroll-mt-24 rounded-2xl border border-[var(--md-sys-color-outline-variant)] p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">A practical process</p>
                <h2 id="workflow-heading" className="mt-1 text-lg font-bold text-[var(--md-sys-color-on-surface)]">From idea to publish</h2>
              </div>
              <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">A quick creator workflow</p>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["01", "Plan", "Define the topic, audience, and learning objective."],
                ["02", "Create", "Write clear questions and useful explanations."],
                ["03", "Verify", "Check accuracy, sources, permissions, and privacy."],
                ["04", "Publish", "Review readability, accessibility, and suitability."],
              ].map(([number, title, description]) => (
                <div key={number} data-kyu-guidelines-reveal className="rounded-xl bg-[var(--md-sys-color-surface-container-low)] p-4">
                  <span className="text-xs font-bold tabular-nums text-[var(--md-sys-color-primary)]">{number}</span>
                  <h3 className="mt-2 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{title}</h3>
                  <p className="mt-1 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{description}</p>
                </div>
              ))}
            </div>
          </section>

          <div data-kyu-guidelines-reveal className="flex items-center gap-3 pt-2">
            <span className="h-7 w-1 rounded-full bg-[var(--md-sys-color-primary)]" aria-hidden="true" />
            <div><p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">Learning quality</p><p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Build useful questions and explanations</p></div>
          </div>
          <section data-kyu-guidelines-reveal aria-labelledby="purpose-audience" className={sectionClass}>
        <h2 id="purpose-audience" className="text-xl font-bold tracking-tight sm:text-2xl">1. Start with the learner</h2>
        <p className={paragraphClass}>
          Kyu-R is designed for learning, practice, and friendly quiz competition. Content should help people understand a subject, check what they know, or learn from mistakes. Before publishing, consider who will use the material, what they are expected to learn, and whether the content is suitable for that audience.
        </p>
        <ul className={listClass}>
          <li>Choose a clear topic and an appropriate difficulty level.</li>
          <li>Keep questions relevant to the quiz's stated subject and learning purpose.</li>
          <li>Use language suitable for the intended age group and level of experience.</li>
          <li>Explain specialized terms, abbreviations, or unfamiliar context when needed.</li>
          <li>Avoid adding unrelated material simply to make a quiz longer or more difficult.</li>
        </ul>
      </section>

      <section data-kyu-guidelines-reveal aria-labelledby="quiz-structure" className={sectionClass}>
        <h2 id="quiz-structure" className={headingClass}>2. Write clear quiz questions</h2>
        <p className={paragraphClass}>A good question makes it clear what the learner is being asked to do. Whenever possible:</p>
        <ul className={listClass}>
          <li>Ask one main thing at a time and use direct, unambiguous wording.</li>
          <li>Include enough context to answer without guessing what the creator intended.</li>
          <li>Check spelling, grammar, units, names, dates, symbols, and numerical values.</li>
          <li>Use consistent terminology throughout the quiz.</li>
          <li>Avoid trick wording, unnecessary negatives, hidden assumptions, and confusing double meanings.</li>
          <li>Do not rely on color alone, visual position, or an unexplained image to communicate essential information.</li>
        </ul>
        <p className={paragraphClass}>
          If a question has more than one reasonable interpretation or more than one defensible answer, revise it or explain the accepted scope. A difficult question should test the intended knowledge, not the learner's ability to decode unclear wording.
        </p>
      </section>

      <section data-kyu-guidelines-reveal aria-labelledby="answer-choices" className={sectionClass}>
        <h2 id="answer-choices" className={headingClass}>3. Make answer choices fair</h2>
        <ul className={listClass}>
          <li>Ensure the marked correct answer is actually correct for the question as written.</li>
          <li>Make incorrect choices plausible enough to test understanding, but not misleading because of a typo or missing context.</li>
          <li>Keep choices reasonably parallel in grammar, length, and level of detail.</li>
          <li>Avoid clues that reveal the answer through wording, formatting, or an obviously longer choice.</li>
          <li>Do not use “all of the above” or “none of the above” when they make the question ambiguous or weaken what it measures.</li>
          <li>Check that choices do not overlap unless multiple answers are intentionally allowed.</li>
        </ul>
        <p className={paragraphClass}>
          For numerical questions, verify the calculation and units. For questions about changing facts, include a relevant date or time context so an answer does not become misleading as information changes.
        </p>
      </section>

      <section data-kyu-guidelines-reveal aria-labelledby="explanations-sources" className={sectionClass}>
        <h2 id="explanations-sources" className={headingClass}>4. Provide useful explanations and sources</h2>
        <p className={paragraphClass}>
          When the feature allows it, explain why the answer is correct. An explanation should help a learner understand the concept, not merely repeat the answer or say that it is correct.
        </p>
        <ul className={listClass}>
          <li>Explain the key reasoning, rule, formula, or evidence behind the answer.</li>
          <li>For calculations, show the important steps and use consistent units.</li>
          <li>For incorrect choices, clarify a common misconception when doing so would help learning.</li>
          <li>Use reliable and relevant references, especially for scientific, medical, legal, historical, and other consequential claims.</li>
          <li>Identify sources clearly enough that a reader can locate and check them. Include the author or organization, title, and link where available.</li>
          <li>Check that links work and actually support the statement being made.</li>
        </ul>
        <p className={paragraphClass}>
          Do not invent citations, quotations, researchers, studies, statistics, or sources. If a claim is uncertain, disputed, time-sensitive, or based on an interpretation, say so rather than presenting it as settled fact. A source list does not automatically prove that every statement in a quiz is accurate.
        </p>
      </section>

      <section data-kyu-guidelines-reveal aria-labelledby="accuracy-review" className={sectionClass}>
        <h2 id="accuracy-review" className={headingClass}>5. Check accuracy before publishing</h2>
        <p className={paragraphClass}>Creators should review their material before making it available to others. Check for:</p>
        <ul className={listClass}>
          <li>Correct facts, answer keys, formulas, calculations, and explanations.</li>
          <li>Outdated information, especially in subjects where guidance, laws, prices, or events change.</li>
          <li>Missing context, unsupported generalizations, and claims that go beyond the cited evidence.</li>
          <li>Contradictions between the question, choices, correct answer, and explanation.</li>
          <li>Typos, broken links, formatting issues, and images that do not load or match the question.</li>
        </ul>
        <p className={paragraphClass}>
          If you discover a mistake after publishing, correct it promptly. If the error could materially affect a learner's understanding or a completed activity, make the correction clear where practical. Do not quietly leave a known misleading answer in circulation.
        </p>
      </section>

      <div data-kyu-guidelines-reveal className="flex items-center gap-3 pt-2">
        <span className="h-7 w-1 rounded-full bg-[var(--md-sys-color-primary)]" aria-hidden="true" />
        <div><p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">Accuracy and ownership</p><p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Verify claims and respect original work</p></div>
      </div>
      <section data-kyu-guidelines-reveal aria-labelledby="copyright-permissions" className={sectionClass}>
        <h2 id="copyright-permissions" className={headingClass}>6. Respect copyright and ownership</h2>
        <p className={paragraphClass}>
          Publish work you created yourself or material you are legally allowed to use. Copyright may protect writing, illustrations, photographs, music, videos, diagrams, software, and other original creative work. In the Philippines, copyright protection generally arises automatically when an original work is created; a work does not have to display a copyright notice to be protected.
        </p>
        <ul className={listClass}>
          <li>Do not copy entire textbook chapters, paid test banks, articles, answer keys, or other protected material without permission or a valid legal basis.</li>
          <li>Use your own wording when explaining a concept. Do not simply reproduce a source's expression and present it as your own.</li>
          <li>Use images, diagrams, and other media that you created, are licensed to use, are in the public domain, or are otherwise lawfully available for your intended use.</li>
          <li>Follow the conditions of a license, including attribution, non-commercial, share-alike, or modification restrictions where applicable.</li>
          <li>Give credit when required and identify the original creator or source accurately.</li>
          <li>Do not remove watermarks, copyright notices, creator names, or license information to disguise where material came from.</li>
        </ul>
        <p className={paragraphClass}>
          Giving credit is good practice, but attribution by itself does not grant permission to use copyrighted material. Educational purpose also does not automatically make every use fair use. Whether a copyright exception applies depends on the circumstances and applicable law. When in doubt, use original or properly licensed material, obtain permission, or leave the material out.
        </p>
      </section>

      <section data-kyu-guidelines-reveal aria-labelledby="privacy-in-content" className={sectionClass}>
        <h2 id="privacy-in-content" className={headingClass}>7. Protect personal and confidential information</h2>
        <p className={paragraphClass}>
          Do not include personal information in a quiz, profile, image, comment, or attachment unless it is genuinely necessary, lawful, and appropriately authorized. Take extra care because Kyu-R may be used by students and people under 18.
        </p>
        <ul className={listClass}>
          <li>Do not publish passwords, verification codes, private email addresses, phone numbers, home addresses, live locations, or private account details.</li>
          <li>Do not identify a student, research participant, patient, or other private individual in a case study without an appropriate lawful basis and required permission.</li>
          <li>Remove identifying details from examples, screenshots, documents, and research materials when they are not necessary.</li>
          <li>Do not upload confidential school records, unpublished research data, private messages, or another person's work without authorization.</li>
          <li>Do not assume that information shared in a limited-audience room can be republished publicly.</li>
        </ul>
        <p className={paragraphClass}>
          For research-related content, follow the requirements of the relevant school, research supervisor, ethics review process, and applicable privacy rules. Do not use Kyu-R as a repository for identifiable research-participant information unless the project has established that this use is appropriate and authorized.
        </p>
      </section>

      <div data-kyu-guidelines-reveal className="flex items-center gap-3 pt-2">
        <span className="h-7 w-1 rounded-full bg-[var(--md-sys-color-primary)]" aria-hidden="true" />
        <div><p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">Safe and accessible content</p><p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Consider audience, privacy, and inclusive access</p></div>
      </div>
      <section data-kyu-guidelines-reveal aria-labelledby="age-appropriateness" className={sectionClass}>
        <h2 id="age-appropriateness" className={headingClass}>8. Keep content appropriate for its audience</h2>
        <p className={paragraphClass}>
          Content should be suitable for a learning environment that may include younger users. Do not use quizzes or descriptions to shock, intimidate, sexualize, exploit, or target learners.
        </p>
        <ul className={listClass}>
          <li>Do not include sexual content involving minors, sexual exploitation, or material intended to groom or solicit a young person.</li>
          <li>Do not use graphic violence, threats, hateful content, or humiliating examples for entertainment or engagement.</li>
          <li>When a legitimate lesson requires discussion of sensitive topics, use neutral wording, relevant context, and only the detail needed for the educational purpose.</li>
          <li>Avoid stereotypes and examples that demean people based on personal characteristics or circumstances.</li>
          <li>Do not present dangerous instructions as ordinary classroom activities.</li>
        </ul>
        <p className={paragraphClass}>
          If a subject requires mature or sensitive discussion, consider whether Kyu-R is the appropriate place and whether the intended audience can reasonably engage with it safely.
        </p>
      </section>

      <section data-kyu-guidelines-reveal aria-labelledby="accessibility" className={sectionClass}>
        <h2 id="accessibility" className={headingClass}>9. Make content accessible and readable</h2>
        <p className={paragraphClass}>Clear content helps more people understand and participate. Where the format allows:</p>
        <ul className={listClass}>
          <li>Use descriptive titles, headings, and labels.</li>
          <li>Write concise sentences and break long explanations into readable paragraphs or steps.</li>
          <li>Provide meaningful text descriptions for informative images when the feature supports them.</li>
          <li>Do not communicate essential information through color alone.</li>
          <li>Use readable formatting and avoid excessive capitalization, decorative symbols, or emoji that make text difficult to follow.</li>
          <li>For tables, diagrams, and formulas, provide enough surrounding explanation for readers to understand their purpose.</li>
          <li>Use plain language where possible, while keeping necessary technical terms accurate.</li>
        </ul>
        <p className={paragraphClass}>
          Accessibility depends partly on the tools available in each Kyu-R feature. These recommendations are content-creation guidance, not a claim that every user-created item or every part of the platform conforms to a particular accessibility standard.
        </p>
      </section>

      <section data-kyu-guidelines-reveal aria-labelledby="profiles-comments" className={sectionClass}>
        <h2 id="profiles-comments" className={headingClass}>10. Profiles, comments, and community content</h2>
        <p className={paragraphClass}>
          Public profiles and community contributions should be truthful, relevant, and respectful. Researcher profiles should describe roles, interests, methods, education, affiliations, projects, and contributions accurately.
        </p>
        <ul className={listClass}>
          <li>Do not invent degrees, credentials, publications, awards, institutional affiliations, or research findings.</li>
          <li>Distinguish completed work from work in progress, proposals, and personal interests.</li>
          <li>Do not disclose another person's contribution, identity, or affiliation without permission where required.</li>
          <li>Keep comments and replies relevant to the content and avoid spam, personal attacks, or promotional flooding.</li>
          <li>Do not use a profile or comment to impersonate a school, organization, researcher, or public authority.</li>
        </ul>
      </section>

      <div data-kyu-guidelines-reveal className="flex items-center gap-3 pt-2">
        <span className="h-7 w-1 rounded-full bg-[var(--md-sys-color-primary)]" aria-hidden="true" />
        <div><p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">Publishing and accountability</p><p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Review, correct, and share responsibly</p></div>
      </div>
      <section data-kyu-guidelines-reveal aria-labelledby="publishing-checklist" className={sectionClass}>
        <h2 id="publishing-checklist" className={headingClass}>11. Before you publish</h2>
        <p className={paragraphClass}>Take a moment to review your content:</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          <li data-kyu-guidelines-reveal className="rounded-xl border border-[var(--md-sys-color-outline-variant)] p-3 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Is the title and learning purpose clear?</li>
          <li data-kyu-guidelines-reveal className="rounded-xl border border-[var(--md-sys-color-outline-variant)] p-3 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Are the questions, choices, correct answers, and explanations accurate?</li>
          <li data-kyu-guidelines-reveal className="rounded-xl border border-[var(--md-sys-color-outline-variant)] p-3 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Have important claims been checked against reliable sources?</li>
          <li data-kyu-guidelines-reveal className="rounded-xl border border-[var(--md-sys-color-outline-variant)] p-3 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Do you own or have permission to use every image, quotation, and other included material?</li>
          <li data-kyu-guidelines-reveal className="rounded-xl border border-[var(--md-sys-color-outline-variant)] p-3 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Have you removed unnecessary personal or confidential information?</li>
          <li data-kyu-guidelines-reveal className="rounded-xl border border-[var(--md-sys-color-outline-variant)] p-3 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Is the language respectful and suitable for the intended learners?</li>
          <li data-kyu-guidelines-reveal className="rounded-xl border border-[var(--md-sys-color-outline-variant)] p-3 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Can someone understand the content without relying on unclear formatting or visual clues?</li>
          <li data-kyu-guidelines-reveal className="rounded-xl border border-[var(--md-sys-color-outline-variant)] p-3 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Have you checked the content on the device or screen size you can access?</li>
        </ul>
      </section>

      <section data-kyu-guidelines-reveal aria-labelledby="review-and-report" className={sectionClass}>
        <h2 id="review-and-report" className={headingClass}>12. Corrections and reporting</h2>
        <p className={paragraphClass}>
          If you find content that appears inaccurate, copied without authorization, unsafe, privacy-invasive, or otherwise inconsistent with these guidelines, use the available reporting feature or contact <a href="mailto:quimsonchrisjoseph707@gmail.com" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">quimsonchrisjoseph707@gmail.com</a>. Include the relevant quiz, profile, comment, or page and explain the concern clearly.
        </p>
        <p className={paragraphClass}>
          Reports may be reviewed in context. Kyu-R may request clarification, restrict content while reviewing a serious concern, or take action under the Terms of Use and Code of Conduct. A report does not guarantee removal, and users must not submit knowingly false reports or retaliate against someone who raises a concern in good faith.
        </p>
        <p className={paragraphClass}>
          Creators are encouraged to correct their own work when they identify an error or receive a substantiated concern. If a piece of content is removed or restricted, do not immediately repost the same material to evade the decision.
        </p>
      </section>

      <section data-kyu-guidelines-reveal aria-labelledby="related-policies" className={sectionClass}>
        <h2 id="related-policies" className={headingClass}>13. How these guidelines work with other policies</h2>
        <p className={paragraphClass}>
          These guidelines explain how to prepare and share content. They work alongside the <Link href={ROUTES.ABOUT_US_PAGES.TERMS_OF_USE} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Terms of Use</Link>, which set the conditions for using Kyu-R, and the <Link href={ROUTES.ABOUT_US_PAGES.CODE_OF_CONDUCT} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Code of Conduct</Link>, which sets expectations for behavior. The <Link href={ROUTES.ABOUT_US_PAGES.PRIVACY_POLICY} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Privacy Policy</Link> explains how personal information is handled.
        </p>
      </section>

      <section data-kyu-guidelines-reveal aria-labelledby="guideline-references" className={sectionClass}>
        <h2 id="guideline-references" className={headingClass}>14. References and further reading</h2>
        <p className={paragraphClass}>
          These recommendations are informed by established guidance on accessibility, online safety, and copyright. They are adapted for Kyu-R's features and are not a certification, legal opinion, or claim of endorsement by the organizations below.
        </p>
        <ul className="mt-3 space-y-2 text-sm leading-7">
          <li><a href="https://www.w3.org/WAI/tips/writing/" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">W3C Web Accessibility Initiative: Writing for Web Accessibility</a></li>
          <li><a href="https://www.w3.org/WAI/fundamentals/accessibility-principles/" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">W3C: Accessibility Principles</a></li>
          <li><a href="https://www.unicef.org/parenting/child-care/online-privacy" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">UNICEF: Online Privacy Checklist for Parents</a></li>
          <li><a href="https://www.ipophil.gov.ph/help-and-support/copyright/" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Intellectual Property Office of the Philippines: Copyright FAQs</a></li>
          <li><a href="https://www.ipophil.gov.ph/intellectual-property-code-implementing-rules-and-regulations/" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">IPOPHL: Intellectual Property Code and Implementing Rules</a></li>
        </ul>
      </section>
        </main>
      </div>
    </div>
  );
}

function CodeOfConductContent() {
  const conductRef = useRef(null);
  const [activeSection, setActiveSection] = useState("conduct-overview");
  const sectionClass = "scroll-mt-24 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 sm:p-7";
  const headingClass = "text-lg font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-xl";
  const paragraphClass = "mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";
  const listClass = "mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";

  useEffect(() => {
    const container = conductRef.current;
    if (!container) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true";
    const revealTargets = Array.from(container.querySelectorAll("[data-kyu-conduct-reveal]"));
    let revealObserver;
    if (!reduceMotion && "IntersectionObserver" in window) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove("kyu-conduct-reveal-pending");
          entry.target.classList.add("kyu-conduct-revealed");
          revealObserver.unobserve(entry.target);
        });
      }, { root: null, rootMargin: "0px 0px -7% 0px", threshold: 0.08 });
      revealTargets.forEach((target) => {
        target.classList.add("kyu-conduct-reveal-pending");
        revealObserver.observe(target);
      });
    }

    const navTargets = Array.from(new Set(
      Array.from(container.querySelectorAll('nav[aria-label="Code of Conduct sections"] a[href^="#"]'))
        .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
        .filter(Boolean)
    ));
    const initialHash = window.location.hash.slice(1);
    if (navTargets.some((target) => target.id === initialHash)) setActiveSection(initialHash);

    const sectionObserver = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) setActiveSection(visible[0].target.id);
    }, { root: null, rootMargin: "-12% 0px -72% 0px", threshold: 0 }) : null;
    navTargets.forEach((target) => sectionObserver?.observe(target));

    return () => {
      revealObserver?.disconnect();
      sectionObserver?.disconnect();
    };
  }, []);

  const handleSectionNavigation = (event, id) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true";
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
    setActiveSection(id);
  };

  return (
    <div ref={conductRef} className="kyu-conduct-motion mx-auto w-full max-w-6xl">
      <div className="grid min-w-0 gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <details className="group rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 lg:hidden">
            <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[var(--md-sys-color-on-surface)] [&::-webkit-details-marker]:hidden">
              Community standards
              <span className="text-[var(--md-sys-color-primary)] transition-transform group-open:rotate-180" aria-hidden="true">⌄</span>
            </summary>
            <nav aria-label="Code of Conduct sections" className="mt-3 grid gap-1 border-t border-[var(--md-sys-color-outline-variant)] pt-3">
              {[
                ["Overview", "conduct-overview"],
                ["1. Shared commitment", "conduct-commitment"],
                ["2. Positive participation", "positive-conduct"],
                ["3. Harassment and discrimination", "harassment"],
                ["4. Youth safety", "safety-minors"],
                ["5. Privacy and consent", "privacy-respect"],
                ["6. Content standards", "content-standards"],
                ["7. Academic integrity", "academic-integrity"],
                ["8. Multiplayer etiquette", "multiplayer-conduct"],
                ["9. Reporting", "reports"],
                ["10. Review and response", "moderation-response"],
                ["11. Scope", "scope"],
                ["12. Hosts and moderators", "moderator-expectations"],
                ["13. Updates and contact", "updates-contact"],
                ["14. Guiding references", "conduct-foundations"],
              ].map(([label, id]) => <a key={id} href={`#${id}`} onClick={(event) => handleSectionNavigation(event, id)} aria-current={activeSection === id ? "location" : undefined} className="rounded-lg px-2 py-2 text-sm text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-primary)]">{label}</a>)}
            </nav>
          </details>
          <nav aria-label="Code of Conduct sections" className="hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3 lg:block">
            <p className="px-3 pb-3 pt-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--md-sys-color-on-surface-variant)]">Community standards</p>
            <div className="grid gap-1">
              {[
                ["Overview", "conduct-overview"],
                ["1. Shared commitment", "conduct-commitment"],
                ["2. Positive participation", "positive-conduct"],
                ["3. Harassment and discrimination", "harassment"],
                ["4. Youth safety", "safety-minors"],
                ["5. Privacy and consent", "privacy-respect"],
                ["6. Content standards", "content-standards"],
                ["7. Academic integrity", "academic-integrity"],
                ["8. Multiplayer etiquette", "multiplayer-conduct"],
                ["9. Reporting", "reports"],
                ["10. Review and response", "moderation-response"],
                ["11. Scope", "scope"],
                ["12. Hosts and moderators", "moderator-expectations"],
                ["13. Updates and contact", "updates-contact"],
                ["14. Guiding references", "conduct-foundations"],
              ].map(([label, id]) => <a key={id} href={`#${id}`} onClick={(event) => handleSectionNavigation(event, id)} aria-current={activeSection === id ? "location" : undefined} className="rounded-lg px-3 py-2 text-xs font-medium leading-5 text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-primary)]">{label}</a>)}
            </div>
          </nav>
        </aside>

        <div className="min-w-0 space-y-5 sm:space-y-6">
          <div data-kyu-conduct-reveal id="conduct-overview" className="scroll-mt-24 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Kyu-R · Community standards</p>
              <span className="rounded-full bg-[var(--md-sys-color-secondary-container)] px-3 py-1 text-[11px] font-semibold text-[var(--md-sys-color-on-secondary-container)]">Safety and participation</span>
            </div>
            <h2 className="mt-3 text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">A better space to learn together.</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
              Kyu-R is a place to learn, create quizzes, collaborate, and compete. Everyone using it should help make the experience respectful, fair, and safe. This Code explains the behavior expected from account holders, quiz creators, collaborators, hosts, and participants.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--md-sys-color-outline-variant)] pt-4 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              <span><strong className="text-[var(--md-sys-color-on-surface)]">Effective:</strong> December 1, 2026</span>
              <span><strong className="text-[var(--md-sys-color-on-surface)]">Last reviewed:</strong> December 1, 2026</span>
            </div>
          </div>

          <section aria-label="Community principles" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Respect people", "Treat others with dignity, even when you disagree.", "heart-handshake"],
              ["Protect safety", "Do not threaten, exploit, harass, or target others.", "shield-check"],
              ["Learn fairly", "Respect creators, honest work, and fair competition.", "graduation-cap"],
              ["Speak responsibly", "Share thoughtfully and respect personal boundaries.", "messages-square"],
            ].map(([title, description], index) => (
              <div key={title} data-kyu-conduct-reveal className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] p-4">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--md-sys-color-secondary-container)] text-xs font-bold text-[var(--md-sys-color-on-secondary-container)]">{index + 1}</span>
                <h3 className="mt-3 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{title}</h3>
                <p className="mt-1 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{description}</p>
              </div>
            ))}
          </section>

          <section data-kyu-conduct-reveal aria-label="Important safety guidance" className="rounded-2xl border border-[var(--md-sys-color-error)]/30 bg-[var(--md-sys-color-error-container)]/30 p-4 sm:p-5">
            <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Need to report something?</p>
            <p className="mt-1 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Use the reporting feature on the relevant content or contact the Kyu-R operator. If someone is in immediate danger, contact local emergency services or a trusted adult instead of waiting for a platform response.</p>
            <a href="#reports" onClick={(event) => handleSectionNavigation(event, "reports")} className="mt-3 inline-flex min-h-10 items-center text-sm font-semibold text-[var(--md-sys-color-primary)] underline underline-offset-4">How to report a concern</a>
          </section>

          <section data-kyu-conduct-reveal aria-labelledby="conduct-commitment" className={sectionClass}>
        <h2 id="conduct-commitment" className="text-xl font-bold tracking-tight sm:text-2xl">1. Our shared commitment</h2>
        <p className={paragraphClass}>
          Treat people with dignity. Be considerate of different backgrounds, abilities, experiences, and levels of knowledge. Disagreement is allowed; intimidation, humiliation, and personal attacks are not. A person's age, disability, appearance, ethnicity, nationality, language, religion, sex, gender identity or expression, or other personal characteristic must never be used as a reason to mistreat them.
        </p>
        <p className={paragraphClass}>
          You do not have to agree with everyone. You are expected to communicate respectfully, give useful feedback, accept reasonable corrections, and allow others to participate without being targeted.
        </p>
      </section>

      <section data-kyu-conduct-reveal aria-labelledby="positive-conduct" className={sectionClass}>
        <h2 id="positive-conduct" className={headingClass}>2. What good participation looks like</h2>
        <ul className={listClass}>
          <li>Use welcoming, respectful language in quiz descriptions, comments, replies, profiles, and multiplayer sessions.</li>
          <li>Criticize ideas or answers constructively without insulting the person who shared them.</li>
          <li>Give credit to original creators and identify sources when your work relies on outside material.</li>
          <li>Respect boundaries. Stop contacting or tagging someone when they ask you to stop.</li>
          <li>Keep discussions relevant and avoid flooding pages, rooms, or comment threads.</li>
          <li>Help maintain fair play by following room rules and reporting genuine technical exploits or misconduct.</li>
          <li>Consider how your words or content may affect classmates and other learners, especially younger users.</li>
        </ul>
      </section>

      <section data-kyu-conduct-reveal aria-labelledby="harassment" className={sectionClass}>
        <h2 id="harassment" className={headingClass}>3. Harassment, bullying, and discrimination</h2>
        <p className={paragraphClass}>The following behavior is not allowed, whether it happens once in a serious incident or repeatedly over time:</p>
        <ul className={listClass}>
          <li>Bullying, intimidation, threats, stalking, or repeated unwanted contact.</li>
          <li>Insults, slurs, degrading remarks, or hostile treatment targeting a person's identity or personal characteristics.</li>
          <li>Encouraging others to mock, exclude, attack, or mass-report a particular user.</li>
          <li>Unwanted sexual comments, sexual advances, coercion, or sharing sexualized material to target or intimidate someone.</li>
          <li>Publicly humiliating a learner for an incorrect answer, score, rank, language ability, or level of knowledge.</li>
          <li>Retaliating against someone for setting a boundary, reporting a concern, or participating in a review.</li>
        </ul>
        <p className={paragraphClass}>A claim that something was “just a joke” does not automatically make targeted or harmful conduct acceptable.</p>
      </section>

      <section data-kyu-conduct-reveal aria-labelledby="safety-minors" className={sectionClass}>
        <h2 id="safety-minors" className={headingClass}>4. Safety of children and young people</h2>
        <p className={paragraphClass}>
          Kyu-R may be used by students, including people under 18. Interactions must remain appropriate for a learning environment. Adults and older users must not use the platform to exploit a younger user, pressure them into private contact, or take advantage of differences in age, authority, or experience.
        </p>
        <ul className={listClass}>
          <li>Do not groom, sexually exploit, threaten, manipulate, or attempt to isolate a minor.</li>
          <li>Do not request, create, share, or distribute sexual images or sexual content involving anyone under 18.</li>
          <li>Do not solicit a minor's home address, school schedule, personal phone number, passwords, intimate images, or other sensitive details.</li>
          <li>Do not pressure users to move a conversation to another service, meet in person, or keep an unsafe interaction secret.</li>
          <li>Do not use researcher profiles, quiz content, comments, or room interactions to expose or target a student's identity or whereabouts.</li>
        </ul>
        <p className={paragraphClass}>
          If you are a young user and something makes you feel unsafe, stop interacting, preserve relevant evidence if it is safe to do so, use the platform's reporting option, and tell a trusted adult. Do not put yourself at risk to collect evidence or confront the person.
        </p>
      </section>

      <section data-kyu-conduct-reveal aria-labelledby="privacy-respect" className={sectionClass}>
        <h2 id="privacy-respect" className={headingClass}>5. Privacy, consent, and personal information</h2>
        <p className={paragraphClass}>Respect what other people choose to share and what they choose to keep private. You must not:</p>
        <ul className={listClass}>
          <li>Publish another person's private information, such as their address, phone number, private email, school details, credentials, or live location, without a lawful basis and appropriate permission.</li>
          <li>Share private messages, screenshots, recordings, or personal images to shame, threaten, expose, or harass someone.</li>
          <li>Impersonate another user or create a misleading profile using someone else's name, image, or identity.</li>
          <li>Pressure another person to reveal personal information or provide access to their account.</li>
          <li>Use information visible on a profile or in a room for harassment, unwanted contact, or off-platform targeting.</li>
        </ul>
        <p className={paragraphClass}>
          Do not assume that information shared in a private room or limited-audience context is permission to repost it elsewhere. If you accidentally expose personal information, remove or correct it where possible and report the incident if someone may be at risk.
        </p>
      </section>

      <section data-kyu-conduct-reveal aria-labelledby="content-standards" className={sectionClass}>
        <h2 id="content-standards" className={headingClass}>6. Content that does not belong on Kyu-R</h2>
        <p className={paragraphClass}>Do not publish, upload, or distribute content that:</p>
        <ul className={listClass}>
          <li>Promotes violence, credible threats, self-harm, abuse, exploitation, or dangerous wrongdoing.</li>
          <li>Contains sexual exploitation or sexual content involving minors, or uses sexualized material to harass another person.</li>
          <li>Promotes hatred, dehumanization, or discrimination against a person or group.</li>
          <li>Contains malware, phishing links, scams, fraudulent offers, or attempts to steal credentials.</li>
          <li>Violates another person's copyright, trademark, privacy, or other legal rights.</li>
          <li>Reveals confidential school, workplace, research, or personal information without authorization.</li>
          <li>Is deliberately deceptive, impersonates an official source, or presents fabricated educational material as verified information.</li>
        </ul>
        <p className={paragraphClass}>
          Educational discussion may address difficult or sensitive subjects when there is a legitimate learning purpose and the material is presented responsibly. Context does not excuse threats, exploitation, targeted harassment, or prohibited material.
        </p>
      </section>

      <section data-kyu-conduct-reveal aria-labelledby="academic-integrity" className={sectionClass}>
        <h2 id="academic-integrity" className={headingClass}>7. Academic integrity and fair competition</h2>
        <p className={paragraphClass}>
          Kyu-R supports practice and friendly competition. Do not undermine another person's learning or a session's fairness by:
        </p>
        <ul className={listClass}>
          <li>Using unauthorized answer sharing, impersonation, or another person's account to gain an unfair result.</li>
          <li>Manipulating scores, rankings, room participation, timers, or game outcomes.</li>
          <li>Exploiting bugs or technical weaknesses to disrupt a quiz or obtain an advantage.</li>
          <li>Passing off another creator's quiz, explanation, or research as your own.</li>
          <li>Knowingly submitting misleading questions or answer keys to sabotage learners or manipulate results.</li>
        </ul>
        <p className={paragraphClass}>
          Follow the rules set by your teacher, school, or event organizer when using Kyu-R for an assigned activity. Platform participation does not authorize cheating or bypassing an institution's academic-integrity requirements.
        </p>
      </section>

      <section data-kyu-conduct-reveal aria-labelledby="multiplayer-conduct" className={sectionClass}>
        <h2 id="multiplayer-conduct" className={headingClass}>8. Multiplayer and room etiquette</h2>
        <ul className={listClass}>
          <li>Hosts should communicate room expectations clearly and avoid using host controls to bully, threaten, or unfairly target participants.</li>
          <li>Participants should avoid spam, disruptive behavior, deliberate delays, and attempts to interfere with another player's connection or answers.</li>
          <li>Do not flood room codes or invitations into unrelated spaces or join private rooms without permission.</li>
          <li>Accept legitimate game outcomes and report suspected exploits through the available reporting channel rather than retaliating.</li>
          <li>Do not use chat, quiz prompts, usernames, or other available fields to send threats, slurs, or unwanted sexual content.</li>
        </ul>
      </section>

      <section data-kyu-conduct-reveal aria-labelledby="reports" className={sectionClass}>
        <h2 id="reports" className={headingClass}>9. Reporting a concern</h2>
        <p className={paragraphClass}>
          If you encounter conduct that may violate this Code, use the reporting feature available on the relevant content or contact the Kyu-R operator at <a href="mailto:quimsonchrisjoseph707@gmail.com" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">quimsonchrisjoseph707@gmail.com</a>. Include enough detail to help identify the content or incident, such as the relevant username, quiz, comment, room, approximate time, and a concise description.
        </p>
        <p className={paragraphClass}>
          Share only information relevant to the report. If you have screenshots or other evidence, do not repost them publicly; provide them privately only when necessary and safe. Do not include passwords or unrelated sensitive information.
        </p>
        <p className={paragraphClass}>
          Reports should be made honestly and in good faith. Do not fabricate evidence, knowingly make false accusations, or use reporting tools to punish someone for a disagreement. Retaliation against a person for raising a good-faith concern is prohibited.
        </p>
        <p className={paragraphClass}>
          If someone appears to be in immediate danger, do not rely on a platform report as an emergency response. Contact appropriate local emergency services or a trusted adult who can help.
        </p>
      </section>

      <section data-kyu-conduct-reveal aria-labelledby="moderation-response" className={sectionClass}>
        <h2 id="moderation-response" className={headingClass}>10. How concerns may be handled</h2>
        <p className={paragraphClass}>
          Reports may be reviewed by the Kyu-R operator or an authorized moderator. Reviews may consider the available content, context, relevant platform records, prior conduct, and the potential risk to users. Not every report will result in a violation finding, and the operator may need to request clarification.
        </p>
        <p className={paragraphClass}>Depending on the circumstances, possible actions include:</p>
        <ul className={listClass}>
          <li>Providing guidance or asking a user to correct or remove content.</li>
          <li>Issuing a warning or setting limits on contact or participation.</li>
          <li>Removing, hiding, or restricting content, comments, profiles, or room access.</li>
          <li>Temporarily restricting features or suspending an account while a serious concern is reviewed.</li>
          <li>Permanently disabling an account for severe, repeated, or unlawful conduct.</li>
          <li>Preserving relevant information or referring a matter to an appropriate authority where required or permitted by law.</li>
        </ul>
        <p className={paragraphClass}>
          Responses should be proportionate to the seriousness, context, evidence, and potential harm. The operator may take urgent protective action without advance notice when necessary to address a credible safety or security risk. Where appropriate and safe, the affected user may be given an explanation and a way to request reconsideration.
        </p>
        <p className={paragraphClass}>
          Kyu-R will handle reports with care and limit access to report details where reasonably practicable. Absolute confidentiality cannot be guaranteed if information must be shared to investigate a concern, protect someone, or comply with law.
        </p>
      </section>

      <section data-kyu-conduct-reveal aria-labelledby="scope" className={sectionClass}>
        <h2 id="scope" className={headingClass}>11. Where this Code applies</h2>
        <p className={paragraphClass}>
          This Code applies to activity on Kyu-R, including accounts, profiles, quizzes, collaboration, comments, replies, reactions, reports, notifications, and multiplayer rooms. It also applies to conduct outside Kyu-R when that conduct is directly connected to a Kyu-R activity or community relationship and creates a credible risk to a user or the community.
        </p>
        <p className={paragraphClass}>
          This does not give Kyu-R general authority over users' private lives or unrelated disagreements. Any response to off-platform conduct should be limited to matters with a meaningful connection to the safety, rights, or integrity of the Kyu-R community and handled consistently with applicable law.
        </p>
      </section>

      <section data-kyu-conduct-reveal aria-labelledby="moderator-expectations" className={sectionClass}>
        <h2 id="moderator-expectations" className={headingClass}>12. Expectations for hosts and moderators</h2>
        <p className={paragraphClass}>
          People given host, researcher, or moderation responsibilities should use those responsibilities fairly and only for their intended purpose. Access or status is not permission to intimidate users, expose private information, retaliate against reporters, or apply rules selectively.
        </p>
        <ul className={listClass}>
          <li>Explain room or community rules clearly and apply them consistently.</li>
          <li>Use only the access and controls needed for the assigned responsibility.</li>
          <li>Do not disclose report details or private user information except when necessary and authorized.</li>
          <li>Declare or step back from a review when a personal conflict could reasonably affect impartiality.</li>
          <li>Do not promise a particular outcome or claim an investigation is complete when it is not.</li>
        </ul>
      </section>

      <section data-kyu-conduct-reveal aria-labelledby="updates-contact" className={sectionClass}>
        <h2 id="updates-contact" className={headingClass}>13. Updates and contact</h2>
        <p className={paragraphClass}>
          This Code may be updated as Kyu-R's features and community needs change. The current version and its effective date will be published on this page. Serious concerns, questions, or suggestions about these standards may be sent to the Kyu-R operator.
        </p>
        <div className="mt-4 rounded-xl border border-[var(--md-sys-color-outline-variant)] p-4">
          <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Community and safety contact</p>
          <a href="mailto:quimsonchrisjoseph707@gmail.com" className="mt-1 inline-flex min-h-10 items-center break-all text-sm font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">quimsonchrisjoseph707@gmail.com</a>
          <p className="mt-2 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">For urgent danger, contact appropriate local emergency services rather than waiting for an email response.</p>
        </div>
      </section>

      <section data-kyu-conduct-reveal aria-labelledby="conduct-foundations" className={sectionClass}>
        <h2 id="conduct-foundations" className={headingClass}>14. Guiding references</h2>
        <p className={paragraphClass}>
          These standards draw on established community-conduct practices and child online-safety guidance. They are adapted for Kyu-R's learning and multiplayer context, rather than copied as a certification or claim of affiliation.
        </p>
        <ul className="mt-3 space-y-2 text-sm leading-7">
          <li><a href="https://www.contributor-covenant.org/version/2/1/code_of_conduct/" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Contributor Covenant, version 2.1</a></li>
          <li><a href="https://make.wordpress.org/handbook/community-code-of-conduct/" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">WordPress Community Code of Conduct</a></li>
          <li><a href="https://www.unicef.org/philippines/reports/digichamps" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">UNICEF Philippines: DigiChamps, Digital Responsibility Module</a></li>
          <li><a href="https://www.unicef.org/digitaleducation/safety" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">UNICEF Digital Education: Safety</a></li>
        </ul>
      </section>
        </div>
      </div>
    </div>
  );
}

function TermsOfUseContent() {
  const termsRef = useRef(null);
  const [activeSection, setActiveSection] = useState("terms-overview");
  const sectionClass = "scroll-mt-24 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 sm:p-7";
  const headingClass = "text-lg font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-xl";
  const paragraphClass = "mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";
  const subheadingClass = "mt-6 text-base font-semibold text-[var(--md-sys-color-on-surface)] sm:text-lg";
  const listClass = "mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";

  useEffect(() => {
    const container = termsRef.current;
    if (!container) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true";
    const revealTargets = Array.from(container.querySelectorAll("[data-kyu-terms-reveal]"));
    let revealObserver;
    if (!reduceMotion && "IntersectionObserver" in window) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove("kyu-terms-reveal-pending");
          entry.target.classList.add("kyu-terms-revealed");
          revealObserver.unobserve(entry.target);
        });
      }, { root: null, rootMargin: "0px 0px -7% 0px", threshold: 0.08 });
      revealTargets.forEach((target) => {
        target.classList.add("kyu-terms-reveal-pending");
        revealObserver.observe(target);
      });
    }

    const navIds = ["terms-overview", "terms-operator", "acceptance", "accounts", "platform-use", "quiz-content", "user-content-rights", "platform-ip", "multiplayer", "moderation", "availability", "account-closure", "disclaimers", "liability", "third-party-services", "changes-to-terms", "law-and-contact", "legal-references"];
    const sectionObserver = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) {
        const target = visible[0].target;
        setActiveSection(target.id || target.getAttribute("aria-labelledby") || "terms-overview");
      }
    }, { root: null, rootMargin: "-12% 0px -72% 0px", threshold: 0 }) : null;
    navIds.forEach((id) => {
      const target = document.getElementById(id);
      if (target) sectionObserver?.observe(target);
    });
    return () => {
      revealObserver?.disconnect();
      sectionObserver?.disconnect();
    };
  }, []);

  const handleSectionNavigation = (event, id) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true";
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
    setActiveSection(id);
  };

  return (
    <div ref={termsRef} className="kyu-terms-motion mx-auto w-full max-w-6xl">
      <div className="grid min-w-0 gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <details className="group rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 lg:hidden">
            <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[var(--md-sys-color-on-surface)] [&::-webkit-details-marker]:hidden">
              Agreement sections
              <span className="text-[var(--md-sys-color-primary)] transition-transform group-open:rotate-180" aria-hidden="true">⌄</span>
            </summary>
            <nav aria-label="Terms of Use sections" className="mt-3 grid gap-1 border-t border-[var(--md-sys-color-outline-variant)] pt-3">
              {[
                ["Overview", "terms-overview"],
                ["1. About Kyu-R", "terms-operator"],
                ["2. Agreement", "acceptance"],
                ["3. Accounts", "accounts"],
                ["4. Acceptable use", "platform-use"],
                ["5. Quiz content", "quiz-content"],
                ["6. Your content", "user-content-rights"],
                ["7. Platform rights", "platform-ip"],
                ["8. Multiplayer", "multiplayer"],
                ["9. Moderation", "moderation"],
                ["10. Availability", "availability"],
                ["11. Account closure", "account-closure"],
                ["12. Disclaimers", "disclaimers"],
                ["13. Liability", "liability"],
                ["14. Third-party services", "third-party-services"],
                ["15. Changes", "changes-to-terms"],
                ["16. Law and contact", "law-and-contact"],
                ["17. Legal references", "legal-references"],
              ].map(([label, id]) => <a key={id} href={`#${id}`} onClick={(event) => handleSectionNavigation(event, id)} aria-current={activeSection === id ? "location" : undefined} className="rounded-lg px-2 py-2 text-sm text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-primary)]">{label}</a>)}
            </nav>
          </details>
          <nav aria-label="Terms of Use sections" className="hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3 lg:block">
            <p className="px-3 pb-3 pt-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--md-sys-color-on-surface-variant)]">Agreement sections</p>
            <div className="grid gap-1">
              {[
                ["Overview", "terms-overview"],
                ["1. About Kyu-R", "terms-operator"],
                ["2. Agreement", "acceptance"],
                ["3. Accounts", "accounts"],
                ["4. Acceptable use", "platform-use"],
                ["5. Quiz content", "quiz-content"],
                ["6. Your content", "user-content-rights"],
                ["7. Platform rights", "platform-ip"],
                ["8. Multiplayer", "multiplayer"],
                ["9. Moderation", "moderation"],
                ["10. Availability", "availability"],
                ["11. Account closure", "account-closure"],
                ["12. Disclaimers", "disclaimers"],
                ["13. Liability", "liability"],
                ["14. Third-party services", "third-party-services"],
                ["15. Changes", "changes-to-terms"],
                ["16. Law and contact", "law-and-contact"],
                ["17. Legal references", "legal-references"],
              ].map(([label, id]) => <a key={id} href={`#${id}`} onClick={(event) => handleSectionNavigation(event, id)} aria-current={activeSection === id ? "location" : undefined} className="rounded-lg px-3 py-2 text-xs font-medium leading-5 text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-primary)]">{label}</a>)}
            </div>
          </nav>
        </aside>

        <div className="min-w-0 space-y-5 sm:space-y-6">
          <div data-kyu-terms-reveal id="terms-overview" className="scroll-mt-24 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Kyu-R · User agreement</p>
              <span className="rounded-full bg-[var(--md-sys-color-secondary-container)] px-3 py-1 text-[11px] font-semibold text-[var(--md-sys-color-on-secondary-container)]">Terms and conditions</span>
            </div>
            <h2 className="mt-3 text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">The rules for using Kyu-R.</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
              These Terms explain the conditions for accessing and using Kyu-R. They apply to account holders, quiz creators, collaborators, and people who participate in quiz rooms or use publicly available parts of the platform. Read them together with the Privacy Policy, Code of Conduct, and Content Guidelines.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--md-sys-color-outline-variant)] pt-4 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              <span><strong className="text-[var(--md-sys-color-on-surface)]">Effective:</strong> December 1, 2026</span>
              <span><strong className="text-[var(--md-sys-color-on-surface)]">Last reviewed:</strong> December 1, 2026</span>
            </div>
          </div>

          <section data-kyu-terms-reveal aria-label="Agreement at a glance" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Use fairly", "Use Kyu-R for lawful learning and collaboration."],
              ["Protect access", "Keep your account and sign-in details secure."],
              ["Respect rights", "Share content only when you have permission."],
              ["Be responsible", "Follow platform rules and applicable law."],
            ].map(([title, description], index) => (
              <div key={title} className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] p-4">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--md-sys-color-secondary-container)] text-xs font-bold text-[var(--md-sys-color-on-secondary-container)]">{index + 1}</span>
                <h3 className="mt-3 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{title}</h3>
                <p className="mt-1 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{description}</p>
              </div>
            ))}
          </section>

          <section data-kyu-terms-reveal aria-labelledby="terms-operator" className={sectionClass}>
        <h2 id="terms-operator" className="text-xl font-bold tracking-tight sm:text-2xl">1. About Kyu-R and the operator</h2>
        <p className={paragraphClass}>
          Kyu-R is an interactive learning and quiz platform developed by a student research team as part of an academic Practical Research project. It provides features for creating, organizing, sharing, and answering quizzes, viewing quiz results, and participating in multiplayer quiz sessions. Some community and researcher-profile features may also be available.
        </p>
        <p className={paragraphClass}>
          Kyu-R is a student research project and should not be understood as an official school service, accredited assessment, or examination provider unless the relevant institution has expressly confirmed that status. Its development for a Practical Research subject does not, by itself, mean that the school owns, operates, sponsors, or endorses the platform. These Terms do not create an employment, agency, partnership, or formal educational relationship between users and the research team or school.
        </p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="acceptance" className={sectionClass}>
        <h2 id="acceptance" className={headingClass}>2. Agreement to these Terms</h2>
        <p className={paragraphClass}>
          By accessing or using Kyu-R, you agree to follow these Terms and the related platform policies that apply to your activity. If you do not agree, do not create an account or continue using the features covered by these Terms. If you use Kyu-R on behalf of a school, organization, or another person, you must have authority to do so and remain responsible for complying with applicable rules.
        </p>
        <p className={paragraphClass}>
          If you are not legally able to enter into an agreement on your own, you should use Kyu-R only with the involvement and permission of a parent, legal guardian, or other responsible adult where required by applicable law. Schools and educators should ensure they have the necessary authority and permissions before directing students to provide personal information or publish work through the platform.
        </p>
        <p className={paragraphClass}>
          These Terms should be read alongside the <Link href={ROUTES.ABOUT_US_PAGES.PRIVACY_POLICY} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Privacy Policy</Link>, <Link href={ROUTES.ABOUT_US_PAGES.CODE_OF_CONDUCT} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Code of Conduct</Link>, and <Link href={ROUTES.ABOUT_US_PAGES.CONTENT_GUIDELINES} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Content Guidelines</Link>. If a feature has additional rules displayed within it, those rules also apply to that feature.
        </p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="accounts" className={sectionClass}>
        <h2 id="accounts" className={headingClass}>3. Accounts and account security</h2>
        <p className={paragraphClass}>Some Kyu-R features require an account. When creating or maintaining one, you agree to:</p>
        <ul className={listClass}>
          <li>Provide information that is accurate to the best of your knowledge and update it when it materially changes.</li>
          <li>Use a username and profile information that do not impersonate another person or mislead other users.</li>
          <li>Keep your sign-in credentials, verification links, and authentication codes confidential.</li>
          <li>Take reasonable steps to prevent unauthorized use of your account and notify the operator if you believe it has been compromised.</li>
          <li>Use your own account and not sell, rent, transfer, or share access in a way that compromises security or misrepresents who is using it.</li>
        </ul>
        <p className={paragraphClass}>
          You are responsible for activity carried out through your account to the extent permitted by law, except where that activity results from circumstances for which you are not legally responsible. The operator may take reasonable steps to secure an account, verify ownership, or restrict access when there is a credible security concern.
        </p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="platform-use" className={sectionClass}>
        <h2 id="platform-use" className={headingClass}>4. Acceptable use</h2>
        <p className={paragraphClass}>You may use Kyu-R for lawful learning, teaching, quiz creation, collaboration, and friendly competition. You must not use the platform to:</p>
        <ul className={listClass}>
          <li>Harass, threaten, bully, stalk, humiliate, discriminate against, or target another person.</li>
          <li>Publish content that is unlawful, defamatory, threatening, exploitative, sexually explicit involving minors, or otherwise prohibited by applicable law.</li>
          <li>Impersonate another person, misrepresent your identity or qualifications, or falsely claim that Kyu-R endorses your content.</li>
          <li>Cheat, manipulate scores or rankings, exploit a bug, interfere with a quiz session, or intentionally disrupt another person's participation.</li>
          <li>Attempt unauthorized access to accounts, rooms, APIs, databases, or administrative features.</li>
          <li>Use bots, scripts, automated requests, scraping, or other methods to overload, probe, extract, or interfere with the service without the operator's permission.</li>
          <li>Upload malware, malicious links, deceptive content, or material intended to compromise another user's device or account.</li>
          <li>Use content or personal information in a way that violates another person's privacy, publicity, intellectual property, or other legal rights.</li>
          <li>Use Kyu-R to conduct unlawful activities or encourage others to do so.</li>
        </ul>
        <p className={paragraphClass}>The examples above are not exhaustive. The operator may act against conduct that creates a credible risk to users, the platform, or the rights of others, while considering the context and applicable law.</p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="quiz-content" className={sectionClass}>
        <h2 id="quiz-content" className={headingClass}>5. Quizzes, answers, and educational content</h2>
        <p className={paragraphClass}>
          Quiz creators are responsible for the questions, answer choices, explanations, descriptions, images, and other material they submit. Make reasonable efforts to ensure that your content is accurate, understandable, relevant to its subject, and appropriate for its intended audience.
        </p>
        <ul className={listClass}>
          <li>Do not knowingly publish false or misleading answer keys, fabricated sources, or explanations presented as verified facts.</li>
          <li>Do not copy or upload textbooks, articles, illustrations, photographs, test banks, or other protected material unless you own the rights or have permission or another lawful basis to use it.</li>
          <li>Do not include private, confidential, or sensitive information about yourself or another person in quiz content.</li>
          <li>Respect collaboration permissions and do not claim another person's work as your own.</li>
          <li>Review your quiz before publishing and correct material when you discover a meaningful error.</li>
        </ul>
        <p className={paragraphClass}>
          Kyu-R provides tools for creating and answering quizzes; it does not guarantee that every user-created question, answer, explanation, score, or ranking is accurate or suitable for a particular educational purpose. A quiz result is not a formal grade, professional qualification, or official assessment unless an authorized institution separately establishes that status.
        </p>
        <p className={paragraphClass}>
          Users should apply their own judgment and consult appropriate learning materials, educators, or qualified professionals when accuracy is important. Kyu-R does not promise that using the platform will produce a particular academic result or level of mastery.
        </p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="user-content-rights" className={sectionClass}>
        <h2 id="user-content-rights" className={headingClass}>6. Your content and the permission you give Kyu-R</h2>
        <p className={paragraphClass}>
          You retain ownership of content you create, to the extent that you own the rights to it. Uploading or publishing content does not automatically transfer its copyright or other intellectual property rights to Kyu-R.
        </p>
        <p className={paragraphClass}>
          When you submit content, you give the Kyu-R operator a non-exclusive, worldwide, royalty-free permission to host, store, reproduce, format, display, and transmit that content only as reasonably necessary to operate, maintain, secure, and provide the features you choose to use. This includes displaying a published quiz to people you share it with, presenting questions during a game, and preserving the records needed for collaboration or quiz history.
        </p>
        <p className={paragraphClass}>
          This permission lasts while the content is available through the service and for a reasonable period afterward where copies remain in backups, logs, or records that cannot immediately be removed, or where retention is necessary for security, legal compliance, dispute resolution, or platform integrity. It does not give Kyu-R the right to sell your content as a separate product or claim authorship of it.
        </p>
        <p className={paragraphClass}>
          You confirm that you have the rights, permissions, and authority needed to submit the content and grant this limited permission. If content includes another person's work, likeness, personal information, or contribution, you must have a lawful basis to include it.
        </p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="platform-ip" className={sectionClass}>
        <h2 id="platform-ip" className={headingClass}>7. Kyu-R's intellectual property</h2>
        <p className={paragraphClass}>
          The Kyu-R name, branding, original interface elements, software, design, and other materials created for the platform are owned by or used with permission by their respective rights holders. They are protected by applicable intellectual property laws. These Terms do not grant you ownership of the platform or permission to copy, redistribute, reverse engineer, or commercially exploit its protected components except where applicable law or a separate license permits it.
        </p>
        <p className={paragraphClass}>
          You may use Kyu-R through the features made available to you. Do not remove ownership notices, misuse the Kyu-R name or branding, or suggest that your independent work is officially endorsed by Kyu-R without written permission.
        </p>
        <p className={paragraphClass}>
          Third-party names, logos, libraries, and materials remain the property of their respective owners and may be governed by separate licenses. See the <Link href={ROUTES.ABOUT_US_PAGES.LICENSES} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Licenses</Link> page for applicable acknowledgements.
        </p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="multiplayer" className={sectionClass}>
        <h2 id="multiplayer" className={headingClass}>8. Multiplayer rooms and shared sessions</h2>
        <p className={paragraphClass}>
          Multiplayer features allow users to host or join quiz sessions. Room hosts are responsible for sharing room access only with intended participants and choosing appropriate settings. Participants must follow the host's reasonable session instructions and the platform's community rules.
        </p>
        <ul className={listClass}>
          <li>Do not share private room codes publicly if the host intended the room to remain private.</li>
          <li>Do not disrupt a session, exploit timing or reconnection behavior, impersonate another participant, or interfere with game results.</li>
          <li>Understand that network interruptions, device limitations, browser behavior, or service outages may affect participation and session continuity.</li>
          <li>Do not assume that a room, invitation, or game result will remain available indefinitely.</li>
        </ul>
        <p className={paragraphClass}>
          Kyu-R may use room and participation information to coordinate sessions, support reconnection, calculate results, and investigate abuse. The platform cannot guarantee uninterrupted multiplayer access or that every session will complete exactly as expected.
        </p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="moderation" className={sectionClass}>
        <h2 id="moderation" className={headingClass}>9. Reports, moderation, and enforcement</h2>
        <p className={paragraphClass}>
          Kyu-R provides reporting and administrative tools to help address content or conduct concerns. Submitting a report does not guarantee that the reported material will be removed or that a particular action will be taken. Reports may be reviewed in context and may require additional information.
        </p>
        <p className={paragraphClass}>Where reasonably necessary and proportionate, the operator may:</p>
        <ul className={listClass}>
          <li>Review content or activity reported as potentially violating these Terms or platform policies.</li>
          <li>Remove, hide, restrict, or unpublish content that violates applicable rules or creates a credible risk.</li>
          <li>Restrict a feature, room, or account while investigating a serious security or safety concern.</li>
          <li>Suspend or terminate access for repeated, serious, or unlawful violations.</li>
          <li>Preserve relevant records or disclose information when required or permitted by law.</li>
        </ul>
        <p className={paragraphClass}>
          Enforcement decisions should consider the seriousness of the conduct, available evidence, impact on others, prior violations, and applicable law. Where appropriate and safe to do so, the operator may provide notice and an opportunity to explain or appeal a decision. Nothing in this section prevents urgent action needed to protect users, the service, or legal rights.
        </p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="availability" className={sectionClass}>
        <h2 id="availability" className={headingClass}>10. Service availability and changes</h2>
        <p className={paragraphClass}>
          Kyu-R is provided as an evolving online service. Features may be added, changed, paused, or discontinued to maintain the platform, address security issues, improve usability, or respond to operational and legal requirements. The operator may perform maintenance or deploy updates that temporarily affect access.
        </p>
        <p className={paragraphClass}>
          The operator will make reasonable efforts to keep the service useful and reliable, but does not guarantee that Kyu-R will always be available, error-free, compatible with every device, or free from interruptions, data loss, or security incidents. Users should keep their own copies of important original work where appropriate.
        </p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="account-closure" className={sectionClass}>
        <h2 id="account-closure" className={headingClass}>11. Suspension, termination, and account closure</h2>
        <p className={paragraphClass}>
          You may stop using Kyu-R at any time. If account deletion or closure is available through the platform, follow the provided process; otherwise, contact the operator using the privacy contact in the Privacy Policy.
        </p>
        <p className={paragraphClass}>
          The operator may suspend or terminate access where there is a serious or repeated breach of these Terms, a security risk, unlawful activity, or another legitimate operational reason. Where reasonably practicable, notice and an explanation will be provided, except where doing so would compromise an investigation, security, another person's rights, or a legal obligation.
        </p>
        <p className={paragraphClass}>
          Closing an account does not necessarily erase every record immediately. Some quiz content, collaboration history, results, moderation records, or technical records may remain where necessary for other users' work, platform integrity, security, dispute handling, or legal obligations. Personal information will be handled according to the Privacy Policy and applicable law. Where the platform anonymizes an account, some content or records may remain without the former public account identity.
        </p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="disclaimers" className={sectionClass}>
        <h2 id="disclaimers" className={headingClass}>12. Disclaimers and responsibility</h2>
        <p className={paragraphClass}>
          To the extent permitted by law, Kyu-R is provided on an “as available” basis. The operator does not warrant that user-created content is complete, accurate, current, suitable for every learner, or free from third-party rights issues. The operator is not responsible for independent statements or actions of users merely because those users have accounts on the platform.
        </p>
        <p className={paragraphClass}>
          You are responsible for reviewing content before relying on it, maintaining appropriate copies of important work, protecting your account, and ensuring that your use of Kyu-R complies with applicable laws and institutional rules.
        </p>
        <p className={paragraphClass}>
          Nothing in these Terms excludes, restricts, or waives a right, remedy, duty, or liability that cannot lawfully be excluded or restricted under Philippine law. If a disclaimer or limitation is not enforceable in a particular circumstance, it applies only to the extent legally permitted.
        </p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="liability" className={sectionClass}>
        <h2 id="liability" className={headingClass}>13. Limitation of liability</h2>
        <p className={paragraphClass}>
          To the extent permitted by applicable law, the operator will not be liable for indirect, incidental, special, or consequential loss arising from use of, or inability to use, Kyu-R, including loss resulting from a third-party network or service, user-generated content, or an interruption beyond the operator's reasonable control.
        </p>
        <p className={paragraphClass}>
          This section does not exclude liability for fraud, willful misconduct, gross negligence, obligations that cannot legally be limited, or any other liability that applicable law does not allow the operator to exclude. Nothing here removes rights that users may have under mandatory consumer, privacy, or other protective laws.
        </p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="third-party-services" className={sectionClass}>
        <h2 id="third-party-services" className={headingClass}>14. Third-party services and links</h2>
        <p className={paragraphClass}>
          Kyu-R depends on third-party infrastructure and may link to external websites or services. Those services are operated independently and may have their own terms, privacy notices, availability, and security practices. The operator does not control external services and is not responsible for their independent content or practices, subject to rights and responsibilities that cannot be excluded by law.
        </p>
        <p className={paragraphClass}>Your use of a third-party service may also be governed by the terms you have with that provider.</p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="changes-to-terms" className={sectionClass}>
        <h2 id="changes-to-terms" className={headingClass}>15. Changes to these Terms</h2>
        <p className={paragraphClass}>
          These Terms may be updated when Kyu-R's features, operational needs, or legal requirements change. The current version will be published on this page with its effective date. If a change materially affects users' rights or obligations, the operator should provide reasonable notice and, where required, obtain renewed agreement before the change applies.
        </p>
        <p className={paragraphClass}>Continuing to use Kyu-R after an updated version takes effect may indicate acceptance only where that method of acceptance is valid under applicable law. If you do not agree to a material change, stop using the affected service and contact the operator if you need assistance with your account or content.</p>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="law-and-contact" className={sectionClass}>
        <h2 id="law-and-contact" className={headingClass}>16. Governing law and contact</h2>
        <p className={paragraphClass}>
          These Terms are generally governed by the laws of the Republic of the Philippines, without removing any mandatory legal protections that apply to a user in their circumstances. Disputes should first be raised with the operator in good faith where practical. This does not prevent a user from seeking assistance from a competent authority or exercising a legal right or remedy.
        </p>
        <div className="mt-4 rounded-xl border border-[var(--md-sys-color-outline-variant)] p-4">
          <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Kyu-R project contact</p>
          <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Chris Joseph Quimson</p>
          <p className="mt-3 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Contact</p>
          <a href="mailto:quimsonchrisjoseph707@gmail.com" className="mt-1 inline-flex min-h-10 items-center break-all text-sm font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">quimsonchrisjoseph707@gmail.com</a>
        </div>
      </section>

      <section data-kyu-terms-reveal aria-labelledby="legal-references" className={sectionClass}>
        <h2 id="legal-references" className={headingClass}>17. Legal references</h2>
        <p className={paragraphClass}>
          These Terms are intended to be read consistently with applicable Philippine law, including rules on intellectual property and electronic transactions. They are a platform agreement, not legal advice or a guarantee that every provision will be enforceable in every circumstance. The operator should obtain qualified legal review before relying on these Terms as a final legal contract.
        </p>
        <ul className="mt-3 space-y-2 text-sm leading-7">
          <li><a href="https://ldr.senate.gov.ph/legislative%2Bissuances/Republic%20Act%20No.%208293" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Republic Act No. 8293 – Intellectual Property Code of the Philippines</a></li>
          <li><a href="https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/3888" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Republic Act No. 8792 – Electronic Commerce Act of 2000</a></li>
        </ul>
      </section>
        </div>
      </div>
    </div>
  );
}

function PrivacyPolicyContent() {
  const privacyRef = useRef(null);
  const [activeSection, setActiveSection] = useState("privacy-overview");

  useEffect(() => {
    const container = privacyRef.current;
    if (!container) return;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true";
    const revealTargets = Array.from(container.querySelectorAll("[data-kyu-privacy-reveal]"));
    let revealObserver;
    if (!reducedMotion && "IntersectionObserver" in window) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove("kyu-privacy-reveal-pending");
          entry.target.classList.add("kyu-privacy-revealed");
          revealObserver.unobserve(entry.target);
        });
      }, { root: null, rootMargin: "0px 0px -7% 0px", threshold: 0.08 });
      revealTargets.forEach((target) => { target.classList.add("kyu-privacy-reveal-pending"); revealObserver.observe(target); });
    }
    let activeObserver;
    const sectionTargets = Array.from(container.querySelectorAll("[data-kyu-privacy-section]"));
    if ("IntersectionObserver" in window && sectionTargets.length) {
      activeObserver = new IntersectionObserver((entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((x, y) => y.intersectionRatio - x.intersectionRatio);
        const currentId = visible[0]?.target.id || visible[0]?.target.getAttribute("aria-labelledby");
        if (currentId) setActiveSection(currentId);
      }, { root: null, rootMargin: "-12% 0px -68% 0px", threshold: [0, 0.1, 0.25, 0.5] });
      sectionTargets.forEach((target) => activeObserver.observe(target));
    }
    return () => { revealObserver?.disconnect(); activeObserver?.disconnect(); };
  }, []);

  const navigateToSection = (event, id) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true";
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    window.history.replaceState(window.history.state, "", "#" + id);
    setActiveSection(id);
  };

  const sectionClass = "scroll-mt-24 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 sm:p-7";
  const headingClass = "mt-2 text-xl font-semibold tracking-tight sm:text-2xl";
  const paragraphClass = "mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";
  const subheadingClass = "mt-6 text-base font-semibold text-[var(--md-sys-color-on-surface)] sm:text-lg";
  const listClass = "mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";

  return (
    <div ref={privacyRef} className="kyu-privacy-motion mx-auto w-full max-w-6xl">
      <div className="grid min-w-0 gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <details className="group rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 lg:hidden">
            <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[var(--md-sys-color-on-surface)] [&::-webkit-details-marker]:hidden">
              On this page
              <span className="text-[var(--md-sys-color-primary)] transition-transform group-open:rotate-180" aria-hidden="true">⌄</span>
            </summary>
            <nav aria-label="Privacy policy sections" className="mt-3 grid gap-1 border-t border-[var(--md-sys-color-outline-variant)] pt-3">
              {[
                ["Overview", "privacy-overview"],
                ["1. Responsibility", "privacy-controller"],
                ["2. Information handled", "information-we-handle"],
                ["3. Why we use it", "purposes"],
                ["4. Legal basis", "legal-basis"],
                ["5. Visibility", "visibility"],
                ["6. Sharing", "sharing"],
                ["7. Retention", "retention"],
                ["8. Security", "security"],
                ["9. Your rights", "your-rights"],
                ["10. Minors", "minors"],
                ["11. Third-party services", "third-party"],
                ["12. Policy changes", "changes"],
                ["13. Legal references", "privacy-law"],
              ].map(([label, id]) => <a key={id} href={`#${id}`} aria-current={activeSection === id ? "location" : undefined} onClick={(event) => navigateToSection(event, id)} className={`rounded-lg px-2 py-2 text-sm transition-colors duration-200 hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-primary)] ${activeSection === id ? "bg-[var(--md-sys-color-secondary-container)] font-semibold text-[var(--md-sys-color-primary)]" : "text-[var(--md-sys-color-on-surface-variant)]"}`}>{label}</a>)}
            </nav>
          </details>
          <nav aria-label="Privacy policy sections" className="hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3 lg:block">
            <p className="px-3 pb-3 pt-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--md-sys-color-on-surface-variant)]">On this page</p>
            <div className="grid gap-1">
              {[
                ["Overview", "privacy-overview"],
                ["1. Responsibility", "privacy-controller"],
                ["2. Information handled", "information-we-handle"],
                ["3. Why we use it", "purposes"],
                ["4. Legal basis", "legal-basis"],
                ["5. Visibility", "visibility"],
                ["6. Sharing", "sharing"],
                ["7. Retention", "retention"],
                ["8. Security", "security"],
                ["9. Your rights", "your-rights"],
                ["10. Minors", "minors"],
                ["11. Third-party services", "third-party"],
                ["12. Policy changes", "changes"],
                ["13. Legal references", "privacy-law"],
              ].map(([label, id]) => <a key={id} href={`#${id}`} aria-current={activeSection === id ? "location" : undefined} onClick={(event) => navigateToSection(event, id)} className={`rounded-lg px-3 py-2 text-xs font-medium leading-5 transition-colors duration-200 hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-primary)] ${activeSection === id ? "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-primary)]" : "text-[var(--md-sys-color-on-surface-variant)]"}`}>{label}</a>)}
            </div>
          </nav>
        </aside>

        <div className="min-w-0 space-y-5 sm:space-y-6">
          <div id="privacy-overview" data-kyu-privacy-section data-kyu-privacy-reveal className="scroll-mt-24 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Kyu-R · Privacy notice</p>
          <span className="rounded-full bg-[var(--md-sys-color-secondary-container)] px-3 py-1 text-[11px] font-semibold text-[var(--md-sys-color-on-secondary-container)]">Policy information</span>
        </div>
        <h2 className="mt-3 text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">Your privacy, explained clearly.</h2>
        <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
          This policy explains how Kyu-R handles information when you create an account, manage a profile, create or play quizzes, join multiplayer rooms, or use community features. It is written for the features currently represented in the Kyu-R application and database. It is not a promise that information is never processed by the third-party services needed to operate the platform.
        </p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--md-sys-color-outline-variant)] pt-4 text-xs text-[var(--md-sys-color-on-surface-variant)]">
          <span><strong className="text-[var(--md-sys-color-on-surface)]">Effective:</strong> December 1, 2026</span>
          <span><strong className="text-[var(--md-sys-color-on-surface)]">Last reviewed:</strong> December 1, 2026</span>
        </div>
      </div>

      <section data-kyu-privacy-reveal className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Information", "Account, quiz, activity, and technical details."],
          ["Purpose", "Operate, maintain, and protect Kyu-R."],
          ["Visibility", "Some published and shared activity can be seen by others."],
          ["Your choices", "You can contact the project about your privacy rights."],
        ].map(([title, description], index) => (
          <div key={title} className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] p-4">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--md-sys-color-secondary-container)] text-xs font-bold text-[var(--md-sys-color-on-secondary-container)]">{index + 1}</span>
            <h3 className="mt-3 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{title}</h3>
            <p className="mt-1 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{description}</p>
          </div>
        ))}
      </section>

      <section data-kyu-privacy-section data-kyu-privacy-reveal aria-labelledby="privacy-controller" className={sectionClass}>
        <h2 id="privacy-controller" className="text-xl font-bold tracking-tight sm:text-2xl">1. Who is responsible for your information?</h2>
        <p className={paragraphClass}>
          Kyu-R is developed by a student research team as part of an academic Practical Research project. The team maintains the platform for the purposes and activities described in the project. However, the fact that this is a school research project does not, by itself, establish that the school operates Kyu-R or is responsible for the platform's data processing. The identity of the Personal Information Controller must be confirmed with the research adviser or appropriate school representative based on who actually determines the purposes and means of processing personal information. This notice should be reviewed and completed with that guidance before collecting personal information from research participants or other users.
        </p>
        <div className="mt-4 rounded-xl border border-[var(--md-sys-color-outline-variant)] p-4">
          <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Research project</p>
          <p className="mt-1 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Kyu-R, a student-led Practical Research project.</p>
          <p className="mt-3 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Designated project contact</p>
          <a href="mailto:quimsonchrisjoseph707@gmail.com" className="mt-1 inline-flex min-h-10 items-center break-all text-sm font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">quimsonchrisjoseph707@gmail.com</a>
          <p className="mt-2 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">Use this address for privacy questions and requests relating to access, correction, objection, or deletion of personal data.</p>
        </div>
      </section>

      <section data-kyu-privacy-section data-kyu-privacy-reveal aria-labelledby="information-we-handle" className={sectionClass}>
        <h2 id="information-we-handle" className={headingClass}>2. Information Kyu-R handles</h2>
        <p className={paragraphClass}>
          The information involved depends on which features you use. Some information is supplied by you; other information is created when the platform performs an action, such as recording a quiz result or delivering a notification.
        </p>

        <h3 className={subheadingClass}>Account and sign-in information</h3>
        <ul className={listClass}>
          <li>Email address and account identifier used to recognize your account.</li>
          <li>Username and display name, which identify you within Kyu-R.</li>
          <li>An optional profile image URL field (\`avatar_url\`) associated with your account, if one is present. The current Profile Settings screen does not provide a profile-photo upload feature.</li>
          <li>If you use Google sign-in, the Google profile-photo URL (\`photoURL\`) made available through Firebase Authentication may be used to display your profile image.</li>
          <li>Sign-in and email-verification state needed to authenticate your account and protect access.</li>
        </ul>
        <p className={paragraphClass}>Kyu-R uses Firebase Authentication for account authentication. Your password is handled by the authentication provider; the Kyu-R user table stores account identity information and does not contain a password field.</p>
        <p className={paragraphClass}>For the standard avatar component, Kyu-R uses the linked Google profile photo when one is available through Firebase Authentication. If no Google photo is available or the image cannot load, the component displays initials. It does not use the database \`avatar_url\` field as an image source. Some other views, such as the published researcher directory, may display an account image URL supplied in profile data. The image shown can therefore depend on the part of Kyu-R you are using.</p>
        <p className={paragraphClass}>Kyu-R does not currently offer a profile-photo upload control in Profile Settings. The presence of the database field does not mean that users can upload an image through that screen.</p>

        <h3 className={subheadingClass}>Quiz and learning information</h3>
        <ul className={listClass}>
          <li>Quizzes you create, including titles, descriptions, subject, difficulty, publication status, questions, answer choices, and explanations.</li>
          <li>Quiz versions and collaboration records, including which account created, saved, or collaborated on quiz material.</li>
          <li>Answers submitted during quiz sessions and information needed to evaluate those answers.</li>
          <li>Results such as scores, correct and incorrect answer counts, finishing rank, completion time, and quiz history.</li>
          <li>Performance and activity records used to display your progress and previous quiz activity.</li>
        </ul>

        <h3 className={subheadingClass}>Multiplayer and room information</h3>
        <ul className={listClass}>
          <li>Room code, host account, selected quiz, game mode, room visibility, player limit, and session status.</li>
          <li>Player participation and session state, including information needed to manage joining, answering, disconnecting, reconnecting, and finishing a session.</li>
          <li>Player names and game results that may be shown to other participants in the same room or session.</li>
        </ul>

        <h3 className={subheadingClass}>Community, moderation, and notification information</h3>
        <ul className={listClass}>
          <li>Reports you submit, the reported quiz, question, or comment, your selected reason, and the report's review status.</li>
          <li>Announcement comments and replies, reactions, and the account associated with each contribution.</li>
          <li>In-app notifications, including their message, related announcement or reply, creation time, and read status.</li>
        </ul>

        <h3 className={subheadingClass}>Researcher profile information</h3>
        <p className={paragraphClass}>
          Accounts with the Researcher role may create a separate researcher profile. Depending on what the researcher chooses to provide, this can include a profile URL, role, short introduction, academic track, strand or pathway, research fields, interests, expertise, methodology, contributions, projects, publications, education, affiliations, awards, links, and custom sections. Published researcher profiles can be publicly accessible. Do not include private contact details, student numbers, home addresses, or other sensitive information in a public profile.
        </p>

        <h3 className={subheadingClass}>Device, browser, and technical information</h3>
        <p className={paragraphClass}>
          When your browser or device connects to Kyu-R and its service providers, technical information may be generated or processed to deliver the service, maintain connections, diagnose errors, prevent abuse, and protect platform security. Depending on the request and provider, this may include an IP address, request time, browser or device details, connection information, and diagnostic or server logs. These details can also be recorded by the infrastructure providers that host or secure the website, API, authentication, and database. Kyu-R should not use this wording to imply that every listed field is stored in its own application database.
        </p>

        <h3 className={subheadingClass}>Information stored in your browser</h3>
        <p className={paragraphClass}>
          The web app uses browser local storage for selected appearance preferences, such as theme and reduced-motion settings. During email registration, it temporarily stores the email address, display name, and username needed to complete account setup after email verification; the app removes that pending-registration entry when setup is completed or certain registration errors occur. Browser storage is different from the account records stored on Kyu-R's servers. Clearing browser storage may reset local preferences or interrupt an unfinished registration.
        </p>
      </section>

      <section data-kyu-privacy-section data-kyu-privacy-reveal aria-labelledby="purposes" className={sectionClass}>
        <h2 id="purposes" className={headingClass}>3. Why we use this information</h2>
        <p className={paragraphClass}>Kyu-R uses information only for purposes connected to providing, maintaining, and protecting the platform, including to:</p>
        <ul className={listClass}>
          <li>Create and authenticate accounts, verify email addresses, support sign-in, and help users recover account access.</li>
          <li>Display profiles, usernames, and profile images, including a profile-photo URL supplied by Google for a linked Google account when available.</li>
          <li>Save, organize, publish, retrieve, and collaborate on quizzes and their questions.</li>
          <li>Run quiz sessions, process submitted answers, calculate scores, show results, and maintain quiz history and performance features.</li>
          <li>Create and manage multiplayer rooms, coordinate player participation, and support reconnect and session recovery.</li>
          <li>Deliver in-app announcements and notifications, and support comments, replies, and reactions.</li>
          <li>Receive and review reports, enforce platform rules, investigate misuse, and protect users and the service.</li>
          <li>Maintain service reliability, troubleshoot errors, prevent unauthorized access, and investigate security incidents.</li>
          <li>Meet applicable legal obligations and establish, exercise, or defend legal claims when necessary.</li>
        </ul>
        <p className={paragraphClass}>
          Kyu-R does not need your account password in its profile database to provide these features. Do not send passwords, verification codes, or private authentication links to another user or through a quiz, profile, or comment.
        </p>
      </section>

      <section data-kyu-privacy-section data-kyu-privacy-reveal aria-labelledby="legal-basis" className={sectionClass}>
        <h2 id="legal-basis" className={headingClass}>4. Legal basis and privacy principles</h2>
        <p className={paragraphClass}>
          Under the Philippine Data Privacy Act of 2012 (Republic Act No. 10173) and its Implementing Rules and Regulations, personal data must be handled transparently, for legitimate and specified purposes, and proportionately. Depending on the particular activity, processing must rely on an applicable lawful basis under the Act, such as the data subject's consent where required, the performance of a contract or steps requested before entering one, compliance with a legal obligation, or another basis permitted by law. A general acceptance of this policy is not a substitute for consent where separate, specific consent is legally required.
        </p>
        <p className={paragraphClass}>
          We aim to collect only information relevant to the feature being used, keep information reasonably accurate, restrict access according to role and purpose, and avoid retaining identifiable information longer than necessary. If a new feature changes the type of information collected or how it is used, this notice should be reviewed and updated before that processing begins.
        </p>
      </section>

      <section data-kyu-privacy-section data-kyu-privacy-reveal aria-labelledby="visibility" className={sectionClass}>
        <h2 id="visibility" className={headingClass}>5. What other people can see</h2>
        <p className={paragraphClass}>Not every item associated with an account is public. Visibility depends on the feature and its settings.</p>
        <ul className={listClass}>
          <li><strong className="text-[var(--md-sys-color-on-surface)]">Public or shared content:</strong> published quizzes and published researcher profiles may be available to other users or visitors, according to the relevant feature's visibility rules.</li>
          <li><strong className="text-[var(--md-sys-color-on-surface)]">Your account identity:</strong> your display name, username, and profile image may appear in profiles, quiz experiences, rooms, leaderboards, or other areas where users need to identify one another.</li>
          <li><strong className="text-[var(--md-sys-color-on-surface)]">Multiplayer sessions:</strong> people in the same room may see participant identities, participation state, and session results needed for the shared game.</li>
          <li><strong className="text-[var(--md-sys-color-on-surface)]">Community contributions:</strong> announcement comments, replies, and reactions are associated with your account and may be visible to people who can view that announcement.</li>
          <li><strong className="text-[var(--md-sys-color-on-surface)]">Private account records:</strong> your email address, authentication credentials, and account-management records are not intended to be displayed as public profile fields.</li>
        </ul>
        <p className={paragraphClass}>Think carefully before publishing a quiz, researcher profile, comment, or other contribution. Other people may copy, quote, or retain information that was made publicly available, even if you later edit or remove the original.</p>
      </section>

      <section data-kyu-privacy-section data-kyu-privacy-reveal aria-labelledby="sharing" className={sectionClass}>
        <h2 id="sharing" className={headingClass}>6. When information may be shared</h2>
        <p className={paragraphClass}>Kyu-R does not make account information available to other users simply because they use the platform. Information may be disclosed in the following limited circumstances:</p>
        <ul className={listClass}>
          <li><strong className="text-[var(--md-sys-color-on-surface)]">Other users:</strong> where you publish content, participate in a shared room, or contribute to a visible discussion, as described above.</li>
          <li><strong className="text-[var(--md-sys-color-on-surface)]">Authorized administrators and moderators:</strong> where access is needed to operate the service, review reports, address abuse, manage accounts, or investigate technical or security issues. Access should be limited to people with an authorized role and a legitimate need.</li>
          <li><strong className="text-[var(--md-sys-color-on-surface)]">Service providers:</strong> Kyu-R uses Firebase Authentication for sign-in and Supabase for database services. If a Google profile-photo URL is used, the browser requests the image from the host specified by that URL, which may be a Google image host. That image host may receive technical request information, such as IP address and browser details. Providers involved in hosting, delivery, monitoring, or security may also process technical information as needed to operate their services.</li>
          <li><strong className="text-[var(--md-sys-color-on-surface)]">Legal and safety purposes:</strong> information may be disclosed where required by law, valid legal process, or where reasonably necessary to protect users, the public, or the platform, subject to applicable law.</li>
        </ul>
        <p className={paragraphClass}>Kyu-R should not sell personal information or use it for unrelated commercial purposes. If a future feature introduces advertising, marketing, analytics, or a new data recipient, this notice must be updated and any required notice or consent must be obtained before that use begins.</p>
      </section>

      <section data-kyu-privacy-section data-kyu-privacy-reveal aria-labelledby="retention" className={sectionClass}>
        <h2 id="retention" className={headingClass}>7. How long information is kept</h2>
        <p className={paragraphClass}>
          Kyu-R does not apply one universal retention period to every record. Account information is kept while an account is active and for as long as reasonably necessary for account administration, security, legal obligations, and dispute handling. Quiz content, versions, collaboration records, session results, history, reports, comments, and notifications may remain for as long as their feature requires them or as needed to preserve platform integrity and relevant records.
        </p>
        <p className={paragraphClass}>
          Some records may be retained after an account is closed or anonymized. For example, the database includes an account-anonymization process that replaces certain public identity fields with a generic deleted-account identity and removes some account-linked records. It may preserve quiz content, ownership transfers, or historical records needed by the platform. Therefore, account closure should not be described as an immediate erasure of every item ever associated with the account.
        </p>
        <p className={paragraphClass}>
          Technical logs held by infrastructure providers may follow their own retention schedules. Information should be securely deleted, anonymized, or otherwise disposed of when it is no longer needed, subject to lawful retention requirements and the practical operation of the service. Kyu-R should publish more specific retention periods once they have been formally set and verified for each data category.
        </p>
      </section>

      <section data-kyu-privacy-section data-kyu-privacy-reveal aria-labelledby="security" className={sectionClass}>
        <h2 id="security" className={headingClass}>8. How information is protected</h2>
        <p className={paragraphClass}>
          Kyu-R uses measures represented in its current architecture, including authenticated API access, role-based authorization, server-side validation, restricted database access policies, and separation of authentication from ordinary profile records. These controls are intended to reduce unauthorized access, alteration, loss, or disclosure.
        </p>
        <p className={paragraphClass}>
          No website, database, network, or storage method can be guaranteed completely secure. Users should keep their sign-in methods private, use a unique password with their authentication provider, sign out on shared devices, and report suspected account misuse. If a personal data breach occurs, the responsible operator must assess and handle it in accordance with applicable legal requirements, including any required notifications.
        </p>
      </section>

      <section data-kyu-privacy-section data-kyu-privacy-reveal aria-labelledby="your-rights" className={sectionClass}>
        <h2 id="your-rights" className={headingClass}>9. Your rights under Philippine data privacy law</h2>
        <p className={paragraphClass}>Subject to the conditions and exceptions in the Data Privacy Act, you may have the right to:</p>
        <ul className={listClass}>
          <li>Be informed about whether your personal data is being processed and how it is used.</li>
          <li>Request access to personal data held about you and information about its processing.</li>
          <li>Request correction of inaccurate or incomplete personal data.</li>
          <li>Object to processing in circumstances provided by law, including certain processing based on consent or legitimate interests.</li>
          <li>Request erasure or blocking where the legal requirements are met and no applicable exception requires continued retention.</li>
          <li>Request data portability where the right applies.</li>
          <li>Claim damages or lodge a complaint with the National Privacy Commission where the legal requirements are met.</li>
        </ul>
        <p className={paragraphClass}>
          To exercise a right, contact Kyu-R through the privacy contact channel published at the top of this policy. Include enough information for the operator to verify and understand your request, but do not send your password or verification code. The operator may need to ask for reasonable proof of account ownership before disclosing or changing account information. Requests will be handled within the periods and subject to the conditions required by applicable law.
        </p>
        <p className={paragraphClass}>
          You may also consult the <a href="https://privacy.gov.ph/data-subject-rights/" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">National Privacy Commission's explanation of data subject rights</a> or contact the National Privacy Commission through its official website.
        </p>
      </section>

      <section data-kyu-privacy-section data-kyu-privacy-reveal aria-labelledby="minors" className={sectionClass}>
        <h2 id="minors" className={headingClass}>10. Students and users under 18</h2>
        <p className={paragraphClass}>
          Kyu-R may be used in learning settings by students, including people who are under 18. Users should provide only information that is needed for their account and the activity they are completing. Do not place sensitive personal information, private school records, student numbers, home addresses, personal phone numbers, or information about another person in a quiz, public profile, room name, or comment.
        </p>
        <p className={paragraphClass}>
          Where a user's age or the nature of a processing activity means that parental or guardian involvement or consent is required by applicable law, the operator must put an appropriate process in place. A school, teacher, or other organizer should not assume that using Kyu-R automatically gives it permission to submit students' personal information or to publish their work or identities.
        </p>
      </section>

      <section data-kyu-privacy-section data-kyu-privacy-reveal aria-labelledby="third-party" className={sectionClass}>
        <h2 id="third-party" className={headingClass}>11. Third-party services and external links</h2>
        <p className={paragraphClass}>
          Kyu-R relies on external service providers for parts of its operation, including Firebase Authentication and Supabase database services. When a linked Google profile photo is displayed, the browser requests the image from the host specified by the Google profile-photo URL. That image host may receive technical request information, such as the IP address and browser details. Each provider handles its own processing under its privacy terms, which Kyu-R does not control.
        </p>
        <p className={paragraphClass}>
          Pages on Kyu-R may link to external websites. An external site has its own operator, security practices, and privacy policy. Review those terms before submitting information to it.
        </p>
      </section>

      <section data-kyu-privacy-section data-kyu-privacy-reveal aria-labelledby="changes" className={sectionClass}>
        <h2 id="changes" className={headingClass}>12. Changes to this policy</h2>
        <p className={paragraphClass}>
          This policy may be revised when Kyu-R changes its features, data practices, service providers, or legal obligations. The updated version will be published on this page with a revised effective or review date. If a change materially affects how existing personal data is used, Kyu-R should provide any additional notice or obtain any consent required by law.
        </p>
      </section>

      <section data-kyu-privacy-section data-kyu-privacy-reveal aria-labelledby="privacy-law" className={sectionClass}>
        <h2 id="privacy-law" className={headingClass}>13. Legal reference</h2>
        <p className={paragraphClass}>
          This notice is informed by the Philippine Data Privacy Act of 2012 (Republic Act No. 10173), its Implementing Rules and Regulations, and guidance published by the National Privacy Commission. It is a platform privacy notice, not legal advice or a certification of compliance. The operator remains responsible for confirming the actual data flows, lawful bases, service-provider arrangements, retention schedule, and operational contact details before publication.
        </p>
        <ul className="mt-3 space-y-2 text-sm leading-7">
          <li><a href="https://privacy.gov.ph/Data-Privacy-Act/" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Republic Act No. 10173 – Data Privacy Act of 2012</a></li>
          <li><a href="https://privacy.gov.ph/implementing-rules-regulations-data-privacy-act-2012/" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Implementing Rules and Regulations</a></li>
          <li><a href="https://privacy.gov.ph/data-subject-rights/" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">National Privacy Commission – Data Subject Rights</a></li>
        </ul>
      </section>
        </div>
      </div>
    </div>
  );
}

function AboutUsContent() {
  const revealRootRef = useRef(null);

  useEffect(() => {
    const root = revealRootRef.current;
    if (!root) return;

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      || document.documentElement.dataset.reducedMotion === "true";
    const targets = root.querySelectorAll("[data-kyu-reveal]");

    if (reduceMotion || !("IntersectionObserver" in window)) return;

    targets.forEach((target) => target.classList.add("kyu-about-us-reveal-pending"));

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("kyu-about-us-reveal-pending");
        entry.target.classList.add("kyu-about-us-revealed");
        observer.unobserve(entry.target);
      });
    }, { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  const sectionClass = "mt-14 border-t border-[var(--md-sys-color-outline-variant)] pt-10 sm:mt-16 sm:pt-12";
  const eyebrowClass = "text-xs font-semibold uppercase tracking-[0.16em] text-[var(--md-sys-color-primary)]";
  const headingClass = "mt-2 text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl";
  const paragraphClass = "mt-3 max-w-3xl text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base sm:leading-8";

  const features = [
    {
      number: "01",
      title: "Create quizzes",
      description: "Prepare questions and answer choices, organize a topic, and build a quiz that others can take.",
      iconName: "create",
    },
    {
      number: "02",
      title: "Practice independently",
      description: "Answer available quizzes at your own pace and use each attempt as a chance to check what you remember.",
      iconName: "quiz",
    },
    {
      number: "03",
      title: "Play together",
      description: "Bring participants into multiplayer quiz rooms and choose between the available Normal and Rush modes.",
      iconName: "users",
    },
    {
      number: "04",
      title: "Review your activity",
      description: "Look back at available quiz history and performance information to reflect on previous attempts.",
      iconName: "performance",
    },
  ];

  const principles = [
    ["Curiosity", "Questions are a starting point for exploring ideas, checking understanding, and discovering what to learn next."],
    ["Practice", "An attempt can reveal what feels familiar and what deserves another look. Mistakes are part of the process."],
    ["Fairness", "Competition should stay respectful. Scores and rankings are snapshots of a session, not measures of a person's worth."],
    ["Responsibility", "Useful quizzes depend on clear questions, accurate answers, appropriate content, and respect for other people's work."],
  ];

  const sectionLinks = [
    ["What is Kyu-R?", "about-what"],
    ["Different ways to take part", "about-features"],
    ["From a question to a learning moment", "about-flow"],
    ["Why quizzes can support practice", "about-research"],
    ["Principles behind Kyu-R", "about-values"],
    ["Project scope", "about-scope"],
    ["Research team", "about-team"],
    ["Project documents", "about-documents"],
  ];

  return (
    <article ref={revealRootRef} className="kyu-about-us-motion mx-auto w-full max-w-6xl">
      <section data-kyu-reveal aria-labelledby="about-hero" className="relative isolate overflow-hidden rounded-[1.75rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-5 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-[var(--md-sys-color-primary)] opacity-[0.08] blur-3xl" />
        <div className="max-w-3xl">
          <p className={eyebrowClass}>A student-led research and development project</p>
          <h2 id="about-hero" className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-4xl lg:text-5xl">
            Make questions part of the learning experience.
          </h2>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base sm:leading-8">
            Kyu-R brings quiz creation, individual practice, and shared quiz sessions into one interactive platform. It is being developed by a student research team as part of an academic Practical Research project.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={ROUTES.ABOUT_US_PAGES.RESEARCHERS} className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface-container-low)]">
              Meet the research team
            </Link>
            <Link href={ROUTES.ABOUT_US_PAGES.CONTENT_GUIDELINES} className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--md-sys-color-outline)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">
              Content guidelines
            </Link>
          </div>
        </div>
        <div className="mt-9 grid grid-cols-2 gap-2 border-t border-[var(--md-sys-color-outline-variant)] pt-5 sm:mt-11 sm:grid-cols-4 sm:gap-4">
          {["Create", "Practice", "Play together", "Reflect"].map((label, index) => (
            <div key={label} className="flex items-center gap-2 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)] sm:text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[10px] font-bold text-[var(--md-sys-color-on-secondary-container)]">{index + 1}</span>
              {label}
            </div>
          ))}
        </div>
      </section>

      <nav aria-label="About Kyu-R page sections" className="mt-5 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">On this page</p>
        <ol className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {sectionLinks.map(([label, id], index) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="group flex min-h-11 items-center gap-3 rounded-xl border border-[var(--md-sys-color-outline-variant)]/70 bg-[var(--md-sys-color-surface)] px-3 py-2 text-sm font-medium text-[var(--md-sys-color-on-surface)] transition-colors hover:border-[var(--md-sys-color-primary)]/40 hover:bg-[var(--md-sys-color-surface-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface-container-low)] motion-reduce:transition-none"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[10px] font-bold tabular-nums text-[var(--md-sys-color-on-secondary-container)]">{String(index + 1).padStart(2, "0")}</span>
                <span>{label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <section data-kyu-reveal aria-labelledby="about-what" className="mt-12 grid gap-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-12">
        <div>
          <p className={eyebrowClass}>The project</p>
          <h2 id="about-what" className={headingClass}>What is Kyu-R?</h2>
        </div>
        <div>
          <p className="text-base leading-8 text-[var(--md-sys-color-on-surface)] sm:text-lg">
            Kyu-R is an interactive quiz platform where people can create and publish quizzes, answer questions, and participate in multiplayer quiz sessions.
          </p>
          <p className={paragraphClass}>
            The project brings these activities together so users can move between preparing questions, practising with quizzes, and sharing a quiz experience with others. Its focus is on making question-based activities accessible in one place, whether someone is studying independently or taking part with a group.
          </p>
          <p className={paragraphClass}>
            A quiz result represents one attempt under a particular set of questions and conditions. It should be treated as feedback about that activity, not as a complete measure of someone's knowledge or ability.
          </p>
        </div>
      </section>

      <section data-kyu-reveal aria-labelledby="about-features" className={sectionClass}>
        <p className={eyebrowClass}>Explore the experience</p>
        <h2 id="about-features" className={headingClass}>Different ways to take part</h2>
        <p className={paragraphClass}>Kyu-R connects four parts of a quiz experience, from creating questions to looking back at an attempt.</p>
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {features.map((feature) => (
            <div key={feature.number} data-kyu-reveal className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 transition-colors hover:bg-[var(--md-sys-color-surface-container)] sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
                  <KyuIcon name={feature.iconName} className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold tabular-nums text-[var(--md-sys-color-on-surface-variant)]">{feature.number}</span>
              </div>
              <h3 className="mt-5 text-base font-semibold text-[var(--md-sys-color-on-surface)] sm:text-lg">{feature.title}</h3>
              <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section data-kyu-reveal aria-labelledby="about-flow" className={sectionClass}>
        <p className={eyebrowClass}>A simple flow</p>
        <h2 id="about-flow" className={headingClass}>From a question to a learning moment</h2>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Prepare", "Create a quiz or choose one that is available."],
            ["Participate", "Answer independently or join a multiplayer room."],
            ["See the result", "Complete the activity and review the result provided."],
            ["Continue learning", "Revisit topics and practise again when needed."],
          ].map(([title, description], index) => (
            <div key={title} data-kyu-reveal className="relative border-l-2 border-[var(--md-sys-color-primary)]/40 pl-4 sm:border-l-0 sm:border-t-2 sm:pl-0 sm:pt-4">
              <span className="text-xs font-semibold text-[var(--md-sys-color-primary)]">STEP 0{index + 1}</span>
              <h3 className="mt-2 text-base font-semibold text-[var(--md-sys-color-on-surface)]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section data-kyu-reveal aria-labelledby="about-research" className={sectionClass}>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">
          <div>
            <p className={eyebrowClass}>Research foundation</p>
            <h2 id="about-research" className={headingClass}>Why quizzes can support practice</h2>
          </div>
          <div>
            <p className={paragraphClass.replace("mt-3 ", "mt-0 ")}>
              One relevant learning strategy is <strong className="font-semibold text-[var(--md-sys-color-on-surface)]">retrieval practice</strong>: making an effort to bring information to mind instead of only reviewing it again. Research reviews describe how practising retrieval can support later retention in a range of learning contexts.
            </p>
            <p className={paragraphClass}>
              This provides part of the educational rationale for question-based practice. However, the benefits depend on how practice is designed and used. Kyu-R itself is not evaluated by the cited review, and this research reference does not establish that using Kyu-R produces a particular learning outcome.
            </p>
            <div data-kyu-reveal className="mt-5 rounded-2xl border border-[var(--md-sys-color-outline-variant)] p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Selected literature</p>
              <p className="mt-2 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">McDermott, K. B. (2021). Practicing Retrieval Facilitates Learning.</p>
              <p className="mt-1 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Annual Review of Psychology, 72, 609–633.</p>
              <a href="https://doi.org/10.1146/annurev-psych-010419-051019" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-10 items-center text-sm font-semibold text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">
                Read the research review <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section data-kyu-reveal aria-labelledby="about-values" className={sectionClass}>
        <p className={eyebrowClass}>What guides the project</p>
        <h2 id="about-values" className={headingClass}>Principles behind Kyu-R</h2>
        <div className="mt-7 divide-y divide-[var(--md-sys-color-outline-variant)] border-y border-[var(--md-sys-color-outline-variant)]">
          {principles.map(([title, description], index) => (
            <div key={title} data-kyu-reveal className="grid gap-2 py-4 sm:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)] sm:gap-6 sm:py-5">
              <h3 className="text-sm font-semibold text-[var(--md-sys-color-on-surface)] sm:text-base"><span className="mr-3 text-xs font-medium text-[var(--md-sys-color-primary)]">0{index + 1}</span>{title}</h3>
              <p className="text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section data-kyu-reveal aria-labelledby="about-scope" className={sectionClass}>
        <p className={eyebrowClass}>Project transparency</p>
        <h2 id="about-scope" className={headingClass}>What this project is, and what it is not</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <div data-kyu-reveal className="rounded-2xl bg-[var(--md-sys-color-secondary-container)] p-5 sm:p-6">
            <h3 className="text-base font-semibold text-[var(--md-sys-color-on-secondary-container)]">What it is</h3>
            <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-secondary-container)]">
              A student-led academic research and development project that explores an interactive quiz platform and its features for creating, practising, and sharing quiz activities.
            </p>
          </div>
          <div data-kyu-reveal className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] p-5 sm:p-6">
            <h3 className="text-base font-semibold text-[var(--md-sys-color-on-surface)]">What it does not claim</h3>
            <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">
              Kyu-R is not automatically an official school service, accredited assessment, or institution-endorsed product. Its features and research rationale do not, by themselves, prove improved academic performance or learning outcomes.
            </p>
          </div>
        </div>
        <p className={paragraphClass}>
          The project is developed by its student research team. Its connection to an academic Practical Research subject does not by itself mean that a school owns, operates, sponsors, or endorses the platform.
        </p>
      </section>

      <section data-kyu-reveal aria-labelledby="about-team" className="mt-14 rounded-[1.75rem] bg-[var(--md-sys-color-surface-container)] px-5 py-7 sm:mt-16 sm:px-8 sm:py-9">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <p className={eyebrowClass}>The people behind the project</p>
            <h2 id="about-team" className="mt-2 text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">Built through student research and collaboration.</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">Learn more about the student researchers and the roles or contributions they have chosen to publish.</p>
          </div>
          <Link href={ROUTES.ABOUT_US_PAGES.RESEARCHERS} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-[var(--md-sys-color-outline)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-[var(--md-sys-color-surface-container-high)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] sm:self-center">
            Meet the researchers
            <KyuIcon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section data-kyu-reveal aria-labelledby="about-documents" className={sectionClass}>
        <p className={eyebrowClass}>More information</p>
        <h2 id="about-documents" className={headingClass}>Explore the project documents</h2>
        <p className={paragraphClass}>For details about how Kyu-R is used and maintained, see the related information below.</p>
        <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Privacy Policy", ROUTES.ABOUT_US_PAGES.PRIVACY_POLICY, "How information is handled."],
            ["Terms of Use", ROUTES.ABOUT_US_PAGES.TERMS_OF_USE, "Conditions for using Kyu-R."],
            ["Code of Conduct", ROUTES.ABOUT_US_PAGES.CODE_OF_CONDUCT, "Expected community behaviour."],
            ["Content Guidelines", ROUTES.ABOUT_US_PAGES.CONTENT_GUIDELINES, "Standards for shared content."],
            ["Licenses", ROUTES.ABOUT_US_PAGES.LICENSES, "Third-party software acknowledgements."],
          ].map(([label, href, description]) => (
            <Link key={href} href={href} data-kyu-reveal className="group flex min-h-[76px] items-center justify-between gap-3 rounded-xl border border-[var(--md-sys-color-outline-variant)] px-4 py-3 transition-colors hover:border-[var(--md-sys-color-primary)]/50 hover:bg-[var(--md-sys-color-surface-container-low)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">
              <span>
                <span className="block text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{label}</span>
                <span className="mt-1 block text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{description}</span>
              </span>
              <KyuIcon name="chevronRight" className="h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--md-sys-color-primary)]" />
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}

function LicensesContent() {
  const licensesMotionRef = useRef(null);
  useEffect(() => {
    const container = licensesMotionRef.current;
    if (!container) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true";
    const targets = new Set();
    let observer = null;
    const reveal = (target) => {
      if (!(target instanceof Element) || targets.has(target)) return;
      targets.add(target);
      if (reduceMotion || !("IntersectionObserver" in window)) return;
      target.classList.add("kyu-license-reveal-pending");
      observer?.observe(target);
    };
    if (!reduceMotion && "IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove("kyu-license-reveal-pending");
          entry.target.classList.add("kyu-license-revealed");
          observer.unobserve(entry.target);
        });
      }, { root: null, rootMargin: "0px 0px -7% 0px", threshold: 0.08 });
    }
    container.querySelectorAll("[data-kyu-license-reveal]").forEach(reveal);
    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches("[data-kyu-license-reveal]")) reveal(node);
          node.querySelectorAll?.("[data-kyu-license-reveal]").forEach(reveal);
        });
      });
    });
    mutationObserver.observe(container, { childList: true, subtree: true });
    return () => {
      mutationObserver.disconnect();
      observer?.disconnect();
      targets.clear();
    };
  }, []);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const groups = [
    {
      id: "frontend-runtime",
      title: "Frontend dependencies",
      subtitle: "Packages used by the browser-facing application",
      kind: "Runtime",
      items: [
        ["Next.js", "MIT", "https://nextjs.org/", "https://github.com/vercel/next.js/blob/canary/license.md"],
        ["React", "MIT", "https://react.dev/", "https://github.com/facebook/react/blob/main/LICENSE"],
        ["React DOM", "MIT", "https://react.dev/", "https://github.com/facebook/react/blob/main/LICENSE"],
        ["Firebase JavaScript SDK", "Apache-2.0", "https://firebase.google.com/", "https://github.com/firebase/firebase-js-sdk/blob/main/LICENSE"],
        ["Supabase JavaScript client", "MIT", "https://supabase.com/docs/reference/javascript/introduction", "https://github.com/supabase/supabase-js/blob/master/LICENSE"],
        ["Socket.IO Client", "MIT", "https://socket.io/", "https://github.com/socketio/socket.io/blob/main/LICENSE"],
        ["Zustand", "MIT", "https://zustand.docs.pmnd.rs/", "https://github.com/pmndrs/zustand/blob/main/LICENSE"],
        ["clsx", "MIT", "https://github.com/lukeed/clsx", "https://github.com/lukeed/clsx/blob/master/license"],
        ["tailwind-merge", "MIT", "https://github.com/dcastil/tailwind-merge", "https://github.com/dcastil/tailwind-merge/blob/main/LICENSE"],
      ],
    },
    {
      id: "backend-runtime",
      title: "Backend dependencies",
      subtitle: "Packages used by the API, data, security, and real-time services",
      kind: "Runtime",
      items: [
        ["Express", "MIT", "https://expressjs.com/", "https://github.com/expressjs/express/blob/master/LICENSE"],
        ["Firebase Admin SDK", "Apache-2.0", "https://firebase.google.com/docs/admin/setup", "https://github.com/firebase/firebase-admin-node/blob/master/LICENSE"],
        ["Supabase JavaScript client", "MIT", "https://supabase.com/docs/reference/javascript/introduction", "https://github.com/supabase/supabase-js/blob/master/LICENSE"],
        ["Upstash Redis SDK", "MIT", "https://upstash.com/docs/redis", "https://github.com/upstash/redis-js/blob/main/LICENSE"],
        ["Socket.IO", "MIT", "https://socket.io/", "https://github.com/socketio/socket.io/blob/main/LICENSE"],
        ["Zod", "MIT", "https://zod.dev/", "https://github.com/colinhacks/zod/blob/main/LICENSE"],
        ["Helmet", "MIT", "https://helmetjs.github.io/", "https://github.com/helmetjs/helmet/blob/main/LICENSE"],
        ["CORS middleware for Express", "MIT", "https://expressjs.com/en/resources/middleware/cors.html", "https://github.com/expressjs/cors/blob/master/LICENSE"],
        ["express-rate-limit", "MIT", "https://express-rate-limit.mintlify.app/", "https://github.com/express-rate-limit/express-rate-limit/blob/main/license"],
        ["dotenv", "BSD-2-Clause", "https://github.com/motdotla/dotenv", "https://github.com/motdotla/dotenv/blob/master/LICENSE"],
      ],
    },
    {
      id: "development-tools",
      title: "Development and build tools",
      subtitle: "Tools used to develop, lint, style, and prepare the application",
      kind: "Development",
      items: [
        ["Tailwind CSS", "MIT", "https://tailwindcss.com/", "https://github.com/tailwindlabs/tailwindcss/blob/master/LICENSE"],
        ["PostCSS", "MIT", "https://postcss.org/", "https://github.com/postcss/postcss/blob/main/LICENSE"],
        ["Autoprefixer", "MIT", "https://github.com/postcss/autoprefixer", "https://github.com/postcss/autoprefixer/blob/main/LICENSE"],
        ["ESLint", "MIT", "https://eslint.org/", "https://github.com/eslint/eslint/blob/main/LICENSE"],
        ["eslint-config-next", "MIT", "https://nextjs.org/docs/app/api-reference/config/eslint", "https://github.com/vercel/next.js/blob/canary/license.md"],
        ["Nodemon", "MIT", "https://nodemon.io/", "https://github.com/remy/nodemon/blob/main/LICENSE"],
      ],
    },
  ];

  const visibleGroups = groups
    .map((group) => ({
      ...group,
      items: group.items.filter(([name, license]) => {
        const matchesSearch = (name + " " + license + " " + group.title).toLowerCase().includes(search.trim().toLowerCase());
        const matchesCategory = category === "all" || group.kind.toLowerCase() === category;
        return matchesSearch && matchesCategory;
      }),
    }))
    .filter((group) => group.items.length > 0);

  const packageCount = groups.reduce((total, group) => total + group.items.length, 0);
  const licenseCount = new Set(groups.flatMap((group) => group.items.map((item) => item[1]))).size;
  const licenseDescriptions = [
    ["MIT", "A permissive license that generally allows reuse, modification, and distribution when its notice and conditions are retained.", "https://spdx.org/licenses/MIT.html"],
    ["Apache-2.0", "A permissive license that includes express patent-related provisions and requires compliance with its notice and attribution conditions.", "https://spdx.org/licenses/Apache-2.0.html"],
    ["BSD-2-Clause", "A permissive two-clause license that requires preservation of its copyright and disclaimer notices.", "https://spdx.org/licenses/BSD-2-Clause.html"],
  ];

  return (
    <div ref={licensesMotionRef} className="kyu-license-motion w-full space-y-8">
      <section data-kyu-license-reveal className="overflow-hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)]">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Software credits · Transparency</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Built with the help of others.</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
              Kyu-R uses open-source software and draws on published research and technical resources. This directory recognizes those contributions and points to the terms that govern third-party software.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:min-w-[15rem]">
            <div className="rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3">
              <p className="text-2xl font-bold tabular-nums">{packageCount}</p>
              <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">Manifest entries</p>
            </div>
            <div className="rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3">
              <p className="text-2xl font-bold tabular-nums">{licenseCount}</p>
              <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">License identifiers</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--md-sys-color-outline-variant)] px-5 py-3 text-xs text-[var(--md-sys-color-on-surface-variant)] sm:px-7">
          <span>Frontend and backend manifests</span>
          <span>·</span>
          <span>Last reviewed: December 1, 2026</span>
        </div>
      </section>

      <section data-kyu-license-reveal aria-labelledby="software-directory">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">01 / Software inventory</p>
            <h2 id="software-directory" className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">Third-party packages</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
              Direct dependencies declared in the current frontend and backend package manifests. Select a project or its license text to review the source terms.
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3 sm:p-4">
          <label htmlFor="license-search" className="mb-2 block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">Find a package or license</label>
          <div className="relative">
            <KyuIcon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--md-sys-color-on-surface-variant)]" />
            <input id="license-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search packages, e.g. React or MIT" className="min-h-11 w-full rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] py-2 pl-10 pr-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none transition focus:border-[var(--md-sys-color-primary)] focus:ring-2 focus:ring-[var(--md-sys-color-primary)]/20" />
          </div>
          <div className="mt-3 flex flex-wrap gap-2" aria-label="Filter package type">
            {[
              ["all", "All packages"],
              ["runtime", "Runtime"],
              ["development", "Development"],
            ].map(([value, label]) => (
              <button key={value} type="button" onClick={() => setCategory(value)} aria-pressed={category === value} className={`min-h-9 rounded-full border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] ${category === value ? "border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]" : "border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)]"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 space-y-5">
          {visibleGroups.length ? visibleGroups.map((group) => (
            <section key={group.id} data-kyu-license-reveal aria-labelledby={group.id} className="overflow-hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)]">
              <div className="flex flex-col gap-1 bg-[var(--md-sys-color-surface-container-low)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div>
                  <h3 id={group.id} className="text-sm font-bold">{group.title}</h3>
                  <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">{group.subtitle}</p>
                </div>
                <span className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">{group.items.length} listed</span>
              </div>
              <ul className="divide-y divide-[var(--md-sys-color-outline-variant)]">
                {group.items.map(([name, license, homepage, licenseUrl]) => (
                  <li key={group.id + name} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{name}</p>
                      <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">{license}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <a href={homepage} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center rounded-lg border border-[var(--md-sys-color-outline-variant)] px-3 text-xs font-semibold text-[var(--md-sys-color-on-surface)] transition hover:bg-[var(--md-sys-color-surface-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">Project</a>
                      <a href={licenseUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center rounded-lg px-3 text-xs font-semibold text-[var(--md-sys-color-primary)] transition hover:bg-[var(--md-sys-color-surface-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">License text ↗</a>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )) : (
            <div className="rounded-2xl border border-dashed border-[var(--md-sys-color-outline-variant)] px-4 py-10 text-center">
              <p className="text-sm font-semibold">No matching packages</p>
              <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">Try another search term or change the package filter.</p>
              <button type="button" onClick={() => { setSearch(""); setCategory("all"); }} className="mt-3 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-surface-container)]">Clear filters</button>
            </div>
          )}
        </div>
        <p className="mt-4 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">
          This is a direct-dependency summary, not a complete software bill of materials. It does not enumerate every transitive package, optional dependency, bundled asset, or service-side component. Confirm the license shipped with the exact package version before redistribution or compliance decisions.
        </p>
      </section>

      <section data-kyu-license-reveal aria-labelledby="license-reference">
        <div className="border-b border-[var(--md-sys-color-outline-variant)] pb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">02 / License reference</p>
          <h2 id="license-reference" className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">License identifiers used</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">A short orientation to the license identifiers in the inventory. These summaries are not substitutes for the full license terms.</p>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {licenseDescriptions.map(([name, description, url]) => (
            <article key={name} data-kyu-license-reveal className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold">{name}</h3>
                <span className="rounded-md bg-[var(--md-sys-color-surface-container)] px-2 py-1 text-[10px] font-semibold text-[var(--md-sys-color-on-surface-variant)]">SPDX</span>
              </div>
              <p className="mt-3 text-xs leading-6 text-[var(--md-sys-color-on-surface-variant)]">{description}</p>
              <a href={url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-8 items-center text-xs font-semibold text-[var(--md-sys-color-primary)] underline underline-offset-4">Read full license ↗</a>
            </article>
          ))}
        </div>
      </section>

      <section data-kyu-license-reveal aria-labelledby="inspirations">
        <div className="border-b border-[var(--md-sys-color-outline-variant)] pb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">03 / Research and influences</p>
          <h2 id="inspirations" className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">Inspirations & acknowledgements</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Ideas and research that informed the project's learning direction. These references are not software dependencies, endorsements, or claims of collaboration.</p>
        </div>
        <article data-kyu-license-reveal className="mt-4 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--md-sys-color-primary)]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--md-sys-color-primary)]">Learning research</span>
            <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Published review · 2021</span>
          </div>
          <h3 className="mt-3 text-base font-bold">Practicing Retrieval Facilitates Learning</h3>
          <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Kathleen B. McDermott · Annual Review of Psychology, 72, 609–633</p>
          <p className="mt-3 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
            This review discusses retrieval practice and the benefits of attempting to recall learned information. It is part of the documented research foundation behind Kyu-R's emphasis on quizzes and active practice. The publication does not evaluate Kyu-R or establish that Kyu-R itself produces a particular learning outcome.
          </p>
          <a href="https://doi.org/10.1146/annurev-psych-010419-051019" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-9 items-center rounded-lg border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-3 text-xs font-semibold text-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-surface-container)]">View publication ↗</a>
        </article>
        <div data-kyu-license-reveal className="mt-3 rounded-xl border border-dashed border-[var(--md-sys-color-outline-variant)] p-4">
          <p className="text-sm font-semibold">More project inspirations</p>
          <p className="mt-1 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">Additional design, technical, and creative inspirations can be credited here when their specific influence and original source have been confirmed. No unverified inspiration or implied endorsement is listed.</p>
        </div>
      </section>

      <section data-kyu-license-reveal aria-labelledby="ownership">
        <div className="border-b border-[var(--md-sys-color-outline-variant)] pb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">04 / Project ownership</p>
          <h2 id="ownership" className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">Kyu-R original materials</h2>
        </div>
        <div data-kyu-license-reveal className="mt-4 rounded-2xl border border-[var(--md-sys-color-outline-variant)] p-4 sm:p-5">
          <p className="text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">
            Kyu-R's original name, branding, logo, interface content, and project-specific materials are separate from the third-party software listed above. Their presence alongside open-source dependencies does not place Kyu-R itself under those dependencies' licenses or grant permission to reuse Kyu-R materials.
          </p>
          <p className="mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">
            This page does not declare the Kyu-R project or its source code to be open source. Check for an explicit project license and obtain permission where needed before reusing original Kyu-R materials.
          </p>
        </div>
      </section>

      <section data-kyu-license-reveal aria-labelledby="asset-notices">
        <div className="border-b border-[var(--md-sys-color-outline-variant)] pb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">05 / Notices and corrections</p>
          <h2 id="asset-notices" className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">Assets, accuracy, and updates</h2>
        </div>
        <div data-kyu-license-reveal className="mt-4 space-y-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">
          <p>Fonts, icons, illustrations, photographs, sounds, and other assets may have separate creators and usage terms. A software package's license does not automatically cover every asset displayed by the application. Applicable notices should accompany the relevant asset or release materials.</p>
          <p>Dependency versions and license terms can change. This page is a readable acknowledgement, not legal advice or a substitute for reviewing the exact package metadata, license files, and required notices for a particular release.</p>
          <p>If an acknowledgement is missing or incorrect, contact the Kyu-R project team at <a href="mailto:quimsonchrisjoseph707@gmail.com" className="font-semibold text-[var(--md-sys-color-primary)] underline underline-offset-4">quimsonchrisjoseph707@gmail.com</a>.</p>
        </div>
      </section>
    </div>
  );
}

export default function AboutInformationPage({ slug }) {
  const page = PAGE_DETAILS[slug];
  const contentRef = useRef(null);
  useAboutViewportReveal(contentRef, slug !== "about-us" && slug !== "licenses", "section, article, header, [data-kyu-info-reveal]");

  if (!page) return null;

  return (
    <>
      <Head>
        <title>{page.title} | Kyu-R</title>
        <meta name="description" content={page.description} />
      </Head>

      <main className="min-h-screen w-full bg-[var(--md-sys-color-surface)] px-4 py-6 text-[var(--md-sys-color-on-surface)] sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div className="mx-auto w-full max-w-6xl">
          <Link
            href={ROUTES.ABOUT_US}
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-[var(--md-sys-color-on-surface-variant)] transition-colors duration-200 hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
          >
            <KyuIcon name="arrowBack" className="h-4 w-4" />
            About Kyu-R
          </Link>

          <header className="mt-5 sm:mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--md-sys-color-primary)]">Kyu-R</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{page.title}</h1>
          </header>

          <section ref={contentRef} aria-label={page.title} className={`kyu-info-motion-content mt-6 w-full ${slug === "about-us" ? "" : "kyu-info-document-motion"}`}>
            {slug === "about-us" ? (
              <AboutUsContent />
            ) : slug === "researchers" ? (
              <ResearchersDirectory />
            ) : slug === "privacy-policy" ? (
              <PrivacyPolicyContent />
            ) : slug === "terms-of-use" ? (
              <TermsOfUseContent />
            ) : slug === "code-of-conduct" ? (
              <CodeOfConductContent />
            ) : slug === "content-guidelines" ? (
              <ContentGuidelinesContent />
            ) : slug === "licenses" ? (
              <LicensesContent />
            ) : (
              <p className="text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
                The {page.title} content will be added here.
              </p>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

AboutInformationPage.layout = "none";

export async function getStaticPaths() {
  return {
    paths: Object.keys(PAGE_DETAILS).map((slug) => ({ params: { slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  return { props: { slug: params.slug } };
}
