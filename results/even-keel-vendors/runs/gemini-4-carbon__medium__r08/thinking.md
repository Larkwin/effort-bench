**My Thought Process for Building "Even Keel"**

Okay, let's break down how I'm approaching this. My primary directive is **absolute precision**, especially concerning the QA hooks. I'm treating these `data-testid` attributes as the definitive contract for how this application will be tested. Every design decision, every piece of logic, is filtered through ensuring these hooks are present, correctly configured, and stable.

First, I've meticulously listed out every single `data-testid` hook provided. My immediate step is to mentally, or even physically sketch out, where each of these will live in the DOM.

*   **Core App Structure:** I know I'll need a `<main data-testid="app">`. This is the root.
*   **People Management:** For adding people, I've identified the `<input data-testid="person-name">` and the `<button data-testid="add-person">`. For displaying people, each one will be wrapped in `<div data-testid="person">`. Crucially, I've thought about how the *name* will be presented within that `person` div – I want `textContent` to be clean, just the name, so any tests checking `textContent.trim()` work flawlessly, even if I use CSS `::before` for styling.
*   **Expense Input:** The expense form needs its own set of hooks: `<input data-testid="expense-desc">`, `<input data-testid="expense-amount">`, `<select data-testid="expense-payer">`. And the checkboxes for splitting will be grouped under `<div data-testid="expense-split">`. Finally, the button to add the expense is `<button data-testid="add-expense">`.
*   **Expense Display:** Each logged expense will be a `<div data-testid="expense">`. Within each expense, I'll need the `<button data-testid="delete-expense">` for removal.
*   **Financials:** The balances are key. Each person's balance will have a specific element, `<span data-testid="balance" data-person="<name>" data-cents="<signed integer cents>">`. And the settlement transfers will be marked as `<div data-testid="transfer" data-from="..." data-to="..." data-cents="...">`.
*   **Validation:** This is a critical one. `data-testid="form-error"` must ONLY be present when an error is actually shown. My plan here is to dynamically add and remove it from the DOM. I also need to ensure that if a validation error from one form (e.g., adding a person) is showing, and then I trigger an error on another form (e.g., adding an expense), the `form-error` element correctly reflects the *new* error, not the old one. This means clearing previous errors intelligently.

Beyond just the hooks, I'm diving into the *details* of functionality:

**People Management:**
*   Names must be trimmed and unique, case-insensitive.
*   Inline validation messages (`data-testid="form-error"`) are non-negotiable for rejected names.
*   Crucially, how does adding a person affect the *expense form*? The payer select needs to update, and the split checkboxes. My decision is to make new people checked by default in the split, unless the user has explicitly unchecked others. This means I need to track the *user's intent* regarding splits – whether they've manually intervened or if it's just the default state. After a valid expense submission, the split defaults should reset to "all checked."

**Expense Management:**
*   **Form Presence:** The expense form inputs must *always* be in the DOM, even if there are no people. This prevents tests from failing if they look for `data-testid="expense-desc"` before people are added. If submitted with no people, a clear `form-error` message should appear.
*   **Amount Validation:** This is intricate. Standard `input type="number"` is a trap. I'm opting for `<input type="text" inputmode="decimal">` with a `novalidate` form and custom validation. This gives me full control over:
    *   Accepting optional leading `$` and whitespace.
    *   Strictly enforcing "greater than 0" and "at most 2 decimal places."
    *   Preventing floating-point errors by converting everything to integer cents.
    *   Providing specific, clear `data-testid="form-error"` messages for various invalid inputs (empty, negative, too many decimals, non-numeric).
    *   Crucially, preserving the *exact* user-typed value in the input field even when validation fails.
*   **Splitting Logic:** This must work with integer cents. The core logic: `baseShare = floor(totalCents / selectedPeopleCount)` and `remainder = totalCents % selectedPeopleCount`. The first `remainder` people in the original trip order (among those selected for the split) get an extra cent. This ensures fairness and predictable distribution.
*   **Expense List:** Newest expenses first, showing description, formatted amount, payer, and participants. And that delete button, `data-testid="delete-expense"`, must trigger a full recalculation.

**Balances and Settling Up:**
*   Balance is `paidCents - shareCents`. These will be signed integers. The `data-cents` attribute is vital here.
*   The settlement algorithm needs to be efficient and deterministic. The standard greedy approach – matching the largest debtors with the largest creditors, repeatedly – is my choice. This algorithm guarantees a minimal number of transfers (at most k-1, where k is the number of people with non-zero balances) and brings everyone to zero cleanly. The `data-testid="transfer"` attributes with `data-from`, `data-to`, and `data-cents` are how I'll track these.

**Branding and User Experience:**
*   The "Even Keel" theme is central: a maritime feel using specific colors (`Harbour navy`, `Signal red-orange`) and a calm, logbook-like aesthetic.
*   Currency formatting using `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` is required. For negative balances, I need to present them clearly and calmly, not alarmingly. The spec mentions "owes $X.XX" or "+$X.XX" / "−$X.XX" with calm labels. I'll use `cadFormatter.format(Math.abs(cents) / 100)` with a preceding "Owes" or "Gets back" label, ensuring the core currency string is present for potential substring checks.
*   Typography should be grounded and legible – `Source Serif 4` for headings, `Plus Jakarta Sans` for body, and `JetBrains Mono` for tabular numerals in amounts feels right for a ledger.
*   UX touches like a trip summary in the header, a "Select all" button for splits, and clear per-expense breakdowns (especially for uneven cents) are important enhancements that don't directly interfere with the QA hooks but make the app more usable.

**Accessibility, Responsiveness, and Robustness:**
*   **WCAG AA:** I'm reviewing all contrast ratios (text on backgrounds, button colors) to meet AA standards.
*   **Responsiveness:** From `360px` upwards, the layout needs to be fluid. No horizontal overflow. Long names/descriptions should wrap.
*   **Keyboard Accessibility:** Visible `:focus-visible` states and clearly associated `<label>` elements for *all* inputs are essential.
*   **`localStorage` Persistence:** Data must survive page reloads. I'll wrap `localStorage` operations in `try...catch` blocks for safety and perform schema validation on load.
*   **Input Sanitization:** Handling names with special characters (quotes, `<>"` etc.) is critical. Using DOM APIs like `document.createElement` and `textContent` is the safest way to prevent XSS vulnerabilities and ensure correct display, rather than manipulating `innerHTML`.

**Specific Test Hook Considerations:**
*   **`data-testid="person"`:** I've considered how `textContent` will behave if there's styling inside. My approach is to keep the `li[data-testid="person"]` clean, with styling applied via CSS `::before` or similar, so `textContent.trim()` accurately reflects just the person's name.
*   **`data-testid="form-error"`:** The dynamic presence and correct association with the *active* form error are paramount. I've noted that a singular `querySelector` could be problematic if multiple forms had errors and stale ones weren't cleared. The strategy is to ensure only the *most recent* error is visible and findable via this hook.

**Amount Parsing Edge Cases:**
I've mentally walked through numerous scenarios for the amount input: `"0"`, `"0.00"`, `".00"`, `"-10"`, `"12.345"`, `""`, `"abc"`, `"12..3"`, `"25"`, `"25.5"`, `".75"`, `"$25.50"`, and even the potential for thousand separators like `"1,234.50"`. My plan to parse this string input is robust: trim, strip optional `$`, handle potential commas for grouping (but carefully, so `1,2` isn't misinterpreted), then validate against specific patterns for decimals, negatives, and overall format, converting to integer cents as the final step.

**Leftover Cents and Settle Up Algorithm Verification:**
I've traced the logic for distributing leftover cents to ensure it's fair and deterministic. Similarly, I've mentally simulated the settle-up algorithm with sample balances to confirm it always produces the minimum number of transfers and correctly zeroes out all accounts.

In essence, my approach is to build from the ground up, starting with the testability requirements, then layering in robust logic, user experience enhancements, and finally, ensuring the whole thing is accessible, responsive, and resilient.

