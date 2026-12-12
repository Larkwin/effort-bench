**My Thought Process for Building the Even Keel App**

Okay, here's how I've approached building this single-file HTML web app, "Even Keel." My primary goal is to create something robust, clean, and user-friendly, adhering strictly to all functional and design requirements.

First, I'm breaking down the requirements into logical chunks.

**Functional Requirements - The Core Logic:**

1.  **Output Format:** This is straightforward – one, self-contained HTML file. No preamble, just `<!doctype html>` to the end of the file.

2.  **People Management:**
    *   Adding people needs to be simple: an input field and an "Add" button.
    *   Names must be trimmed, non-empty, and case-insensitively unique. This means I'll need a way to check `people.some(p => p.toLowerCase() === newName.toLowerCase())`.
    *   Any rejected name (duplicate or empty) needs a clear, inline error message (`data-testid="form-error"`). Crucially, the error *only* appears when it's actually showing, and disappears when cleared, so tests looking for `[data-testid="form-error"]` behave predictably.
    *   The list of people should be displayed clearly, each with `data-testid="person"`.
    *   I've noted the requirement *doesn't* include removing people. This simplifies things considerably, especially avoiding complexities with expenses already split. I'll stick to just adding and listing.

3.  **Expense Tracking:**
    *   An expense needs a description, amount, who paid, and who it's split between.
    *   **Description:** Required, trimmed, non-empty.
    *   **Amount (CAD):** This is critical. It needs to be a positive number with at most two decimal places.
        *   **Validation Strategy:** I'm avoiding `type="number"` for the amount input. `type="text"` with `inputmode="decimal"` is much better for handling test inputs like `"12.345"`, `"-5"`, or `"abc"`, allowing my custom validation to fire and show the `data-testid="form-error"`. Native browser validation with `type="number"` can sometimes prevent custom error messages.
        *   I'll use `novalidate` on the form to ensure only my custom validation logic handles errors.
        *   The parsing logic needs to be precise. Converting to integer cents is key to avoiding floating-point errors. My approach will be to split the string by `.` pad the fractional part to two digits, then calculate `whole * 100 + fractional`. I'll need a helper function like `parseAmountToCents` that returns `null` for invalid inputs.
        *   Specific error messages are needed for empty amounts, non-positive amounts, and incorrect decimal places.
    *   **Payer:** A `<select>` element, populated with the names of people added to the trip.
    *   **Split Between:** A group of checkboxes, one for each person. By default, everyone should be checked. When a new person is added, they should be automatically checked in future expense forms. If a user manually unchecks some people, that state should ideally be preserved when adding a new person, while the new person gets checked. When an expense is successfully added, the form should reset, with everyone selected again, and the payer should be sensible (e.g., the last payer, or the first person).
    *   **Splitting Logic:** This is where the integer cents come into play. I'll calculate the base amount per person and then distribute any leftover cents one by one to selected people *in the order they were added to the trip*. This ensures deterministic and fair distribution of cents.
    *   **Expense Listing:** Expenses should be listed newest first, each with its description, formatted amount, payer, and who it was split with. Each also needs a `data-testid="delete-expense"` button.
    *   **Invalid Expense Handling:** Similar to people, if an expense fails validation, I need to show `data-testid="form-error"`, *keep* all the entered data, and not clear the form.
    *   **No People Case:** If someone tries to add an expense before any people are added, I'll show a specific `data-testid="form-error"` message like "Add at least one person to the trip before logging an expense." The expense form fields will still be present for testability.

4.  **Balances and Settling Up:**
    *   Each person's balance will be calculated as `totalPaidCents - totalShareCents`.
    *   This needs to be stored as `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`.
    *   The "Settle Up" feature is crucial. It must generate a list of transfers to zero out all balances.
    *   **Algorithm:** The requirement for "at most `k - 1` transfers" strongly suggests a greedy algorithm. I'll separate debtors (negative balance) and creditors (positive balance). I'll process them, ideally sorted, matching the largest debtor with the largest creditor. This method guarantees the minimal number of transfers and usually produces the most sensible, straightforward settlement. I'll track the amounts in integer cents.
    *   Each transfer needs `data-testid="transfer"`, `data-from`, `data-to`, and `data-cents` (positive integer cents).
    *   If everyone is even, a "Everyone is even" message should appear, with no transfers.

5.  **General Requirements:**
    *   **Currency Formatting:** Use `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for all money display. I'll need to handle `0` and negative numbers correctly in formatting.
    *   **Persistence:** `localStorage` is key. All trip data (people, expenses) needs to be saved and loaded on page refresh. I'll wrap `localStorage` operations in `try...catch` blocks for graceful error handling.
    *   **Empty States:** The app should have helpful visual cues when there are no people or no expenses yet.
    *   **Responsiveness:** Must work from 360px width up, with no horizontal scrolling.
    *   **Accessibility:** This is non-negotiable. Visible labels for all inputs, keyboard navigation, clear focus indicators, and WCAG AA contrast ratios.
    *   **Single File:** Plain HTML, CSS, and JavaScript, all within one file. Only external Google Fonts are allowed.

**QA Hooks Double-Check:**
I've meticulously reviewed every `data-testid` and attribute required: `app`, `person-name`, `add-person`, `person`, `expense-desc`, `expense-amount`, `expense-payer`, `expense-split`, `add-expense`, `expense`, `delete-expense`, `balance`, `transfer`, and crucially, `form-error` (and its conditional rendering).

**Brand & Visual Design for "Even Keel":**
The aesthetic is defined as "steady, honest, quietly confident," like a modernized ledger.
*   **Colors:** A deep navy (`#1F3A4D`) as primary, a warm red-orange (`#C2462B`) for accents and validation (carefully checked for contrast!), warm linen (`#F6F4EF`) for background, and crisp white (`#FFFFFF`) for cards. Text will be a deep slate-navy charcoal (`#1B262E`). For balances, I'll avoid alarming colors. Instead, I'll use clear text labels ("is owed," "owes," "all square") with subtle, calm background tints for "owed" and a neutral navy for "owes," reflecting the principle that owing money between friends is normal.
*   **Typography:** **Fraunces** for headings (warm, editorial) and **DM Sans** (or similar clean humanist sans-serif) for body text. Crucially, I'll use `font-variant-numeric: tabular-nums` for all numbers and pair it with a font that supports it well for perfect ledger-like alignment. I'll load **Fraunces** (500, 600) and **DM Sans** (400, 500, 600, 700).
*   **Layout:** A top header with the app name, subtitle, and a compact trip summary. On desktop, a two-column layout: left for inputs (People, Expense Form), right for outputs (Balances/Settle Up, Expenses List). On mobile, this stacks vertically. Generous tap targets (`>= 44px`) are a must.

**Subtle Edge Cases & Refinements:**
*   **Duplicate Name Check:** Explicitly using `.toLowerCase()` and checking for empty strings after trimming. The error message will retain the user's input.
*   **Expense Amount Validation:** The regex `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/` is designed to catch valid patterns while rejecting invalid ones (like too many decimals or non-numeric characters). The `parseAmountToCents` function will handle the precise conversion.
*   **Split Between Logic:** Ensuring at least one person is selected, and handling the distribution of cents based on the *trip order*, not the selection order.
*   **Preserving Form State:** When adding a person, the expense form's description and amount should remain untouched. The payer should be preserved if valid, and split checkboxes should reflect previous selections, with the new person automatically checked.
*   **HTML Escaping/Sanitization:** Using `textContent` and `setAttribute` for DOM manipulation is the safest way to prevent XSS and ensure user-generated content is displayed correctly without interfering with HTML structure.

By carefully considering each of these points, I'm confident I can construct a robust, functional, and visually appealing single-file HTML application that meets all the specified requirements. Now, I'm ready to translate this thought process into code.

