**My Thoughts on Building the Even Keel App**

Alright, the mission is clear: design and build a single-file HTML web app for "Even Keel." It needs to be incredibly crisp, trustworthy, and deeply polished. I'm going through every requirement with a fine-tooth comb to ensure a robust and user-friendly experience, especially for my fellow experts in this domain.

**Functional Requirements & Implementation Plan:**

1.  **Single HTML File:** The output must be *only* the `<!doctype html>` document. No preamble, no closing remarks, just the pure HTML. This is key for simplicity and ease of deployment.

2.  **People Management:**
    *   **Adding:** I need an input for a person's name (`data-testid="person-name"`) and an "Add Person" button (`data-testid="add-person"`).
    *   **Validation:** Names will be trimmed, and empty/whitespace-only names will trigger an error (`data-testid="form-error"`) with a clear message like "Enter a name to add someone to the trip." Duplicate names, regardless of case (e.g., "Ana" and "ana"), will also be rejected with a message showing the already existing name, like "Ana is already on the trip."
    *   **Listing:** All added people will be listed, each with `data-testid="person"`, and crucially, their names will be handled safely using `textContent` to prevent any XSS vulnerabilities, especially when used in attributes like `data-person`, `value`, etc. The order they're added is significant for expense splitting, so I'll maintain that order.

3.  **Expense Tracking:**
    *   **Input Fields:** Description (`data-testid="expense-desc"`) and Amount (`data-testid="expense-amount"`).
    *   **Description Validation:** Required, trimmed, and non-empty. Error message: "Enter a short description for this expense."
    *   **Amount Validation (CAD):** This is a critical piece.
        *   **Format:** It must be a positive number, up to two decimal places. I'm targeting values like `12`, `12.5`, `12.50`, and `.50`.
        *   **Parsing Strategy:** I'll use `type="text" inputmode="decimal"` for better cross-browser typing experience and to avoid native validation quirks that might interfere with custom inline errors. The validation regex will be `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/`. This precisely captures valid formats.
        *   **Internal Representation:** To avoid floating-point precision issues, all amounts will be converted to integer cents. For example, `12.50` becomes `1250` cents. This is done by splitting the string, padding the fractional part to two digits, and then calculating `parseInt(whole || '0', 10) * 100 + parseInt(frac.padEnd(2, '0'), 10)`.
        *   **Amount Constraints:** Amounts must be strictly greater than 0 cents. `0` or `0.00` will be rejected.
        *   **Error Handling:** Invalid formats, negative numbers, or zero amounts will trigger a specific error (`data-testid="form-error"`) like "Enter an amount greater than $0.00, with at most 2 decimal places." or "Enter an amount with at most 2 decimal places." Importantly, the input will retain the user's invalid entry for correction.
        *   **Edge Case (`$0.00`):** The `cents <= 0` check handles this cleanly.
    *   **Payer:** A `<select>` element (`data-testid="expense-payer"`) will list all people. It will default to the first person added if no selection exists.
    *   **Split Between:** A container (`data-testid="expense-split"`) will hold checkboxes, one for each person. By default, all people will be checked. When a new person is added, they will be checked by default in existing expense forms, while preserving the current state of others. After an expense is added, the split checkboxes reset to "all checked."
    *   **Equal Split Logic:** The core requirement is to distribute the expense as evenly as possible, with any leftover cents given out one by one to people in the order they were added to the trip. This ensures the shares always add up exactly. The calculation will be `base = Math.floor(amountCents / n)` and `rem = amountCents % n`, with shares being `base + (i < rem ? 1 : 0)` for the `i`-th selected person in trip order.
    *   **Listing Expenses:** Expenses will be listed chronologically, newest first, each with `data-testid="expense"`. Each item will display description, amount, payer, and who it was split with. A "delete expense" button (`data-testid="delete-expense"`) will be available for each.
    *   **Expense Form Error Handling:** If an expense is invalid on submission, the form will display an inline error (`data-testid="form-error"`) without clearing the entered data, payer, or selected splits.
    *   **No People Scenario:** If there are no people yet, the expense form will be disabled, showing a hint message. The "Add Expense" button will be disabled or trigger an error like "Add at least one person before logging an expense."

4.  **Balances and Settling Up:**
    *   **Balance Calculation:** Each person's balance is `totalPaidCents - totalShareCents`. Positive means they are owed money, negative means they owe.
    *   **Displaying Balances:** Each balance will be shown using `data-testid="balance"` with `data-person` and `data-cents` attributes holding the signed integer cents.
    *   **Settle-up Algorithm:** I'll implement a greedy algorithm to generate the minimum number of transfers (`K-1` where `K` is the number of people with non-zero balances). This involves sorting debtors and creditors and matching them. To ensure determinism and efficiency, I'll prioritize exact matches first, then match the largest debtor with the largest creditor (tie-breaking by trip order). This guarantees an optimal and clean settlement list.
    *   **Transfer Display:** Each transfer will be marked with `data-testid="transfer"` along with `data-from`, `data-to`, and `data-cents` (positive integer cents).

5.  **QA Hooks:** I've meticulously noted all required `data-testid` attributes for `app`, `person-name`, `add-person`, `person`, `expense-desc`, `expense-amount`, `expense-payer`, `expense-split`, `add-expense`, `expense`, `delete-expense`, `balance`, `transfer`, and `form-error`. The `form-error` attribute will only be present when an error is actively displayed, and I'll use `role="alert"` and `aria-live="polite"` for accessibility and testability.

6.  **Money Formatting:** I'll use `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for all monetary displays. The branding requires a specific look:
    *   Positive balances: `+$42.50` (Sea Pine green) with a "Owed to them" label.
    *   Negative balances: `−$42.50` (calm terracotta/Signal dark) with an "Owes" label.
    *   Zero balances: `$0.00` with "Even".
    *   Transfers: "Maya → Noah **$42.50**". This is clear, calm, and factual.

7.  **localStorage Persistence:** The app state (people and expenses) will be saved to `localStorage` under the key `'even-keel-trip-v1'`. The structure will be `{ people: string[], expenses: Expense[] }`. I'll include robust `try/catch` blocks for loading to prevent corrupted data from breaking the app. A "Start a new trip" reset button with inline confirmation (no `window.confirm`) will also be available.

8.  **Design and Brand Direction:** This is crucial for "Even Keel."
    *   **Aesthetic:** Maritime ledger meets warm modern stationery. Think tactile, honest, and unhurried.
    *   **Colors:** A palette anchored by deep navy (`Harbour`), a warm red-orange (`Signal`) for accents, and a suite of warm neutrals (`Canvas`, `Surface`, `Subtle Tint`). Specific shades for positive (deep teal-green, `Sea Pine`) and negative (grounded terracotta) balances are defined for clear visual cues.
    *   **Typography:** `Fraunces` for headings/brand, `IBM Plex Sans` for UI copy, and `IBM Plex Mono` for numbers and monetary values to evoke a trusted ledger feel.
    *   **Layout & Hierarchy:** A two-column layout on desktop (input/log left, sticky summary right) that gracefully stacks into a single column on mobile. The DOM order will be `People` → `Log Expense` → `Balances & Settle Up` (sticky right column) → `Expenses` (left column below log). This ensures logical flow and immediate access to balances/settlement on mobile and sticky visibility on desktop.
    *   **Visual Elements:** A subtle SVG keel mark in the header, ledger-style rule lines, and a unique centered "keel" balance bar within each balance display are planned. These reinforce the brand identity without being overbearing.
    *   **Microcopy:** Calm, specific, and user-centric language.

**Edge Cases and Robustness:**

I've considered many edge cases:
*   **Person Names:** Whitespace trimming, case-insensitivity, empty names, and safe handling of special characters via `textContent`.
*   **Expense Validation:** Comprehensive checks for description, amount format, positivity, decimal places, and payee selection. Errors will be inline, specific, and clear. Crucially, invalid form data will be preserved.
*   **Expense Splitting Math:** Verified with examples to ensure cents are distributed correctly.
*   **Settle-up Algorithm:** Confirmed the greedy approach guarantees `K-1` transfers and exact settlement.
*   **Removing Expenses:** Will trigger re-calculation and re-rendering of all relevant parts.
*   **Checkbox/Select States:** Defaults, persistence, and accessibility are considered.
*   **Amount Input:** Handling of `$` or commas will be explicitly *rejected* by the regex, enforcing a cleaner input pattern.
*   **Empty States:** Thoughtful messages for when no people or no expenses exist.
*   **Accessibility:** Color contrast ratios are checked against WCAG AA/AAA, and focus states will be prominent.

This comprehensive review ensures that the resulting HTML file will not only meet all functional requirements but also embody the intended brand values of honesty, clarity, and quiet confidence. It's going to be a well-crafted tool.

