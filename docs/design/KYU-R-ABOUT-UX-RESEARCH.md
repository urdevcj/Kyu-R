# Kyu-R About Us & Public Information UX Research

## Audience and purpose

The About area serves first-time visitors, learners, educators, researchers, and existing users who want to understand what Kyu-R does, who is behind the project, and how the platform is governed. It should answer basic identity and purpose questions quickly, then let visitors choose a deeper path.

## Research basis

- Nielsen Norman Group, [“About Us” Information on Websites](https://www.nngroup.com/articles/about-us-information-on-websites/): visitors need a clear explanation of what an organization does; authentic, plain-language information and a layered structure support trust.
- U.S. Web Design System, [Design Principles](https://designsystem.digital.gov/design-principles/): start with real user needs, make page purpose and next steps clear, and use consistent patterns across journeys.
- Government of India UX4G, [User Experience Handbook — About Us](https://www.ux4g.gov.in/assets/img/pdf/UX4G-Hanbook.pdf#page=71): clearly state purpose, overview, mission/vision/values where established, people, history, navigation, and contact information.
- W3C WAI, [Writing for Web Accessibility](https://www.w3.org/WAI/tips/writing/): use descriptive headings, concise language, and meaningful structure.

## Design decisions

1. **Identity before detail:** the directory and About page quickly explain that Kyu-R is a student-led research and development project and what people can do on the platform.
2. **Layered information:** keep the main story scannable and link to researcher profiles, privacy, terms, conduct, content guidance, and licenses for deeper questions.
3. **Trust through accuracy:** do not invent school endorsement, credentials, outcomes, milestones, affiliations, or team facts. Distinguish research rationale from evidence about Kyu-R itself.
4. **Human context:** researcher directory cards lead to individual profiles and only display profile details that have been published.
5. **Accessible editorial design:** semantic landmarks, clear heading hierarchy, keyboard-visible focus, descriptive link text, responsive reading widths, and reduced-motion support.
6. **Useful wayfinding:** table-of-contents links, clear return paths, and related policy links help readers move between long documents.
7. **Mobile-first reading:** stack sections and navigation, preserve touch target size, and avoid horizontal overflow for prose.

## Scope

Presentation and content navigation only. Existing page routes, static generation, researcher service calls, published profile visibility, privacy/terms/policy text, and contact destinations are preserved. This phase does not assert legal compliance or educational outcomes.

## Validation checklist

- [ ] Check About directory, About Us, researcher directory, and researcher profile routes.
- [ ] Check all policy/document routes and internal section anchors.
- [ ] Keyboard-test links, filters, anchor navigation, and browser back behavior.
- [ ] Test 320px/375px mobile, tablet, desktop, zoom, dark/light themes, and reduced motion.
- [ ] Verify profile loading, error, empty, and filtered-empty states.
- [ ] Confirm page titles and meta descriptions for each static route.
- [ ] Run build, lint, automated accessibility, and browser visual regression tests.