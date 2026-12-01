**My Thought Process for Building "Even Keel"**

Okay, time to meticulously plan and construct this "Even Keel" application. The core requirement is a single, self-contained HTML file that manages trip expenses and settlements. I need to be incredibly thorough, covering all the specified requirements, edge cases, and even the desired aesthetic and brand feel.

First, I'll break down the requirements into actionable items and ensure I understand the implications of each.

**1. Core Format:**
*   A single HTML file, starting with `<!doctype html>`.
*   No extraneous text before or after the HTML. This means the entire output must be the document itself.

**2. People Management:**
*   **Adding People:** I need an input for names, which must be trimmed and unique (case-insensitive check).
*   **Error Handling:** If a name is a duplicate or invalid, a clear inline error message (using `data-testid="form-error"`) must be displayed.
*   **Listing People:** All added people should be listed, each with `data-testid="person"`.

**3. Expense Tracking:**
*   **Adding Expenses:**
    *   Description: Required, trimmed, non-empty.
    *   Amount: In CAD, required, greater than 0, at most 2 decimal places. I need to handle parsing this carefully to avoid floating-point issues and ensure accuracy in cents.
    *   Payer: A dropdown (`<select data-testid="expense-payer">`) where the value is the person's name.
    *   Split Between: One or more people. By default, everyone should be selected. This will be a group of checkboxes (`<div data-testid="expense-split">` containing `<input type="checkbox" value="<name>">`).
*   **Equal Split Logic:** This is crucial. For an amount `A` and `n` people sharing, the base share is `floor(A / n)`, and the remainder `A % n` needs to be distributed as +1 cent to the first `rem` people *in the order they were added to the trip*. This ensures the shares sum up precisely to the total amount.
*   **Listing Expenses:** Displayed newest first. Each item needs to show description, amount, payer, and who it was split among.
*   **Deleting Expenses:** Each expense needs a "Remove" button (`data-testid="delete-expense"`).
*   **Expense Error Handling:** Invalid expenses (e.g., missing description, invalid amount) must show an inline error (`data-testid="form-error"`) and importantly, **retain the user's input** for description, amount, payer, and split selections.

**4. Balances and Settling Up:**
*   **Individual Balances:** For each person, I need to show their balance: total paid minus total share. Positive means owed, negative means owes. This must be in cents and use `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`.
*   **Settle Up Algorithm:** The goal is to generate a minimal list of transfers to bring all balances to zero. The key insight is that a greedy approach (matching the largest creditor with the largest debtor, or any creditor with any debtor) will always reduce the number of non-zero balances by at least one per transfer. This guarantees that for `k` people with non-zero balances, at most `k-1` transfers are needed. I need to ensure this algorithm is deterministic, likely by sorting creditors and debtors by amount (descending) and then by trip order (ascending) for tie-breaking. The output transfers need `data-testid="transfer"`, `data-from="<name>"`, `data-to="<name>"`, `data-cents="<positive integer cents>"`.

**5. General Requirements & Design Principles:**
*   **Money Formatting:** Use `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for all monetary displays.
*   **Persistence:** Data (people, expenses) must be saved to `localStorage` (`'even-keel-trip-v1'`) to persist across page reloads. Error handling for `localStorage` is necessary.
*   **Empty States:** Clear and helpful messages should appear when there are no people or no expenses yet.
*   **Responsiveness:** From 360px wide up, no horizontal scrolling.
*   **Accessibility:** Visible labels, keyboard navigation, visible focus states, WCAG AA contrast.
*   **Technology:** Plain HTML, CSS, JS in one file. Google Fonts are the only allowed external resource.

**QA Hooks Verification:** I'll meticulously list and double-check all `data-testid` attributes required: `app`, `person-name`, `add-person`, `person`, `expense-desc`, `expense-amount`, `expense-payer`, `expense-split`, `add-expense`, `expense`, `delete-expense`, `balance`, `transfer`, `form-error`. I must remember that `data-testid="form-error"` should *only* exist in the DOM when an error is actually displayed, to avoid test failures looking for its absence.

**Edge Cases to Handle Carefully:**
*   **Amount Parsing:** This is critical. I'll use `type="text" inputmode="decimal"` for inputs to preserve user input exactly, and then validate and parse using string manipulation to avoid floating-point errors. Regex will be key here (`^\d+(\.\d{1,2})?$` or similar, with careful handling of leading/trailing decimals).
*   **Adding People During Expense Entry:** When a new person is added, they should automatically be checked in the "split between" checkboxes for any *new* expenses. Existing checkbox states should be preserved. When an expense is added successfully, the form should reset but keep the payer, and the "split between" should reset to all people.
*   **Expense Form Availability:** The expense form should be present even with zero people, displaying a clear message that people need to be added first. This ensures the QA hooks for the form are always available.
*   **Balances and Transfers:** Re-emphasizing the deterministic sorting for transfers. The presentation of balances needs to be non-alarming, reflecting the brand principle that owing money is normal.
*   **LocalStorage:** Wrap access in `try...catch`. Also, I'll add an inline "Start New Trip" action with confirmation.
*   **Leftover Cents:** This is the specific algorithm I'll implement for precise distribution.

**Design Direction:**
*   **Brand:** "Steady, honest, quietly confident." Maritime subtlety, refined Canadian craft. Warm paper, crisp lines, generous whitespace, tabular figures.
*   **Color Palette:** Using specific HEX codes provided for `Canvas`, `Surface`, `Harbour` (primary), `Signal` (accent), `Ink`, `Border`, `Positive/Owed`, `Owes` (calmly), and `Error`. I need to ensure WCAG AA contrast, especially for text on colored backgrounds.
*   **Typography:** Pairing `'Fraunces'` for headings with `'DM Sans'` for UI/body text. Using `font-variant-numeric: tabular-nums` for alignment.
*   **Layout:**
    *   **Desktop:** A two-column layout (around 58% left, 42% right), centered, with a header containing branding and trip summary. The right column should be sticky.
    *   **Mobile:** Single-column stack, optimized for touch.
*   **Accessibility Details:** Explicit labels, fieldsets/legends for groups, `role="alert"` for errors, descriptive `aria-label` for delete buttons.

**Settle-up Algorithm Detail:**
My plan is to:
1.  Create arrays of `creditors` and `debtors`, each containing objects with `name`, `cents` (absolute value for debtors), and `order` (their index in the `people` array, for tie-breaking).
2.  Sort both arrays: `creditors` descending by `cents`, tie-breaking `order` ascending. `debtors` descending by `cents`, tie-breaking `order` ascending.
3.  Iteratively match the first creditor with the first debtor.
4.  Calculate the transfer amount as `min(creditor.cents, debtor.cents)`.
5.  Record the transfer.
6.  Update the `cents` for both creditor and debtor.
7.  Remove them from their respective arrays if their `cents` reach zero.
8.  Repeat until either `creditors` or `debtors` is empty. Because the total sum of balances is zero, this process guarantees all balances will eventually be zeroed out using the minimum number of transfers.

**Data Integrity & Security:**
To prevent XSS and handle names/descriptions with special characters correctly, I will strictly use `document.createElement` and set properties like `.textContent` and `.setAttribute()`, rather than interpolating strings into `innerHTML`. This is robust and secure.

With all these points thoroughly considered, I am ready to start constructing the HTML file, weaving together the structure, styling, and JavaScript logic piece by piece, ensuring each requirement and constraint is met.

