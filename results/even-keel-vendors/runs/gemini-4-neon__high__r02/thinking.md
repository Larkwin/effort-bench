**My Thought Process for Building "Even Keel"**

Okay, time to map out this trip expense splitter, "Even Keel." The core directive is a single, self-contained HTML file starting with `<!doctype html>`, and I need to be meticulous about every functional requirement and QA hook. This needs to feel polished, reliable, and easy to use, especially for friends sorting out costs.

First, the **Functional Requirements** are my blueprint.

**1. People Management:**
   -   Adding people is straightforward: name input, trim whitespace, reject empty strings. The key challenge here is uniqueness, ignoring case. So, "Ana" and "ana" are the same. I'll need a way to store people and check for duplicates before adding.
   -   Crucially, when a name is rejected, I must show a clear, inline error message using `data-testid="form-error"`. This message needs to be present *only when an error exists*, so `querySelector('[data-testid="form-error"]')` returns `null` when everything is okay.
   -   The list of people (`data-testid="person"`) needs to be displayed clearly.
   -   Deleting people isn't a requirement, and frankly, it's a potential pitfall. If expenses reference people, deleting could break things. For now, I'll focus on adding and listing them cleanly. A "Clear trip" button might be nice for a fresh start, but it needs a confirmation step to avoid accidental clicks, and importantly, it shouldn't block automated tests (so no `window.confirm`). I'll prioritize focusing on the core functionality and ensuring tests aren't hindered.

**2. Expense Tracking:**
   -   Expenses need a description (required, trimmed, non-empty) and an amount in CAD.
   -   The amount validation is critical: must be greater than 0 and have at most 2 decimal places. This is where `type="text"` with `inputmode="decimal"` and `novalidate` on the form become my best friends. This combination guarantees my JavaScript validation ALWAYS runs, allows users to type anything (which I then validate), and ensures the `data-testid="form-error"` is always the source of truth for validation messages, avoiding browser quirks.
   -   Parsing the amount needs to be robust. I'll aim for strict regex validation like `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/` and then convert to integer cents using string manipulation to avoid floating-point errors entirely. `parseInt(dollars, 10) * 100 + parseInt(centsStr, 10)` is the way to go. It must be a safe integer and greater than 0.
   -   The "Paid by" field is a `<select>` (`data-testid="expense-payer"`), and its options must be dynamically populated from the current list of people.
   -   The "Split between" part (`data-testid="expense-split"`) will use checkboxes for each person. By default, "everyone is selected." This means when a new person is added, they should appear as a checked checkbox. After an expense is added, the form should reset with everyone checked by default again. The order of people for splitting is *crucial*: it must follow the order they were added to the trip, not alphabetical or checkbox click order. Leftover cents should be distributed one by one to people in trip-addition order.
   -   Expenses must be listed newest first (`data-testid="expense"`), showing description, formatted CAD amount, payer, and *explicitly* listing who it was split between. A "remove" button (`data-testid="delete-expense"`) per expense is also required.
   -   Any expense validation errors need the same `data-testid="form-error"` inline treatment, and importantly, the user's input should be preserved. If no people are added yet, the expense form inputs should still be present but disabled or show a clear message, and submitting should trigger an error.

**3. Balances and Settling Up:**
   -   Each person's balance (`data-testid="balance"`) needs to be calculated as `totalPaidCents - totalShareCents`.
   -   These balances must have `data-person` and `data-cents` attributes, storing the signed integer cents.
   -   The "Settle up" list (`data-testid="transfer"`) is where the real algorithmic fun is. The goal is to bring all balances to zero using a minimum number of transfers, specifically at most `N - 1` transfers where `N` is the number of people with non-zero balances. My plan is to implement a refined greedy algorithm: first, attempt exact matches between debtors and creditors of equal amounts, then sort remaining debtors and creditors by amount (descending) and greedily match them, ensuring the transfer amount is `Math.min(debtor.amount, creditor.amount)`. Each step must remove at least one person from the pool of debtors/creditors, guaranteeing the `N-1` bound. I'll make sure to use the trip-addition order for tie-breaking to ensure deterministic output.

**4. General Requirements:**
   -   Currency formatting will use `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`. For balances, I'll display human-readable text ("Owed $X.XX", "Owes $Y.YY", "All even") alongside the formatted absolute amount.
   -   Persistence via `localStorage` is key. I'll use a specific key like `'even-keel-trip-v1'` and wrap `localStorage` operations in `try/catch` blocks, with defensive JSON parsing and shape validation on load.
   -   Empty states need to be clear and helpful.
   -   Responsiveness is a must, from `360px` up, with no horizontal scrolling.
   -   Accessibility is paramount: proper labels, keyboard navigation (`:focus-visible` styling), WCAG AA contrast (which I'll meticulously check against my planned color palette), and live regions for errors.
   -   The entire application will be a single HTML file: plain HTML, CSS, and JS. No external scripts, only Google Fonts.

**Double-checking QA Hooks:** I've gone through each one: `app`, `person-name`, `add-person`, `person`, `expense-desc`, `expense-amount`, `expense-payer`, `expense-split` (and its checkboxes), `add-expense`, `expense`, `delete-expense`, `balance`, `transfer`, and `form-error`. The `form-error` hook needs special attention: it should only exist in the DOM when visible. A critical detail is that submitting one form should clear any stale error message from the *other* form to prevent test conflicts.

**Brand & Visual Design:** This is where "Even Keel" gets its soul.
-   **Target Feel**: Steady, honest, quietly confident. Like a well-made nautical logbook or maritime tool.
-   **Colours**:
    -   `--harbour` (`#1F3A4D`): Deep navy for anchors.
    -   `--signal` (`#C2462B`): Warm red-orange for deliberate accents, *not* harsh errors.
    -   I'll build a palette around these: soft, warm neutrals (`#F4F1EA` canvas, `#FFFDF9` cards), muted accents for "owed" (`#1B6550`) and "owes" (`#8C3A1E`), and crisp borders. WCAG AA contrast is non-negotiable for all combinations.
-   **Typography**: **Fraunces** (for headings) and **DM Sans** (for body/UI), with **IBM Plex Mono** for tabular money figures.
-   **Layout**:
    -   A clean header with the brand mark and a concise subtitle.
    -   A persistent, subtle trip summary.
    -   On desktop, an asymmetric two-column layout: left for input/log (People, Expense Form, Expense List), right for the live ledger (Balances, Settle Up) – the right column will be sticky.
    -   On mobile, a single-column stack following a natural workflow: People -> Expense Form -> Balances/Settle Up -> Expense List.
-   **Key UI Elements**:
    -   Input fields will be clearly labeled and styled with accessible focus states.
    -   Checkboxes for splitting will be tactile and keyboard-friendly.
    -   Balances will show clear "Owed/Owes" status.
    -   Transfers will be simple, direct instructions.
-   **Empty States**: These need to be conversational and guide the user.

**Edge Cases & Refinements**:
-   Person name trimming, case-insensitivity, and rejection messages.
-   Expense amount parsing (decimals, negatives, zero, invalid characters).
-   Ensuring expense form state is preserved when adding new people.
-   Rigorous testing of the expense splitting logic with integer cents and strict adherence to trip order.
-   The settle-up algorithm needs to handle various scenarios flawlessly.
-   Expense list order (newest first) and removal by unique ID.
-   Robust `localStorage` loading and saving with validation.
-   Keyboard navigation and focus management are critical for usability.
-   Absolutely no XSS vulnerabilities – all user input handled via DOM APIs.

This detailed breakdown ensures I'm not just coding, but thoughtfully designing a user experience that's both functional and delightful, adhering to all constraints and best practices. Now, to bring it all to life in that single HTML file.

