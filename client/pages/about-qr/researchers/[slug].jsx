import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import { getPublicResearcher } from "../../../services/researcher.service";
import { ROUTES } from "../../../utils/constants";

function hasItems(value) {
  return Array.isArray(value) && value.length > 0;
}

function formatLocalUpdatedAt(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const hour12 = hours % 12 || 12;
  const period = hours < 12 ? "A.M." : "P.M.";

  return `${year}-${month}-${day} ${String(hour12).padStart(2, "0")}:${minutes} ${period}`;
}


function ProfileSection({ title, children }) {
  return (
    <section className="mt-9 border-t border-[var(--md-sys-color-outline-variant)] pt-7">
      <h2 className="text-lg font-semibold tracking-tight sm:text-xl">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
        {children}
      </div>
    </section>
  );
}

function ExternalLink({ href, children }) {
  if (!href || !/^https:\/\//i.test(href)) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">
      {children}
    </a>
  );
}

export default function ResearcherProfilePage() {
  const router = useRouter();
  const { slug } = router.query;
  const profileContentRef = useRef(null);
  const [researcher, setResearcher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!router.isReady || typeof slug !== "string") return;
    let active = true;
    setLoading(true);
    getPublicResearcher(slug)
      .then((profile) => { if (active) { setResearcher(profile); setNotFound(!profile); } })
      .catch((error) => { if (active) setNotFound(error?.status === 404); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [router.isReady, slug]);


  useEffect(() => {
    const container = profileContentRef.current;
    if (!researcher || !container) return;
    const targets = Array.from(container.querySelectorAll(":scope > header, :scope > p, :scope > section"));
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
    targets.forEach((target) => { target.classList.add("kyu-info-reveal-pending"); observer.observe(target); });
    return () => observer.disconnect();
  }, [researcher]);

  if (loading) return <main className="min-h-screen w-full bg-[var(--md-sys-color-surface)] px-4 py-8 text-sm text-[var(--md-sys-color-on-surface-variant)] sm:px-6 lg:px-8"><div className="mx-auto w-full max-w-4xl">Loading researcher profile…</div></main>;
  if (!researcher || notFound) return <main className="min-h-screen w-full bg-[var(--md-sys-color-surface)] px-4 py-8 sm:px-6 lg:px-8"><div className="mx-auto w-full max-w-4xl"><Link href={ROUTES.ABOUT_US_PAGES.RESEARCHERS} className="inline-flex min-h-10 items-center text-sm font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Back to researchers</Link><h1 className="mt-6 text-xl font-semibold">Researcher profile not found</h1><p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">This profile may be unpublished or no longer available.</p></div></main>;

  const researcherName = researcher.fullName || researcher.account?.displayName || researcher.account?.username || "Kyu-R Researcher";
  const researcherImage = researcher.account?.avatarUrl;

  const fields = hasItems(researcher.fields) ? researcher.fields : [];
  const interests = hasItems(researcher.interests) ? researcher.interests : [];
  const skills = hasItems(researcher.expertise) ? researcher.expertise : [];
  const contributions = hasItems(researcher.contributions) ? researcher.contributions : [];
  const publications = hasItems(researcher.publications) ? researcher.publications : [];
  const projects = hasItems(researcher.projects) ? researcher.projects : [];
  const links = hasItems(researcher.links) ? researcher.links : [];

  return (
    <>
      <Head>
        <title>{researcherName} | Researchers</title>
        <meta name="description" content={researcher.summary} />
      </Head>

      <main className="min-h-screen w-full overflow-x-hidden bg-[var(--md-sys-color-surface)] px-4 py-6 text-[var(--md-sys-color-on-surface)] sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div ref={profileContentRef} className="kyu-info-motion-content kyu-researcher-profile-motion mx-auto w-full max-w-4xl">
          <Link href={ROUTES.ABOUT_US_PAGES.RESEARCHERS} className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
              <path d="m15 18-6-6 6-6M9 12h11" />
            </svg>
            All researchers
          </Link>

          <header className="mt-5 flex min-w-0 flex-col gap-4 rounded-3xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:mt-6 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
            {researcherImage ? (
              <img src={researcherImage} alt={`Profile photo of ${researcherName}`} className="h-20 w-20 shrink-0 rounded-2xl border border-[var(--md-sys-color-outline-variant)] object-cover sm:h-24 sm:w-24" />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] sm:h-24 sm:w-24" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-11 w-11">
                  <circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" />
                </svg>
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--md-sys-color-primary)]">Kyu-R researcher</p>
              <h1 className="mt-1 break-words text-2xl font-bold tracking-tight sm:text-3xl">{researcherName}</h1>
              <p className="mt-1 text-sm font-semibold text-[var(--md-sys-color-on-surface-variant)]">{researcher.role}</p>
              {researcher.academicStrand && <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">Track / strand / pathway: {researcher.academicStrand}</p>}
              {hasItems(fields) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {fields.map((field) => <span key={field} className="rounded-full bg-[var(--md-sys-color-secondary-container)] px-3 py-1 text-xs font-medium text-[var(--md-sys-color-on-secondary-container)]">{field}</span>)}
                </div>
              )}
            </div>
          </header>

          <p className="mt-6 max-w-3xl text-base leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:mt-7 sm:text-lg">{researcher.summary}</p>

          {researcher.biography && (
            <ProfileSection title="About">
              {String(researcher.biography).split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </ProfileSection>
          )}

          {contributions.length > 0 && (
            <ProfileSection title="Role and contributions">
              <ul className="list-disc space-y-2 pl-5">
                {contributions.map((item, index) => <li key={index}>{item}</li>)}
              </ul>
            </ProfileSection>
          )}

          {skills.length > 0 && (
            <ProfileSection title="Relevant skills">
              <div className="flex flex-wrap gap-2">
                {skills.map((item) => <span key={item} className="rounded-full border border-[var(--md-sys-color-outline-variant)] px-3 py-1.5 text-sm">{item}</span>)}
              </div>
            </ProfileSection>
          )}

          {interests.length > 0 && (
            <ProfileSection title="Research interests">
              <ul className="list-disc space-y-2 pl-5">
                {interests.map((item, index) => <li key={index}>{item}</li>)}
              </ul>
            </ProfileSection>
          )}

          {researcher.methodology && (
            <ProfileSection title="Research approach">
              <p>{researcher.methodology}</p>
            </ProfileSection>
          )}

          {projects.length > 0 && (
            <ProfileSection title="Projects">
              {projects.map((project, index) => (
                <div key={project.title || index}>
                  <h3 className="font-semibold text-[var(--md-sys-color-on-surface)]">{project.title || "Project"}</h3>
                  {project.description && <p>{project.description}</p>}
                  {project.url && <ExternalLink href={project.url}>View project</ExternalLink>}
                </div>
              ))}
            </ProfileSection>
          )}

          {publications.length > 0 && (
            <ProfileSection title="Publications and presentations">
              {publications.map((publication, index) => (
                <div key={publication.title || index}>
                  <p className="font-semibold text-[var(--md-sys-color-on-surface)]">{publication.title || "Untitled publication"}</p>
                  {publication.citation && <p>{publication.citation}</p>}
                  {publication.url && <ExternalLink href={publication.url}>Read publication</ExternalLink>}
                </div>
              ))}
            </ProfileSection>
          )}

          {links.length > 0 && (
            <ProfileSection title="Public research links">
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {links.map((link, index) => (
                  <li key={link.url || index}><ExternalLink href={link.url}>{link.label || link.url}</ExternalLink></li>
                ))}
              </ul>
            </ProfileSection>
          )}

          {researcher.updatedAt && (
            <p className="mt-9 border-t border-[var(--md-sys-color-outline-variant)] pt-4 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              Profile updated: <time dateTime={researcher.updatedAt}>{formatLocalUpdatedAt(researcher.updatedAt)}</time>
            </p>
          )}
        </div>
      </main>
    </>
  );
}

ResearcherProfilePage.layout = "none";

