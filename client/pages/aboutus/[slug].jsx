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

      {loading ? (
        <div role="status" className="mt-6 rounded-2xl border border-[var(--md-sys-color-outline-variant)] p-6 text-sm text-[var(--md-sys-color-on-surface-variant)]">Loading researcher directory…</div>
      ) : loadError ? (
        <div role="alert" className="mt-6 rounded-2xl border border-[var(--md-sys-color-outline-variant)] p-6 text-sm text-[var(--md-sys-color-on-surface-variant)]">The researcher directory could not be loaded. Please try again later.</div>
      ) : researchers.length > 0 ? (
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

function PrivacyPolicyContent() {
  const sectionClass = "mt-10 border-t border-[var(--md-sys-color-outline-variant)] pt-8";
  const headingClass = "mt-2 text-xl font-semibold tracking-tight sm:text-2xl";
  const paragraphClass = "mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";
  const subheadingClass = "mt-6 text-base font-semibold text-[var(--md-sys-color-on-surface)] sm:text-lg";
  const listClass = "mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";

  return (
    <article className="max-w-4xl">
      <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Privacy notice</p>
        <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
          This policy explains how Kyu-R handles information when you create an account, manage a profile, create or play quizzes, join multiplayer rooms, or use community features. It is written for the features currently represented in the Kyu-R application and database. It is not a promise that information is never processed by the third-party services needed to operate the platform.
        </p>
        <p className="mt-3 text-xs text-[var(--md-sys-color-on-surface-variant)]">Effective date: December 1, 2026 · Last reviewed: December 1, 2026</p>
      </div>

      <section aria-labelledby="privacy-controller" className="mt-8">
        <h2 id="privacy-controller" className="text-xl font-bold tracking-tight sm:text-2xl">1. Who is responsible for your information?</h2>
        <p className={paragraphClass}>
          The operator of Kyu-R is the personal information controller responsible for deciding why and how personal information is processed through the platform. The operator's legal name and a monitored privacy contact address must be published here before this notice is treated as complete. Kyu-R should not be assumed to be a registered company or school unless that status is separately confirmed.
        </p>
        <div className="mt-4 rounded-xl border border-[var(--md-sys-color-outline-variant)] p-4">
          <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Personal Information Controller</p>
          <p className="mt-1 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Chris Joseph Quimson, independent operator of Kyu-R.</p>
          <p className="mt-3 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Privacy contact</p>
          <a href="mailto:quimsonchrisjoseph707@gmail.com" className="mt-1 inline-flex min-h-10 items-center break-all text-sm font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">quimsonchrisjoseph707@gmail.com</a>
          <p className="mt-2 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">Use this address for privacy questions and requests relating to access, correction, objection, or deletion of personal data.</p>
        </div>
      </section>

      <section aria-labelledby="information-we-handle" className={sectionClass}>
        <h2 id="information-we-handle" className={headingClass}>2. Information Kyu-R handles</h2>
        <p className={paragraphClass}>
          The information involved depends on which features you use. Some information is supplied by you; other information is created when the platform performs an action, such as recording a quiz result or delivering a notification.
        </p>

        <h3 className={subheadingClass}>Account and sign-in information</h3>
        <ul className={listClass}>
          <li>Email address and account identifier used to recognize your account.</li>
          <li>Username and display name, which identify you within Kyu-R.</li>
          <li>Profile image URL and optional biography or other profile details you choose to add.</li>
          <li>Sign-in and email-verification state needed to authenticate your account and protect access.</li>
          <li>If you choose Google sign-in, authentication information made available through that sign-in provider.</li>
        </ul>
        <p className={paragraphClass}>Kyu-R uses Firebase Authentication for account authentication. Your password is handled by the authentication provider; the Kyu-R user table stores account identity information and does not contain a password field.</p>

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

      <section aria-labelledby="purposes" className={sectionClass}>
        <h2 id="purposes" className={headingClass}>3. Why we use this information</h2>
        <p className={paragraphClass}>Kyu-R uses information only for purposes connected to providing, maintaining, and protecting the platform, including to:</p>
        <ul className={listClass}>
          <li>Create and authenticate accounts, verify email addresses, support sign-in, and help users recover account access.</li>
          <li>Display profiles, usernames, avatars, and other profile information according to the visibility settings and features available in the app.</li>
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

      <section aria-labelledby="legal-basis" className={sectionClass}>
        <h2 id="legal-basis" className={headingClass}>4. Legal basis and privacy principles</h2>
        <p className={paragraphClass}>
          Under the Philippine Data Privacy Act of 2012 (Republic Act No. 10173) and its Implementing Rules and Regulations, personal data must be handled transparently, for legitimate and specified purposes, and proportionately. Depending on the particular activity, processing must rely on an applicable lawful basis under the Act, such as the data subject's consent where required, the performance of a contract or steps requested before entering one, compliance with a legal obligation, or another basis permitted by law. A general acceptance of this policy is not a substitute for consent where separate, specific consent is legally required.
        </p>
        <p className={paragraphClass}>
          We aim to collect only information relevant to the feature being used, keep information reasonably accurate, restrict access according to role and purpose, and avoid retaining identifiable information longer than necessary. If a new feature changes the type of information collected or how it is used, this notice should be reviewed and updated before that processing begins.
        </p>
      </section>

      <section aria-labelledby="visibility" className={sectionClass}>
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

      <section aria-labelledby="sharing" className={sectionClass}>
        <h2 id="sharing" className={headingClass}>6. When information may be shared</h2>
        <p className={paragraphClass}>Kyu-R does not make account information available to other users simply because they use the platform. Information may be disclosed in the following limited circumstances:</p>
        <ul className={listClass}>
          <li><strong className="text-[var(--md-sys-color-on-surface)]">Other users:</strong> where you publish content, participate in a shared room, or contribute to a visible discussion, as described above.</li>
          <li><strong className="text-[var(--md-sys-color-on-surface)]">Authorized administrators and moderators:</strong> where access is needed to operate the service, review reports, address abuse, manage accounts, or investigate technical or security issues. Access should be limited to people with an authorized role and a legitimate need.</li>
          <li><strong className="text-[var(--md-sys-color-on-surface)]">Service providers:</strong> Kyu-R uses Firebase Authentication for sign-in and Supabase for database services. Providers involved in hosting, delivery, monitoring, or security may process technical information as needed to operate their services. Their own terms and privacy notices also apply to their processing.</li>
          <li><strong className="text-[var(--md-sys-color-on-surface)]">Legal and safety purposes:</strong> information may be disclosed where required by law, valid legal process, or where reasonably necessary to protect users, the public, or the platform, subject to applicable law.</li>
        </ul>
        <p className={paragraphClass}>Kyu-R should not sell personal information or use it for unrelated commercial purposes. If a future feature introduces advertising, marketing, analytics, or a new data recipient, this notice must be updated and any required notice or consent must be obtained before that use begins.</p>
      </section>

      <section aria-labelledby="retention" className={sectionClass}>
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

      <section aria-labelledby="security" className={sectionClass}>
        <h2 id="security" className={headingClass}>8. How information is protected</h2>
        <p className={paragraphClass}>
          Kyu-R uses measures represented in its current architecture, including authenticated API access, role-based authorization, server-side validation, restricted database access policies, and separation of authentication from ordinary profile records. These controls are intended to reduce unauthorized access, alteration, loss, or disclosure.
        </p>
        <p className={paragraphClass}>
          No website, database, network, or storage method can be guaranteed completely secure. Users should keep their sign-in methods private, use a unique password with their authentication provider, sign out on shared devices, and report suspected account misuse. If a personal data breach occurs, the responsible operator must assess and handle it in accordance with applicable legal requirements, including any required notifications.
        </p>
      </section>

      <section aria-labelledby="your-rights" className={sectionClass}>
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

      <section aria-labelledby="minors" className={sectionClass}>
        <h2 id="minors" className={headingClass}>10. Students and users under 18</h2>
        <p className={paragraphClass}>
          Kyu-R may be used in learning settings by students, including people who are under 18. Users should provide only information that is needed for their account and the activity they are completing. Do not place sensitive personal information, private school records, student numbers, home addresses, personal phone numbers, or information about another person in a quiz, public profile, room name, or comment.
        </p>
        <p className={paragraphClass}>
          Where a user's age or the nature of a processing activity means that parental or guardian involvement or consent is required by applicable law, the operator must put an appropriate process in place. A school, teacher, or other organizer should not assume that using Kyu-R automatically gives it permission to submit students' personal information or to publish their work or identities.
        </p>
      </section>

      <section aria-labelledby="third-party" className={sectionClass}>
        <h2 id="third-party" className={headingClass}>11. Third-party services and external links</h2>
        <p className={paragraphClass}>
          Kyu-R relies on external service providers for parts of its operation, including Firebase Authentication and Supabase database services. When you use a sign-in option or interact with infrastructure provided by another company, that provider may process information under its own privacy terms. Kyu-R does not control the independent privacy practices of those providers.
        </p>
        <p className={paragraphClass}>
          Pages on Kyu-R may link to external websites. An external site has its own operator, security practices, and privacy policy. Review those terms before submitting information to it.
        </p>
      </section>

      <section aria-labelledby="changes" className={sectionClass}>
        <h2 id="changes" className={headingClass}>12. Changes to this policy</h2>
        <p className={paragraphClass}>
          This policy may be revised when Kyu-R changes its features, data practices, service providers, or legal obligations. The updated version will be published on this page with a revised effective or review date. If a change materially affects how existing personal data is used, Kyu-R should provide any additional notice or obtain any consent required by law.
        </p>
      </section>

      <section aria-labelledby="privacy-law" className={sectionClass}>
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
    </article>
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
            ) : slug === "privacy-policy" ? (
              <PrivacyPolicyContent />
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
