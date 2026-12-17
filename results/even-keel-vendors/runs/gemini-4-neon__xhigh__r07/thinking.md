**My Thought Process for Building "Even Keel"**

Okay, diving into this project, my primary goal is to build "Even Keel," a trip expense splitter web app, as a single, self-contained HTML file. This means absolutely no external files, just one clean `<!doctype html>` starting point and ending with `</html>`. I need to be meticulous about every requirement, especially the technical ones like math precision, data validation, persistence, accessibility, and responsiveness, all while ensuring it looks and feels like a premium, trustworthy tool.

First, I'll break down each requirement meticulously.

**1. Core Functional Requirements: People**

*   **Adding a person**: The name needs to be trimmed, cannot be empty, and must be unique, ignoring case.
*   **Validation Feedback**: If a name is rejected (duplicate or empty), I must show a clear inline error message with `data-testid="form-error"`. Crucially, this `data-testid` should ONLY be present when the error message is actually visible. A dynamic approach using `role="alert"` and `aria-live="polite"` for the error container, with the actual error element (and its `data-testid`) only appearing when needed, is the best way to ensure tests accurately check visibility and count. I need to make sure that typing in the input field automatically clears the validation error for that specific form.
*   **Listing People**: Every person added needs to appear in a list, with each item having `data-testid="person"`. I'm contemplating how to handle display – perhaps a clean text name, maybe with a CSS-generated initial badge using `::before` and `attr(data-initial)` to keep the `textContent` clean for testing, avoiding extra characters.
*   **Removal**: The prompt doesn't explicitly ask for removing people, and given the complexity of handling expenses linked to removed people, I'll omit this feature unless it's specifically requested. A "Reset trip" button at the bottom will serve as a global reset.

**2. Core Functional Requirements: Expenses**

*   **Adding an expense**: This is a more complex form:
    *   **Description**: Required, trimmed, and non-empty.
    *   **Amount**: This is critical. It needs to be in Canadian dollars, greater than 0, and have at most 2 decimal places.
        *   **Input Type**: I'll definitely use `<input type="text" inputmode="decimal">` with `novalidate` on the form. This avoids browser native validation quirks that can interfere with custom error messages and test automation (`fill('abc')` on `type="number"` can fail!). It also lets me control the exact validation logic and error display via `data-testid="form-error"`.
        *   **Validation Logic**: I'll need robust JS parsing. Trim whitespace, reject negatives, zeros, and anything with more than two decimal places. I'll also need to handle edge cases like `10.` or just `.50`. My internal representation will be *integer cents* to avoid floating-point hell. A function like `parseCents(rawAmount)` will be essential, returning `{ error: string }` or `{ cents: number }`. I need to ensure it handles inputs like `"25"`, `"25.5"`, `".50"`, `"0.00"` (rejecting 0), `"12.345"` (rejecting >2 decimals), etc. Capping the max value to prevent integer overflow is also wise.
    *   **Payer**: A `<select>` dropdown (`data-testid="expense-payer"`) populated with people added to the trip. This select must update dynamically as people are added/removed (though I'm not removing people). If there are no people, it should show a placeholder like "Add people first".
    *   **Split Between**: A group of checkboxes (`data-testid="expense-split"`) for each person, defaulting to everyone checked. A user *must* select at least one person. If zero are selected upon submission, it's an error. I'll place a "Select all" or "Clear" toggle *outside* the `data-testid="expense-split"` div to keep the data-testid precise.
    *   **Equal Split Math**: This is a key requirement. The math must be in integer cents, and any remainder cents must be distributed one by one to the selected people in the order they were added to the trip. This ensures the shares always add up precisely to the total amount. This means the order of people in my `state.people` array is critical and must be preserved.
*   **Listing Expenses**: Expenses should appear newest first. Each needs description, formatted CAD amount, payer, and the list of people it was split between. Crucially, I must list the actual names it was split between, not just "Everyone," for clarity and testability. Each expense row will have `data-testid="expense"`, and a `data-testid="delete-expense"` button for removal.
*   **Expense Form State**: On validation failure, I must keep all the user's typed data (description, raw amount, payer selection, split checks) and display the error. When a valid expense is added, the form should clear, and *all* split checkboxes should reset to checked for the next expense.

**3. Core Functional Requirements: Balances and Settling Up**

*   **Balances**:
    *   Calculate `paidCents`, `shareCents`, and `balanceCents = paidCents - shareCents` for each person.
    *   The sum of all balances must always be zero.
    *   Each balance element needs `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`. This means I need to store the raw integer cents for programmatic access, and also display the formatted currency string. I'll use the `Intl.NumberFormat` for Canadian dollars.
    *   **Visual Design**: Positive balances (owed) should be presented calmly, not as an error. I'm thinking a subtle sea-pine green. Negative balances (owes) should also be presented calmly, perhaps in a warm, earthy tone, reflecting the principle that owing money between friends is normal. No aggressive reds for owing!
*   **Settling Up**:
    *   The goal is to show the minimum number of transfers to zero out all balances. The requirement is "at most one fewer transfer than the number of people with a non-zero balance." This is a standard algorithm problem, and I'll implement a greedy approach that sorts debtors and creditors and matches them, ensuring the minimum transfers.
    *   Each transfer needs `data-testid="transfer"`, `data-from`, `data-to`, and `data-cents="<positive integer cents>"`.
    *   The algorithm must precisely zero out all balances.

**4. General Requirements**

*   **Money Formatting**: I'll use `new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for all currency displays. A helper function `formatCAD(cents)` will handle conversion from integer cents to the formatted string. I need to be careful with negative zero (`-0`) from division.
*   **Persistence**: `localStorage` is the way to go. I'll save the entire state (`people` array, `expenses` array) and load it on startup. All state mutations (adding people, expenses, resetting) will trigger a save. I need `try/catch` blocks around `localStorage` operations for robustness and graceful handling of corrupted data (validating the loaded JSON structure).
*   **Empty States**: The UI needs to be informative when there are no people or no expenses. Clear messages guiding the user on what to do next.
*   **Responsiveness**: The app must be usable from 360px wide up to desktop. This means careful use of flexbox, grid, `min-width: 0`, `overflow-wrap: anywhere`, and ensuring interactive elements have sufficient touch targets (>= 44px).
*   **Accessibility**: This is paramount. All form inputs need proper `<label>` elements. Keyboard navigation must be seamless, with visible focus indicators (`:focus-visible`). I'll use semantic HTML (`<header>`, `<main>`, `<section>`) and ARIA attributes where necessary, like `role="alert"` for errors and `aria-live="polite"` for dynamic announcements. Color contrast ratios must meet WCAG AA standards for all text and UI elements.
*   **Tech Constraints**: Pure HTML, CSS, and JavaScript. No frameworks, build tools, or external libraries beyond Google Fonts via `<link>`.

**5. Brand & Product Design**

*   **Name/Metaphor**: "Even Keel" evokes stability, balance, and smooth sailing. I'll lean into a maritime, logbook-esque feel, but modern and clean.
*   **Aesthetic**: Honest, quietly confident, steady. Not playful, not corporate. Think beautifully printed paper, muted, rich colors.
*   **Voice**: Calm, specific, helpful. Use microcopy like "Keep trip costs fair and easy to settle."
*   **Color Palette**:
    *   **Harbour** (`#1F3A4D`): Deep navy for primary structure, headers, and main CTAs.
    *   **Signal** (`#C2462B`): Warm red-orange for accent, key CTAs, focus indicators, and error states – carefully checking contrast.
    *   **Canvas/Paper**: Warm off-white (`#F5F2EB`) and crisp card surfaces (`#FDFCFA`).
    *   **Balance Colors**: Sea Pine (`#1B5E50`) for "is owed" (positive), warm Driftwood (`#7C4A1E`) for "owes" (negative), and Harbour Slate (`#4A5D6A`) for "even." All contrast ratios verified!
*   **Typography**:
    *   Headings/Brand: `Newsreader` (serif, for gravitas).
    *   UI/Body/Numbers: `IBM Plex Sans` (humanist sans-serif, excellent for tabular figures).
*   **Layout**:
    *   Desktop: Two columns. Left for logging (People, Expense form, Expenses list). Right for standing (Balances, Settle up). Right column should be sticky on desktop.
    *   Mobile: Single column, stacking elements logically.
    *   Header: Clean brand mark (minimal SVG buoy/keel emblem), app title, tagline, and key trip stats.
*   **Key Visuals**:
    *   **Balance Meter**: A subtle horizontal "keel" graphic under each balance row indicating positive/negative standing visually.
    *   **Split Checkboxes**: Styled as tactile pills.
    *   **Live Split Preview**: A helpful note below the split section showing the calculated per-person amount BEFORE submission.
    *   **Transfer Cards**: Clear visual flow: `[From] pays [To] $Amount`.
    *   **Expense List**: Ledger-like, clear hierarchy.
*   **Footer**: A subtle "Start a new trip" reset button with an inline confirmation prompt.

**Deep Dive on Edge Cases & QA Hooks**

I'll be extra careful with:
*   **Duplicate Names**: Case-insensitive, whitespace-handling.
*   **New Person Added**: How existing expenses are unaffected, and new people appear correctly in forms.
*   **Payer/Split-Between Logic**: Valid combinations and their impact on balances.
*   **Remainder Cents Order**: Strictly by trip addition order, not alphabetical.
*   **Multiple Expense Errors**: Ensuring correct error display and form state preservation.
*   **Persistence**: Robust loading/saving and validation.
*   **Transfer Algorithm**: Verifying it always produces `K-1` or fewer transfers and zeros out all balances.
*   **DOM Manipulation**: Using `createElement` and `textContent` to prevent XSS.
*   **Focus Management**: Ensuring focus is maintained or correctly shifted after actions.
*   **360px Rendering**: Meticulously checking layouts at narrow widths.

This detailed breakdown ensures I've considered every facet of the requirements, from the core functionality to the fine-grained visual and interaction details. Now, I'm ready to translate this plan into code.

