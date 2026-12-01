import Link from "next/link";
import Head from "next/head";
import { ROUTES } from "../utils/constants";

const ABOUT_LINKS = [
  { label: "About Us", description: "Learn about Kyu-R and what it stands for.", href: ROUTES.ABOUT_US_PAGES.ABOUT, icon: "info" },
  { label: "Researchers", description: "Meet the people and research behind Kyu-R.", href: ROUTES.ABOUT_US_PAGES.RESEARCHERS, icon: "users" },
  { label: "Privacy Policy", description: "Understand how information is handled.", href: ROUTES.ABOUT_US_PAGES.PRIVACY_POLICY, icon: "shield" },
  { label: "Terms of Use", description: "Review the terms for using Kyu-R.", href: ROUTES.ABOUT_US_PAGES.TERMS_OF_USE, icon: "file" },
  { label: "Code of Conduct", description: "The standards expected across the community.", href: ROUTES.ABOUT_US_PAGES.CODE_OF_CONDUCT, icon: "heart" },
  { label: "Content Guidelines", description: "Guidance for creating and sharing content.", href: ROUTES.ABOUT_US_PAGES.CONTENT_GUIDELINES, icon: "book" },
  { label: "Licenses", description: "Third-party software and license information.", href: ROUTES.ABOUT_US_PAGES.LICENSES, icon: "license" },
];

function AboutIcon({ name }) {
  const paths = {
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
    heart: <><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>,
    license: <><circle cx="12" cy="8" r="6" /><path d="m8.2 13-1 9 4.8-2.5 4.8 2.5-1-9" /></>,
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export default function AboutUsPage() {
  return (
    <>
      <Head>
        <title>About Kyu-R | Kyu-R</title>
        <meta name="description" content="Learn more about Kyu-R, its community, policies, and guidelines." />
      </Head>

      <main className="min-h-screen w-full bg-[var(--md-sys-color-surface)] px-3 py-4 text-[var(--md-sys-color-on-surface)] sm:px-5 sm:py-5">
        <div className="w-full">
          <Link
            href={ROUTES.PROFILE_SETTINGS}
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-[var(--md-sys-color-on-surface-variant)] transition-colors duration-200 hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
              <path d="m15 18-6-6 6-6M9 12h11" />
            </svg>
            Back to settings
          </Link>

          <header className="mt-5 sm:mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--md-sys-color-primary)]">Kyu-R</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">About Kyu-R</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
              Explore information about the platform, the people behind it, and the standards that guide our community.
            </p>
          </header>

          <nav aria-label="About Kyu-R pages" className="mt-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {ABOUT_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex min-h-[88px] items-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)]/70 bg-[var(--md-sys-color-surface-container-low)] p-4 transition-[background-color,border-color,transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--md-sys-color-primary)]/45 hover:bg-[var(--md-sys-color-surface-container)] hover:shadow-md active:translate-y-0 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)] motion-reduce:transform-none motion-reduce:transition-none"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none">
                  <AboutIcon name={item.icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{item.label}</span>
                  <span className="mt-1 block text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{item.description}</span>
                </span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[var(--md-sys-color-primary)] motion-reduce:transition-none" aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </Link>
            ))}
          </nav>
        </div>
      </main>
    </>
  );
}

AboutUsPage.layout = "none";
