**My Thought Process for Building "Even Keel"**

Alright, let's map out how I'm going to construct this single-file HTML application, "Even Keel," for managing trip expenses. The core directive is clear: one self-contained HTML file, and that's it. No preamble, no postamble, just the complete document from `<!doctype html>`.

First, I'm going to meticulously review all the requirements, breaking them down into functional components and considering the technical implementation details.

**Core Functionality Breakdown:**

*   **People Management:**
    *   I need a way to add people by name. Names will be trimmed, can't be empty, and must be unique (case-insensitive, so "ana" and "Ana" are the same).
    *   Crucially, when a name is *rejected* (e.g., empty or duplicate), I must display a clear, inline error message using `data-testid="form-error"`.
    *   The application needs to present a list of all added people, each clearly marked with `data-testid="person"`.

*   **Expense Tracking:**
    *   Adding an expense involves several fields:
        *   A **description** (required, trimmed).
        *   An **amount in Canadian dollars** (required, must be a positive value, and strictly limited to at most two decimal places).
        *   **Who paid**: This will be a dropdown (`<select data-testid="expense-payer">`) where each person is an option (`<option value="name">`).
        *   **Who it's split between**: This will be a set of checkboxes (`<div data-testid="expense-split">` containing `<input type="checkbox" value="name">`) for each person. By default, everyone will be selected.
    *   The expense splitting logic is critical:
        *   It needs to be an **equal split in integer cents**.
        *   Any **remainder cents** (the "leftovers") will be distributed one by one to the selected people, in the order they were added to the trip. This ensures the shares sum up *exactly* to the total amount.
    *   Expenses will be listed, with the **newest ones appearing first** (`data-testid="expense"`). Each listed expense must show its description, amount, payer, and the people it was split between.
    *   There must be a clear way to **remove** an individual expense using a `data-testid="delete-expense"` button.
    *   If an expense entry is invalid (e.g., missing description, invalid amount), I need to show a clear inline error message (`data-testid="form-error"`) and, importantly, **preserve the user's input** so they don't have to re-type everything.

*   **Balances and Settling Up:**
    *   I need to calculate and display each person's **balance**: their total paid minus their total share of all expenses. A positive balance means they are owed money, and a negative balance means they owe money.
    *   These balances will be marked with `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`.
    *   The most complex part here is the "Settle up" feature. It needs to generate a list of **transfers** (who pays whom, and how much) that will bring all balances to zero. The key constraint is to use **at most `k - 1` transfers**, where `k` is the number of people with non-zero balances. This ensures efficiency and a minimal number of transactions.
    *   Each transfer will be identified with `data-testid="transfer"`, `data-from="<name>"`, `data-to="<name>"`, and `data-cents="<positive integer cents>"`.

**General Application Requirements:**

*   **Output Format:** As mentioned, a single, complete HTML file, starting with `<!doctype html>`.
*   **Monetary Formatting:** All currency display will use `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for consistency and professional presentation.
*   **Persistence:** All trip data (people, expenses) must be saved to `localStorage` so that reloading the page preserves the state.
*   **User Experience (UX):**
    *   Meaningful **empty states** are required for when there are no people or no expenses yet.
    *   The application must be **responsive**, working well from a narrow mobile width (360px) up to desktop sizes without horizontal scrolling.
    *   **Accessibility** is paramount: visible labels, keyboard navigability, clear focus indicators, and WCAG AA contrast ratios throughout.
*   **Implementation:** Plain HTML, CSS, and JavaScript in a single file. Google Fonts are permitted.

**Branding and Design Direction ("Even Keel"):**

*   **Color Palette:** A refined palette:
    *   `#1F3A4D` (Harbour - deep navy) for primary elements.
    *   `#C2462B` (Signal - warm red-orange) for accents and *actual* form validation errors. Critically, negative balances (owing money) should *not* use alarming colors; I'll use calmer, neutral tones for those.
    *   `#F7F5F0` (Warm paper/canvas) for the main background.
    *   `#FFFFFF` (Crisp warm white) for surfaces, with subtle `#E5E0D8` borders.
    *   `#1A252E` (Deep slate) for body text, and `#52606B` for secondary text.
    *   Positive balances (being owed) will use a calm `#2A6B53` (sea-pine/sage).
    *   Owing balances will use a neutral `#1F3A4D` (Harbour) or `#3D4F5F` (warm slate) to feel entirely normal.
*   **Typography:** A sophisticated pairing:
    *   `Fraunces` (Google Font) for the wordmark and section headings, providing a warm, steady feel.
    *   `Plus Jakarta Sans` (Google Font) for UI elements and forms, ensuring legibility and good `tabular-nums` support for currency alignment.
*   **Layout:**
    *   A clean header featuring the "Even Keel" wordmark (with a subtle geometric mark), a summary of the trip, and a "Reset trip" action.
    *   On larger screens (`>= 860px`), a two-column layout: left for People and Add Expense, right for Balances/Settle Up and the Expense Log.
    *   On smaller screens (`360px`–`859px`), a single, stacked column: People -> Add Expense -> Balances & Settle Up -> Expenses.
    *   The layout must strictly avoid horizontal overflow at 360px.

**Edge Cases and Logic Details (Deep Dive):**

1.  **Amount Parsing:**
    *   The `expense-amount` input will be `type="text"` with `inputmode="decimal"` to allow for better user input and control over invalid characters (unlike `type="number"` which can be finicky).
    *   I'll trim whitespace. The regex for validation will be `^(\d+(\.\d{1,2})?|\.\d{1,2})$` to allow formats like `12`, `12.5`, `12.50`, `.50`, `0.50`.
    *   To convert to integer cents precisely, I'll split the string by `.` and use `parseInt` with careful padding for the cents part to avoid floating-point issues. The amount must be greater than 0.
2.  **Splitting Cents Remainder:**
    *   When calculating shares, I'll use `Math.floor(amountCents / n)` for the base share and `amountCents % n` for the remainder.
    *   The remainder will be distributed to the first `rem` people in the `selectedPeople` array (ordered by their initial addition to the trip).
3.  **Balance Calculation:**
    *   Balances will be initialized to 0 for all people.
    *   For each expense, the payer's balance increases by the amount, and each person in the split has their balance decreased by their share. The total sum of balances will always remain zero.
4.  **Settle Up Algorithm:**
    *   I'll segregate people into `debtors` (negative balance) and `creditors` (positive balance).
    *   Both groups will be sorted by the absolute amount in descending order to facilitate a greedy approach.
    *   I'll iterate, matching the largest debtor with the largest creditor, calculating the minimum of their amounts for the transfer.
    *   Amounts will be reduced from both parties, and the pointers advanced as balances reach zero. This method guarantees the `k-1` transfer limit.
5.  **Checkbox State for New People:**
    *   When a new person is added, they'll be automatically checked in the expense split section by default, but this must not disrupt existing selections on an expense form. A fresh expense form will have everyone checked.
6.  **Payer `<select>`:**
    *   This dropdown will dynamically populate with all current people. It should preserve the current selection if one exists, or default to the first person if none is selected.
7.  **HTML Escaping:**
    *   All user-generated content (names, descriptions) inserted into the DOM will be properly escaped (using `textContent` or DOM manipulation methods) to prevent XSS vulnerabilities and ensure correct rendering of special characters.

With this structured understanding, I'm ready to start coding the actual HTML, CSS, and JavaScript for "Even Keel."

