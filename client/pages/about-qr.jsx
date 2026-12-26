import Link from "next/link";
import Head from "next/head";
import { ROUTES } from "../utils/constants";
import { KyuIcon } from "../components/icons";

const ABOUT_LINK = {
  label: "About Kyu-R",
  description: "Understand the project, its purpose, and the thinking behind the platform.",
  href: ROUTES.ABOUT_US_PAGES.ABOUT,
};

const PEOPLE_LINKS = [
  {
    label: "Researchers",
    description: "Meet the people and explore the research associated with Kyu-R.",
    href: ROUTES.ABOUT_US_PAGES.RESEARCHERS,
    icon: "users",
    detail: "People & research",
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
    description: "The standards that help keep the community respectful.",
    href: ROUTES.ABOUT_US_PAGES.CODE_OF_CONDUCT,
    icon: "heart",
  },
  {
    label: "Content Guidelines",
    description: "Guidance for creating and sharing content on Kyu-R.",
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

function ResourceLink({ item }) {
  return (
    <Link href={item.href} className="kyu-about-hub-resource group">
      <span className="kyu-about-hub-resource-icon" aria-hidden="true">
        <AboutIcon name={item.icon} />
      </span>
      <span className="kyu-about-hub-resource-copy">
        <span className="kyu-about-hub-resource-title">{item.label}</span>
        <span className="kyu-about-hub-resource-description">{item.description}</span>
      </span>
      <span className="kyu-about-hub-resource-arrow" aria-hidden="true">
        <AboutIcon name="arrowRight" className="h-4 w-4" />
      </span>
    </Link>
  );
}

export default function AboutUsPage() {
  return (
    <>
      <Head>
        <title>About Kyu-R | Kyu-R</title>
        <meta name="description" content="Explore Kyu-R, meet its researchers, and review the policies and standards that guide the platform." />
      </Head>

      <main className="kyu-about-motion kyu-about-hub">
        <div className="kyu-about-hub-shell">
          <nav className="kyu-about-hub-breadcrumb" aria-label="Breadcrumb">
            <Link href={ROUTES.HOME}>
              <AboutIcon name="arrowBack" className="h-4 w-4" />
              <span>Back to Kyu-R</span>
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">About</span>
          </nav>

          <header className="kyu-about-hub-hero kyu-about-hub-hero-new">
            <div className="kyu-about-hub-hero-copy">
              <span className="kyu-about-hub-eyebrow">PLAY. LEARN. GROW.</span>
              <h1>Make every <span>answer</span> count.</h1>
              <p>Kyu-R brings people together through playful learning. Get to know the project, the research behind it, and the principles that guide the experience.</p>
              <Link href={ABOUT_LINK.href} className="kyu-about-hub-primary">
                Explore the project
                <AboutIcon name="arrowRight" className="h-4 w-4" />
              </Link>
            </div>

            <div className="kyu-about-hub-hero-scene" aria-hidden="true">
              <div className="kyu-about-hub-scene-card kyu-about-hub-scene-main">
                <span className="kyu-about-hub-scene-label">THE KYU-R EXPERIENCE</span>
                <strong>Curiosity in action.</strong>
                <div className="kyu-about-hub-scene-progress"><span /></div>
                <span className="kyu-about-hub-scene-caption">A little play. A lot of learning.</span>
              </div>
              <div className="kyu-about-hub-scene-chip kyu-about-hub-scene-play"><AboutIcon name="trophy" className="h-5 w-5" /><span>PLAY</span></div>
              <div className="kyu-about-hub-scene-chip kyu-about-hub-scene-learn"><AboutIcon name="openBook" className="h-5 w-5" /><span>LEARN</span></div>
              <span className="kyu-about-hub-scene-star" />
            </div>
          </header>

          <section className="kyu-about-hub-feature" aria-labelledby="kyu-about-hub-feature-title">
            <div className="kyu-about-hub-feature-symbol" aria-hidden="true">
              <AboutIcon name="info" className="h-6 w-6" />
            </div>
            <div className="kyu-about-hub-feature-copy">
              <span className="kyu-about-hub-section-kicker">START HERE</span>
              <h2 id="kyu-about-hub-feature-title">{ABOUT_LINK.label}</h2>
              <p>{ABOUT_LINK.description}</p>
            </div>
            <Link href={ABOUT_LINK.href} className="kyu-about-hub-feature-link">
              Explore overview
              <AboutIcon name="chevronRight" className="h-4 w-4" />
            </Link>
          </section>

          <section className="kyu-about-hub-people" aria-labelledby="kyu-about-hub-people-title">
            <div className="kyu-about-hub-section-heading">
              <div>
                <span className="kyu-about-hub-section-kicker">THE PEOPLE</span>
                <h2 id="kyu-about-hub-people-title">People & research</h2>
                <p>Learn about the people and research associated with Kyu-R.</p>
              </div>
              <span className="kyu-about-hub-section-index" aria-hidden="true">01</span>
            </div>
            <div className="kyu-about-hub-people-grid">
              {PEOPLE_LINKS.map((item, index) => <ResourceLink key={item.href} item={item} />)}
            </div>
          </section>

          <section className="kyu-about-hub-policies" aria-labelledby="kyu-about-hub-policies-title">
            <div className="kyu-about-hub-section-heading">
              <div>
                <span className="kyu-about-hub-section-kicker">CLEAR & TRANSPARENT</span>
                <h2 id="kyu-about-hub-policies-title">Trust & policies</h2>
                <p>Find the guidelines and terms that shape the Kyu-R experience.</p>
              </div>
              <span className="kyu-about-hub-section-index" aria-hidden="true">02</span>
            </div>
            <div className="kyu-about-hub-policy-grid">
              {POLICY_LINKS.map((item, index) => <ResourceLink key={item.href} item={item} index={index} />)}
            </div>
          </section>

          <footer className="kyu-about-hub-footer">
            <span className="kyu-about-hub-footer-mark"><AboutIcon name="sparkles" className="h-4 w-4" /></span>
            <p><strong>Kyu-R</strong><span>Play, learn, and grow together.</span></p>
            <Link href={ROUTES.HOME}>Back to the platform <AboutIcon name="arrowRight" className="h-4 w-4" /></Link>
          </footer>
        </div>
      </main>
    </>
  );
}

AboutUsPage.layout = "none";
