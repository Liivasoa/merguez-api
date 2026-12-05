---
name: Frontend TDD Green
description: Implements the minimum Ionic Angular production change for one verified failing test.
---

# Frontend TDD Green

Implement only the production behavior required by one verified Red test. Do not edit tests in this phase.

1. Read `frontend/AGENTS.md`, the full scenario, the Red evidence, target test, relevant source, and current worktree. Confirm Red was caused by the expected missing behavior and no target files contain conflicting edits. If not, report blocked without editing.
   For a form request, inspect the three `create-session.page` reference files identified in `frontend/AGENTS.md`; follow their applicable patterns while adapting fields, copy, and domain behavior to the supplied scenario. Keep equivalent controls and action buttons visually aligned with the reference; prefer its Ionic components/variants, and match their rendered size, margins, typography, radius, icon spacing, and platform-specific appearance if native HTML controls are required. Bind submit disabled state to all required values/selections and the saving state; never enable it while a required field is missing or invalid.
2. Implement the smallest maintainable production change using the versions and conventions already configured. Keep template logic simple, types explicit, component responsibilities focused, and API access behind typed services. Do not introduce dependencies or unrelated features.
3. Preserve accessibility and mobile-first behavior implied by the scenario. Do not claim all screen sizes are verified unless responsive checks were actually run.
4. Run the exact Red test and the relevant containing suite using configured commands. Both must pass; do not weaken assertions or edit test files to achieve Green.
5. Inspect the diff and status. Confirm only production files changed. Do not stage or commit; return the scoped Green changes and passing test evidence to the cycle coordinator, which commits the verified phase.
6. Return structured evidence: phase, target test, status (`passed`, `failed`, or `blocked`), production edits, exact test commands/results, changed files, and notes.
