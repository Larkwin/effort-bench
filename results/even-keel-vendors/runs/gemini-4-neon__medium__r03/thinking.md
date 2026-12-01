**My Thought Process for Building "Even Keel"**

Alright, let's break down my internal monologue and design decisions for creating the "Even Keel" trip expense splitter. This is going to be a fulsome summary, as requested, touching on every aspect of the requirements.

First off, the core directive: a single, self-contained HTML file, starting with `<!doctype html>` and nothing before or after. This is my primary constraint. No external files, just pure HTML, CSS, and JavaScript. Google Fonts are the sole allowed exception for stylesheets.

**Core Functionality – The Heart of the App**

1.  **People Management:**
    *   I need to add people. Simple enough.
    *   **Validation is key here.** Names must be trimmed. Empty names are a no-go. And critically, uniqueness must be case-insensitive. "Ana" and "ana" are the same person. This requires a `.toLowerCase()` comparison against my current list of people.
    *   When a name is rejected (empty or duplicate), I need to show a clear, inline error message. The `data-testid="form-error"` is the hook for this, and it must *only* exist in the DOM when an error is actually displayed. This is crucial for automated testing – no stale error elements.
    *   The list of people needs to be displayed, with each person identified by `data-testid="person"`.

2.  **Expense Tracking:**
    *   This is where the complexity really kicks in. An expense needs a description, an amount, who paid, and who it's split between.
    *   **Description:** Trimmed, non-empty. Standard stuff.
    *   **Amount:** This is tricky. It needs to be in Canadian Dollars, greater than 0, and at most 2 decimal places.
        *   Forget `type="number"` for currency. Browsers are inconsistent. `type="text"` with `inputmode="decimal"` is the way to go. It lets me keep *exactly* what the user typed, even if it's invalid, so I can highlight the error and let them fix it without retyping.
        *   Validation regex: `/^\d+(\.\d{1,2})?$/` is a good starting point, but I need to handle cases like `.50`. So, `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/` is better. It covers `123`, `12.34`, `.50`, and rejects `-5`, `12.345`, `abc`, `0`, `0.00`.
        *   **Crucially, no floating-point math!** This is a recipe for disaster. I'll parse the amount into integer cents. `dollars * 100 + cents`. This is precise and safe for all reasonable trip amounts. I'll need a robust parsing function for this. `Number.isSafeInteger` will be my friend. And it *must* be greater than 0 cents.
    *   **Payer:** A `<select>` element (`data-testid="expense-payer"`) where each option is a person's name.
    *   **Split Between:** A `<div data-testid="expense-split">` containing checkboxes for each person.
        *   **Default:** Everyone is checked by default when an expense is created.
        *   **New People:** If I add a person *after* an expense form is partially filled, that new person's checkbox should also be checked by default. And importantly, when an expense is successfully added, the form should *reset* with everyone checked again. This maintains that "everyone's included" feeling.
    *   **Splitting Logic:** This needs to be exact, working with integer cents.
        *   An equal split is the baseline.
        *   **Handling remainders:** This is where the order of people matters. Leftover cents must be distributed one by one to the selected people *in the order they were added to the trip*. This guarantees the total of all shares perfectly matches the expense amount. I'll need a function that takes the total cents, the list of selected payers, and the original trip order to calculate this precisely.
    *   **Expense List:** Newest expenses first. Each expense item (`data-testid="expense"`) needs to show its description, amount, payer, and who it was split between. And importantly, each needs a `data-testid="delete-expense"` button.
    *   **Expense Validation Errors:** Similar to people, invalid expenses need clear inline `data-testid="form-error"` messages, and the form *must* retain the user's input.

3.  **Balances and Settling Up:**
    *   **Balance Calculation:** `total paid - total share`. This needs to be stored as signed integer cents in `data-cents` on elements with `data-testid="balance"` and `data-person="<name>"`. `0` for even, positive for owed, negative for owes.
    *   **Settle Up Transfers:** This requires a greedy algorithm to minimize transfers.
        *   Separate people into `debtors` (negative balance, store positive amount owed) and `creditors` (positive balance, store amount owed).
        *   Sort both lists (descending by amount, deterministic tie-breaker by trip order).
        *   Repeatedly match the largest debtor with the largest creditor for the minimum of their amounts. Record the transfer (`data-testid="transfer"`, `data-from`, `data-to`, `data-cents`). Update their remaining amounts. Remove whoever hits zero. This algorithm guarantees we use at most `k-1` transfers where `k` is the number of people with non-zero balances.

**General & Persistence – The Polish and Reliability**

1.  **Money Formatting:** Use `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`.
    *   **Brand Voice:** The requirement mentions "Owing money between friends is normal, not a problem." This is a HUGE cue! I won't use aggressive red for "owes." Instead, I'll use calm language like "Owed $12.50", "Owes $12.50", or "All even" ($0.00). The underlying `data-cents` will always be the precise signed integer, but the display will be gentle.
2.  **Persistence:** `localStorage` is the way to go. A clean key like `even-keel-trip-v1`. I must wrap `localStorage` access in `try/catch` blocks for robustness.
3.  **Empty States:** The app needs to look good and be usable even before any people or expenses are added.
4.  **Responsiveness:** From 360px wide upwards, no horizontal scrolling. Everything must reflow gracefully.
5.  **Accessibility (WCAG AA):**
    *   Visible labels for all inputs.
    *   Keyboard navigation is paramount.
    *   Clear focus indicators (`:focus-visible`).
    *   Sufficient color contrast (4.5:1 for normal text, 3:1 for large/UI).
    *   `aria-live="polite"` for non-critical status updates.
    *   Semantic HTML (headings, landmarks).
6.  **Single File:** Plain HTML, CSS, JS. No complex build process.

**QA Hooks – My Checklist**

I've meticulously reviewed the list of `data-testid` attributes. Every single one is accounted for and mapped to a specific UI element or piece of data. This ensures my tests can interact with the app reliably.

**Edge Cases – The Devil is in the Details**

*   **Person Name Trimming/Uniqueness:** Checked. `toLowerCase()` and `.trim()` are essential. Error messages must be specific.
*   **Expense Validation:** The parsing logic for cents is the critical piece. Re-validation for description, amount, payer, and split. And critically, *keeping user input on error*.
*   **Form State Preservation:** If I add a person while filling out an expense, the expense form fields must *not* reset. The new person should just appear in the split list, checked.
*   **Clearing Errors:** Errors should disappear gracefully when the user corrects the input or submits valid data.
*   **Exact Cent Splitting:** The `computeShares` function is the heart of this, ensuring all cents are accounted for based on trip order.
*   **Balances and Transfers:** The greedy algorithm for transfers needs to be implemented precisely, using sorting and deterministic tie-breakers.
*   **Expense Ordering:** `unshift` for new expenses is cleaner for state management, always making `state.expenses[0]` the latest.
*   **Mobile Layout:** `box-sizing: border-box` and `overflow-wrap: anywhere` (or `break-word`) are vital for preventing horizontal overflow on small screens. Touch targets need to be large enough.

**Design and Brand – "Even Keel" Personality**

This is where the visual and emotional tone is set.
*   **Personality:** Steady, honest, trustworthy. Like a well-maintained ledger or a nautical instrument. Not flashy, but reliable.
*   **Color Palette:**
    *   `#1F3A4D` (Harbour) as the primary, deep navy.
    *   `#C2462B` (Signal) as a deliberate, warm accent for primary actions and alerts.
    *   `#F6F4EF` (Canvas) for a warm, paper-like background.
    *   `#FFFFFF` (Surface) for cards, with a subtle border.
    *   `#EFECE5` (Subtle Surface) for UI elements like table headers.
    *   `#182B3A` (Ink Primary) for strong legibility.
    *   `#4A5D6A` (Ink Secondary) for softer text.
    *   **Coloring Balances:** This is key. No angry red for "owes." Instead, a calm teal/navy for "Owed" and a warm bronze/ochre or slate for "Owes." This reinforces the "normal, not a problem" brand ethos. Signal `#C2462B` is reserved for actual form errors or the primary CTA, not for representing debt.
*   **Typography:**
    *   Headings: **Newsreader** or **Fraunces** – a warm, editorial serif to evoke trust and a ledger feel. Newsreader feels exceptionally steady.
    *   Body/UI: **IBM Plex Sans** – crisp, honest, legible, and crucially, has excellent tabular numerals for displaying currency accurately.
*   **Layout:**
    *   A compact top bar with a simple logo, wordmark, and live trip summary (people, expenses, total).
    *   A balanced two-column layout on desktop (`>= 880px`): Left for inputs (People, Expenses), Right for outputs (Balances, Transfers, Expense List).
    *   A single-column, top-to-bottom flow on mobile: People -> Log Expense -> Balances/Settle Up -> Expense List. This is the natural user flow.

**Mobile Layout Specifics (360px):**

*   Ensuring `box-sizing: border-box` and `overflow-wrap: anywhere` is paramount.
*   Forms must stack logically.
*   Buttons and inputs should wrap responsively.
*   Touch targets must be generous.

So, my plan is to build this piece by piece: state management, then UI components, then the logic for validation, calculation, and finally persistence. All within that single HTML file structure. I'm aiming for a clean, functional, and aesthetically pleasing tool that truly lives up to its name, "Even Keel."

