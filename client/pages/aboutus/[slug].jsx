import Head from "next/head";
import Link from "next/link";
import { ROUTES } from "../../utils/constants";
import { useEffect, useMemo, useState } from "react";
import { getPublicResearchers } from "../../services/researcher.service";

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
  const [researchers, setResearchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [fieldFilter, setFieldFilter] = useState("all");

  useEffect(() => {
    let active = true;
    getPublicResearchers()
      .then((profiles) => { if (active) setResearchers(profiles); })
      .catch(() => { if (active) setLoadError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const fields = useMemo(() => {
    return [...new Set(researchers.flatMap((researcher) => researcher.fields || []))].sort((a, b) => a.localeCompare(b));
  }, [researchers]);

  const filteredResearchers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return researchers.filter((researcher) => {
      const searchable = [researcher.account?.displayName, researcher.account?.username, researcher.role, researcher.summary, ...(researcher.fields || [])].join(" ").toLocaleLowerCase();
      const matchesSearch = !query || searchable.includes(query);
      const matchesField = fieldFilter === "all" || (researcher.fields || []).includes(fieldFilter);
      return matchesSearch && matchesField;
    });
  }, [researchers, search, fieldFilter]);

  return (
    <div className="w-full">
      <p className="max-w-3xl text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
        This directory introduces the people who contribute to Kyu-R's research and related work. Each published profile explains a person's role, areas of work, and contributions. Profile details are shown only when they have been provided.
      </p>

      {loading ? (\n        <div role="status" className="mt-6 rounded-2xl border border-[var(--md-sys-color-outline-variant)] p-6 text-sm text-[var(--md-sys-color-on-surface-variant)]">Loading researcher directory…</div>\n      ) : loadError ? (\n        <div role="alert" className="mt-6 rounded-2xl border border-[var(--md-sys-color-outline-variant)] p-6 text-sm text-[var(--md-sys-color-on-surface-variant)]">The researcher directory could not be loaded. Please try again later.</div>\n      ) : researchers.length > 0 ? (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
            <label className="block">
              <span className="sr-only">Search researchers</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name, role, or field"
                className="min-h-11 w-full rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-4 text-sm text-[var(--md-sys-color-on-surface)] outline-none transition focus:border-[var(--md-sys-color-primary)] focus:ring-2 focus:ring-[var(--md-sys-color-primary)]/20"
              />
            </label>
            <label className="block">
              <span className="sr-only">Filter by research field</span>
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
            <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]" aria-live="polite">
              {filteredResearchers.length} {filteredResearchers.length === 1 ? "researcher" : "researchers"}
            </p>
          </div>

          {filteredResearchers.length > 0 ? (
            <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredResearchers.map((researcher) => (
                <li key={researcher.slug}>
                  <Link
                    href={`${ROUTES.ABOUT_US_PAGES.RESEARCHERS}/${encodeURIComponent(researcher.slug)}`}
                    className="group flex h-full min-h-[156px] gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)]/80 bg-[var(--md-sys-color-surface-container-low)] p-4 transition-[background-color,border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[var(--md-sys-color-primary)]/50 hover:bg-[var(--md-sys-color-surface-container)] hover:shadow-md active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] motion-reduce:transform-none motion-reduce:transition-none"
                  >
                    {researcher.account?.avatarUrl ? (
                      <img src={researcher.account.avatarUrl} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-7 w-7"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{researcher.account?.displayName || researcher.account?.username || "Kyu-R Researcher"}</span>
                      <span className="mt-1 block text-xs font-medium text-[var(--md-sys-color-primary)]">{researcher.role}</span>
                      <span className="mt-2 line-clamp-3 block text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{researcher.summary}</span>
                      {Array.isArray(researcher.fields) && researcher.fields.length > 0 && (
                        <span className="mt-3 flex flex-wrap gap-1.5">
                          {researcher.fields.slice(0, 3).map((field) => <span key={field} className="rounded-full bg-[var(--md-sys-color-secondary-container)] px-2 py-1 text-[10px] font-medium text-[var(--md-sys-color-on-secondary-container)]">{field}</span>)}
                          {researcher.fields.length > 3 && <span className="px-1 py-1 text-[10px] text-[var(--md-sys-color-on-surface-variant)]">+{researcher.fields.length - 3}</span>}
                        </span>
                      )}
                    </span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mt-1 h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--md-sys-color-primary)] motion-reduce:transition-none" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-[var(--md-sys-color-outline-variant)] px-5 py-8 text-center">
              <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">No matching researchers</p>
              <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Try another name or choose a different research field.</p>
            </div>
          )}
        </>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-[var(--md-sys-color-outline-variant)] px-5 py-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-6 w-6" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 8v6m-3-3h6" /></svg>
          </span>
          <h2 className="mt-4 text-base font-semibold">Researcher profiles are being prepared</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
            There are no published researcher profiles yet. Once a profile is added and published, it will automatically appear here with a dedicated page.
          </p>
        </div>
      )}

      <div className="mt-9 border-t border-[var(--md-sys-color-outline-variant)] pt-6">
        <h2 className="text-lg font-semibold">About these profiles</h2>
        <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">
          Roles and contributions are described as provided by each researcher or confirmed by the Kyu-R team. A profile does not imply academic credentials, institutional affiliation, or publication unless those details are explicitly listed.
        </p>
      </div>
    </div>
  );
}

function AboutUsContent() {
  const sectionClass = "mt-10 border-t border-[var(--md-sys-color-outline-variant)] pt-8";
  const headingClass = "mt-2 text-xl font-semibold tracking-tight sm:text-2xl";
  const paragraphClass = "mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";
  const subheadingClass = "text-base font-semibold text-[var(--md-sys-color-on-surface)] sm:text-lg";

  return (
    <article className="max-w-4xl">
      <section aria-labelledby="about-intro">
        <p className="max-w-3xl text-base leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-lg sm:leading-8">
          Learning does not have to stop at reading a page or memorizing a definition. Sometimes, it starts when you try to answer a question, make a quiz of your own, or share what you know with someone else.
        </p>
        <h2 id="about-intro" className="mt-7 text-2xl font-bold tracking-tight sm:text-3xl">
          What is Kyu-R?
        </h2>
        <p className={paragraphClass}>
          <strong className="font-semibold text-[var(--md-sys-color-on-surface)]">Kyu-R is an interactive quiz and learning platform</strong> where people can create quizzes, publish them for others, take quizzes, and join multiplayer quiz sessions. It brings quiz creation and participation together in one place, giving users different ways to engage with questions and with one another.
        </p>
        <p className={paragraphClass}>
          At its core, Kyu-R is about making knowledge something you can actively work with. You can put together questions about a subject, try to answer questions prepared by others, or take part in a shared session where everyone is working through the same quiz experience.
        </p>
        <p className={paragraphClass}>
          It is not meant to suggest that a score tells the whole story of what someone knows. A quiz gives you a result from a particular set of questions, under particular conditions. What matters beyond that result is what you take away from the experience and what you choose to practise next.
        </p>
      </section>

      <section aria-labelledby="why-kyur" className={sectionClass}>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">The idea behind the platform</p>
        <h2 id="why-kyur" className={headingClass}>Why Kyu-R exists</h2>
        <p className={paragraphClass}>
          Quizzes are familiar, but they can serve more than one purpose. They can help someone check what they remember, give a creator a way to share a set of questions, or give a group a common activity to take part in. Kyu-R brings those uses into a single platform instead of treating quiz creation and quiz participation as separate experiences.
        </p>
        <p className={paragraphClass}>
          The goal is straightforward: make it easier to turn questions into an activity. A learner can take part. A creator can prepare something for others. Friends, classmates, or other groups can use a multiplayer room to answer together. The experience can be individual or shared, depending on what the user wants to do.
        </p>
        <p className={paragraphClass}>
          Kyu-R is designed around that practical idea rather than a promise of instant mastery. Learning takes time, and a platform can provide opportunities to practise without claiming to replace lessons, careful study, teaching, or other ways of learning.
        </p>
      </section>

      <section aria-labelledby="what-you-can-do" className={sectionClass}>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Explore the platform</p>
        <h2 id="what-you-can-do" className={headingClass}>What you can do on Kyu-R</h2>
        <div className="mt-6 space-y-7">
          <div>
            <h3 className={subheadingClass}>1. Create quizzes</h3>
            <p className={paragraphClass}>
              Build a quiz by preparing questions and their answer choices. Quiz creation gives you a way to organize information into questions that other people can answer. Whether you are preparing a review activity, making a knowledge check, or creating a quiz around a topic you enjoy, the questions you write shape the experience.
            </p>
            <p className={paragraphClass}>
              Clear questions matter. Keep each question focused, make the available choices understandable, and check that the intended answer is accurate. A well-prepared quiz should challenge its players without relying on confusing wording or misleading options.
            </p>
          </div>
          <div>
            <h3 className={subheadingClass}>2. Publish and share your quizzes</h3>
            <p className={paragraphClass}>
              When a quiz is ready to be made available, publishing lets it become something other people can discover and play. This gives quiz creators a way to share the questions they have prepared instead of keeping every quiz limited to their own practice.
            </p>
            <p className={paragraphClass}>
              Publishing also comes with responsibility. Creators should make sure that their questions, answer choices, titles, and other submitted material are appropriate, relevant, and presented honestly. The <Link href={ROUTES.ABOUT_US_PAGES.CONTENT_GUIDELINES} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">Content Guidelines</Link> explain the standards expected for content shared on Kyu-R.
            </p>
          </div>
          <div>
            <h3 className={subheadingClass}>3. Take quizzes and test what you know</h3>
            <p className={paragraphClass}>
              Playing a quiz gives you an opportunity to work through questions and check how you respond. Some questions may feel familiar; others may reveal a topic you want to revisit. Both outcomes can be useful when you treat the activity as practice rather than as a final judgment of your ability.
            </p>
            <p className={paragraphClass}>
              You do not need to be competing against someone every time you use a quiz. You can focus on the questions themselves, take note of what you found difficult, and use that information to guide your next study session.
            </p>
          </div>
          <div>
            <h3 className={subheadingClass}>4. Join multiplayer quiz rooms</h3>
            <p className={paragraphClass}>
              Kyu-R also supports multiplayer quiz sessions. A room brings players into a shared activity where they answer questions as part of the same session. It adds a social dimension to quizzes: participants can experience the same set of questions and see how the session unfolds.
            </p>
            <p className={paragraphClass}>
              Multiplayer play is intended to make participation more engaging, not to make one player's result a measure of another person's worth or ability. Keep the competition respectful, follow the room's rules, and remember that every player may have a different level of experience with the topic.
            </p>
          </div>
          <div>
            <h3 className={subheadingClass}>5. Choose between Normal and Rush</h3>
            <p className={paragraphClass}>
              Kyu-R offers <strong className="font-semibold text-[var(--md-sys-color-on-surface)]">Normal</strong> and <strong className="font-semibold text-[var(--md-sys-color-on-surface)]">Rush</strong> modes for multiplayer rooms. These give room hosts a choice about the kind of quiz session they want to run. The selected mode is part of the room setup, so players should pay attention to the mode shown when joining.
            </p>
            <p className={paragraphClass}>
              Whichever mode is selected, the point is to take part fairly and answer to the best of your ability. A faster or more competitive experience does not change the value of learning at your own pace outside the session.
            </p>
          </div>
          <div>
            <h3 className={subheadingClass}>6. Review your quiz activity</h3>
            <p className={paragraphClass}>
              Your profile includes quiz-related history and performance information that can help you look back at previous activity. Reviewing a result can help you remember what you played, consider how a session went, and identify questions or topics you may want to work on again.
            </p>
            <p className={paragraphClass}>
              Treat these records as useful reference points, not a complete picture of your knowledge. A single result may be affected by the questions included, the conditions of the session, familiarity with the subject, and other factors.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-it-works" className={sectionClass}>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">A typical experience</p>
        <h2 id="how-it-works" className={headingClass}>How a quiz experience comes together</h2>
        <ol className="mt-6 space-y-5">
          <li className="flex gap-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-sm font-semibold text-[var(--md-sys-color-on-secondary-container)]">1</span>
            <div>
              <h3 className={subheadingClass}>Start with a quiz</h3>
              <p className="mt-1 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">Create a quiz of your own or choose one that is available to play. The questions set the subject and direction of the activity.</p>
            </div>
          </li>
          <li className="flex gap-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-sm font-semibold text-[var(--md-sys-color-on-secondary-container)]">2</span>
            <div>
              <h3 className={subheadingClass}>Choose how to participate</h3>
              <p className="mt-1 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">Take part in a quiz or join a multiplayer room. If you are hosting a room, select the available session settings, including the mode.</p>
            </div>
          </li>
          <li className="flex gap-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-sm font-semibold text-[var(--md-sys-color-on-secondary-container)]">3</span>
            <div>
              <h3 className={subheadingClass}>Work through the questions</h3>
              <p className="mt-1 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">Read each question carefully and submit your answers according to the session's instructions. In multiplayer, give other participants the same respect you expect from them.</p>
            </div>
          </li>
          <li className="flex gap-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-sm font-semibold text-[var(--md-sys-color-on-secondary-container)]">4</span>
            <div>
              <h3 className={subheadingClass}>Look back and keep practising</h3>
              <p className="mt-1 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">Review the result and your available activity history. If something was difficult, return to the subject, study it, and try another opportunity to practise.</p>
            </div>
          </li>
        </ol>
      </section>

      <section aria-labelledby="learning-and-research" className={sectionClass}>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">An evidence-informed perspective</p>
        <h2 id="learning-and-research" className={headingClass}>Why answering questions can be useful</h2>
        <p className={paragraphClass}>
          There is a well-studied learning strategy called <strong className="font-semibold text-[var(--md-sys-color-on-surface)]">retrieval practice</strong>. It involves trying to bring information to mind instead of only looking at it again. Research reviews have found that practising retrieval can improve later retention in a range of learning settings. In other words, attempting to answer a question can be more than a way to measure what you remember; under suitable conditions, it can also be part of the learning process.
        </p>
        <p className={paragraphClass}>
          This is one reason quizzes can be useful as a study activity. A question asks you to make an attempt, and that attempt may help you notice what you can recall and what you may need to revisit. The benefit is not automatic, however. It depends on factors such as the material, the quality of the questions, how practice is used, and whether learners have a chance to correct misunderstandings or study the material further.
        </p>
        <p className={paragraphClass}>
          Kyu-R provides quiz and multiplayer experiences; it does not claim that taking a quiz alone guarantees mastery, improves every subject, or replaces instruction and deliberate study. Use it as one tool among many: read, listen, discuss, practise, ask questions, and return to difficult topics over time.
        </p>
        <div className="mt-5 rounded-xl border border-[var(--md-sys-color-outline-variant)] p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Research to explore</h3>
          <p className="mt-2 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
            McDermott, K. B. (2021). <em>Practicing Retrieval Facilitates Learning.</em> Annual Review of Psychology, 72, 609–633.
          </p>
          <a href="https://doi.org/10.1146/annurev-psych-010419-051019" target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-10 items-center text-sm font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">
            Read the research review
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <p className="mt-3 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">
            This publication supports the general educational rationale for retrieval practice. It is not an evaluation of Kyu-R, and it should not be read as evidence that the platform itself has been experimentally tested.
          </p>
        </div>
      </section>

      <section aria-labelledby="our-principles" className={sectionClass}>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">What we value</p>
        <h2 id="our-principles" className={headingClass}>The principles behind the experience</h2>
        <div className="mt-5 space-y-5">
          <div>
            <h3 className={subheadingClass}>Curiosity before comparison</h3>
            <p className={paragraphClass}>A question can be a starting point. Stay curious about the answer, the reasoning behind it, and the topics you have not explored yet.</p>
          </div>
          <div>
            <h3 className={subheadingClass}>Practice over perfection</h3>
            <p className={paragraphClass}>Getting an answer wrong does not make the attempt pointless. Use mistakes as a reason to review, clarify, and try again rather than as a reason to give up.</p>
          </div>
          <div>
            <h3 className={subheadingClass}>Fair play and respect</h3>
            <p className={paragraphClass}>Multiplayer sessions work best when players respect one another, follow the rules, and compete without harassment, cheating, or disruptive behaviour.</p>
          </div>
          <div>
            <h3 className={subheadingClass}>Useful, thoughtfully prepared content</h3>
            <p className={paragraphClass}>Quizzes should be understandable, relevant to their subject, and prepared with care. Creators help shape the quality of the experience for everyone who plays their work.</p>
          </div>
          <div>
            <h3 className={subheadingClass}>Growth takes time</h3>
            <p className={paragraphClass}>A leaderboard position or quiz score is only one moment. Keep learning beyond the result and recognize that people develop knowledge at different rates.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="who-its-for" className={sectionClass}>
        <h2 id="who-its-for" className={headingClass}>Who can use Kyu-R?</h2>
        <p className={paragraphClass}>
          Kyu-R is intended for people who want to create quizzes, take part in them, or bring a group together for a quiz session. That can include learners practising a subject, educators or organizers preparing question-based activities, friends challenging one another, and quiz creators sharing material with a wider audience.
        </p>
        <p className={paragraphClass}>
          The platform does not assume that everyone uses quizzes for the same reason. One person may be reviewing a lesson, another may be creating questions for a group, and someone else may simply enjoy a friendly challenge. Those different reasons can exist within the same quiz community.
        </p>
      </section>

      <section aria-labelledby="responsible-use" className={sectionClass}>
        <h2 id="responsible-use" className={headingClass}>A shared experience comes with shared responsibility</h2>
        <p className={paragraphClass}>
          Every quiz and multiplayer room is shaped by the people who create and participate in it. Keep questions and published material appropriate. Do not use quizzes or rooms to target, intimidate, or humiliate other people. Do not misrepresent content or interfere with another person's ability to participate fairly.
        </p>
        <p className={paragraphClass}>
          Kyu-R's community documents explain the expectations in more detail. Please take time to read the <Link href={ROUTES.ABOUT_US_PAGES.CODE_OF_CONDUCT} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">Code of Conduct</Link>, <Link href={ROUTES.ABOUT_US_PAGES.CONTENT_GUIDELINES} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">Content Guidelines</Link>, and <Link href={ROUTES.ABOUT_US_PAGES.TERMS_OF_USE} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">Terms of Use</Link> before using the platform.
        </p>
      </section>

      <section aria-label="Kyu-R tagline" className="mt-10 rounded-2xl bg-[var(--md-sys-color-secondary-container)] px-5 py-7 sm:px-7 sm:py-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-on-secondary-container)]">The idea in three words</p>
        <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-secondary-container)] sm:text-3xl">
          Learn. Compete. Grow.
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--md-sys-color-on-secondary-container)] sm:text-base">
          Learn from the questions you take on. Compete with fairness and respect. Grow by staying curious, reflecting on your experience, and continuing to practise.
        </p>
      </section>

      <section aria-labelledby="more-information" className={sectionClass}>
        <h2 id="more-information" className={headingClass}>Explore more about Kyu-R</h2>
        <p className={paragraphClass}>
          This page introduces the platform and the thinking behind its quiz experience. For more specific information, visit the related pages below.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          <li><Link href={ROUTES.ABOUT_US_PAGES.RESEARCHERS} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">Researchers and acknowledgements</Link></li>
          <li><Link href={ROUTES.ABOUT_US_PAGES.PRIVACY_POLICY} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">Privacy Policy</Link></li>
          <li><Link href={ROUTES.ABOUT_US_PAGES.TERMS_OF_USE} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">Terms of Use</Link></li>
          <li><Link href={ROUTES.ABOUT_US_PAGES.CODE_OF_CONDUCT} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">Code of Conduct</Link></li>
          <li><Link href={ROUTES.ABOUT_US_PAGES.CONTENT_GUIDELINES} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">Content Guidelines</Link></li>
          <li><Link href={ROUTES.ABOUT_US_PAGES.LICENSES} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">Licenses and acknowledgements</Link></li>
        </ul>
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
            ) : slug === "researchers" ? (
              <ResearchersDirectory />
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
