**My Development Process for "Even Keel"**

Alright, so the core task is to build "Even Keel," a trip expense splitter, entirely within a single, self-contained HTML file. My first step is always to meticulously go through all the requirements to ensure I don't overlook anything crucial.

**Functional Requirements: The Nuts and Bolts**

1.  **People Management:**
    *   I need to allow users to add people to the trip. The input for names will be trimmed, and empty names are a no-go. Uniqueness is key, but I'll ignore case when checking for duplicates – so "ana" and "Ana" are the same person.
    *   When a name *isn't* unique or is empty, a clear, inline error message (`data-testid="form-error"`) needs to pop up right there.
    *   A list of all trip participants must be displayed, with each person identifiable (`data-testid="person"`).

2.  **Expense Tracking:**
    *   Adding an expense requires a description (mandatory), a Canadian dollar amount (mandatory, strictly greater than 0, and capped at two decimal places), who paid (a single person), and who it's split between (one or more people, with everyone selected by default).
    *   The tricky part is the "equal split in integer cents." If the amount doesn't divide perfectly, the leftover cents will be distributed one by one to the selected individuals *in the order they were added to the trip*. This guarantees the shares always sum up precisely to the total expense amount.
    *   I'll display expenses with the newest ones first. Each expense entry (`data-testid="expense"`) will show its description, amount, payer, and who it was split amongst.
    *   Each expense needs a "delete" button (`data-testid="delete-expense"`) for easy removal.
    *   If an expense fails validation (e.g., invalid amount, missing description), a clear inline error message (`data-testid="form-error"`) will appear, and crucially, whatever the user has already typed for that expense will be preserved so they don't lose their work.

3.  **Balances and Settling Up:**
    *   I'll calculate and display each person's balance: total they paid minus their total share. A positive balance means they are owed money, and a negative balance means they owe money. These will be marked with `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`.
    *   The app will then generate a "Settle up" list. This list shows a series of transfers (who pays whom, and how much) that will bring all balances to zero. The goal is to minimize transfers, ideally using at most `k-1` transfers where `k` is the number of people with a non-zero balance.
    *   Each transfer will be clearly marked (`data-testid="transfer"`, `data-from="<name>"`, `data-to="<name>"`, `data-cents="<positive integer cents>"`).
    *   The algorithm for settling up will be a greedy approach: I'll match the biggest debtors with the biggest creditors. This ensures that at least one person's balance is resolved to zero with each transfer, and the final transfer resolves two. Sorting debtors (most negative) and creditors (most positive) and matching them greedily is the most efficient way to achieve this `k-1` transfer goal.

4.  **General Project Requirements:**
    *   All monetary values will be formatted as Canadian dollars using `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`.
    *   To ensure persistence, all trip data will be saved to `localStorage`, so a page reload won't wipe the slate clean.
    *   I need to consider useful empty states for when there are no people or expenses yet.
    *   The UI must be responsive, working seamlessly from 360px wide all the way up to desktop sizes without any horizontal scrolling.
    *   Accessibility is paramount: every input needs a visible label, keyboard navigation must be smooth, focus indication should always be clear, and WCAG AA contrast ratios must be met.
    *   The entire project will be a single HTML file, containing all the HTML, CSS, and JavaScript. The only external resources I'll allow are Google Fonts stylesheets.

**QA Hooks and Element Identification:**

I've noted down all the `data-testid` attributes needed for automated testing, covering the main app container, input fields for people and expenses, buttons, lists, balance indicators, and transfer details. A crucial point for validation messages (`data-testid="form-error"`) is that they should *only* exist in the DOM when an error is actively displayed. This prevents test flakiness.

**Brand and Design: "Even Keel" Persona**

The brand personality is meant to be steady, honest, and quietly confident – a trustworthy tool. The maritime name ("Even Keel," "Harbour," "Signal") suggests a subtle, architectural, ledger-like clarity.

*   **Color Palette:**
    *   Primary: `#1F3A4D` (deep navy, "Harbour") for headers, buttons, and structure.
    *   Accent: `#C2462B` (warm red-orange, "Signal") for key actions or error states.
    *   Background: `#F6F5F1` (warm off-white, "Canvas").
    *   Surface: `#FFFFFF` (white, "Surface").
    *   Text: High contrast `#1A2B36` (deep charcoal, "Text Primary") and a readable `#4E606D` (muted slate, "Text Secondary").
    *   Positive balances ("Owed"): A calm `#1E6B52` (deep green, "Seafoam/Pine").
    *   Negative balances ("Owes"): I'm deliberately avoiding bright red. Instead, I'll use the primary navy (`#1F3A4D`) or a warm neutral tone, emphasizing that owing money is normal. Clear typography will differentiate "is owed" (green) from "owes" (neutral/navy). The "Signal" red will be reserved for explicit validation errors and accent marks.

*   **Typography:**
    *   Headings and branding: `Fraunces` (or similar warm serif) for character.
    *   UI text and numbers: `DM Sans` for crispness, with `font-variant-numeric: tabular-nums` for consistent number alignment.

*   **Layout:**
    *   A clean header with the "Even Keel" wordmark, a subtle horizontal balance line motif, and a summary of total spent and participant count.
    *   On desktop (`>= 860px`), a two-column layout: left for People and Add Expense form, right for Balances/Settle Up and the Expenses ledger.
    *   On mobile (`360px`+), it stacks vertically: People, Add Expense, Balances/Settle Up, then Expenses.
    *   The expense form needs to be easily accessible. Even if there are no people yet, the form elements will remain in the DOM, but a clear message will prompt the user to add people first. This ensures testability and a consistent user experience.

**Edge Case Considerations:**

1.  **Amount Parsing:** I'll use `inputmode="decimal"` for better mobile input handling. For validation and calculation, I'll strictly parse the input string. To avoid floating-point issues, I'll convert amounts directly into integer cents. A regex like `/^\d+(\.\d{1,2})?$/` (with potential variations for leading dots) will be used after trimming. Conversion to cents will involve splitting on the decimal, padding the fraction, and performing integer arithmetic: `const cents = parseInt(whole || '0', 10) * 100 + parseInt(frac.padEnd(2, '0'), 10);`. This guarantees precision.
2.  **Cent Splitting Logic:** When an expense is split, I'll iterate through the `state.people` array to get the correct order for distributing remainder cents. The formula `base = Math.floor(expense.cents / orderedSplit.length)` and `remainder = expense.cents % orderedSplit.length` will be used, with the `i < remainder ? 1 : 0` logic to distribute the leftovers.
3.  **Balance Calculation:** This is straightforward: sum of payments for each person minus the sum of their shares. All calculations will be in integer cents.
4.  **Settle Up Algorithm:** As detailed above, sorting debtors and creditors and using a greedy matching loop is the plan. The total number of transfers will be at most `k-1`.
5.  **Default Split Selection & Form State:** New people added to the trip will automatically be checked in the expense split. When an expense is added successfully, the description and amount will reset, but the payer and split selections will retain their previous valid state. Crucially, when an expense *fails* validation, all previously entered data (description, amount, payer, split selections) will be preserved.
6.  **HTML Escaping:** All user-generated content (names, descriptions) will be rendered using `textContent` or DOM APIs to prevent XSS and correctly handle special characters.
7.  **Inline Validation Messages:** These will be dynamic. When an error occurs, a `<p>` element with the `data-testid="form-error"` attribute will be appended to the relevant error container. When the error is cleared, this element will be removed from the DOM, ensuring that queries for `[data-testid="form-error"]` only return elements that are actually visible.

With all these points meticulously planned, I'm ready to translate this into a single HTML file.

