**My Thought Process for Building "Even Keel"**

Okay, let's break down how I'm approaching the development of "Even Keel," this trip expense splitter. The core goal is to create a **single, self-contained HTML file** that's not just functional but also elegant, robust, and a joy to use. I've meticulously reviewed all the requirements, and my plan is to ensure every detail is addressed with a user-centric and developer-friendly mindset.

**1. The Foundation: Single HTML File & Core Functionality**

*   **The Deliverable:** The absolute top priority is a **single HTML file**, starting with `<!doctype html>`. No preamble, no postamble, just the pure, unadulterated code. This means all HTML, CSS, and JavaScript will live within this one document.
*   **State Management & Persistence:** To avoid data loss, everything needs to be saved to and loaded from `localStorage`. I'll use a specific key (e.g., `'even-keel-trip-v1'`) to store the application's state, which will be an object containing `people` and `expenses`. Error handling for `localStorage` operations is crucial to gracefully handle potential issues.
*   **Data Integrity:** All user-generated text, especially names and descriptions, will be strictly trimmed to avoid empty inputs and ensure consistency.

**2. Managing People: Adding and Displaying**

*   **Adding People:**
    *   The input for a person's name needs to be clear, and adding them should be an obvious action (likely a submit button on a form).
    *   **Uniqueness Check:** Names must be unique, ignoring case. So, "Ana" and "ana" are the same. I'll use a case-insensitive comparison (`toLowerCase()`) to enforce this.
    *   **Error Handling:** If a name is empty after trimming or already exists, a clear, inline error message will appear directly near the input. This message will be accessible via the `data-testid="form-error"` hook, ensuring it's only present or visible when an error actually occurs.
    *   **Displaying People:** Once added, everyone will be listed clearly, and each person in the list will have a `data-testid="person"` hook.
*   **New Person UX:** When a new person is added, they should automatically be included in the "split between" checkboxes for any *new* expenses, and if they're the first person, they should become the default payer.

**3. Handling Expenses: The Core Logic**

*   **Adding an Expense:** This is where the bulk of the logic lies. The form will need fields for:
    *   **Description:** Required, trimmed.
    *   **Amount (CAD):** Required, must be a positive number, and strictly limited to two decimal places. I'm opting for `type="text" inputmode="decimal"` for maximum control over validation and keyboard input, rather than `type="number"`, which has known browser quirks. My validation will parse the input into integer cents to avoid floating-point inaccuracies. A regex or careful string parsing will ensure only valid formats like "12.50", "5", or ".75" are accepted, and any invalid input will result in an inline error (`data-testid="form-error"`) while preserving the user's typed input.
    *   **Who Paid:** A `<select>` element (`data-testid="expense-payer"`) populated with the names of people on the trip. The currently selected person should persist.
    *   **Who it's Split Between:** A container (`data-testid="expense-split"`) holding checkboxes for each person. Crucially, "everyone" will be selected by default for a new expense. When a new person is added, they should also be checked by default for *subsequent* expenses.
*   **Equal Splitting (with a Twist):** This is a key requirement. Expenses will be split equally in integer cents. If the amount doesn't divide perfectly, the *leftover cents* will be distributed one by one to the selected people *in the order they were added to the trip*. This guarantees that the sum of individual shares always equals the total expense amount. The order of distribution is critical here and must be consistent with the `state.people` array's order.
*   **Displaying Expenses:** Expenses will be listed with the newest first (`data-testid="expense"`). Each entry will clearly show the description, amount, payer, and who it was split between. A "delete" button (`data-testid="delete-expense"`) will be available for each expense.
*   **Error Handling for Expenses:** Similar to adding people, invalid expense entries (e.g., missing description, invalid amount, no one selected for split) will trigger inline `data-testid="form-error"` messages, and crucially, *all user input for that expense will be preserved*.

**4. Balances and Settling Up: The Financial Picture**

*   **Calculating Balances:** For each person, I'll calculate their total paid minus their total share across all expenses.
    *   Positive balances mean they are owed money.
    *   Negative balances mean they owe money.
    *   Each balance will be rendered with `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`.
*   **The "Settle Up" List:** This is the elegant solution. I need to generate a list of transfers (who pays whom and how much) that resolves all non-zero balances. The constraint is to use at most `N - 1` transfers, where `N` is the number of people with a non-zero balance. My plan is to use a standard greedy algorithm:
    1.  Separate people into "debtors" (negative balance) and "creditors" (positive balance).
    2.  Pair the largest debtors with the largest creditors to minimize transfers.
    3.  Each transfer will be recorded with `data-testid="transfer"`, `data-from="<name>"`, `data-to="<name>"`, and `data-cents="<positive integer cents>"`.
    4.  If everyone is already even, a clear, calm message indicating no transfers are needed will be displayed.

**5. Brand, Design, and User Experience**

*   **Personality:** The app should feel steady, honest, and quietly confident. Think of a well-made nautical ledger. The design will reflect this with a calm, tactile, and clear aesthetic.
*   **Color Palette:** I'll be using a specific palette: deep navy (`Harbour`), a warm red-orange (`Signal`) for accents and validation, and warm neutrals that evoke paper or weathered canvas (`Canvas`, `Surface`). Positive balances (owed) will use a calm sea-pine green, while negative balances (owing) will use a slightly deepened Signal red-orange, ensuring WCAG AA contrast for readability without looking alarming.
*   **Typography:** Google Fonts will be used: **Fraunces** for display/headings (giving it character) and **DM Sans** for UI and body text (clean and legible). Tabular numbers (`font-variant-numeric: tabular-nums;`) will be essential for clean alignment of monetary values.
*   **Layout:**
    *   **Desktop:** A clean, asymmetric two-column layout. The left column will house the input forms (people, expenses) and the expense log. The right column, sticky on desktop, will display the balances and the settle-up transfers.
    *   **Mobile:** A single-column stack, ensuring generous touch targets and absolutely no horizontal scrolling, even at 360px wide. `overflow-wrap: anywhere;` will be used for text.
*   **Accessibility:** This is non-negotiable. Visible labels for all inputs, keyboard navigability, visible focus indicators (using the `Signal` color), and WCAG AA contrast ratios throughout.
*   **Empty States:** Useful and guiding messages will be shown when there are no people or no expenses yet.
*   **Money Formatting:** `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` will be used for all monetary displays.

**6. QA Hooks and Robustness**

*   **Comprehensive Testing Hooks:** I've carefully noted all required `data-testid` attributes and their specific usage. This is crucial for automated testing.
*   **`data-testid="form-error"` Nuance:** I've paid special attention to the requirement that `data-testid="form-error"` should *only* be present or visible when an inline validation message is actually shown. This means dynamically adding/removing the attribute and managing its visibility or content. Placing it within an `aria-live="polite"` container is the best approach for both screen readers and automated tests.
*   **HTML Escaping:** I'll be using DOM manipulation methods (`createElement`, `textContent`) to build the interface. This inherently prevents XSS vulnerabilities and ensures that user input, even if it contains special HTML characters, is displayed safely without breaking the page structure.
*   **Form Submission:** Using `<form novalidate>` will ensure that my custom validation logic runs instead of browser defaults, and standard form submission (e.g., pressing Enter) will trigger the validation and submission flow.

This detailed breakdown covers the technical implementation, design considerations, and user experience aspects, ensuring "Even Keel" will be a well-crafted, reliable, and user-friendly application.

