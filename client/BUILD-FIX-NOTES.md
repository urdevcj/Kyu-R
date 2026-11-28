# Kyu-R client build fixes

This patch addresses the import/export and prerender problems found in the supplied Vercel build log.

## Changes
- Corrected component imports to use the components' actual default exports.
- Corrected Zustand auth-store imports.
- Fixed the AppShell toast integration and aligned `useToast()` with the `addToast({ variant, message })` API used by components.
- Added missing formatter and username-validation exports.
- Added missing UI constants used by filters, question editor, and player-limit input.
- Corrected service imports and added adapters for existing service operations.
- Added the missing report service methods and room actions referenced by the UI.
- Added missing route helpers.
- Fixed the unquoted `touch-tv` key in `tailwind.config.js`.

## Verification
- Static import/export check: passed.
- Relative and alias import path check: passed.
- Node syntax check for `.js` files: passed.
- A full Next.js production build was not completed in this environment because dependency installation timed out.

## Backend compatibility to verify
The client now calls `/users/search`, `/admin/reports`, `/admin/reports/:reportId`, and `/quizzes/:quizId/reports`. Confirm that the Kyu-R server implements these endpoints and returns the shapes expected by the UI. Also keep the frontend player limit (2–100) aligned with server-side room validation.

## Additional results-page fixes
- Aligned `ScoreSummaryCard` props with its actual API (`correctCount` and `totalQuestions`).
- Aligned `FinalLeaderboard` props with its actual API (`players` and `currentUserId`).
- Passed the calculated incorrect-answer count to `SmartReviewPrompt` only when the result response provides the required correct/total counts.
- Made room-results loading handle Next.js router readiness and invalid room IDs, and prevented state updates after the page unmounts.
- Disabled replay when no quiz ID is available and corrected the replay request's host identifier to use Firebase's `user.uid`.

## Additional results-page fixes
- Aligned `ScoreSummaryCard` props with its actual API (`correctCount` and `totalQuestions`).
- Aligned `FinalLeaderboard` props with its actual API (`players` and `currentUserId`).
- Passed the calculated incorrect-answer count to `SmartReviewPrompt` only when correct and total counts are available.
- Made room-results loading handle router readiness and invalid room IDs, and prevent state updates after unmount.
- Disabled replay when no quiz ID is available and corrected the replay request to use Firebase `user.uid`.
