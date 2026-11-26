# TCS.com Copilot Instructions

## Working in this repository
- Before changing code, inspect the relevant page, component, styles, data, and nearby tests. Follow existing patterns and keep changes focused.
- State the intended behavior and the smallest useful change before editing. Do not refactor unrelated code.
- Treat `src/data/homepage.json` as the source for homepage copy and content. Keep its structure valid and update relevant tests when changing that structure.
- Reuse existing shared components. The Canvas page uses the shared `FloatingPromptBar`; do not create a separate composer without a clear requirement.
- Do not add or modify Storybook components or stories unless explicitly requested.
- Keep code readable and direct. Avoid adding dependencies, abstractions, or TypeScript migrations unless needed for the task.

## Design and accessibility
- Preserve the existing visual system and responsive behavior. Use the existing page gutters: 100px desktop, 64px tablet, and 16px mobile.
- Use sentence case for overlines and tags; preserve acronyms and brand names. Shared card body copy is 14px, following `ArticleCard`.
- Check changed UI at mobile and desktop sizes. Ensure text fits, controls remain usable, and layout does not overlap.
- Use semantic elements, accessible names for icon-only controls, visible keyboard focus, and appropriate image alt text.
- Preserve reduced-motion support. Do not make hover the only way to discover or operate a control.

## Data, routing, and API
- When adding a page, update the path handling in `src/main.jsx` and decide how unknown paths should behave. Do not accidentally route new pages to the homepage.
- Keep provider credentials server-side. Never put secrets in client code or Vite-exposed variables.
- Preserve the Canvas API's input validation, response limits, timeout, cancellation, and safe error messages.
- If live API use is enabled in production, document the need for deployment-level rate limiting, cost controls, and monitoring. Do not assume input validation alone prevents excessive usage.
- Validate links, content fields, and local media when changing homepage data.

## Validation and completion
- Run checks relevant to the change. Existing Node tests can be run with:
  `node --test src/lib/canvasNavigation.test.js src/lib/canvasResponse.test.js server/canvas-api.test.mjs src/data/content.test.js src/data/homepage.test.js`
- Run `npm run build` for production-build validation.
- For UI changes, check the affected page in a browser at desktop and mobile sizes, including keyboard interaction where relevant.
- If a check cannot be run, say so plainly. Never claim tests, accessibility, or production readiness were verified when they were not.
- Update or add focused tests for changed behavior. Prefer testing user-visible outcomes and important edge cases.