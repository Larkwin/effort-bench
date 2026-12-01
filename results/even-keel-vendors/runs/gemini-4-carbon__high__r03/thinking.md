**Here are my thoughts on the task at hand:**

My primary goal is to meticulously construct a single, self-contained HTML file that perfectly embodies the "Even Keel" brand and its functional requirements. This means not only implementing every feature but also adhering to a strict set of constraints regarding structure, styling, and a robust testing methodology.

First, I'll break down the core deliverables and constraints:
*   **Output Format:** A single HTML file ONLY, starting with `<!doctype html>`. No explanatory text before or after.
*   **Technology Stack:** Pure HTML, CSS, and JavaScript. No frameworks, build tools, or external scripts beyond Google Fonts stylesheets.
*   **External Resources:** Only Google Fonts (`https://fonts.googleapis.com`, `https://fonts.gstatic.com`).

Next, I'll delve into the "Even Keel" brand and design philosophy:
*   **Purpose:** A trip expense splitter for groups of friends. The feel should be steady, honest, and quietly confident, like a reliable maritime ledger or field logbook—not a toy, not a sterile bank.
*   **Color Palette:** Anchor colours are Harbour `#1F3A4D` (deep navy) and Signal `#C2462B` (warm red-orange). I need to build the rest of the palette around these, focusing on warm, natural tones for backgrounds (`#F6F4EF` or `#F7F5F0`), cards (`#FFFFFF` or `#FCFBF8`), borders (`#DDD8CE`/`#CBC4B8`), and muted ink (`#4E606E`).
*   **Core Principle:** "Owing money between friends is normal, not a problem." This is critical. I must avoid punitive red for negative balances. Instead, I'll visualize balances on a central "keel" line, with positive balances extending right and negative left. This "even keel" concept will be a visual metaphor.
*   **Signal Usage:** Signal `#C2462B` will be reserved for intentional primary accents, active nautical markers, primary action buttons, and validation notices. I've performed the contrast calculations: `#C2462B` on white yields `4.995:1`, which passes WCAG AA for normal text.
*   **Contrast Requirements:** All text must maintain a WCAG AA contrast ratio of at least 4.5:1. I've double-checked my planned palette (`#1F3A4D` vs white is 11.85:1, muted text `#475866` vs `#F6F4EF` is 6.64:1, error text `#9E2F17` vs `#FDF3F0` is 6.7:1), ensuring robust accessibility.
*   **Typography:** I'm aiming for a blend of clarity and warmth.
    *   Headings: `Fraunces` (with `WONK=0`) offers a sturdy, humanist serif reminiscent of nautical charts.
    *   UI/Body: `Plus Jakarta Sans` is clean, legible, and warm.
    *   Monetary/Numeric: `IBM Plex Mono` will provide crisp, tabular alignment for currency amounts, crucial for a ledger-like feel. I'll ensure proper fallbacks are in place.

Then, I need to meticulously address every functional requirement and edge case, paying extremely close attention to the QA hooks provided.

**A. People Management:**
1.  **Adding a Person:**
    *   Input: `data-testid="person-name"` with a visible `<label>`.
    *   Button: `data-testid="add-person"`.
    *   Validation: Names are trimmed, cannot be empty, and must be unique (case-insensitive).
    *   Error Display: `data-testid="form-error"` shown inline.
    *   **QA Hook Detail:** Any inline validation message, while shown, must have `data-testid="form-error"`. Crucially, if an error is no longer active, the element with `data-testid="form-error"` *must not exist in the DOM*. This prevents Playwright strict-mode errors if multiple error elements were to momentarily exist.
    *   UX: Keep typed input on rejection, clear input and error on success, maintain focus.
2.  **Listing People:**
    *   Each person: `data-testid="person"`.
    *   **QA Hook Detail:** `data-testid="person"` should contain *only* the person's trimmed name. This is vital for tests expecting exact text matches like `expect(page.getByTestId('person')).toHaveText(['Ana', 'Ben'])`. I'll ensure decorative elements (like avatars or icons) are outside this test ID scope or handled via CSS.
3.  **Interaction with Expense Form:** When a new person is added, they must automatically be selected in the expense split checkboxes to maintain the "everyone is selected by default" rule for new expenses.

**B. Expenses and Arithmetic:**
1.  **Inputs & Controls:**
    *   Description: `data-testid="expense-desc"` (required, trimmed, non-empty).
    *   Amount: `data-testid="expense-amount"` (required, > 0, at most 2 decimal places).
        *   **Input Type:** I'll use `type="text" inputmode="decimal"` with `novalidate` on the form. This allows for flexible input handling (like `.50` or `25.`) and prevents native browser validation from interfering with our custom `data-testid="form-error"` messages. It also ensures typed values are retained on error.
        *   **Validation Logic:** I've developed a robust `parseAmountToCents` function to handle trimming, invalid characters, more than 2 decimal places, negative numbers, zero, and conversion to integer cents using string manipulation to avoid floating-point drift.
    *   Payer: `<select data-testid="expense-payer">`. Option `value` must match person's name exactly.
    *   Split: `data-testid="expense-split"` container with one `<input type="checkbox">` per person, `value` matching name. "Everyone is selected by default." Reject if none are selected.
    *   Add Expense Button: `data-testid="add-expense"`.
    *   **Edge Case:** If there are 0 people on the trip, the expense form should still be visible, but the payer select and split checkboxes should show helpful messages indicating people need to be added first, and submitting an expense should trigger an error message (`data-testid="form-error"`) instead of crashing.
2.  **Splitting Cents Algorithm:**
    *   The core logic is to divide the `amountCents` equally. Any remainder cents are distributed one by one to the selected people *in the order they were added to the trip*.
    *   I've traced this with examples (`$10.00` split 3 ways, `$10.01` split 3 ways) to confirm the math: `baseShare = floor(total/n)`, `remainder = total % n`, and the first `remainder` people get `baseShare + 1`.
3.  **Expense List:**
    *   Newest first.
    *   Each expense: `data-testid="expense"`.
    *   Remove button: `data-testid="delete-expense"`. No `window.confirm()` dialogs to avoid interfering with automated tests.
    *   Display details: description, formatted CAD amount, payer, and the explicit list of who it was split between. Transparency is key.

**C. Balances and Settling Up:**
1.  **Balances:**
    *   Each person's balance: `data-testid="balance"`, `data-person="<name>"`, `data-cents="<signed integer cents>"`.
    *   The sum of all balances must always be 0.
    *   Display: Formatted CAD amount, status (`gets back`, `owes`, `even`), and the visual "keel gauge" bar. I will use `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for formatting, ensuring consistency. The `data-cents` attribute will store the raw signed integer cents.
2.  **Settle Up Algorithm:**
    *   Provide transfers (who pays whom, how much) to zero out balances.
    *   **Constraint:** At most `m-1` transfers, where `m` is the number of people with non-zero balances.
    *   **QA Hook:** `data-testid="transfer"`, `data-from="<name>"`, `data-to="<name>"`, `data-cents="<positive integer cents>"`.
    *   **Algorithm:** I've confirmed the greedy algorithm with exact pair matching optimization is mathematically sound, always producing `<= m-1` transfers by iteratively matching the largest debtor with the largest creditor, and eliminating at least one (or two, for exact matches) person from the active pool each step. The `data-from` will be the debtor (negative balance), and `data-to` will be the creditor (positive balance).

**D. Validation & `data-testid="form-error"`:**
*   This hook is critical. I must ensure ONLY ONE `data-testid="form-error"` element exists in the DOM at any given time. Errors will appear inline with the relevant form (People or Expense) and be removed from the DOM when cleared. This avoids conflicts with Playwright's strict mode.
*   All errors must retain user input.

**E. `localStorage` Persistence:**
*   All trip data (people, expenses) will be saved using a versioned key (e.g., `'even-keel:trip:v1'`).
*   Data will be JSON-parsed and stored. Robust error handling and validation are needed for corrupted `localStorage` data, defaulting to an empty trip.
*   **Data Order:** People must retain their original addition order. Expenses must be stored and rendered newest first. Using `unshift` for adding expenses guarantees this order even for millisecond-timed test additions.

**F. Special Characters & XSS Safety:**
*   All user-generated content (names, descriptions) will be handled safely using `textContent` or `setAttribute` (for data attributes) to prevent XSS. No `innerHTML` will be used for dynamic content.

**G. User Experience & Layout:**
*   **Voice:** Plain, calm, specific, addressing the user as "you." Empathetic empty states.
*   **Visuals:**
    *   **Header:** A Harbour `#1F3A4D` banner with brand name, a minimal geometric hull/keel SVG mark (accented Signal `#C2462B`), a brief description, and live trip stats.
    *   **Cards:** Warm `#FCFBF8` surface with subtle elevation and `#DCD5C7` borders.
    *   **Keel Gauge:** Visualizing balances with a center-zero track, Harbour bars for positive, and a muted warm slate/bronze bar for negative.
    *   **Settle Up Card:** Clearly formatted transfers like `Ben → Ana $42.50`.
    *   **Balances Card:** Showing paid/share breakdown for transparency.
    *   **Expenses:** Ledger-like display, showing who paid and who it was split between.
*   **Layout:**
    *   **Mobile (360px–899px):** Single fluid column, top-to-bottom workflow: People -> Add Expense -> Balances/Settle Up -> Expenses. `overflow-wrap: anywhere` for long text, `min-width: 0` for flex/grid children to prevent horizontal scroll.
    *   **Desktop (900px+):** Two-column layout. Primary column (People, Add Expense, Expenses) and a sticky summary column (Balances, Settle Up) on the right. Logical keyboard tab order maintained.
*   **Micro-details:** `Fraunces`, `Plus Jakarta Sans`, `IBM Plex Mono` Google Fonts, specific `focus-visible` styles, robust colour contrast ratios across all states.

**H. Exhaustive QA Hook Verification:**
I will go through each of the 14 QA hooks individually, ensuring:
1.  `data-testid="app"` on `<main>` wrapping everything.
2.  `data-testid="person-name"` on the input, `data-testid="add-person"` on the button.
3.  `data-testid="person"` on list items, containing *only* the name.
4.  `data-testid="expense-desc"` and `data-testid="expense-amount"` on inputs.
5.  `data-testid="expense-payer"` on the select.
6.  `data-testid="expense-split"` on the checkbox container.
7.  `data-testid="add-expense"` on the button.
8.  `data-testid="expense"` on each expense item.
9.  `data-testid="delete-expense"` on each remove button.
10. `data-testid="balance"`, `data-person`, `data-cents` on balance rows.
11. `data-testid="transfer"`, `data-from`, `data-to`, `data-cents` on transfer rows.
12. `data-testid="form-error"` for validation messages, only when shown, and removed from DOM when inactive.

**I. Specific Subtleties and Edge Cases:**
*   **`data-testid="person"`:** Only the name, no surrounding text, for reliable testing.
*   **Expense Form State:** Crucially, when adding a person or deleting an expense, the in-progress expense form input values (description, amount, payer, split selections) *must not* be lost. This requires careful, targeted DOM updates rather than re-rendering the entire app.
*   **Payer Select:** Ensures the selected payer remains valid even when people are added/removed.
*   **`data-testid="form-error"` Uniqueness:** Strict adherence to only one instance in the DOM at a time.
*   **Split Checkboxes:** Handling the default "everyone checked" state correctly, especially when people are added dynamically. Quick "All"/"None" buttons will be outside `data-testid="expense-split"`.
*   **Money Formatting:** Precise use of `Intl.NumberFormat` for CAD, handling `+$` vs `-`.
*   **Settle Up Edge Cases:** Zero people, zero expenses, all balances zero, exact pair matches, and ensuring the `<= m-1` transfer count.
*   **Amount Validation:** Rigorous testing of valid and invalid inputs like `".50"`, `"12."`, `"0.00"`, `"-5"`, `"12.345"`.
*   **Accessibility:** Visible labels for *every* input, logical tab order, visible focus states, and comprehensive WCAG AA contrast checks across all UI elements and states.
*   **Layout at 360px:** Ensuring no horizontal overflow through smart CSS (`min-width: 0`, `overflow-wrap: anywhere`, `auto-fill` grid).
*   **HTML Structure:** Placing `<header>` inside `<main data-testid="app">` for a single primary landmark and easier scoped testing.

By systematically addressing each of these points, I'm confident I can deliver a robust, accessible, and aesthetically pleasing "Even Keel" application that meets all specified requirements and QA hooks.

