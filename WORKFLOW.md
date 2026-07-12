# WORKFLOW.md — Settings Form: Vague Prompt vs. Precise Prompt

**Feature:** account settings form (name, email, password change, notification toggle).
**Branches:** `round1-vague` vs `round2-precise`. Diff stat: `settings.html` +44/-19,
`settings.js` +68/-18, plus two new files (`validate.js` +78, `validate.test.js` +112)
that round 1 has no equivalent of.

## Round 1 — single vague prompt

Prompt: *"build me a settings form with validation."* Accepted the first output, no follow-up.

The result technically works for the happy path, but:

- **Validation is shallow.** Email check is `email.includes('@')` — `"a@"` or `"@@"` both pass. There's no `trim()`, so a name of `"   "` (all spaces) satisfies the `name == ''` check and gets saved as a "valid" name.
- **No accessibility wiring.** Labels aren't associated with inputs via `for`/`id`, and every error surfaces through `alert()`, which is disruptive, not screen-reader-friendly, and blocks the whole page.
- **No edge-case handling for the password pair.** If you fill `password` but leave `confirmPassword` blank, it's flagged as "do not match" — technically true but a confusing message. There's no minimum length or complexity check at all.
- **No tests.** Nothing verifies any of the above; correctness rests entirely on eyeballing the code.
- **Double-submit is possible** — nothing disables the button while "saving."

## Round 2 — precise prompt + plan/code/verify loop

Prompt gave: file references and constraints ("validation must be pure functions in `validate.js`, importable by both the browser and a Node test file"), explicit edge cases to cover (whitespace-only name, optional password change, mismatched vs. missing confirm-password), and a required verification step ("write it, then write tests and run them, don't stop until they pass"). Used an explore→plan→code→verify loop rather than accepting the first draft.

Concrete differences this produced (see diff):

- **Validation logic split into `validate.js`**, pure functions with no DOM dependency, exercised by 20 unit tests in `validate.test.js` (`node validate.test.js` → `20 passed, 0 failed`). Round 1 has no test file to run at all.
- **Real email regex** (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`) instead of `.includes('@')`.
- **Password is correctly optional**: blank+blank is valid (keep current password); any content triggers length/letter/number checks. Round 1 has no complexity check at all.
- **Accessibility**: every input has an associated `<label for>`, `aria-describedby` pointing at its error element, `aria-invalid` toggled on error, and a `role="alert"` region per field plus a page-level `aria-live="polite"` status message. Errors no longer block the page via `alert()`. On failed submit, focus moves to the first invalid field.
- **Double-submit guarded**: the save button disables and relabels itself during the simulated save.

## An AI mistake I caught

The first draft of round 2's `settings.js` had this fallback: `window.SettingsValidation || require('./validate.js')`, intended to make the same file work in the browser and in tests. That's wrong — `require` doesn't exist in a browser at all, so if `window.SettingsValidation` were ever falsy, this line would throw `ReferenceError: require is not defined` and silently break the whole form. The fix was to have `validate.js` explicitly attach `window.SettingsValidation = {...}` when running in a browser context, so `settings.js` never actually needs the `require` fallback path in the browser. This only showed up because the verification step included actually loading the page, not just running the Node test file — the tests alone would have passed either way since they only exercise the Node path.

## Review effort

Round 1: ~2 minutes to skim, but you're trusting it — the bugs above aren't visible without deliberately trying edge cases (empty-with-spaces name, partial password fill).
Round 2: ~10 minutes to review, but most of that time is reading, not hunting — the test file documents the intended behavior for every edge case, so review is "does the test list match the spec" rather than "what did I forget to check."

## Takeaway

The vague prompt produced something that *looks* done. The precise prompt with an explicit verification step produced something that's *actually* been checked against the edge cases that matter for a form real users will fill in with real mistakes.
