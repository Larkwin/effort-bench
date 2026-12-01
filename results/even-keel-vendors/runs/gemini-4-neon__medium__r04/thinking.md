**My Thought Process for Building "Even Keel"**

My primary goal here is to craft a truly excellent trip expense splitter for "Even Keel." I want it to feel polished, reliable, and incredibly user-friendly, with a tactile, editorial quality. This means paying meticulous attention to both the functional requirements and the subtle nuances of user experience and accessibility.

First, I’ve mentally dissected every single functional requirement and QA hook provided. This is my blueprint.

*   **Output Format:** The absolute first rule is a single, self-contained HTML file, no preamble or postamble. This means I need to structure everything within `<!doctype html>`.
*   **People Management:** I need a way to add people by name. Names must be trimmed, non-empty, and unique, even case-insensitively. Crucially, I need to provide immediate, clear inline feedback for rejected names, specifically using `data-testid="form-error"`. The list of participants needs to be clearly displayed with `data-testid="person"`.
*   **Expense Tracking:**
    *   Adding expenses involves several fields: a required, trimmed, non-empty description (`data-testid="expense-desc"`), a required Canadian dollar amount (positive, max 2 decimal places, `data-testid="expense-amount"`), the payer (a `<select>` with `data-testid="expense-payer"` where option values are person names), and who it's split between.
    *   The "split between" section is interesting: it defaults to everyone, and needs a container (`data-testid="expense-split"`) with individual checkboxes for each person, their `value` being their name.
    *   The "Add Expense" button (`data-testid="add-expense"`) is the trigger.
    *   The splitting logic is critical: it must be an equal split in integer cents. Any leftover cents must be distributed one by one, in the order people were added, ensuring the total always adds up perfectly.
    *   Expenses should be listed chronologically (newest first, `data-testid="expense"`), showing description, amount, payer, and who it was split amongst. Each expense needs a clear removal option (`data-testid="delete-expense"`).
    *   Invalid expenses must be rejected with clear inline errors (`data-testid="form-error"`) while preserving the user's typed input.
*   **Balances and Settling Up:**
    *   Each person's balance needs to be calculated (total paid minus total share) and displayed. Positive balances mean they are owed money, negative means they owe.
    *   These balances must have specific `data-testid="balance"` attributes, along with `data-person="<name>"` and `data-cents="<signed integer cents>"`.
    *   The "Settle Up" feature is key: it needs to show a list of transfers (who pays whom, how much) that clears all balances. The constraint is to use at most one fewer transfer than the number of people with non-zero balances.
    *   Each transfer needs `data-testid="transfer"`, `data-from="<name>"`, `data-to="<name>"`, and `data-cents="<positive integer cents>"`.
*   **General Functionality & Polish:**
    *   Money formatting must be strictly Canadian dollars using `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`.
    *   `localStorage` is essential for persistence across page reloads.
    *   Empty states need to be handled gracefully and informatively.
    *   Responsiveness is a must: from 360px wide without horizontal scrolling to full desktop width.
    *   Accessibility is non-negotiable: visible labels for all inputs, keyboard operability, clear focus indicators, and WCAG AA contrast ratios.
    *   The entire solution must be plain HTML, CSS, and JavaScript – no external scripts or frameworks, though Google Fonts are permitted.

**Deep Dive into Specific Challenges and Solutions:**

*   **`data-testid="form-error"` Handling:** The instruction is very clear: this attribute should *only* be present when an error is *actually shown*. This means dynamically rendering or toggling this attribute/element is the best approach to avoid stale tests.
*   **Amount Parsing:** I've decided `type="text" inputmode="decimal"` is far superior to `type="number"`. Browser implementations of `type="number"` can be unpredictable with invalid input, often clearing the value entirely, which breaks the "keep what the user typed" requirement. My parsing strategy will be robust: trim, validate against a strict pattern like `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/`, and then convert to integer cents *without* floating-point arithmetic. The method of splitting on `.` and padding/parsing parts is perfect for avoiding precision issues. Validation will specifically reject negative numbers, zero, non-numeric input, and more than two decimal places, with precise error messages.
*   **Split Calculation Logic:** The requirement for distributing leftover cents in the order people were added is elegant. I'll maintain an internal ordered list of people to ensure this order is respected, even if the `splitBetween` array were somehow out of sync. The `Math.floor` and modulo arithmetic for shares will guarantee exactness.
*   **Balance Display:** The "Even Keel" ethos is about *normalizing* owing money. So, no alarming red for negative balances. I'll use calmer, more grounded color accents—perhaps a deep sea-pine for "is owed" and a warm Harbour-ochre or even just a subtle variation of the primary navy for "owes." The `data-cents` attribute must be the precise signed integer.
*   **Settle-Up Algorithm:** The greedy algorithm for settling up is well-established and guarantees optimal transfers (`k-1` for `k` non-zero balances). I'll implement a sorted approach (debtors/creditors by amount, tie-breaking by trip order) to make it deterministic and handle exact matches cleanly.
*   **Dynamic Forms:** When a new person is added, they must automatically appear as a checked option in the "split between" section and in the payer select. I need to ensure existing selections are preserved and new people are checked by default. When an expense is *successfully* added, the form should reset, but the "split between" section should re-default to checking everyone. If there are no people, the expense form must still exist in the DOM for testing, but submissions should yield a clear error message.
*   **Brand and Visual Identity ("Even Keel"):** This is where the "tactile, editorial-feeling" comes in.
    *   **Personality:** Steady, honest, confident. Think a high-quality logbook or ledger.
    *   **Colours:** A core palette of deep Harbour `#1F3A4D` (navy) and warm Signal `#C2462B` (red-orange) for accents. Supporting colours will include warm paper (`#F6F4EF`), crisp white (`#FFFFFF`), and subtle border tones. Text colours will ensure WCAG AA contrast throughout, using deep Harbour ink for primary text. Special attention will be paid to balance colours: a calm, steady teal-green (`#1E6053`) for "is owed" and a grounded, warm tone (like Harbour-ochre or muted navy) for "owes." Signal will be reserved for critical alerts or deliberate accent use.
    *   **Typography:** **Newsreader** (serif) for headings and display elements to convey that editorial, trustworthy feel. **IBM Plex Sans** (sans-serif) for UI elements and body text, chosen for its excellent legibility, crisp tabular numerals, and ability to pair well with Newsreader.
    *   **Layout:** A responsive two-column layout on desktop (people/add expense on left, balances/settle up/expenses on right) that stacks naturally on mobile. Elements must be designed to reflow perfectly without horizontal scrolling, using `min-width: 0` and `overflow-wrap: anywhere`.
*   **Accessibility:** This is woven into every aspect. Visible labels, keyboard-navigable interactions, clear focus states (`:focus-visible`), `role="alert"` for errors, and accessible button names are all critical.
*   **QA Hooks:** I've meticulously mapped out every `data-testid` and attribute required to ensure tests can reliably interact with the application.
*   **HTML Escaping:** I will exclusively use DOM manipulation methods (`createElement`, `textContent`, `setAttribute`) to render user-generated content, completely preventing any XSS vulnerabilities or attribute injection issues.

Finally, I'll ensure that `localStorage` operations are wrapped in `try/catch` blocks to handle potential security restrictions. The money formatting will use `Math.abs()` for owed/owing amounts to prevent double negatives.

This detailed thinking process, from the broad strokes of requirements to the fine details of colour contrast and DOM manipulation, will allow me to construct a robust, beautiful, and accessible trip expense splitter.

