import Link from "next/link";
import Head from "next/head";
import { ROUTES } from "../utils/constants";
import { KyuIcon } from "../components/icons";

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
  return <KyuIcon name={name} className={className} />;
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
      <KyuIcon name="chevronRight" className="kyu-about-link-arrow h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)] transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--md-sys-color-primary)] motion-reduce:transition-none" />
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
            <KyuIcon name="arrowBack" className="h-4 w-4" />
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
                <KyuIcon name="arrowRight" className="h-4 w-4" />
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
