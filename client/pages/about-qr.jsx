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
      className="kyu-about-link group flex min-h-[76px] items-center gap-3 rounded-xl border border-[var(--kyu-border)]/70 bg-[var(--kyu-card)] p-3 transition-[background-color,border-color,box-shadow] duration-200 hover:border-[var(--kyu-purple)]/45 hover:bg-[var(--color-bg-muted)] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-card)] motion-reduce:transition-none"
    >
      <span className="kyu-about-link-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--kyu-teal-soft)] text-[#145b46]">
        <AboutIcon name={item.icon} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[var(--kyu-ink)]">{item.label}</span>
        <span className="mt-1 block text-xs leading-5 text-[var(--kyu-muted)]">{item.description}</span>
      </span>
      <KyuIcon name="chevronRight" className="kyu-about-link-arrow h-4 w-4 shrink-0 text-[var(--kyu-muted)] transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--kyu-purple)] motion-reduce:transition-none" />
    </Link>
  );
}

function DirectorySection({ title, description, number, children }) {
  return (
    <section className="kyu-about-section rounded-2xl border border-[var(--kyu-border)]/70 bg-[var(--color-bg-muted)] p-4 sm:p-5">
      <div className="kyu-about-section-heading mb-4 flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-bg-muted)] text-xs font-semibold tabular-nums text-[var(--kyu-muted)]">
          {number}
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-[var(--kyu-ink)]">{title}</h2>
          <p className="mt-1 text-xs leading-5 text-[var(--kyu-muted)]">{description}</p>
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

      <main className="kyu-about-motion kyu-public-info-page min-h-screen w-full bg-[var(--kyu-page)] px-3 py-5 text-[var(--kyu-ink)] sm:px-6 sm:py-8">
        <div className="kyu-public-info-shell mx-auto w-full max-w-6xl">
          <Link
            href={ROUTES.PROFILE_SETTINGS}
            className="kyu-about-back inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-[var(--kyu-muted)] transition-colors duration-200 hover:bg-[var(--color-bg-muted)] hover:text-[var(--kyu-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] motion-reduce:transition-none"
          >
            <KyuIcon name="arrowBack" className="h-4 w-4" />
            Back to settings
          </Link>

          <header className="kyu-about-header mt-6 flex flex-col gap-3 rounded-[1.75rem] border border-[var(--kyu-purple)]/20 bg-gradient-to-br from-[var(--kyu-purple-soft)]/45 via-[var(--kyu-card)] to-[var(--kyu-teal-soft)]/35 px-5 py-7 shadow-[var(--shadow-card)] sm:mt-8 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:py-9">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--kyu-purple)]">The Kyu-R project</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Get to know Kyu-R.</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--kyu-muted)]">
                Explore what the platform does, meet the people behind the research, and review the policies that guide the community.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--kyu-border)]/70 px-3 py-1.5 text-xs font-medium text-[var(--kyu-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--kyu-purple)]" />
              Kyu-R information
            </span>
          </header>

          <section aria-labelledby="about-us-featured" className="kyu-about-featured-wrap mt-5">
            <Link
              href={FEATURED_LINK.href}
              className="kyu-about-featured group flex flex-col gap-4 rounded-2xl border border-[var(--kyu-purple)]/25 bg-[var(--kyu-purple-soft)]/35 p-4 transition-[border-color,background-color,box-shadow] duration-200 hover:border-[var(--kyu-purple)]/55 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-card)] sm:flex-row sm:items-center sm:justify-between sm:p-5 motion-reduce:transition-none"
            >
              <span className="flex min-w-0 items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--kyu-purple)] text-[#fff]">
                  <AboutIcon name="info" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--kyu-purple)]">Platform overview</span>
                  <span id="about-us-featured" className="mt-1 block text-base font-semibold text-[var(--kyu-ink)]">{FEATURED_LINK.label}</span>
                  <span className="mt-1 block max-w-2xl text-sm leading-6 text-[var(--kyu-muted)]">{FEATURED_LINK.description}</span>
                </span>
              </span>
              <span className="kyu-about-featured-action inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[var(--kyu-purple)] px-4 text-sm font-semibold text-[#fff] transition-[filter,transform] duration-200 group-hover:brightness-105 group-hover:translate-x-0.5 sm:self-center motion-reduce:transition-none">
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
