**My Cognitive Journey: Crafting Even Keel**

As I delved into the prompt for "Even Keel," my immediate thought was a rigorous dissection of every single requirement, constraint, and detail. I approached this not just as a coding task, but as a product design and engineering challenge, ensuring that every decision served the core principles of the application: simplicity, fairness, and quiet confidence for friends managing shared expenses.

Here's a breakdown of my internal thought process, mapping out the requirements and how I planned to address them with precision and foresight, particularly with automated testing (QA hooks) and user experience in mind:

**1. Deconstructing the Core Requirements & QA Hooks:**

I started by meticulously analyzing the provided QA hooks table and functional requirements. My goal was to anticipate how automated tests would interact with the application and, crucially, how to build the markup and logic to make those interactions robust and predictable.

*   **`data-testid="app"`**: This wraps the entire application. Simple enough, but it's my root for all queries.
*   **Person Management (`person-name`, `add-person`, `person`)**:
    *   **Trimming and Uniqueness:** I noted the need for `.trim()` on names and case-insensitive comparison (`toLowerCase()`) for uniqueness, but crucially, preserving the *original trimmed casing* for display. This means state management needs to store the exact casing.
    *   **`data-testid="form-error"` for People:** This hook is *critical*. I understood that this element should *only* exist in the DOM when an error is active. No hidden placeholder elements with this `data-testid`. The error message must be clear and inline.
    *   **`data-testid="person"`:** I anticipated that QA would likely query this by `getAllByTestId('person')` and then iterate over `.map(el => el.textContent.trim())`. This is a major constraint: the `data-testid="person"` element must contain *only* the person's name, and nothing else. Any visual flair (like a colored dot or initial icon) must be achieved via CSS `::before`/`::after` pseudo-elements to avoid polluting `textContent`. I settled on `<li class="person-chip" data-testid="person">Ana</li>` as the cleanest approach.
*   **Expense Management (`expense-desc`, `expense-amount`, `expense-payer`, `expense-split`, `add-expense`, `expense`, `delete-expense`)**:
    *   **`expense-amount` Input Type & Validation:** This was a significant point of deliberation. `type="number"` can be problematic with native browser validation interfering with custom JS validation and preserving user input (especially non-numeric characters). I opted for `type="text"` with `inputmode="decimal"` and a `novalidate` attribute on the form. This gives me full control over parsing and validation, ensuring user input is *never* lost on submission errors. The validation logic itself needed to be robust: greater than 0, at most 2 decimal places.
    *   **Integer Cents Math:** The prompt explicitly demands working in integer cents to avoid floating-point inaccuracies. This means all calculations for amounts, shares, and balances must be done on integers (e.g., `10.00` becomes `1000`).
    *   **Expense Splitting Logic:** This is where the "order they were added to the trip" becomes paramount. The remainder cents must be distributed sequentially based on the *original `state.people` array order*, not the order of checkboxes selected in the UI. This requires careful filtering and sorting of selected people based on their index in the main `people` array.
    *   **`data-testid="expense-split"` Container:** This hook targets the *container* for the split checkboxes. It must contain *one checkbox per person*. This means no "Select All" checkbox inside this specific container. Any "Select All" functionality must be a separate `<button>` outside of `data-testid="expense-split"`.
    *   **`data-testid="expense"` Content:** QA will likely check `textContent` for description, amount, payer, and *who it was split between*. This implies that simply saying "Everyone" isn't enough if tests assert on individual names. I must list the names of everyone involved in the split within the `expense` element's text content.
    *   **`data-testid="delete-expense"`:** This must be *inside* `data-testid="expense"` and must immediately remove the expense without confirmation modals for seamless automated testing.
*   **Balances and Settle-up (`balance`, `transfer`)**:
    *   **`data-testid="balance"` Attributes:** This required `data-person` (exact name) and `data-cents` (signed integer cents) in addition to the `data-testid`. The visible balance text must also be formatted correctly in CAD. My internal debate here was on displaying positive balances: `+$15.00` vs. `$15.00`. Given the principle "Owing money between friends is normal, not a problem," I opted for calm, neutral formatting, `"$15.00"` for positive/zero and `-"$15.00"` for negative, ensuring clarity and avoiding alarming colors.
    *   **`data-testid="transfer"` Attributes:** Similar to balances, requiring `data-from`, `data-to`, and `data-cents` (always positive integer cents). The visible text must clearly state who pays whom and the amount.
    *   **Settle-up Algorithm:** The requirement for "at most one fewer transfer than the number of people with a non-zero balance" points to the classic greedy debtor-creditor algorithm. I mentally traced its proof of correctness and its efficiency (`k-1` transfers maximum). I also planned to incorporate an optimization: check for exact debt/credit matches first, as this can reduce transfers further and is still within the `k-1` bound.
*   **Validation Messages (`data-testid="form-error"`)**: The prompt emphasized that this `data-testid` should *only* exist when shown. This means dynamic DOM manipulation: creating the element on error and removing it on success or user correction. I also realized that a single `state.error` object, tracking the target (`person` or `expense`) and message, would prevent stale errors from lingering if a user fixed one form and then interacted with another.

**2. Deep Dive into Math and Algorithms:**

*   **Expense Splitting (Integer Cents):** I broke down the logic: `amountCents / numSelectedPeople = baseShare` and `amountCents % numSelectedPeople = remainder`. The critical part is distributing the `remainder` cents. The prompt specifies distribution "in the order they were added to the trip." This means I needed to map selected people back to their original index in the `state.people` array to ensure the correct distribution of leftover cents. The formula `share = base + (i < remainder ? 1 : 0)` where `i` is the index within the *ordered* selected participants array is key.
*   **Balance Calculation:** The formula `balance = paid - share` is straightforward. The invariant `sum(balances) === 0` is a fundamental check I'd rely on.
*   **Settle-up Algorithm:** As discussed, the greedy approach is best. I visualized the flow: sort debtors by amount (desc), sort creditors by amount (desc). Match the largest debtor with the largest creditor (or an exact match), make the transfer, update amounts, and remove if zero. This must be deterministic, so tie-breaking by `tripIndex` (order added) is essential.

**3. Persistence and State Management:**

*   **`localStorage`:** This is a straightforward `getItem`/`setItem` task, but requires robust error handling (`try/catch`) in case of storage limitations or security restrictions. Versioning the storage key (`'even-keel-trip-v1'`) is good practice. State must be saved *immediately* after any change that modifies it (add person, add/delete expense).

**4. Brand, Aesthetics, and User Experience (UX):**

This is where the "Even Keel" personality comes alive.
*   **Color Palette:** Anchored by `#1F3A4D` (Harbour) and `#C2462B` (Signal). I immediately thought of a maritime theme: steady, reliable, with a touch of nautical flair. I focused on WCAG AA+ contrast ratios for all text and UI elements. This involved calculating luminances and checking combinations. I envisioned `#1F3A4D` for primary actions and headers, and `#C2462B` for accents and signals. Crucially, negative balances (owing money) should NOT be alarming red, adhering to the "normal, not a problem" principle. I chose calm, neutral tones for these.
*   **Typography:** A combination of a warm, editorial serif for headings (`Fraunces` or `Newsreader`) and a clear, utilitarian sans-serif for UI text (`Public Sans` or `DM Sans`). For monetary figures and ledger-like displays, a monospaced font with tabular numerals (`IBM Plex Mono`) is essential for precise column alignment.
*   **Layout & Responsiveness:** This is a tool for passing around, so it needs to be exceptionally flexible.
    *   **Mobile-first:** Strict single-column flow, touch targets of at least `44px`, no horizontal scrolling (using `overflow-wrap: anywhere`, `min-width: 0` on flex items).
    *   **Desktop:** A two-column layout, with the ledger/settle-up section potentially sticky on the right. The left column would focus on input and logging, the right on reckoning and overview.
*   **"Even Keel" Metaphor:** The visual design must reinforce the name. I imagined a subtle horizon line in the masthead, a "keel" indicator on balance bars, and a generally balanced, centered layout.
*   **Calm & Specific Voice:** Validation messages and UI text must be plain, direct, and helpful, using "you" and avoiding jargon. Suggesting "Add a last initial if two people share a name" for duplicate person entries is an example of this practical, empathetic voice.
*   **UX Polish:**
    *   Live split preview on the expense form.
    *   Displaying exact uneven cent breakdowns on logged expenses.
    *   Showing "Paid vs. Share" subtext in balances for transparency.
    *   A clear trip summary in the masthead.
    *   Robust accessibility: proper labels, focus management (`:focus-visible`), keyboard operability, semantic HTML (`<fieldset>`, `<legend>`), `aria-roles`.

**5. Rigorous Edge Case & Scenario Testing (Mental Walkthroughs):**

I spent significant time mentally simulating user flows and QA test sequences:
*   **Special Characters:** How would names like "O'Malley" or descriptions like `<script>alert('XSS')</script>` be handled? I concluded that DOM manipulation via `createElement` and `.textContent` is safer than `innerHTML` concatenation, and using `.value` and `.dataset` properties directly is also secure.
*   **Form State Preservation:** I traced scenarios where a user types partial data, encounters a validation error, or adds a person while mid-expense entry. The key was ensuring that `expense-desc`, `expense-amount`, etc., were *never* cleared on validation failure or when updating the people list; they must retain their current values.
*   **Zero State Management:** What does the UI look like with zero people? Zero expenses? I designed empty states for every relevant section.
*   **Validation Order & Clarity:** I drafted specific error messages for every possible validation failure (person name empty/duplicate, expense amount invalid/zero/too many decimals, missing payer, zero split participants).
*   **Canadian Dollar Formatting:** Ensuring `Intl.NumberFormat('en-CA', ...)` was used correctly for all display money values, but *never* for internal calculations.
*   **Balances Before Expenses:** If people are added, their balance should be `$0.00`, and this must be reflected in the UI.
*   **Deterministic Settle-Up:** Double-checking the settle-up algorithm's ability to handle ties and edge cases, ensuring it always produces the minimal, correct set of transfers.
*   **`localStorage` Corruption:** Planning for `JSON.parse` errors or malformed data loaded from storage.
*   **Interactive Elements & Focus:** Ensuring keyboard navigation, focus rings, and intuitive focus management after actions.
*   **Checkbox/Select Handling:** Ensuring native behavior for checkboxes (`checked` property, `defaultChecked`) and select options (`value`) that works reliably with both user interaction and automated testing.

**6. Final Polish: HTML Structure, CSS Details, and JavaScript Logic Integration:**

The final phase involved architecting the HTML structure for semantic clarity and accessibility, styling it with the defined palette and typography, and writing JavaScript logic to manage state, handle user interactions, and implement all calculations and validations. I paid close attention to using modern CSS features like CSS Grid and Flexbox for robust layouts, and CSS Custom Properties for theming.

My mental model for the code was:
*   A central `state` object holding `people`, `expenses`, and `error`.
*   Functions for `addPerson`, `addExpense`, `deleteExpense`, `clearTrip`.
*   Utility functions for `formatCAD`, `computeShares`, `computeBalances`, `computeTransfers`.
*   Event handlers tied to form submissions and input changes.
*   A rendering mechanism that updates the DOM based on `state` changes.
*   `localStorage` integration for persistence.

This comprehensive approach, combining strict adherence to requirements with a deep understanding of potential pitfalls and best practices, formed the bedrock for constructing the final HTML document. The goal was a tool that was not only functional and testable but also a genuine pleasure to use, embodying the "Even Keel" spirit of calm, fairness, and quiet confidence.

