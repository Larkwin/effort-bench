**Crafting Even Keel: A Detailed Thought Process**

My primary objective is to design and implement a clean, well-structured, and self-contained HTML file for the "Even Keel" application, meticulously adhering to all functional and QA requirements.

**1. Functional Requirements & QA Hooks Review:**

*   **People Management:**
    *   I need to implement functionality to add people by name. The input field will have `data-testid="person-name"` and the add button `data-testid="add-person"`.
    *   Person names must be trimmed, non-empty, and unique, ignoring case.
    *   When a person is rejected (e.g., duplicate name), a clear inline error message should be displayed using `data-testid="form-error"`. This element should only be present or visible when an error actually occurs.
    *   A list of all people added to the trip will be displayed, with each person identifiable by `data-testid="person"`.

*   **Expense Management:**
    *   Each expense requires a description (required) (`data-testid="expense-desc"`) and an amount in CAD (required, greater than 0, max 2 decimal places) (`data-testid="expense-amount"`).
    *   I'll need a `<select>` element (`data-testid="expense-payer"`) to specify who paid, with options representing person names.
    *   A mechanism (`data-testid="expense-split"`) will be required to select who the expense is split between. This will comprise checkboxes, one for each person, with `value` set to their name. All should be selected by default.
    *   An "Add Expense" button (`data-testid="add-expense"`) will trigger the expense addition.
    *   The expense splitting logic needs to be robust: equally divided in integer cents, with any leftover cents distributed one by one to selected people in the order they were added to the trip.
    *   Expenses will be listed, with the newest appearing first (`data-testid="expense"`). Each listed expense must display its description, amount, payer, split participants, and a remove button (`data-testid="delete-expense"`).
    *   Invalid expense entries will be rejected with a clear inline error (`data-testid="form-error"`), and the user's input (description, amount, etc.) should be preserved.

*   **Balances and Settling Up:**
    *   Each person's balance needs to be calculated (total paid minus total share). Positive balances indicate money owed to the person, and negative balances mean they owe money.
    *   Balances will be marked with `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`.
    *   The "settle up" feature will generate a list of transfers (`data-testid="transfer"`) with `data-from`, `data-to`, and `data-cents` attributes. The goal is to zero out all balances using a maximum of `k-1` transfers, where `k` is the number of people with non-zero balances. A greedy matching approach for debtors and creditors is specified.

*   **General Requirements:**
    *   All monetary values will be formatted as CAD using `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`.
    *   Application state must be persisted using `localStorage`.
    *   The application should provide helpful empty states for when there are no people or no expenses.
    *   The UI must be responsive, scaling from `360px` wide to desktop resolution without horizontal scrolling, and accessible (visible labels, keyboard navigation, visible focus, WCAG AA contrast).
    *   The entire application must be contained within a single HTML file, using plain HTML, CSS, and JavaScript. Google Fonts are permitted.
    *   The main application container will have `data-testid="app"`.
    *   The final output must be *only* the HTML document, starting with `<!doctype html>`.

**2. Refining Specific Logic and QA Details:**

*   **`form-error` Hook Implementation:** I'll ensure that the `data-testid="form-error"` element is dynamically rendered or made visible *only* when a validation error occurs. The best approach is to clear the error message container and remove the `data-testid` when there's no error, or to conditionally render the element. This guarantees that `querySelector('[data-testid="form-error"]')` will only find an element when an error is actually displayed.

*   **Amount Validation:**
    *   The validation for expense amounts needs to be precise: required, strictly greater than 0, and at most two decimal places.
    *   A regular expression like `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/` will be used to validate the input string after trimming.
    *   Crucially, I'll implement a `parseCents(raw)` helper function that converts the input string to integer cents. This bypasses floating-point inaccuracies (e.g., `19.99 * 100` shouldn't be `1998.999...`). This function will handle cases like `.50` and ensure the resulting integer cents are safe and strictly positive.

*   **Expense Split Calculation Logic:**
    *   When splitting an expense, I'll first filter and order the `state.people` array based on the `expense.splitBetween` participants and the original order of people in `state.people`.
    *   The base share per person will be calculated using integer division (`Math.floor(expense.amountCents / n)`), and the remainder (`expense.amountCents % n`) will be distributed one cent at a time to the first `rem` people in the ordered split list.
    *   Finally, the payer's balance will be incremented by the full `expense.amountCents`. The sum of all balance changes must be zero.

*   **Settle-Up Algorithm Optimization:**
    *   I'll separate people into `debtors` (negative balance) and `creditors` (positive balance), storing their names and absolute amounts.
    *   Sorting both lists by amount in descending order will help create more intuitive, larger transfers.
    *   The core loop will iterate, matching the largest debtor with the largest creditor, transferring the minimum of their outstanding amounts. Each iteration will reduce at least one person's balance to zero, guaranteeing the `k-1` transfer limit for `k` participants with non-zero balances.

*   **Dynamic UI Updates:**
    *   When a new person is added:
        *   The "payer" select box in the expense form must be updated to include the new person.
        *   The split checkboxes must also be updated, with the new person checked by default.
    *   After a successful expense addition:
        *   The description and amount fields will be cleared.
        *   The payer selection can be kept or reset to the first person.
        *   All split checkboxes will reset to their default checked state.
        *   Any active expense form error message must be cleared.
    *   When an expense is invalid:
        *   The input fields will retain their previous values, and the `data-testid="form-error"` will be displayed.

**3. Visual Design and Aesthetics (The "Even Keel" Vibe):**

*   **Color Palette:**
    *   **Primary:** A deep navy (`#1F3A4D` - Harbour) for headings and interactive elements, and a warm red-orange (`#C2462B` - Signal) for primary actions and active states.
    *   **Background/Surfaces:** A warm, off-white (`#F6F4EF` - Warm paper/canvas) for the main background, with cards on a white (`#FFFFFF`) surface with a subtle warm border (`#E2DDD3`). A slightly tinted secondary surface (`#EFECE4`) for visual separation.
    *   **Typography:** High-contrast dark ink (`#1A252E`) for readability. Muted ink (`#52606B`) for less critical text.
    *   **Balances:** Positive balances (money owed *to* the user) will use a calm, deep sea-pine green (`#1E6B52`), while negative balances (money owed *by* the user) will use the primary navy (`#1F3A4D`) or a calm slate-rust (`#9E3A24`). This avoids making "owing money" feel like an error state. The distinct crimson (`#A62C1E`) will be reserved *only* for critical form validation errors.

*   **Typography (Google Fonts):**
    *   Headings/Display: `Fraunces` for an editorial, trustworthy serif feel.
    *   Body/UI: `Plus Jakarta Sans` for clean, legible sans-serif text.
    *   Numbers: Enable `tabular-nums` for perfectly aligned financial figures.

*   **Layout & Responsiveness:**
    *   A compact header featuring the "Even Keel" wordmark (perhaps with a subtle nautical motif) and a summary bar showing trip totals, person count, and expense count.
    *   Desktop: A two-column layout (`max-width: 1040px`), with people and the expense form on the left, and balances/settle-up and the expense ledger on the right.
    *   Mobile: Stacks into a single column, adapting gracefully down to `360px` without overflow.

**4. Accessibility and Final Touches:**

*   **Labels:** Ensure all form controls have explicitly associated, visible `<label>` elements.
*   **Focus Indicators:** Implement distinct `2px solid #C2462B` focus styles with `outline-offset: 2px` for `:focus-visible`.
*   **Keyboard Navigation:** Verify full keyboard navigability across all interactive elements.
*   **Input Types:** For the expense amount input, I'll use `type="text"` with `inputmode="decimal"` and `novalidate` on the form. This allows for flexible user input (which my custom validation will handle) while ensuring my `data-testid="form-error"` consistently triggers for both users and automated tests, rather than relying on potentially inconsistent browser-native validation messages.

With all these considerations in mind, I'm ready to construct the complete, self-contained HTML document.

