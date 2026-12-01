import Head from "next/head";
import Link from "next/link";
import { ROUTES } from "../../utils/constants";

const PAGE_DETAILS = {
  "about-us": { title: "About Us", description: "What Kyu-R is, what you can do with it, and how learning and quiz sessions come together." },
  researchers: { title: "Researchers", description: "Research and the people behind Kyu-R." },
  "privacy-policy": { title: "Privacy Policy", description: "How Kyu-R handles information." },
  "terms-of-use": { title: "Terms of Use", description: "Terms that apply when using Kyu-R." },
  "code-of-conduct": { title: "Code of Conduct", description: "Community standards for Kyu-R." },
  "content-guidelines": { title: "Content Guidelines", description: "Guidance for content shared on Kyu-R." },
  licenses: { title: "Licenses", description: "Licenses and acknowledgements." },
};

function AboutUsContent() {
  return (
    <article className="max-w-4xl">
      <section aria-labelledby="about-intro">
        <p className="text-sm font-medium leading-6 text-[var(--md-sys-color-on-surface-variant)]">
          A place to make quizzes, put your knowledge to the test, and learn alongside others.
        </p>
        <h2 id="about-intro" className="mt-5 text-xl font-semibold tracking-tight sm:text-2xl">
          What is Kyu-R?
        </h2>
        <p className="mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
          <strong className="font-semibold text-[var(--md-sys-color-on-surface)]">Kyu-R is an interactive quiz and learning platform.</strong>{" "}
          You can create quizzes, publish them for others, and take part in quiz sessions with other players. It brings individual practice and multiplayer play into one place, so learning can happen at your own pace or with a little friendly competition.
        </p>
        <p className="mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
          The idea is simple: give people a way to work with what they know, find out what they still need to practice, and share that experience with others.
        </p>
      </section>

      <section aria-labelledby="what-you-can-do" className="mt-10 border-t border-[var(--md-sys-color-outline-variant)] pt-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">The platform</p>
        <h2 id="what-you-can-do" className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
          What you can do on Kyu-R
        </h2>
        <div className="mt-5 space-y-5">
          <div>
            <h3 className="text-base font-semibold">Create and publish quizzes</h3>
            <p className="mt-1 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
              Put together questions and answer choices, then publish a quiz so it can be shared and played.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold">Play with other people</h3>
            <p className="mt-1 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
              Take part in multiplayer quiz rooms, answer questions during a live session, and see how the session turns out.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold">Choose a way to play</h3>
            <p className="mt-1 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
              Kyu-R includes <strong className="font-semibold text-[var(--md-sys-color-on-surface)]">Normal</strong> and{" "}
              <strong className="font-semibold text-[var(--md-sys-color-on-surface)]">Rush</strong> multiplayer modes. The mode is part of setting up a room, giving players more than one way to approach a quiz session.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold">Look back at your progress</h3>
            <p className="mt-1 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
              Use your quiz history and performance information to review previous activity and see how you did.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-it-comes-together" className="mt-10 border-t border-[var(--md-sys-color-outline-variant)] pt-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">How it works</p>
        <h2 id="how-it-comes-together" className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
          From a question to a shared session
        </h2>
        <ol className="mt-5 space-y-4">
          <li className="flex gap-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-sm font-semibold text-[var(--md-sys-color-on-secondary-container)]">1</span>
            <div>
              <h3 className="text-sm font-semibold sm:text-base">Make or choose a quiz</h3>
              <p className="mt-1 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">Start with a quiz you create or one that is available to play.</p>
            </div>
          </li>
          <li className="flex gap-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-sm font-semibold text-[var(--md-sys-color-on-secondary-container)]">2</span>
            <div>
              <h3 className="text-sm font-semibold sm:text-base">Practice or join a room</h3>
              <p className="mt-1 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">Answer on your own, or join other players in a multiplayer session.</p>
            </div>
          </li>
          <li className="flex gap-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-sm font-semibold text-[var(--md-sys-color-on-secondary-container)]">3</span>
            <div>
              <h3 className="text-sm font-semibold sm:text-base">Review how you did</h3>
              <p className="mt-1 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">Check the session outcome and use your history or performance page to look back.</p>
            </div>
          </li>
        </ol>
      </section>

      <section aria-labelledby="who-its-for" className="mt-10 border-t border-[var(--md-sys-color-outline-variant)] pt-8">
        <h2 id="who-its-for" className="text-xl font-semibold tracking-tight sm:text-2xl">
          Who is Kyu-R for?
        </h2>
        <p className="mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
          Kyu-R is for learners who want to practise, people who enjoy making quizzes, and groups who want to test their knowledge together. You do not need to approach every quiz the same way. Sometimes you may want a quiet practice session; other times, you may want to play with others.
        </p>
      </section>

      <section aria-labelledby="our-approach" className="mt-10 border-t border-[var(--md-sys-color-outline-variant)] pt-8">
        <h2 id="our-approach" className="text-xl font-semibold tracking-tight sm:text-2xl">
          Learning is more than getting a score
        </h2>
        <p className="mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
          A result can show how you performed in one session, but it does not define what you are capable of learning. Use quizzes to practise, notice the topics that challenge you, and try again when you are ready.
        </p>
        <p className="mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
          Competition can make a session exciting. <em className="text-[var(--md-sys-color-on-surface)]">Progress, however, is personal.</em> Kyu-R brings both experiences together without making them the same thing.
        </p>
      </section>

      <section aria-label="Kyu-R tagline" className="mt-10 rounded-2xl bg-[var(--md-sys-color-secondary-container)] px-5 py-6 sm:px-7">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-on-secondary-container)]">Kyu-R</p>
        <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-secondary-container)] sm:text-3xl">
          Learn. Compete. Grow.
        </p>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-secondary-container)]">
          Create something worth sharing. Take on a question. Learn from the result. Then keep going.
        </p>
      </section>

      <section aria-labelledby="more-information" className="mt-10 border-t border-[var(--md-sys-color-outline-variant)] pt-8">
        <h2 id="more-information" className="text-lg font-semibold">More about Kyu-R</h2>
        <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">
          For details about how the platform is managed and how to use it responsibly, see the{" "}
          <Link href={ROUTES.ABOUT_US_PAGES.RESEARCHERS} className="font-medium text-[var(--md-sys-color-primary)] underline decoration-[var(--md-sys-color-primary)] underline-offset-4 hover:opacity-80">Researchers</Link>,{" "}
          <Link href={ROUTES.ABOUT_US_PAGES.PRIVACY_POLICY} className="font-medium text-[var(--md-sys-color-primary)] underline decoration-[var(--md-sys-color-primary)] underline-offset-4 hover:opacity-80">Privacy Policy</Link>,{" "}
          <Link href={ROUTES.ABOUT_US_PAGES.TERMS_OF_USE} className="font-medium text-[var(--md-sys-color-primary)] underline decoration-[var(--md-sys-color-primary)] underline-offset-4 hover:opacity-80">Terms of Use</Link>,{" "}
          <Link href={ROUTES.ABOUT_US_PAGES.CODE_OF_CONDUCT} className="font-medium text-[var(--md-sys-color-primary)] underline decoration-[var(--md-sys-color-primary)] underline-offset-4 hover:opacity-80">Code of Conduct</Link>, and{" "}
          <Link href={ROUTES.ABOUT_US_PAGES.CONTENT_GUIDELINES} className="font-medium text-[var(--md-sys-color-primary)] underline decoration-[var(--md-sys-color-primary)] underline-offset-4 hover:opacity-80">Content Guidelines</Link>.
        </p>
      </section>
    </article>
  );
}

export default function AboutInformationPage({ slug }) {
  const page = PAGE_DETAILS[slug];

  if (!page) return null;

  return (
    <>
      <Head>
        <title>{page.title} | About Kyu-R</title>
        <meta name="description" content={page.description} />
      </Head>

      <main className="min-h-screen w-full bg-[var(--md-sys-color-surface)] px-3 py-4 text-[var(--md-sys-color-on-surface)] sm:px-5 sm:py-5">
        <div className="w-full">
          <Link
            href={ROUTES.ABOUT_US}
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-[var(--md-sys-color-on-surface-variant)] transition-colors duration-200 hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
              <path d="m15 18-6-6 6-6M9 12h11" />
            </svg>
            About Kyu-R
          </Link>

          <header className="mt-5 sm:mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--md-sys-color-primary)]">Kyu-R</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{page.title}</h1>
          </header>

          <section aria-label={page.title} className="mt-6 w-full">
            {slug === "about-us" ? (
              <AboutUsContent />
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
