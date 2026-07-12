# CLAUDE.md — Project Rules

Rules learned from the round1-vague vs round2-precise settings-form drill.

1. **Validation logic goes in a pure, DOM-free module (`validate*.js`), never inline in the
   form's event handler.** If validation can't be called from a plain Node script without a
   browser, it can't be unit tested, and round 1 proved that untested validation ships with
   silent bugs (unchecked whitespace-only names, a `.includes('@')` email check).

2. **Never accept a first draft without a stated verification step.** Every prompt for
   functional code must end with "write tests for the edge cases below, run them, and don't
   stop until they pass." Round 1 had zero tests and zero edge-case coverage; round 2's 20
   tests caught issues (optional-password logic, mismatched confirm field) that would not
   have surfaced from reading the code alone.

3. **Every form field needs `label for=`, `aria-describedby` on the input, and an
   `aria-live` region for form-level status.** Don't rely on `alert()` for validation errors —
   it's disruptive and inaccessible. This is a non-negotiable baseline for any form in this
   project, not just a "nice to have" for a later accessibility pass.

4. **When a helper module needs to run in both the browser and Node (for tests), export it
   both ways explicitly** (`module.exports` for Node, `window.X` for the browser) rather than
   relying on a runtime fallback like `window.X || require(...)` — `require` doesn't exist in
   a browser and that fallback will throw if the window global is ever missing.

5. **Double-submit prevention (disable the submit button while saving) is part of "validation
   done," not a separate polish task** — call it out explicitly in the prompt or it gets
   skipped, as it was in round 1.
