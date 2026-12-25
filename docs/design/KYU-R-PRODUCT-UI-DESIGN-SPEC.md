# Kyu-R Product UI Design Specification

**Version:** 1.1  
**Status:** Design baseline for implementation  
**Reference direction:** Kahoot! interaction design + Duolingo learning progression + Kyu-R's own purple identity

## 1. Product design direction

Kyu-R should feel:

- **Professional** when users manage learning, accounts, research, and administration.
- **Friendly** when users navigate learning activities and review progress.
- **Exciting** when users participate in live quizzes and game results.

Use Kahoot! as a reference for focused gameplay, high-visibility answer choices, immediate feedback, and celebratory results. Use Duolingo as a reference for consistent navigation, modular content, visible progression, and approachable interaction. Do not copy either product's branding, illustrations, proprietary assets, or exact layouts.

## 2. Design principles

1. **One primary purpose per page.** Make the main task and next action immediately apparent.
2. **Consistent shared components.** Buttons, cards, fields, dialogs, navigation, and status indicators should have consistent behavior.
3. **Progress is understandable.** Distinguish completed, current, upcoming, unavailable, and failed states.
4. **Playfulness has a purpose.** Use color, motion, and celebration to communicate actions or feedback, not as decoration everywhere.
5. **Responsive by design.** Mobile, tablet, and desktop layouts must each be usable without depending on horizontal scrolling for primary content.
6. **Accessible by default.** Target WCAG 2.2 AA and never communicate state through color alone.

## 3. Visual language

The existing Kyu-R token system in `client/styles/tokens.css` is the source of truth. Preserve its purple brand identity and supporting teal, gold, coral, and blue roles.

### Color roles

| Role | Intended use |
|---|---|
| Kyu-R purple | Brand, primary actions, active navigation, focus |
| Teal | Positive progress and success |
| Gold | Rewards, achievements, and caution |
| Coral | Errors, incorrect answers, and destructive emphasis |
| Blue | Supporting information and secondary gameplay distinction |
| Neutral surfaces | Reading, forms, tables, dashboards, and administration |

Do not introduce page-specific colors when an existing semantic token already expresses the state. Check light and dark themes when changing tokens or components.

### Typography

- Display face: use the existing display-font token for expressive page and section headings.
- UI face: use the existing UI-font token for body text, labels, controls, and data.
- Maintain a clear hierarchy between page title, section heading, card heading, body, and metadata.
- Use tabular numerals for scores, counts, timers, and metrics where appropriate.
- Avoid overly dense uppercase labels and long all-caps passages.

### Shape, elevation, and motion

- Use the existing control and surface radius tokens; do not add arbitrary radii without a clear need.
- Reserve stronger elevation for interactive cards and overlays.
- Use short transitions for hover, press, and state changes.
- Respect `prefers-reduced-motion`.
- Animation must never delay an essential action or obscure information.

## 4. Page and workflow specifications

### 4.1 Main dashboard

**Purpose:** Help the signed-in user decide what to do next.

Required hierarchy:
1. Welcome/context header.
2. Prominent join or continue action, where applicable.
3. Personalized practice recommendation and progress snapshot.
4. Role-appropriate workspace actions.
5. Quiz discovery and recent activity, where supported.

Rules:
- Preserve the current data-driven practice suggestion and progress states.
- Do not invent activity, streaks, achievements, or recommendations when data is unavailable.
- Keep primary actions visually stronger than secondary links.
- Loading, empty, error, and access-window states must remain understandable.
- Keep the dashboard's content width constrained for readability.

### 4.2 Student experience

**Purpose:** Make the next learning activity obvious and show meaningful progress.

Prioritize:
- Available and assigned quizzes.
- Continue/next activity.
- Progress and recorded results.
- Clear completion and unavailable states.
- Encouraging but factual feedback.

Do not imply a learning path or unlock system unless the underlying product supports it.

### 4.3 Teacher experience

**Purpose:** Create quizzes, host sessions, and understand participation.

Prioritize:
- Create and edit quiz actions.
- Host or manage live rooms.
- Active and completed sessions.
- Participation and performance summaries.
- Clear separation between authoring, hosting, reviewing, and administration.

### 4.4 Live gameplay

**Purpose:** Let players answer quickly and understand feedback.

Rules:
- Use a focused game layout, separate from dashboard navigation.
- Make the question the visual focus.
- Use large, distinct answer targets with sufficient spacing.
- Keep timer, score, and question progress easy to find.
- Lock or clearly mark submitted answers.
- Provide immediate textual and visual feedback.
- Make correct, incorrect, timeout, waiting, disconnected, and finished states distinguishable.
- Keep leaderboard and score presentation readable on narrow screens.
- Never rely on answer color alone; include shape, label, icon, or text.

### 4.5 Quiz creation and editing

**Purpose:** Make quiz authoring understandable without overwhelming the user.

Prioritize:
- Quiz title and metadata.
- Question navigation.
- Focused question editor.
- Answer options and correctness controls.
- Question type and timing settings.
- Preview and save/publish actions.

Group advanced settings instead of exposing every control at once. Preserve validation and unsaved-change safeguards.

### 4.6 Performance and reports

**Purpose:** Make results understandable and actionable.

Prioritize:
- Summary metrics.
- Participation and question-level analysis.
- Trends, when supported by sufficient data.
- Search, filters, and detailed records.
- Export actions only where implemented.

Use restrained semantic colors and accessible chart labels. Explain missing or insufficient data rather than displaying misleading zeroes.

### 4.7 Researcher and administration

**Purpose:** Support accurate, efficient management.

Use professional information design:
- Clear page titles and section hierarchy.
- Search and filters near the data they control.
- Readable tables with responsive behavior.
- Consistent status labels.
- Confirmation for consequential actions.
- Explicit success and failure feedback.

Avoid gameplay decoration in data-heavy administrative workflows.

## 5. Responsive behavior

| Viewport | Requirements |
|---|---|
| Mobile | Single-column content, compact navigation, full-width primary actions, comfortable touch targets |
| Tablet | Two-column cards when content remains readable; navigation adapts without clipping |
| Desktop | Stable side navigation, constrained content width, purposeful multi-column layouts |
| Wide desktop | Preserve readable line lengths; do not stretch text-heavy content across the viewport |

Additional requirements:
- Aim for at least 44 × 44 CSS-pixel touch targets.
- No clipped controls or overlapping sticky elements.
- Tables may use deliberate horizontal scrolling or a compact alternative presentation.
- Dialogs must fit within the visible viewport.
- Gameplay answer targets must remain comfortably tappable.

## 6. Shared component contract

| Component | Required states and behavior |
|---|---|
| Primary/secondary buttons | Default, hover, focus-visible, pressed, disabled, loading |
| Inputs and selects | Default, focus, invalid, disabled, helper/error text |
| Cards | Consistent padding and radius; interactive cards expose focus and active states |
| Navigation | Active route, hover, focus, mobile open/closed |
| Badges/status | Text label plus semantic visual treatment |
| Progress | Current value, accessible label, empty/loading state |
| Dialogs | Focus management, keyboard dismissal where safe, clear actions |
| Toasts/alerts | Accessible announcement and clear severity |
| Answer choices | Available, selected, submitted, correct, incorrect, disabled |

Use existing shared components before creating new variants. Avoid one-off CSS that duplicates an existing component contract.

## 7. Accessibility and quality gates

Target WCAG 2.2 AA.

- Text and controls meet contrast requirements.
- All functionality is keyboard accessible.
- Focus is visible and follows a logical order.
- Form errors are identified in text and associated with fields.
- Status changes are announced where appropriate.
- Color is never the only carrier of meaning.
- Reduced-motion preferences are respected.
- Interactive targets are large enough for touch.
- Responsive layouts are checked at narrow and wide viewports.

## 8. Current codebase baseline and audit notes

The merged redesign already provides a substantial foundation:

- `client/styles/tokens.css` defines Kyu-R brand, semantic, typography, radius, motion, elevation, dark-theme, and gameplay answer tokens.
- `client/pages/_app.jsx` loads the global, token, game, and interaction stylesheets.
- `client/pages/dashboard.jsx` already has a welcome area, join/host actions, personalized practice, progress snapshot, workspace actions, and quiz discovery.
- `client/components/layout/Sidebar.jsx` provides primary, community, and admin navigation.
- `client/components/layout/TopBar.jsx` provides page context, notifications, and settings.
- `client/pages/room/[roomId]/game.jsx` already separates live gameplay from the standard app shell and includes score, timer, question progress, answer feedback, and leaderboard behavior.

Therefore, the next work should be an **audit and refinement**, not a wholesale rewrite. Preserve existing data flows, role access, routing, and game/socket behavior.

## 9. Implementation sequence

### Phase 1 — Shared system and dashboard audit
- Inventory existing shared components and token usage.
- Identify duplicate or conflicting styles.
- Verify light/dark theme behavior.
- Audit dashboard hierarchy, loading, empty, and error states.
- Fix only evidenced inconsistencies.

### Phase 2 — Student and teacher workflows
- Map the actual role-specific routes and capabilities.
- Refine task hierarchy and responsive layouts.
- Verify that navigation exposes only appropriate destinations.

### Phase 3 — Gameplay
- Audit all gameplay states, including reconnect and waiting states.
- Verify answer affordances, timer, score, feedback, and results on mobile.
- Preserve server and socket contracts.

### Phase 4 — Quiz authoring
- Review creation/editing flow, validation, preview, and save safeguards.
- Reduce unnecessary visual complexity without removing controls.

### Phase 5 — Analytics and administration
- Improve table, chart, filter, and status readability.
- Preserve permissions and data semantics.

### Phase 6 — Verification
- Run the repository's actual lint, test, and production build scripts.
- Test mobile and desktop breakpoints.
- Check keyboard navigation and reduced motion.
- Confirm no regression in authentication, role access, quiz creation, rooms, and reports.
- Verify the deployed environment separately from source build success.

## 10. Definition of done

A redesigned page is complete only when:
- Its purpose and primary action are clear.
- Existing workflows and permissions still work.
- Shared components and semantic tokens are reused.
- Mobile and desktop layouts are usable.
- Loading, empty, error, disabled, and success states are handled.
- Keyboard and accessibility checks pass.
- Relevant tests and production build pass.
- Any environment or deployment limitation is reported separately from code quality.


## 11. Unified Kyu-R design quality bar — “same, but better”

Kyu-R should feel like one coherent product that combines the strongest ideas behind Kahoot! and Duolingo, then improves them through its own visual identity and interaction quality. This is a shared product rule for every surface, not a page-by-page choice of unrelated styles.

### The shared foundation

- **One identity:** Kyu-R purple remains the primary brand anchor. Teal, gold, coral, blue, and neutral surfaces retain their semantic roles. User-selected color themes must continue to work.
- **One component language:** buttons, cards, inputs, selection controls, dialogs, toasts, badges, navigation, and feedback share the same tokens for color, typography, shape, elevation, focus, and motion.
- **One typography and spacing rhythm:** use the existing display/UI font tokens and a consistent hierarchy. Keep metadata quieter than content and primary actions stronger than secondary actions.
- **One interaction standard:** predictable hover, focus, pressed, disabled, loading, success, and error states. Maintain accessible names, keyboard behavior, and comfortable touch targets.
- **One responsive standard:** shared components should behave consistently at mobile, tablet, and desktop sizes without clipping or accidental horizontal scrolling.

### Where the inspirations contribute

- **Duolingo:** approachable learning structure, clear progression, friendly guidance, consistent navigation, and motivating but factual feedback.
- **Kahoot!:** focused gameplay, high-visibility answer choices, immediate feedback, lively but purposeful moments, and celebratory results.
- **Kyu-R's improvement:** clearer information hierarchy, calmer surfaces where concentration matters, stronger accessibility, better responsive behavior, and a consistent system that connects the learning and game experiences.

### Context changes the emphasis, not the identity

- Learning and student dashboards may be friendly and encouraging.
- Live gameplay may be bold, colorful, and energetic.
- Quiz authoring should be focused and easy to scan.
- Analytics, research, and administration should be calm, precise, and professional.
- Public information and community discussions may be editorial and expressive.

These are different compositions of the same Kyu-R system. They must not introduce unrelated brand colors, typography, control shapes, shadows, or interaction patterns.

### Consistency checks before merging a redesign

1. Prefer semantic tokens from `client/styles/tokens.css` over hard-coded brand colors, arbitrary radii, or one-off shadows.
2. Reuse existing shared components and component contracts; add a new variant only when a real interaction or content need requires it.
3. Verify the same component in at least two different contexts (for example, a button in a dashboard and in a dialog).
4. Check light mode, dark mode, and supported user-selected color themes.
5. Check keyboard focus, reduced motion, loading/empty/error/success states, and narrow mobile layouts.
6. Remove decorative motion or emphasis that competes with the page's primary task.
7. Do not change routes, permissions, data contracts, scoring, realtime behavior, or business rules as part of a visual consistency pass.

A redesign is not complete merely because an individual page looks polished. It is complete when it looks and behaves like Kyu-R, and the whole product feels more coherent than the sum of its inspirations.
