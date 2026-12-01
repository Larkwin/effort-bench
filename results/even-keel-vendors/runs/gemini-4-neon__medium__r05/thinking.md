**My Thought Process for Building "Even Keel"**

Alright, let's break down my internal monologue and design decisions as I conceptualized and planned the "Even Keel" trip expense splitter. My primary goal is to create a single, self-contained HTML file that’s not just functional, but also a pleasure to use and technically robust.

First, I’m meticulously reviewing the core requirements. The most significant constraint is the output: a **single, self-contained HTML file**, and *nothing else* except the `<!doctype html>`. This means all my HTML, CSS, and JavaScript must be inline.

Then, I’m thinking about the core entities: **People** and **Expenses**.

For **People**:
*   I need to be able to add them by name.
*   Names must be trimmed, non-empty, and unique (case-insensitive uniqueness is key – "ana" and "Ana" should be treated as the same person).
*   When a name is rejected (empty or duplicate), there must be a clear inline error message, specifically with `data-testid="form-error"`.
*   A list of everyone on the trip is essential, with each person having a `data-testid="person"` attribute.

For **Expenses**:
*   Each expense needs a description (required, trimmed, non-empty).
*   An amount in Canadian dollars. This is crucial: it must be greater than zero and have at most two decimal places.
*   A `payer` – selected from the existing people using a `<select>` element with `data-testid="expense-payer"`, where the `value` is the person's name.
*   A `splitBetween` selection. This needs to be flexible: one or more people. By default, everyone should be selected. This will be represented by checkboxes within a container (`data-testid="expense-split"`), each with a `value` corresponding to a person's name.
*   The amount needs to be split *equally* among the selected people. The calculation must be precise, down to integer cents. What happens with remainders? Ah, the requirement states: "Remainder cents: give 1 cent each to the selected people in the order they were added to the trip, so shares always add up exactly to the amount." This is a clever way to ensure perfect sums.
*   Expenses should be listed, newest first. Each should have a `data-testid="expense"` and display its description, amount, payer, and who it was split between. Crucially, each expense must have a way to be removed (`data-testid="delete-expense"`).
*   If an expense is invalid (e.g., missing description, invalid amount, no payer selected), I need to show a clear inline error (`data-testid="form-error"`) and, importantly, *keep* the user's input so they don't have to retype everything.
*   A thought pops up: "What if there are no people yet when someone tries to add an expense?" I need a helpful empty state for this. The form elements should still be present (or at least their `data-testid`s should be hookable) even if disabled or showing a message, so automated tests don't break. Keeping the form visible with a gentle note when there are no people seems like the most robust UX and testable approach.

Next, **Balances and Settling Up**:
*   I need to display each person's balance: total paid minus their total share. A positive balance means they are owed money; a negative balance means they owe money.
*   Each balance element must have `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`.
*   The "Settle up" part is critical. I need to generate a list of transfers (who pays whom, how much) that brings all balances to zero, using the minimum number of transfers, which is at most `k - 1` where `k` is the number of people with non-zero balances.
*   The specified algorithm is greedy: "match largest debtor with largest creditor, transfer `min(|debt|, credit)`, repeat." This guarantees termination and efficiency.
*   Each transfer must have `data-testid="transfer"`, `data-from="<name>"`, `data-to="<name>"`, and `data-cents="<positive integer cents>"`.

Then, **General Requirements** that weave everything together:
*   Money formatting is specific: `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`. This ensures correct Canadian dollar formatting with cents.
*   Persistence is key: **`localStorage`** must be used to save everything so a page reload doesn't wipe the slate clean. This implies a state management strategy.
*   Empty states: I need to consider what the UI looks like *before* anyone is added or any expenses are logged.
*   **Responsiveness**: The app must work from `360px` wide without horizontal scrolling, all the way up to desktop.
*   **Accessibility**: This is non-negotiable. Every input needs a visible label, it must be keyboard-friendly, focus must always be visible, and WCAG AA contrast ratios must be met.
*   The final output is **plain HTML, CSS, JS in one file**. The only exception is Google Fonts stylesheets.

Now, I'm cross-referencing these requirements with the provided **QA Hooks Verification**. This is my checklist to ensure every interactive element and critical piece of data has the correct `data-testid`. I'm double-checking that `data-testid="form-error"` is only rendered *when an error is shown*. The suggestion about rendering it inside an `aria-live="polite"` container is excellent for accessibility and testing.

Next, I'm diving into the **Edge Cases**. This is where the real robustness comes from:

1.  **Amount Parsing & Validation**:
    *   Inputting amounts: `type="text" inputmode="decimal"` is better than `type="number"` for user input and test control. It preserves the exact input string.
    *   Validation: A regex like `/^\d+(\.\d{1,2})?$/` is a good start, but I should consider allowing `.50`. The crucial part is converting to integer cents *without floating-point errors*. The dollar/cent splitting and padding approach is solid.
    *   Constraints: Amount must be `> 0` and within safe integer limits.
    *   Error handling: Invalid input leads to an inline error (`data-testid="form-error"`) and retaining the user's typed value.

2.  **Person Name Validation**:
    *   Trimming, checking for empty strings, and case-insensitive uniqueness are critical.
    *   On success: clear the input, clear any name error, and importantly, ensure the new person is automatically checked in expense split options.
    *   Handling existing selections: If a user has unchecked people in an expense form and then adds a new person, their existing selections must be preserved, and the new person should be checked by default. Expense form resets (description, amount, all splits checked) after adding an expense are also noted.

3.  **Split Calculation**:
    *   Order matters: The `selectedPeople` for splitting must be ordered according to when they were added to the trip.
    *   The calculation `base = Math.floor(amount / n)` and `remainder = amount % n` with `share = base + (i < remainder ? 1 : 0)` ensures exact sums, even with remainders.
    *   The case where the payer isn't in `selectedPeople` is naturally handled by the balance calculation, which is reassuring.

4.  **Balances**:
    *   These are derived from all expenses for every person.
    *   The sum of all balances must always be zero.
    *   Even with no expenses, everyone should have a `data-cents="0"` balance.

5.  **Settle-up Algorithm**:
    *   Filter into debtors and creditors.
    *   Sorting is important for determinism (tie-breaking by original trip order is a good touch).
    *   The iterative `min(debt, credit)` approach is sound and guaranteed to finish.

6.  **Expenses Ordering**:
    *   Newest first is the requirement. I'll need to either prepend new expenses or sort the list before rendering. An `id` for each expense is essential for correct deletion.

7.  **LocalStorage**:
    *   A specific key (`even-keel-trip-v1`) and a structured object (`{ people: string[], expenses: [...] }`) are needed.
    *   Defensive programming: `try/catch` for `localStorage` operations and validation of parsed JSON are good practices.
    *   A "Start a new trip" or reset button with a confirmation is a user-friendly addition.

8.  **XSS / Safe DOM Rendering**:
    *   This is paramount for any user-generated content. Always use `textContent` and `setAttribute`, never `innerHTML`, for names and descriptions.

9.  **HTML Form Validation**:
    *   Using `novalidate` on forms prevents native browser tooltips from interfering with my custom `data-testid="form-error"` messages.

Now, onto the **Brand & Visual Design Direction**. This isn't just about functionality; it's about creating a trustworthy and calm user experience.

*   **Palette**: The core colours are `Harbour` (`#1F3A4D`) and `Signal` (`#C2462B`). I'm thinking about how these map to UI elements: Harbour for primary actions, headings; Signal for accents, errors. The off-white (`Canvas / Paper: #F6F4EF`) and crisp white (`Surface / Card: #FFFFFF`) provide a clean, ledger-like feel.
*   **Typography**: `Fraunces` for headings (warm, editorial, trustworthy) and a clean sans-serif like `DM Sans` for body text. `DM Sans` with `tabular-nums` will be excellent for aligning currency amounts. I'll load these from Google Fonts.
*   **Layout & Structure**: A two-column layout on desktop (`>= 880px`) and a stacked single column on mobile (`360px-879px`) makes sense. The left column will house inputs (people, expenses), and the right column will be sticky for summary information (balances, settle-up). The order of elements within these columns needs thought for both mobile and desktop stacking/layout. The proposed order (People -> Add Expense -> Balances & Settle Up -> Expenses on mobile, or using CSS Grid areas for desktop) feels intuitive.
*   **Interaction Polish**: `focus-visible` outlines are a must for accessibility. Checkbox pills for splitting need to be actual, styled checkboxes for keyboard and testability. A subtle "waterline" accent reinforces the "Even Keel" theme. Smooth, jank-free rendering and zero horizontal overflow are critical for the 360px requirement.

Finally, a last check of all **QA attributes** and the specific interaction logic after adding/deleting/rejecting items. Ensuring `expense-payer` updates, `expense-split` includes new people, and expense form resets correctly are all noted. The display of money (positive/negative, "owes"/"is owed") needs to be clear and calm.

With all these requirements, edge cases, and design considerations mentally mapped out and cross-referenced, I feel ready to translate this into the actual HTML, CSS, and JavaScript code. This detailed planning phase is what ensures a robust and user-friendly final product.

