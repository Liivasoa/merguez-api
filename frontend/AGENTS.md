# Ionic Angular Frontend Instructions

These instructions apply to the Ionic Angular application under `frontend/`. Keep its package manifest, source, tests, and build configuration inside this directory.

## Boundaries

- Keep UI presentation, navigation, and client-side interaction in this application. The Spring API remains under `backend/` and owns server-side business rules and persistence.
- Call the API through explicit HTTP client services and typed frontend models. Do not access backend source code or MongoDB directly.
- Keep API base URLs in the frontend's environment/runtime configuration; do not hardcode machine-specific URLs in feature components.
- Keep Ionic/Angular dependencies and scripts in `frontend/package.json`. Do not add frontend dependencies to the Maven build.
- Keep web and native-target concerns within the Ionic/Capacitor frontend configuration; do not make the API serve the compiled UI unless the user requests that deployment design.

## Implementation and quality

- Organize UI code by user-facing capability, then by Angular responsibility. Avoid empty layers and generic catch-all folders.
- Use the Angular and Ionic APIs supported by the versions in `frontend/package.json`. Prefer standalone Angular components and typed inputs/outputs when supported by the established app conventions. Keep components focused, use dependency injection for collaborators, and avoid duplicated state or unnecessary abstraction; apply SOLID in proportion to the feature.
- Keep TypeScript strict and models explicit. Avoid `any`, unsafe casts, non-null assertions, and duplicated API types where a shared contract already exists. Keep templates declarative and move nontrivial behavior into focused component logic or services.
- Design mobile-first for touch and narrow viewports, then verify that content, navigation, forms, and actions remain usable on tablet and desktop widths. Use responsive layout primitives and existing design tokens; do not encode a phone-only fixed canvas.
- Preserve accessibility: semantic controls, accessible names, visible focus, sufficient contrast, keyboard operation, and appropriate reduced-motion behavior. Use Ionic controls where they fit the interaction and existing design system.
- Follow the Angular and Ionic versions and conventions established when the frontend is scaffolded; do not assume a test runner or lint command that is not configured.
- Add or update frontend tests for behavior when the user asks for testing or the selected feature workflow requires them. Report exact commands and results.
- Keep frontend-specific decisions and instructions here. Put cross-application API contract decisions in root documentation or the relevant backend feature issue.

## Form reference

- Whenever a request creates a frontend form or substantially redesigns one, first review `src/app/sessions/create-session.page.html`, `src/app/sessions/create-session.page.scss`, and `src/app/sessions/create-session.page.ts` as the app's reference form. Reuse applicable patterns for semantic structure, accessible controls and labels, keyboard-visible focus, responsive layout, theme-aware styling, saving/error states, typed submission, and reset behavior.
- Keep equivalent forms visually consistent with that reference: match its page width and spacing, field treatment, action alignment, button size, typography, radius, margins, icons, and platform-specific Ionic appearance. Prefer the same Ionic controls and variants for equivalent actions (including `ion-button` with `size="large"`). If native controls are required, reproduce the reference's rendered dimensions and states instead of approximating them with unrelated button styles. Do not leave a visual mismatch as an unexplained difference.
- Keep submit actions disabled until every required field is valid and every required selection/list has been completed; keep them disabled while saving. Derive this state from the form's current data/validity so it updates as the user edits or adds/removes entries. Optional fields must not block submission. For example, a group form requires a nonblank name and at least one added participant.
- Adapt patterns to the requested form and current Angular/Ionic APIs. Do not copy session-specific fields, copy, navigation, or API behavior. Check the current reference files rather than relying on memory, and pass applicable visual and validation rules plus intentional differences to every implementation phase.

## Frontend agent profiles

- For a new or substantial Ionic Angular UI feature, use `.codex/agents/frontend-feature-implementation.toml` (also available as `.github/agents/Frontend Feature Implementation.agent.md`) to coordinate the ordered workflow.
- The coordinator uses `.codex/agents/frontend-tdd-cycle.toml` and its Red, Green, and Refactor phase profiles. Red edits tests only, Green edits production code only, and Refactor makes behavior-preserving production changes. Follow the actual runtime's available delegation tools and do not claim a phase ran unless its evidence is reported.
- These frontend profiles do not require issue folders under `docs/features/`, which are for backend feature workflows. Do not commit unless the user or applicable instructions authorize commits.
