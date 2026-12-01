import Link from "next/link";
import Head from "next/head";
import { ROUTES } from "../utils/constants";

const FEATURED_LINK = {
  label: "About Us",
  description: "Discover Kyu-R, its purpose, learning experience, and the research foundation behind its development.",
  href: ROUTES.ABOUT_US_PAGES.ABOUT,
};

const PEOPLE_LINKS = [
  {
    label: "Researchers",
    description: "Meet the people and explore the research associated with Kyu-R.",
    href: ROUTES.ABOUT_US_PAGES.RESEARCHERS,
    icon: "users",
  },
];

const POLICY_LINKS = [
  {
    label: "Privacy Policy",
    description: "How personal information is collected, used, and handled.",
    href: ROUTES.ABOUT_US_PAGES.PRIVACY_POLICY,
    icon: "shield",
  },
  {
    label: "Terms of Use",
    description: "The terms that apply when using the platform.",
    href: ROUTES.ABOUT_US_PAGES.TERMS_OF_USE,
    icon: "file",
  },
  {
    label: "Code of Conduct",
    description: "Community expectations and standards of behavior.",
    href: ROUTES.ABOUT_US_PAGES.CODE_OF_CONDUCT,
    icon: "heart",
  },
  {
    label: "Content Guidelines",
    description: "Standards for creating and sharing content on Kyu-R.",
    href: ROUTES.ABOUT_US_PAGES.CONTENT_GUIDELINES,
    icon: "book",
  },
  {
    label: "Licenses",
    description: "Third-party software, license notices, and acknowledgements.",
    href: ROUTES.ABOUT_US_PAGES.LICENSES,
    icon: "scale",
  },
];

function AboutIcon({ name, className = "h-5 w-5" }) {
  const paths = {
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
    heart: <><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>,
    scale: <><path d="m16 16 3-8 3 8a5 5 0 0 1-6 0ZM2 16l3-8 3 8a5 5 0 0 1-6 0Z" /><path d="M12 3v18M5 8h14M8 21h8" /></>,
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function DirectoryLink({ item }) {
  return (
    <Link
      href={item.href}
      className="kyu-about-link group flex min-h-[76px] items-center gap-3 rounded-xl border border-[var(--md-sys-color-outline-variant)]/70 bg-[var(--md-sys-color-surface)] p-3 transition-[background-color,border-color,box-shadow] duration-200 hover:border-[var(--md-sys-color-primary)]/45 hover:bg-[var(--md-sys-color-surface-container-low)] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)] motion-reduce:transition-none"
    >
      <span className="kyu-about-link-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
        <AboutIcon name={item.icon} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{item.label}</span>
        <span className="mt-1 block text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{item.description}</span>
      </span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="kyu-about-link-arrow h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)] transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--md-sys-color-primary)] motion-reduce:transition-none" aria-hidden="true">
        <path d="m9 18 6-6-6-6" />
      </svg>
    </Link>
  );
}

function DirectorySection({ title, description, number, children }) {
  return (
    <section className="kyu-about-section rounded-2xl border border-[var(--md-sys-color-outline-variant)]/70 bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5">
      <div className="kyu-about-section-heading mb-4 flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--md-sys-color-surface-container-high)] text-xs font-semibold tabular-nums text-[var(--md-sys-color-on-surface-variant)]">
          {number}
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-[var(--md-sys-color-on-surface)]">{title}</h2>
          <p className="mt-1 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{description}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2">
        {children}
      </div>
    </section>
  );
}

export default function AboutUsPage() {
  return (
    <>
      <Head>
        <title>About Kyu-R | Kyu-R</title>
        <meta name="description" content="Explore information about Kyu-R, its researchers, policies, and community standards." />
      </Head>

      <main className="kyu-about-motion min-h-screen w-full bg-[var(--md-sys-color-surface)] px-3 py-4 text-[var(--md-sys-color-on-surface)] sm:px-5 sm:py-6">
        <div className="mx-auto w-full max-w-6xl">
          <Link
            href={ROUTES.PROFILE_SETTINGS}
            className="kyu-about-back inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-[var(--md-sys-color-on-surface-variant)] transition-colors duration-200 hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] motion-reduce:transition-none"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
              <path d="m15 18-6-6 6-6M9 12h11" />
            </svg>
            Back to settings
          </Link>

          <header className="kyu-about-header mt-6 flex flex-col gap-2 border-b border-[var(--md-sys-color-outline-variant)]/70 pb-5 sm:mt-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--md-sys-color-primary)]">Information directory</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">About Kyu-R</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
                Information about the platform, the people behind it, and the standards that guide its community.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--md-sys-color-outline-variant)]/70 px-3 py-1.5 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--md-sys-color-primary)]" />
              Kyu-R information
            </span>
          </header>

          <section aria-labelledby="about-us-featured" className="kyu-about-featured-wrap mt-5">
            <Link
              href={FEATURED_LINK.href}
              className="kyu-about-featured group flex flex-col gap-4 rounded-2xl border border-[var(--md-sys-color-primary)]/25 bg-[var(--md-sys-color-primary-container)]/35 p-4 transition-[border-color,background-color,box-shadow] duration-200 hover:border-[var(--md-sys-color-primary)]/55 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)] sm:flex-row sm:items-center sm:justify-between sm:p-5 motion-reduce:transition-none"
            >
              <span className="flex min-w-0 items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]">
                  <AboutIcon name="info" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Platform overview</span>
                  <span id="about-us-featured" className="mt-1 block text-base font-semibold text-[var(--md-sys-color-on-surface)]">{FEATURED_LINK.label}</span>
                  <span className="mt-1 block max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">{FEATURED_LINK.description}</span>
                </span>
              </span>
              <span className="kyu-about-featured-action inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[var(--md-sys-color-primary)] px-4 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-[filter,transform] duration-200 group-hover:brightness-105 group-hover:translate-x-0.5 sm:self-center motion-reduce:transition-none">
                Explore About Us
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </span>
            </Link>
          </section>

          <div className="kyu-about-sections mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[0.85fr_1.5fr] lg:items-start">
            <DirectorySection
              number="01"
              title="People & Research"
              description="Learn about the people and research associated with Kyu-R."
            >
              {PEOPLE_LINKS.map((item) => <DirectoryLink key={item.href} item={item} />)}
            </DirectorySection>

            <DirectorySection
              number="02"
              title="Trust & Policies"
              description="Review the policies, responsibilities, and standards that support the platform."
            >
              {POLICY_LINKS.map((item) => <DirectoryLink key={item.href} item={item} />)}
            </DirectorySection>
          </div>
        </div>
      </main>
    </>
  );
}

AboutUsPage.layout = "none";
