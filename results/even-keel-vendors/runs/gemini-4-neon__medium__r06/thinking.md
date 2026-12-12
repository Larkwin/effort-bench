**Building "Even Keel": A Thought Process for a Refined Expense Splitter**

Here's how I'm approaching the creation of "Even Keel," a self-contained HTML trip expense splitter, ensuring it meets all requirements with a focus on clean design, accessibility, and robust functionality.

My primary goal is to deliver a single, pristine HTML file, starting with `<!doctype html>`, containing all the necessary HTML, CSS, and JavaScript. No extraneous explanations before or after – just the code.

**Core Functionality & User Flow:**

*   **People Management:** I need to allow users to add people to the trip. Names will be trimmed, cannot be empty, and must be unique, ignoring case. When a name is rejected (e.g., duplicate or empty), I'll display a clear, inline error message using `data-testid="form-error"`. A list of all participants, each marked with `data-testid="person"`, will be visible.
*   **Expense Logging:** The expense form requires a description (required, `data-testid="expense-desc"`) and an amount in Canadian dollars (required, positive, max two decimal places, `data-testid="expense-amount"`). I'll use `type="text"` and `inputmode="decimal"` for the amount input to give me full control over validation, preventing native browser validation from interfering with my `data-testid="form-error"` strategy.
    *   **Amount Validation:** I'm meticulously defining the validation steps: trimming input, checking for emptiness, ensuring a valid number format (`/^-?\d*\.?\d+$/`), verifying it's greater than zero, and checking for at most two decimal places.
    *   **Conversion to Cents:** Crucially, I'll convert all amounts to integer cents *before* any calculations to avoid floating-point inaccuracies. This will involve splitting on the decimal, padding the fractional part, and calculating `whole * 100 + fractional`.
    *   **Payer and Split:** The expense must specify who paid (a `<select>` element with `data-testid="expense-payer"`, where option values are person names) and who it's split between. The split selection will use checkboxes (`data-testid="expense-split"`), with each person having an input whose `value` is their name. By default, everyone will be selected.
    *   **Equal Splitting and Leftovers:** Expenses will be split equally among the selected individuals. Any leftover cents will be distributed one by one to the selected people in the order they were added to the trip, ensuring the total shares always equal the expense amount. This distribution logic is key to precise settlement.
    *   **Expense Listing:** All logged expenses will be displayed newest first (`data-testid="expense"`), showing description, amount, payer, and the split participants. Each expense will have a clear way to be removed (`data-testid="delete-expense"`).
    *   **Expense Form Errors:** Any invalid expense submission will result in an inline error message (`data-testid="form-error"`), and the user's typed input will be preserved.
*   **Balances and Settlement:**
    *   **Balance Calculation:** I'll calculate each person's net balance: total paid minus their total share of all expenses. Positive balances mean they are owed money; negative balances mean they owe money.
    *   **Balance Display:** Each balance will be represented by an element with `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`.
    *   **Settle Up Algorithm:** The "Settle up" feature is critical. I'll implement a greedy algorithm that matches the largest debtors with the largest creditors to minimize the number of transfers. The goal is to achieve zero balance for everyone using at most *N-1* transfers, where *N* is the number of people with non-zero balances. Each transfer will be clearly marked with `data-testid="transfer"`, `data-from="<name>"`, `data-to="<name>"`, and `data-cents="<positive integer cents>"`.

**General and Technical Considerations:**

*   **Self-Contained HTML:** The entire application will reside within a single HTML file.
*   **Money Formatting:** I'll use `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for all monetary displays, ensuring proper Canadian dollar formatting.
*   **Persistence:** `localStorage` will be used to save all trip data (people and expenses) so that the state persists across page reloads. I'll include error handling for `localStorage` operations and a discreet "Reset trip" option with a confirmation.
*   **User Experience:**
    *   **Empty States:** The UI will provide helpful messages and guidance when there are no people or expenses yet.
    *   **Responsiveness:** The layout will be designed to be responsive from 360px wide up to desktop, avoiding horizontal scrolling entirely.
    *   **Accessibility:** This is a high priority. Every input will have a visible label, keyboard navigation will be seamless, focus indicators will be clear, and WCAG AA contrast ratios will be met.
*   **Plain HTML, CSS, JS:** No frameworks or external scripts, except potentially Google Fonts for typography.
*   **Security:** I will strictly use DOM APIs like `textContent` and `dataset` to prevent any XSS vulnerabilities from user-generated names or descriptions.
*   **Data Structure for Persistence:** I'll store data as an object like `{ people: string[], expenses: Array<{ id: string, desc: string, cents: number, payer: string, splitBetween: string[], createdAt: number }> }`.
*   **Expense Order:** Expenses will be listed with the newest first.

**Design and Branding: "Even Keel" Aesthetic**

I envision "Even Keel" as having a personality that is steady, honest, and quietly confident. The design will subtly nod to maritime themes without being cliché.

*   **Color Palette:**
    *   Canvas: `#F6F4EF` (warm off-white)
    *   Surfaces: `#FFFFFF` with a `#E2DDD3` border
    *   Primary Ink: `#18242C` (deep slate)
    *   Secondary Ink: `#4F606D` (muted slate)
    *   Primary Accent (Harbour): `#1F3A4D` (for branding, headers, primary actions)
    *   Alert/Emphasis Accent (Signal): `#C2462B` (warm red-orange, used sparingly for validation errors)
    *   Positive Balance Accent: `#1D6853` (calm sea-pine green)
    *   Negative Balance Accent: `#8C4A27` (warm terracotta-umber, for a softer cue than a harsh red)
    *   Focus Ring: `2px solid #1F3A4D`
*   **Typography (Google Fonts):**
    *   Headings & Brand: **Fraunces** (weights 500, 600) – for gravitas and a distinctive character.
    *   UI & Body: **DM Sans** (weights 400-700) – clean, legible, and friendly.
    *   All currency figures will use `font-variant-numeric: tabular-nums` for clean alignment.
*   **Layout:**
    *   A clean header with the "Even Keel" brand and a total trip spend.
    *   Desktop: A balanced two-column layout featuring a left column for inputs (people, expenses) and a right column (sticky) for balances and settlement instructions.
    *   Mobile: A single, natural-flowing column that prevents horizontal overflow at 360px.

**Data Test IDs Checklist:**

I've meticulously noted all required `data-testid` attributes to ensure testability:

*   `data-testid="app"`
*   `data-testid="person-name"` (for adding a person)
*   `data-testid="add-person"`
*   `data-testid="person"` (for each person listed)
*   `data-testid="expense-desc"`
*   `data-testid="expense-amount"`
*   `data-testid="expense-payer"` (select element)
*   `data-testid="expense-split"` (container for checkboxes)
*   `data-testid="add-expense"`
*   `data-testid="expense"` (for each expense listed)
*   `data-testid="delete-expense"` (for removing an expense)
*   `data-testid="balance"` (for each person's balance)
*   `data-testid="transfer"` (for each settlement instruction)
*   `data-testid="form-error"` (for all inline validation messages)

This detailed plan covers all aspects, from the low-level validation of monetary inputs to the high-level design principles and the critical data persistence mechanism. The focus remains on creating a user-friendly, accessible, and technically sound single HTML file.

