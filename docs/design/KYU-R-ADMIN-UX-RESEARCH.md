# Kyu-R Admin Workspace — UX Research & Implementation Notes

**Status:** Implementation baseline for the Admin workspace redesign  
**Visual system:** Kyu-R Play System (original purple identity; professional operational surfaces)

## Product intent

The Admin workspace is an operational console, not a game screen. It should help authorized staff understand platform state, find a management area, complete a task safely, and verify the result. Playful styling is restrained to Kyu-R's recognizable purple identity and clear success feedback; dense administrative work uses calm surfaces and predictable patterns.

## Research basis

- [WAI-ARIA APG Table Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/table/): prefer native HTML tables for static tabular data. A table is not automatically an interactive grid; controls inside rows remain independently keyboard reachable.
- [WAI-ARIA APG Sortable Table Example](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/): use real buttons for sort actions and expose the active sort direction with `aria-sort`.
- [U.S. Web Design System — Table](https://designsystem.digital.gov/components/table/): keep tables simple, use clear headers, normalize column values, right-align numeric data, and only add sorting where it helps users compare records.
- [U.S. Web Design System — Pagination](https://designsystem.digital.gov/components/pagination/): use pagination for large result sets and clearly identify the current page.
- [GOV.UK Design System — Table](https://design-system.service.gov.uk/components/table/): use tables to compare information, not as page-layout scaffolding; captions and header semantics help people navigate data.

## Experience principles

1. **Orientation first:** a stable Admin header, visible current section, grouped navigation, and clear page purpose.
2. **Role-aware navigation:** display only destinations already permitted by the existing route-access policy. Navigation visibility is not an authorization boundary.
3. **Task-first pages:** one clear page heading, concise explanation, one primary action, then supporting controls and data.
4. **Scannable records:** meaningful labels, stable column order, consistent number/date formats, and restrained row decoration.
5. **Search and filters:** keep them adjacent to the collection they affect; communicate the active filter and result count.
6. **Safe administration:** make destructive actions visually distinct, state their consequence, require confirmation for irreversible actions, and preserve existing service-side safeguards.
7. **Useful states:** loading, empty, filtered-empty, error, retry, disabled, and success states must be distinguishable and actionable.
8. **Responsive by design:** reflow cards and controls on narrow screens; allow horizontal scrolling only for inherently wide data tables or grouped navigation, never as the only way to reach primary actions.
9. **Accessible operation:** semantic headings and landmarks, visible focus, keyboard-operable controls, labels that do not rely on color, sufficient contrast, and reduced-motion support.

## Scope guardrails

This phase is a presentation and interaction-quality redesign. Preserve existing route definitions, role checks, service calls, database behavior, API contracts, role inheritance, audit/history behavior, moderation transitions, and platform setting semantics. Do not invent new metrics or actions. If an interaction cannot be made safer without changing business rules, document it for approval rather than changing the rule in the UI.

## Validation checklist

- [ ] Verify each role sees only its existing permitted Admin destinations.
- [ ] Keyboard traverse navigation, forms, filters, dialogs, and row actions.
- [ ] Confirm focus indicators remain visible and focus order follows the page.
- [ ] Check 320px, 375px, tablet, and desktop widths; no clipped primary actions.
- [ ] Test light/dark themes and reduced-motion preference.
- [ ] Verify loading, empty, error, retry, and success states.
- [ ] Confirm destructive confirmation copy matches the actual operation.
- [ ] Run project build, lint, automated accessibility checks, and browser regression tests.
