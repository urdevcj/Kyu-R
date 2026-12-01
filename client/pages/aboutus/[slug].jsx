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
        This directory introduces the student researchers and contributors involved in Kyu-R, an educational platform developed as part of a Practical Research academic project. Each published profile explains a person's role, areas of work, and contributions. Profile details are shown only when they have been provided.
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

function ContentGuidelinesContent() {
  const sectionClass = "mt-10 border-t border-[var(--md-sys-color-outline-variant)] pt-8";
  const headingClass = "mt-2 text-xl font-semibold tracking-tight sm:text-2xl";
  const paragraphClass = "mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";
  const listClass = "mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";

  return (
    <article className="max-w-4xl">
      <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Publishing standards</p>
        <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
          These guidelines help people create useful, accurate, accessible, and appropriate learning content on Kyu-R. They apply to quizzes, questions, answer choices, explanations, descriptions, images, researcher profiles, comments, and other material shared through the platform.
        </p>
        <p className="mt-3 text-xs text-[var(--md-sys-color-on-surface-variant)]">Effective date: December 1, 2026 · Last reviewed: December 1, 2026</p>
      </div>

      <section aria-labelledby="purpose-audience" className="mt-8">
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

      <section aria-labelledby="quiz-structure" className={sectionClass}>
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

      <section aria-labelledby="answer-choices" className={sectionClass}>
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

      <section aria-labelledby="explanations-sources" className={sectionClass}>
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

      <section aria-labelledby="accuracy-review" className={sectionClass}>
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

      <section aria-labelledby="copyright-permissions" className={sectionClass}>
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

      <section aria-labelledby="privacy-in-content" className={sectionClass}>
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

      <section aria-labelledby="age-appropriateness" className={sectionClass}>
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

      <section aria-labelledby="accessibility" className={sectionClass}>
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

      <section aria-labelledby="profiles-comments" className={sectionClass}>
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

      <section aria-labelledby="publishing-checklist" className={sectionClass}>
        <h2 id="publishing-checklist" className={headingClass}>11. Before you publish</h2>
        <p className={paragraphClass}>Take a moment to review your content:</p>
        <ul className={listClass}>
          <li>Is the title and learning purpose clear?</li>
          <li>Are the questions, choices, correct answers, and explanations accurate?</li>
          <li>Have important claims been checked against reliable sources?</li>
          <li>Do you own or have permission to use every image, quotation, and other included material?</li>
          <li>Have you removed unnecessary personal or confidential information?</li>
          <li>Is the language respectful and suitable for the intended learners?</li>
          <li>Can someone understand the content without relying on unclear formatting or visual clues?</li>
          <li>Have you checked the content on the device or screen size you can access?</li>
        </ul>
      </section>

      <section aria-labelledby="review-and-report" className={sectionClass}>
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

      <section aria-labelledby="related-policies" className={sectionClass}>
        <h2 id="related-policies" className={headingClass}>13. How these guidelines work with other policies</h2>
        <p className={paragraphClass}>
          These guidelines explain how to prepare and share content. They work alongside the <Link href={ROUTES.ABOUT_US_PAGES.TERMS_OF_USE} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Terms of Use</Link>, which set the conditions for using Kyu-R, and the <Link href={ROUTES.ABOUT_US_PAGES.CODE_OF_CONDUCT} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Code of Conduct</Link>, which sets expectations for behavior. The <Link href={ROUTES.ABOUT_US_PAGES.PRIVACY_POLICY} className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Privacy Policy</Link> explains how personal information is handled.
        </p>
      </section>

      <section aria-labelledby="guideline-references" className={sectionClass}>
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
    </article>
  );
}

function CodeOfConductContent() {
  const sectionClass = "mt-10 border-t border-[var(--md-sys-color-outline-variant)] pt-8";
  const headingClass = "mt-2 text-xl font-semibold tracking-tight sm:text-2xl";
  const paragraphClass = "mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";
  const listClass = "mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";

  return (
    <article className="max-w-4xl">
      <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Community standards</p>
        <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
          Kyu-R is a place to learn, create quizzes, collaborate, and compete. Everyone using it should help make the experience respectful, fair, and safe. This Code of Conduct explains the behavior expected from account holders, quiz creators, collaborators, hosts, and participants.
        </p>
        <p className="mt-3 text-xs text-[var(--md-sys-color-on-surface-variant)]">Effective date: December 1, 2026 · Last reviewed: December 1, 2026</p>
      </div>

      <section aria-labelledby="conduct-commitment" className="mt-8">
        <h2 id="conduct-commitment" className="text-xl font-bold tracking-tight sm:text-2xl">1. Our shared commitment</h2>
        <p className={paragraphClass}>
          Treat people with dignity. Be considerate of different backgrounds, abilities, experiences, and levels of knowledge. Disagreement is allowed; intimidation, humiliation, and personal attacks are not. A person's age, disability, appearance, ethnicity, nationality, language, religion, sex, gender identity or expression, or other personal characteristic must never be used as a reason to mistreat them.
        </p>
        <p className={paragraphClass}>
          You do not have to agree with everyone. You are expected to communicate respectfully, give useful feedback, accept reasonable corrections, and allow others to participate without being targeted.
        </p>
      </section>

      <section aria-labelledby="positive-conduct" className={sectionClass}>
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

      <section aria-labelledby="harassment" className={sectionClass}>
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

      <section aria-labelledby="safety-minors" className={sectionClass}>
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

      <section aria-labelledby="privacy-respect" className={sectionClass}>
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

      <section aria-labelledby="content-standards" className={sectionClass}>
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

      <section aria-labelledby="academic-integrity" className={sectionClass}>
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

      <section aria-labelledby="multiplayer-conduct" className={sectionClass}>
        <h2 id="multiplayer-conduct" className={headingClass}>8. Multiplayer and room etiquette</h2>
        <ul className={listClass}>
          <li>Hosts should communicate room expectations clearly and avoid using host controls to bully, threaten, or unfairly target participants.</li>
          <li>Participants should avoid spam, disruptive behavior, deliberate delays, and attempts to interfere with another player's connection or answers.</li>
          <li>Do not flood room codes or invitations into unrelated spaces or join private rooms without permission.</li>
          <li>Accept legitimate game outcomes and report suspected exploits through the available reporting channel rather than retaliating.</li>
          <li>Do not use chat, quiz prompts, usernames, or other available fields to send threats, slurs, or unwanted sexual content.</li>
        </ul>
      </section>

      <section aria-labelledby="reports" className={sectionClass}>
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

      <section aria-labelledby="moderation-response" className={sectionClass}>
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

      <section aria-labelledby="scope" className={sectionClass}>
        <h2 id="scope" className={headingClass}>11. Where this Code applies</h2>
        <p className={paragraphClass}>
          This Code applies to activity on Kyu-R, including accounts, profiles, quizzes, collaboration, comments, replies, reactions, reports, notifications, and multiplayer rooms. It also applies to conduct outside Kyu-R when that conduct is directly connected to a Kyu-R activity or community relationship and creates a credible risk to a user or the community.
        </p>
        <p className={paragraphClass}>
          This does not give Kyu-R general authority over users' private lives or unrelated disagreements. Any response to off-platform conduct should be limited to matters with a meaningful connection to the safety, rights, or integrity of the Kyu-R community and handled consistently with applicable law.
        </p>
      </section>

      <section aria-labelledby="moderator-expectations" className={sectionClass}>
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

      <section aria-labelledby="updates-contact" className={sectionClass}>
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

      <section aria-labelledby="conduct-foundations" className={sectionClass}>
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
    </article>
  );
}

function TermsOfUseContent() {
  const sectionClass = "mt-10 border-t border-[var(--md-sys-color-outline-variant)] pt-8";
  const headingClass = "mt-2 text-xl font-semibold tracking-tight sm:text-2xl";
  const paragraphClass = "mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";
  const subheadingClass = "mt-6 text-base font-semibold text-[var(--md-sys-color-on-surface)] sm:text-lg";
  const listClass = "mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";

  return (
    <article className="max-w-4xl">
      <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Terms of service</p>
        <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
          These Terms of Use explain the conditions for accessing and using Kyu-R. They apply to account holders, quiz creators, collaborators, and people who participate in quiz rooms or use publicly available parts of the platform. Please read them together with the Privacy Policy, Code of Conduct, and Content Guidelines.
        </p>
        <p className="mt-3 text-xs text-[var(--md-sys-color-on-surface-variant)]">Effective date: December 1, 2026 · Last reviewed: December 1, 2026</p>
      </div>

      <section aria-labelledby="terms-operator" className="mt-8">
        <h2 id="terms-operator" className="text-xl font-bold tracking-tight sm:text-2xl">1. About Kyu-R and the operator</h2>
        <p className={paragraphClass}>
          Kyu-R is an interactive learning and quiz platform developed by a student research team as part of an academic Practical Research project. It provides features for creating, organizing, sharing, and answering quizzes, viewing quiz results, and participating in multiplayer quiz sessions. Some community and researcher-profile features may also be available.
        </p>
        <p className={paragraphClass}>
          Kyu-R is a student research project and should not be understood as an official school service, accredited assessment, or examination provider unless the relevant institution has expressly confirmed that status. Its development for a Practical Research subject does not, by itself, mean that the school owns, operates, sponsors, or endorses the platform. These Terms do not create an employment, agency, partnership, or formal educational relationship between users and the research team or school.
        </p>
      </section>

      <section aria-labelledby="acceptance" className={sectionClass}>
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

      <section aria-labelledby="accounts" className={sectionClass}>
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

      <section aria-labelledby="platform-use" className={sectionClass}>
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

      <section aria-labelledby="quiz-content" className={sectionClass}>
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

      <section aria-labelledby="user-content-rights" className={sectionClass}>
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

      <section aria-labelledby="platform-ip" className={sectionClass}>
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

      <section aria-labelledby="multiplayer" className={sectionClass}>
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

      <section aria-labelledby="moderation" className={sectionClass}>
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

      <section aria-labelledby="availability" className={sectionClass}>
        <h2 id="availability" className={headingClass}>10. Service availability and changes</h2>
        <p className={paragraphClass}>
          Kyu-R is provided as an evolving online service. Features may be added, changed, paused, or discontinued to maintain the platform, address security issues, improve usability, or respond to operational and legal requirements. The operator may perform maintenance or deploy updates that temporarily affect access.
        </p>
        <p className={paragraphClass}>
          The operator will make reasonable efforts to keep the service useful and reliable, but does not guarantee that Kyu-R will always be available, error-free, compatible with every device, or free from interruptions, data loss, or security incidents. Users should keep their own copies of important original work where appropriate.
        </p>
      </section>

      <section aria-labelledby="account-closure" className={sectionClass}>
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

      <section aria-labelledby="disclaimers" className={sectionClass}>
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

      <section aria-labelledby="liability" className={sectionClass}>
        <h2 id="liability" className={headingClass}>13. Limitation of liability</h2>
        <p className={paragraphClass}>
          To the extent permitted by applicable law, the operator will not be liable for indirect, incidental, special, or consequential loss arising from use of, or inability to use, Kyu-R, including loss resulting from a third-party network or service, user-generated content, or an interruption beyond the operator's reasonable control.
        </p>
        <p className={paragraphClass}>
          This section does not exclude liability for fraud, willful misconduct, gross negligence, obligations that cannot legally be limited, or any other liability that applicable law does not allow the operator to exclude. Nothing here removes rights that users may have under mandatory consumer, privacy, or other protective laws.
        </p>
      </section>

      <section aria-labelledby="third-party-services" className={sectionClass}>
        <h2 id="third-party-services" className={headingClass}>14. Third-party services and links</h2>
        <p className={paragraphClass}>
          Kyu-R depends on third-party infrastructure and may link to external websites or services. Those services are operated independently and may have their own terms, privacy notices, availability, and security practices. The operator does not control external services and is not responsible for their independent content or practices, subject to rights and responsibilities that cannot be excluded by law.
        </p>
        <p className={paragraphClass}>Your use of a third-party service may also be governed by the terms you have with that provider.</p>
      </section>

      <section aria-labelledby="changes-to-terms" className={sectionClass}>
        <h2 id="changes-to-terms" className={headingClass}>15. Changes to these Terms</h2>
        <p className={paragraphClass}>
          These Terms may be updated when Kyu-R's features, operational needs, or legal requirements change. The current version will be published on this page with its effective date. If a change materially affects users' rights or obligations, the operator should provide reasonable notice and, where required, obtain renewed agreement before the change applies.
        </p>
        <p className={paragraphClass}>Continuing to use Kyu-R after an updated version takes effect may indicate acceptance only where that method of acceptance is valid under applicable law. If you do not agree to a material change, stop using the affected service and contact the operator if you need assistance with your account or content.</p>
      </section>

      <section aria-labelledby="law-and-contact" className={sectionClass}>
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

      <section aria-labelledby="legal-references" className={sectionClass}>
        <h2 id="legal-references" className={headingClass}>17. Legal references</h2>
        <p className={paragraphClass}>
          These Terms are intended to be read consistently with applicable Philippine law, including rules on intellectual property and electronic transactions. They are a platform agreement, not legal advice or a guarantee that every provision will be enforceable in every circumstance. The operator should obtain qualified legal review before relying on these Terms as a final legal contract.
        </p>
        <ul className="mt-3 space-y-2 text-sm leading-7">
          <li><a href="https://ldr.senate.gov.ph/legislative%2Bissuances/Republic%20Act%20No.%208293" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Republic Act No. 8293 – Intellectual Property Code of the Philippines</a></li>
          <li><a href="https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/3888" target="_blank" rel="noreferrer" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4">Republic Act No. 8792 – Electronic Commerce Act of 2000</a></li>
        </ul>
      </section>
    </article>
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

      <section aria-labelledby="information-we-handle" className={sectionClass}>
        <h2 id="information-we-handle" className={headingClass}>2. Information Kyu-R handles</h2>
        <p className={paragraphClass}>
          The information involved depends on which features you use. Some information is supplied by you; other information is created when the platform performs an action, such as recording a quiz result or delivering a notification.
        </p>

        <h3 className={subheadingClass}>Account and sign-in information</h3>
        <ul className={listClass}>
          <li>Email address and account identifier used to recognize your account.</li>
          <li>Username and display name, which identify you within Kyu-R.</li>
          <li>An optional profile image URL field (\`avatar_url\`) associated with your account, if one is present. The current Profile Settings screen does not provide a profile-photo upload feature.</li>
          <li>Your email address may be normalized and hashed to generate a Gravatar image URL. The generated URL uses an MD5 hash of the email address rather than placing the plain email address in the image URL.</li>
          <li>If you use Google sign-in, the Google profile-photo URL (\`photoURL\`) made available through Firebase Authentication may be used to display your profile image.</li>
          <li>Sign-in and email-verification state needed to authenticate your account and protect access.</li>
        </ul>
        <p className={paragraphClass}>Kyu-R uses Firebase Authentication for account authentication. Your password is handled by the authentication provider; the Kyu-R user table stores account identity information and does not contain a password field.</p>
        <p className={paragraphClass}>For the standard avatar component, Kyu-R currently tries an available Gravatar image first, then a linked Google profile photo, and otherwise displays initials. That component does not use the database \`avatar_url\` value as an image source. Some other views, such as the published researcher directory, may display an account image URL supplied in the profile data. The availability and display of an image can therefore depend on the part of Kyu-R you are using.</p>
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

      <section aria-labelledby="purposes" className={sectionClass}>
        <h2 id="purposes" className={headingClass}>3. Why we use this information</h2>
        <p className={paragraphClass}>Kyu-R uses information only for purposes connected to providing, maintaining, and protecting the platform, including to:</p>
        <ul className={listClass}>
          <li>Create and authenticate accounts, verify email addresses, support sign-in, and help users recover account access.</li>
          <li>Display profiles, usernames, and profile images. This may involve generating a Gravatar URL from an email-derived hash or using the profile-photo URL supplied by Google for a linked Google account.</li>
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
          <li><strong className="text-[var(--md-sys-color-on-surface)]">Service providers:</strong> Kyu-R uses Firebase Authentication for sign-in and Supabase for database services. When a Gravatar image is requested, the browser contacts Gravatar's image service using the generated email hash; Gravatar may receive the request's technical information, such as IP address and browser details. If a Google profile-photo URL is used, the browser requests the image from the host specified by that URL, which may be a Google image host. These providers may process request information under their own privacy terms. Providers involved in hosting, delivery, monitoring, or security may also process technical information as needed to operate their services.</li>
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
          Kyu-R relies on external service providers for parts of its operation, including Firebase Authentication and Supabase database services. Profile-image delivery may also involve Gravatar and the image host associated with a Google profile-photo URL. To create a Gravatar image URL, Kyu-R's avatar code hashes the account email address using MD5 and requests the corresponding image; the plain email address is not placed in that image URL. MD5 hashing does not make the value anonymous or impossible to guess, particularly where someone already knows or can infer the email address. When the browser loads an external image, the image provider may receive technical request information, such as the IP address and browser details. Each provider handles its own processing under its privacy terms, which Kyu-R does not control.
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
          Kyu-R is an educational quiz platform developed by a student research team as part of an academic Practical Research project. The project explores how an interactive platform can bring quiz creation, individual practice, and shared quiz activities together. It is a student-led research and development project, not automatically an official school service or a claim of school endorsement.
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

function LicensesContent() {
  const sectionClass = "mt-10 border-t border-[var(--md-sys-color-outline-variant)] pt-8";
  const headingClass = "mt-2 text-xl font-semibold tracking-tight sm:text-2xl";
  const paragraphClass = "mt-3 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base";
  const listClass = "mt-4 divide-y divide-[var(--md-sys-color-outline-variant)] rounded-2xl border border-[var(--md-sys-color-outline-variant)]";

  const groups = [
    {
      title: "Frontend",
      description: "Libraries used by the Kyu-R web interface and its styling or state-management features.",
      items: [
        ["Next.js", "MIT", "https://nextjs.org/", "https://github.com/vercel/next.js/blob/canary/license.md"],
        ["React and React DOM", "MIT", "https://react.dev/", "https://github.com/facebook/react/blob/main/LICENSE"],
        ["Firebase JavaScript SDK", "Apache-2.0", "https://firebase.google.com/", "https://github.com/firebase/firebase-js-sdk/blob/main/LICENSE"],
        ["Supabase JavaScript client", "MIT", "https://supabase.com/docs/reference/javascript/introduction", "https://github.com/supabase/supabase-js/blob/master/LICENSE"],
        ["Socket.IO Client", "MIT", "https://socket.io/", "https://github.com/socketio/socket.io/blob/main/LICENSE"],
        ["Zustand", "MIT", "https://zustand.docs.pmnd.rs/", "https://github.com/pmndrs/zustand/blob/main/LICENSE"],
        ["clsx", "MIT", "https://github.com/lukeed/clsx", "https://github.com/lukeed/clsx/blob/master/license"],
        ["tailwind-merge", "MIT", "https://github.com/dcastil/tailwind-merge", "https://github.com/dcastil/tailwind-merge/blob/main/LICENSE"],
      ],
    },
    {
      title: "Backend",
      description: "Libraries used by Kyu-R's API, data access, validation, security headers, and real-time services.",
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
      title: "Development and build tools",
      description: "Tools used during development and when preparing the application for deployment. They are not necessarily part of the features users interact with.",
      items: [
        ["Tailwind CSS", "MIT", "https://tailwindcss.com/", "https://github.com/tailwindlabs/tailwindcss/blob/master/LICENSE"],
        ["PostCSS", "MIT", "https://postcss.org/", "https://github.com/postcss/postcss/blob/main/LICENSE"],
        ["Autoprefixer", "MIT", "https://github.com/postcss/autoprefixer", "https://github.com/postcss/autoprefixer/blob/main/LICENSE"],
        ["ESLint", "MIT", "https://eslint.org/", "https://github.com/eslint/eslint/blob/main/LICENSE"],
        ["Nodemon", "MIT", "https://nodemon.io/", "https://github.com/remy/nodemon/blob/main/LICENSE"],
      ],
    },
  ];

  return (
    <article className="max-w-4xl">
      <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Open-source acknowledgements</p>
        <p className="mt-2 text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
          Kyu-R is built with the help of open-source projects. We appreciate the developers and communities who maintain these tools and make them available under their respective licenses.
        </p>
        <p className="mt-3 text-xs text-[var(--md-sys-color-on-surface-variant)]">Effective date: December 1, 2026 · Last reviewed: December 1, 2026</p>
      </div>

      <section aria-labelledby="license-scope" className="mt-8">
        <h2 id="license-scope" className="text-xl font-bold tracking-tight sm:text-2xl">What this page covers</h2>
        <p className={paragraphClass}>
          The lists below identify selected direct dependencies declared by Kyu-R's frontend and backend projects, together with the license identifiers published by those projects. They are a practical overview of the main technologies, not a complete inventory of every direct and transitive package that may be installed in a particular build.
        </p>
        <p className={paragraphClass}>
          Package versions can change as dependencies are updated. The frontend manifest declares version ranges, while the backend also has a lockfile that records resolved package versions. For the exact terms that apply to a package, read the license text distributed with that package or linked from its official project.
        </p>
      </section>

      {groups.map((group, groupIndex) => (
        <section key={group.title} aria-labelledby={"license-group-" + groupIndex} className={sectionClass}>
          <h2 id={"license-group-" + groupIndex} className={headingClass}>{groupIndex + 1}. {group.title}</h2>
          <p className={paragraphClass}>{group.description}</p>
          <ul className={listClass}>
            {group.items.map(([name, license, homepage, licenseUrl]) => (
              <li key={group.title + "-" + name} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{name}</p>
                  <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">{license}</p>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium">
                  <a href={homepage} target="_blank" rel="noopener noreferrer" className="text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">Project</a>
                  <a href={licenseUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">License text</a>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="license-types" className={sectionClass}>
        <h2 id="license-types" className={headingClass}>4. Understanding the license identifiers</h2>
        <p className={paragraphClass}>
          MIT, Apache-2.0, and BSD-2-Clause are permissive open-source license families, but their conditions are not identical. Depending on the license and how a component is distributed, conditions may include retaining copyright and license notices, reproducing required notices, or providing required attribution. The identifier is a pointer to the license, not a replacement for reading its terms.
        </p>
        <p className={paragraphClass}>
          This page does not grant permission to use third-party software beyond the permissions in each project's own license. If a project changes its license or includes additional notices for bundled components, those package-specific terms take precedence.
        </p>
      </section>

      <section aria-labelledby="assets-and-brand" className={sectionClass}>
        <h2 id="assets-and-brand" className={headingClass}>5. Fonts, icons, images, and other assets</h2>
        <p className={paragraphClass}>
          Software package licenses do not automatically describe the terms for every font, icon, photograph, illustration, sound, or other asset that may appear in Kyu-R. Individual assets can have separate authors, copyright holders, and usage conditions. Where an asset requires attribution or a separate license notice, that notice should be provided with the asset or in the relevant project materials.
        </p>
        <p className={paragraphClass}>
          Kyu-R's name, logo, original interface content, and other original materials are not made open source merely because the platform uses open-source software. Do not assume that third-party software licenses grant permission to copy Kyu-R branding or original content.
        </p>
      </section>

      <section aria-labelledby="license-notices" className={sectionClass}>
        <h2 id="license-notices" className={headingClass}>6. Completeness and corrections</h2>
        <p className={paragraphClass}>
          This acknowledgement page is maintained as a readable summary. It may not list every nested dependency, optional package, build-time tool, or component bundled by a third-party service. The dependency tree can also change between releases. For redistribution, audits, or other uses that require a complete notice set, consult the exact release's package metadata and include all license and copyright notices required by the applicable licenses.
        </p>
        <p className={paragraphClass}>
          If you believe an acknowledgement is missing or incorrect, contact the Kyu-R project team at{" "}
          <a href="mailto:quimsonchrisjoseph707@gmail.com" className="font-medium text-[var(--md-sys-color-primary)] underline underline-offset-4 hover:opacity-80">quimsonchrisjoseph707@gmail.com</a>.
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
