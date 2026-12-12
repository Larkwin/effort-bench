**Crafting "Even Keel": My Thought Process**

Alright, let's break down this challenge. The core task is to build a single HTML file for a trip expense tracking tool called "Even Keel." I need to embody the persona of the developer meticulously analyzing every requirement, design constraint, and QA hook to ensure a robust, accessible, and perfectly aligned user experience.

First, the output format is non-negotiable: a single, self-contained HTML document, starting *exactly* with `<!doctype html>`, with absolutely nothing before or after it. No explanations, no markdown formatting. Just the raw HTML. This means the entire structure, styles, and scripts must be embedded within that single file.

**Functional Requirements & QA Hooks - The Backbone of the App**

This is where I dive deep into the nitty-gritty. I'll go through each requirement and QA hook systematically, making sure I understand the *why* behind each one, and more importantly, the potential edge cases and how automated tests might interpret them.

*   **People Management:**
    *   Adding people: Names are trimmed, must be non-empty, and crucially, case-insensitive unique. So, "Ana" and "ana" are duplicates. This is a clear string manipulation and comparison task.
    *   Error messages: They need to be clear, inline, and specifically tied to `data-testid="form-error"`. The requirement "while shown!" is a critical insight. This implies the `data-testid="form-error"` element should *not* be in the DOM when there's no error. This is best practice for accessibility and testability; tests can check for its presence/absence or visibility.
    *   **Playwright/Testing-Library Concern**: I noticed a major potential pitfall: if *both* the People form and the Expense form have errors *simultaneously*, and they both render an element with `data-testid="form-error"`, Playwright's strict mode would throw an error because `page.getByTestId('form-error')` would find *two* elements. This is a critical catch! My solution: Each form should have *at most one consolidated error message* visible at any given time. Furthermore, submitting one form (valid or invalid) should clear any lingering error on the *other* form. This ensures that `page.getByTestId('form-error')` will *never* match more than one element. Additionally, typing in an input should clear its form's specific error *before* submission, while still preserving the user's typed input.
    *   HTML5 validation: I need to remember to use `<form novalidate>` on both forms. This prevents native browser validation pop-ups from interfering with our custom JavaScript validation and `data-testid="form-error"` display.

*   **Expense Management:**
    *   Description: Required, trimmed.
    *   Amount: Required, greater than 0, at most 2 decimal places, in CAD. This is where the `type="number"` vs. `type="text" inputmode="decimal"` decision comes in. `type="number"` is problematic because it can discard invalid input or error out on `.fill()`. `type="text" inputmode="decimal"` is far superior: it preserves user input exactly, handles mobile keyboards, and allows for robust custom validation. I'll need a precise validator for the amount, handling currency symbols, commas, and fractional parts with integer cent calculations to avoid floating-point errors. The regex and parsing logic for this will be intricate, ensuring amounts like "10.5", "10.50", ".50", "1,234.50" are handled correctly and invalid inputs like "abc", "-5", "10.555" trigger specific errors.
    *   Payer: A `<select>` element, options must have `value` matching the person's name.
    *   Split between: One or more people, everyone checked by default. This implies maintaining a state of *unchecked* people for the draft expense, so when new people are added, they automatically become checked unless explicitly unchecked by the user.
    *   **Cent-Splitting Math**: This is a core algorithmic challenge. I need to ensure that the total cents of all shares for an expense *exactly* sum up to the expense amount. The requirement to distribute remainder cents to the first `remainder` people *in the order they were added to the trip* is crucial. This means filtering the `people` array in its original addition order is key. I'll need a dedicated function for this, ensuring it works flawlessly even with complex scenarios.
    *   Newest expense first: The list of expenses must be ordered chronologically, with the most recent at the top. This means maintaining the `expenses` array in memory and rendering it in reverse order.
    *   Removing expenses: Each expense needs a clear "Remove" button with `data-testid="delete-expense"`. This action must trigger a recalculation of balances and settle-up transfers.
    *   Keeping user input on rejection: This is vital UX. When an expense is rejected, all input fields (description, amount, payer selection, split checkboxes) must retain their previous values. Only the error message should appear.

*   **Balances and Settle Up**:
    *   Balance calculation: `total paid - total share`. This requires accumulating all payments and all shares for each person. I'll need functions to calculate these aggregates.
    *   Balance display: `data-testid="balance"`, `data-person="<name>"`, `data-cents="<signed integer cents>"`. The `data-cents` attribute for balances is key here – it must store the *exact signed integer cent value*.
    *   Settle-up algorithm: This is another algorithmic challenge. The goal is to find the *minimum* number of transfers to zero out all non-zero balances, adhering to `K-1` transfers where `K` is the number of people with non-zero balances. This suggests a greedy algorithm that matches largest debtors with largest creditors, prioritizing exact matches to minimize transfers. The tie-breaking rule (using the original trip addition order) is vital for deterministic results.
    *   Transfer display: `data-testid="transfer"`, `data-from`, `data-to`, and `data-cents="<positive integer cents>"`. Note the distinction: balance `data-cents` is signed, transfer `data-cents` is *positive*.
    *   **Balance formatting**: All monetary values must be formatted as Canadian dollars using `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`. This includes displaying balances, individual shares, and transfer amounts.

*   **Persistence (`localStorage`)**:
    *   All state (people, expenses) must be saved to `localStorage` and loaded on page reload. This requires careful serialization and deserialization, with error handling for corrupted data and defensively checking the structure of loaded data.

*   **People Management Nuances**:
    *   No person deletion: The prompt *only* mentions adding people, not removing them. This is a deliberate design choice, likely because expense records would become ambiguous. A "Clear trip" action is mentioned as a possibility, which should be a confirmation-based, non-modal action.
    *   Special characters in names/descriptions: This is a critical security and stability point. I must use safe DOM manipulation techniques (e.g., `textContent`, `dataset`, `createElement`) or robust HTML escaping to prevent XSS vulnerabilities and parsing errors when names/descriptions are used in attributes or content.

**Brand, Aesthetic Direction & Product Design - The "Even Keel" Soul**

This is where I transition from pure functionality to emotional and visual design, making the app feel unique and trustworthy.

*   **Brand Identity**: "Even Keel" is for groups of friends, feeling steady, honest, and quietly confident. It's a tool, not a game or a bank. The core principle: "Owing money between friends is normal, not a problem." This is paramount.

*   **Colour Palette**: Built around `#1F3A4D` (Harbour) and `#C2462B` (Signal).
    *   **Grounds**: Warm, tactile, off-white `#F4F1EA` (canvas) and `#FCFBF8` (ledger sheet) — not sterile white.
    *   **Inks/Borders**: Deepened Harbour (`#162A38`) for primary text, and muted tones for secondary text and borders. All must meet WCAG AA contrast ratios rigorously.
    *   **Signal `#C2462B`**: This is NOT for "ominous debt" red. Instead, it's for brand accents, the Plimsoll mark, active focus states, and crucially, the *Settle-up action button/arrow*.
    *   **Balances**: This is where the "normal, not a problem" principle shines. No alarming red for debts!
        *   `> 0` (owed/gets back): Calm, grounded credit color (e.g., deep sea-green `#1B5E55`).
        -   `< 0` (owes): Muted, earthy tone (e.g., terracotta-ochre `#7A4419`), treated as an ordinary ledger entry.
        *   `0` (even): Neutral slate (`#465B6B`).
    *   **Contrast**: Every color combination must be rigorously checked against WCAG AA standards for text and UI elements.

*   **Typography**:
    *   For headers and the app title: Something with a tangible, ledger-like feel. I'm leaning towards `Source Serif 4` (weight 600-700) or `Fraunces` (with specific opsz/weight settings) for that grounded, instrument-like quality.
    *   For UI labels, descriptions, and general text: Ultra-legible sans-serifs like `DM Sans`, `Public Sans`, or `Plus Jakarta Sans` (weights 400, 500, 600).
    *   For monetary figures: Monospaced fonts like `IBM Plex Mono` or `JetBrains Mono` (weight 500-600) to ensure currency columns align perfectly like in an old ship's log. This is critical for legibility and trust.

*   **Visual Detail: The Plimsoll Mark**: A small SVG Plimsoll mark, using Harbour and Signal, in the masthead. This is a brilliant, subtle way to reinforce the "Even Keel" name and the concept of balance.

*   **Layout & Responsiveness**:
    *   **Mobile-first**: Design for 360px width, ensuring ZERO horizontal scrolling. All elements must wrap or shrink gracefully. `box-sizing: border-box` and `overflow-wrap: anywhere` are essential. `min-width: 0` on flex/grid items is key.
    *   **Desktop**: A two-column layout. Left column: People, Add Expense, Expenses log. Right column: Balances, Settle Up (sticky on scroll). This logical separation of input/history from the reckoning/settlement makes sense for a tool passed around or used on a larger screen.
    *   **Semantic HTML & Tab Order**: The DOM order should logically flow from top to bottom (People -> Add Expense -> Expenses -> Balances -> Settle Up). CSS Grid can then arrange these sections into columns on desktop without breaking accessibility or tab order.

**User Experience & Micro-Details - The Tactile Feel**

This is about making the app intuitive and reassuring to use, especially in common scenarios.

*   **First Load**: A clear, calm empty state for each section guiding the user.
*   **Adding People**: Effortless, inline error handling, and the person list styled as clean "ledger tags."
*   **Adding Expenses**:
    *   A subtle helper banner if no people are added yet.
    *   Clear labels, placeholders, and real-time previews (e.g., live share calculation next to the split selection).
    *   Full-height touch targets for checkboxes.
    *   The `data-testid="form-error"` will appear right above the "Add expense" button on mobile, making it instantly visible.
*   **Viewing Balances**: Showing `Paid X · Share Y` directly alongside the net balance provides critical transparency and removes the "why do I owe this?" question. A visual balance bar might be a nice (but screen-reader-hidden) addition.
*   **Settle Up**: Presented clearly with crisp instructions, using the Signal accent color for the action, and formatted monospace amounts for clarity.
*   **Resetting**: A two-stage confirmation (reveal confirmation button, then click it) to prevent accidental data loss.

**Final QA Hook & Selector Audit**

I'll perform one last meticulous check against the QA hook table to ensure every `data-testid` and attribute contract is met precisely.
*   `data-person="<name>"` and `data-cents="<signed integer cents>"` for balances.
*   `data-from`, `data-to`, and `data-cents="<positive integer cents>"` for transfers.
*   Crucially, the `data-testid="person"` element's text content must *only* be the person's name, so tests expecting `toHaveText('Ana')` don't fail due to extra decorative text.
*   The `data-testid="expense-payer"` select options must have `value="<person's name>"`.
*   The `data-testid="expense-split"` checkboxes must have `value="<person's name>"`.
*   The `data-testid="form-error"` element must be present *only* when an error is active, and at most one at a time.

This comprehensive review process, considering functional logic, potential test failures, brand integrity, user experience, and accessibility, forms the complete thought process. Every decision is driven by the prompt's constraints and the desire to build a robust, trustworthy, and delightful tool.

