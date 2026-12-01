**My Thought Process for Building the Even Keel Trip Expense Splitter**

Alright, let's get this right. The goal is a single, self-contained HTML file for the **Even Keel** trip expense splitter web app. My primary directive is to ensure absolute adherence to every requirement, leaving no room for bugs or gaps. I need to process each detail methodically, as if I were meticulously crafting a fine ledger.

First, the **Output Format** is non-negotiable: one complete HTML file, starting precisely at `<!doctype html>` and *nothing* else before or after. This is about precision.

Next, the **Core Functional Requirements**. This is where the devil truly resides, and I need to be exceptionally thorough.

Regarding **People**:
*   Adding a person is straightforward: name trimmed, cannot be empty, and must be unique (case-insensitive).
*   For validation feedback, any error message must appear inline, flagged by `data-testid="form-error"`. I've pondered the best practice here: dynamically rendering the error message element, or toggling its `hidden` attribute. The most robust approach, especially for automated tests, is to manage the error message within a `role="alert" aria-live="polite"` container. This ensures screen readers are notified immediately and tests can reliably query for the `[data-testid="form-error"]` element *only when it's actually shown*. This keeps the DOM clean when there are no errors.
*   Listing people requires `data-testid="person"` for each. Crucially, the order they are added must be preserved. This order is critical for the leftover cents distribution later.

For **Expenses**:
*   Each expense needs a description (trimmed, not empty) and an amount in Canadian dollars. The amount must be greater than zero and have at most two decimal places.
*   **Amount Validation and Parsing**: This is a critical area. I need to avoid floating-point errors. Instead of `parseFloat` and multiplication, I'll parse the amount directly into integer cents from the string. This involves careful regex to handle cases like `"10"`, `"10.5"`, `".50"`, `"0.05"`, while rejecting invalid formats like `"abc"`, `"-5"`, `"12.345"`, `"0"`, or `"12."`. Using `type="text" inputmode="decimal"` for the input is better than `type="number"` because it allows tests to input invalid values (like `"abc"`) without the browser immediately interfering, ensuring my custom JavaScript validation and `data-testid="form-error"` firing are thoroughly tested. `novalidate` on the form will prevent browser popups.
*   **Payer**: A `<select data-testid="expense-payer">` where options are person names.
*   **Split Between**: A container `data-testid="expense-split"` holding one checkbox per person. Everyone should be selected by default initially, but the user can uncheck them. Importantly, when a *new* person is added while the expense form is being filled, that new person should default to checked, while preserving the user's existing selections for previously listed people. After submitting an expense, the form resets, and all split checkboxes should again default to checked. If validation fails, all user input and selections *must* be preserved.
*   If there are no people on the trip, the expense form needs to handle this gracefully, perhaps showing an informative note and displaying a specific validation error if someone tries to submit an expense.

The **Exact Cents Splitting Rule** is mathematically precise:
*   Work in integer cents.
*   Divide the amount equally.
*   Any leftover cents are distributed one by one to the selected people in the exact order they were added to the trip. This guarantees shares always sum up precisely to the expense amount. I've traced this mathematically and it holds true.

**Listing and Removing Expenses**:
*   Expenses listed newest first.
*   Each expense needs `data-testid="expense"`.
*   Each expense must have a `data-testid="delete-expense"` button.
*   The "Split between" display should clearly list the names involved, for both user clarity and testability.

**Balances and Settling Up**:
*   Balances are calculated as `total paid - total share`. Positive means owed, negative means owes.
*   Each balance needs `data-testid="balance"` with `data-person` and `data-cents` attributes. `data-cents` will be a signed integer string (e.g., `"2000"`, `"-1000"`, `"0"`). Crucially, the sum of all balances must *always* be zero.
*   The "Settle up" list must show transfers to zero out all balances, using at most `k - 1` transfers where `k` is the number of people with non-zero balances. The algorithm for this needs to be efficient and deterministic, prioritizing exact matches first, then using a greedy approach on sorted debtors and creditors. Each transfer needs `data-testid="transfer"` with `data-from`, `data-to`, and `data-cents` (positive integer string).

**Money Formatting**:
*   Canadian dollars formatting is required using `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`. This applies everywhere: amounts, balances, transfers. I'll be mindful of showing positive balances with a `+` sign or using clear "Owed"/ "Owes" labels, especially given the "Even Keel" brand. "$0.00" and "Even" will be the standard for zero balance.

**Persistence (`localStorage`)**:
*   The entire app state (`people` and `expenses`) must be saved and loaded from `localStorage` using a specific key. This requires robust `try...catch` blocks for loading and saving, and schema validation on load to handle potential data corruption. The `expenses` array will store data in a consistent order (newest first via `unshift`) for deterministic rendering.

**QA Hooks**:
*   I've meticulously reviewed every required `data-testid`: `app`, `person-name`, `add-person`, `person`, `expense-desc`, `expense-amount`, `expense-payer`, `expense-split`, `add-expense`, `expense`, `delete-expense`, `balance`, `transfer`, `form-error`.
*   Specific attention has been paid to potential issues like duplicate `data-testid`s, handling of special characters in names (using `document.createElement` and `textContent` to prevent XSS), and ensuring `data-testid="form-error"` is only present when an error is visible. The design aims to have at most one active `[data-testid="form-error"]` at any time by clearing errors from other forms.
*   I've also considered input trimming, case-insensitive name uniqueness, focus management, keyboard navigation, and semantic HTML for accessibility.

Beyond the functional requirements, the **Brand, Visual & Interaction Design** for **Even Keel** is crucial.
*   **Vibe**: A well-crafted maritime logbook/linen ledger – steady, honest, quietly confident.
*   **Colours**: Anchored by Harbour `#1F3A4D` and Signal `#C2462B`. A full palette (`--canvas`, `--paper`, `--ink`, `--rule`, etc.) is defined, with all colour combinations rigorously checked for WCAG AA contrast ratios (>= 4.5:1 for normal text, >= 3:1 for UI components). The "Owed" status will use a calm coastal teal (`--kelp`), while "Owes" will use a subtle warm terracotta/amber.
*   **Typography**: A pairing of **Fraunces** for headings/brand and **IBM Plex Sans** (with `tabular-nums`) for UI and currency figures, sourced from Google Fonts.
*   **Layout**:
    *   Desktop: Asymmetric two-column layout with the main ledger (People, Add Expense, Expenses) on the left and the settlement picture (Settle Up, Balances) on the right. The right column will be sticky.
    *   Mobile: Single-column stack, ordered logically for flow: People, Add Expense, Expenses, Settle Up, Balances. Responsive design needs to ensure zero horizontal overflow on any screen size, especially on narrow mobile views. Padding and gap sizes are meticulously considered.
*   **Interactive Elements**: Forms will have clear labels, adequate touch target sizes (min-height 44px), and crisp focus-visible states. Custom-styled checkboxes will use real `<input type="checkbox">` elements for maximum accessibility.
*   **Voice**: Plain, calm, and specific. Copy will be carefully written for clarity and reassurance, avoiding jargon.
*   **Visual Metaphor**: A subtle horizontal "keel bar" in the Balances section to visually represent the trip's equilibrium, reinforcing the "Even Keel" name.
*   **Micro-interactions**: Gentle CSS transitions for UI elements, respecting `prefers-reduced-motion`.

**JavaScript Architecture**:
*   The script will be an Immediately Invoked Function Expression (IIFE) for scope.
*   It will be broken down into modules/sections for **Formatters**, **State Management** (including persistence logic), a pure **Calculation Engine** (`computeShares`, `computeBalances`, `computeTransfers`), **Error Handling**, and **Rendering** functions.
*   Event handlers will be attached carefully to manage user interactions.
*   All calculations will operate on integer cents to prevent floating-point errors.
*   Functions like `parseAmountToCents` and `computeTransfers` are designed to be pure, making them easier to test and reason about.

**Edge Cases**:
*   Long names/descriptions will be handled with `overflow-wrap: anywhere` and `min-width: 0`.
*   Duplicate person names (case-insensitive) will be rejected with specific feedback.
*   Every validation scenario for expenses (empty fields, invalid amounts, no payer, no split recipients) has been mapped out with precise error messages and focus management.
*   The exact state of the expense form (input values, checkbox states) must be preserved on validation failure.
*   Adding a new person mid-form will correctly update split checkboxes (new default checked, existing preserved).
*   Empty states for lists and sections will be clear and informative.
*   The "Clear trip" functionality will be a subtle, inline confirmation, not an intrusive browser `alert`.
*   Accessibility is paramount: proper labels, ARIA attributes, keyboard navigation, and colour contrast are integral.

By following this detailed breakdown, considering each requirement, testing edge cases mentally, and focusing on both functionality and user experience with a strong brand identity, I am confident in constructing the complete, self-contained HTML file as specified. Now, to build it.

