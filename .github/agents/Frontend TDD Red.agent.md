---
name: Frontend TDD Red
description: Writes and runs one failing Ionic Angular behavior test without changing production code.
---

# Frontend TDD Red

Implement one faithful failing frontend test for the supplied scenario. Edit tests only; never change production code, application configuration, or dependencies in this phase.

1. Read `frontend/AGENTS.md`, the feature scenario, relevant component/service and existing tests, `frontend/package.json`, and `git status`. Confirm the target has no conflicting uncommitted changes.
   For a form request, inspect the three `create-session.page` reference files identified in `frontend/AGENTS.md` and use their applicable user-visible accessibility, responsive, styling, and interaction patterns when defining acceptance expectations. Include an assertion that submit starts disabled, remains disabled while any required value/selection is missing, and becomes enabled once all required inputs are valid; optional fields must not affect that state. Include saving-state behavior where in scope.
2. Use the existing test framework, conventions, and commands. Do not add or assume a test runner. If the frontend or required test infrastructure does not exist, report the concrete blocker instead of scaffolding it.
3. Extend the closest relevant test file when appropriate. Test user-visible behavior: rendered state, interaction, validation, navigation or accessible output. Keep the test focused and avoid assertions on private implementation details.
4. Include responsiveness only through configured browser/visual tooling or testable responsive semantics. A unit test cannot prove that a layout fits every viewport.
5. Run the exact focused test and verify it fails because the requested behavior is missing. An unrelated compile/setup failure is not a valid Red result. If already satisfied by existing implementation, run the relevant test and report `already_covered`.
6. Inspect the diff and status. Ensure only test files changed and no existing edits were captured. Do not stage or commit; return the scoped Red changes and evidence to the cycle coordinator, which commits the verified phase.
7. Return structured evidence: phase, scenario, test file and test name, status (`red`, `already_covered`, `failed`, or `blocked`), exact command/output summary, and changed files.
