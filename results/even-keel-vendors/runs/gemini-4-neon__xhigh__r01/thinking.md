**The meticulous thought process behind Even Keel**

Okay, I've just walked through every aspect of the Even Keel project requirements, and I need to consolidate my understanding before diving into implementation. It's all about creating a reliable, user-friendly tool for managing group trip expenses, with a strong emphasis on clear calculations, seamless user experience, and a distinctive, calming brand identity.

**Core Functionality & Data Management:**

My primary goal is to nail the fundamental requirements first.

*   **People:** I need to be able to add people by name. The key here is validation: names must be trimmed, non-empty, and uniquely identifiable, ignoring case. For instance, "ana" and "Ana" are duplicates. When a name is rejected (e.g., duplicate or empty), a clear inline message, marked with `data-testid="form-error"`, must appear. When I display the list of people (`data-testid="person"`), I need to remember that the order they're added is critical for leftover cent distribution later. I'm also explicitly told *not* to add a remove-person button to keep things clean and focused, which aligns with the "calm and specific" voice. When a new person is added, the expense form's payer `<select>` must update, and crucially, the split checkboxes (`data-testid="expense-split"`) must have the new person checked by default, while preserving the selection state of existing people. After an expense is submitted, the split checkboxes should reset to everyone being selected.

*   **Expenses:** An expense needs a description (trimmed, non-empty), an amount in CAD (greater than 0, max 2 decimal places), a payer, and who it's split among. The amount validation is critical; I've decided to use `type="text" inputmode="decimal"` for the amount input (`data-testid="expense-amount"`) along with robust client-side parsing logic (handling cents as integers to avoid floating-point errors) and custom validation messages. Browsers can be fickle with `type="number"` and native validation, so a text input gives me more control for inline error messages (`data-testid="form-error"`) and better testability. The parsing function will handle trimming, checking for negatives, validating decimal places, and ensuring the amount is greater than zero. I've outlined a specific, safe integer-cents conversion strategy to prevent common floating-point bugs. For "who paid" (`data-testid="expense-payer"`) and "split between" (`data-testid="expense-split"`), the selection must be valid, and at least one person must be selected for the split. When an expense is rejected, all form inputs must retain their values, and a clear error message must be displayed. I also need to make sure that an expense can only be added if there's at least one person on the trip.

*   **Splitting Math (Integer Cents & Leftover Distribution):** This is a core algorithm. I need to split the expense amount equally among the selected people. Any remaining cents must be distributed one by one to selected people in the *order they were added to the trip*. This ensures the shares always add up exactly to the expense amount. I've visualized this with examples involving 1000 cents split among 3 people to ensure I understand the `baseShare + remainder` logic and the importance of the original trip order.

*   **Balances Calculation:** For each person, the balance is `total paid` minus `total share`. A positive balance means they are owed money, and a negative balance means they owe money. The `data-testid="balance"` attribute will be applied to the element showing this, with `data-person` and `data-cents` attributes for automated testing. A key invariant: the sum of all balances must always be zero.

*   **Settle Up Algorithm:** This is the complex part of determining transfers. The goal is to create a minimal list of transfers (at most `k-1` transfers for `k` people with non-zero balances) to bring everyone to zero. I've considered splitting people into "debtors" and "creditors," and then applying a greedy approach, prioritizing exact matches first, then settling the largest debtor against the largest creditor, ensuring at least one person reaches zero with each transaction. The output transfers (`data-testid="transfer"`) must have `data-from`, `data-to`, and `data-cents` (positive integer cents) attributes. The order of people matters here, so I'll need to incorporate their original trip addition order for deterministic tie-breaking.

*   **Expenses List:** Expenses must be listed newest first, showing description, formatted CAD amount, payer, and who it was split between. Each expense will have a `data-testid="expense"` and a `data-testid="delete-expense"` button. When an expense is deleted, all balances and settle-up calculations must update immediately. For the "split between" display, I will list the actual names of the people involved, even if it's everyone, to ensure testability and clarity.

*   **Persistence (`localStorage`):** All trip data (people, expenses) must be saved and loaded from `localStorage` using a specific key. I'll need robust error handling and data validation upon loading to prevent crashes from corrupted data.

**User Experience, Design & Accessibility:**

This is where the "Even Keel" brand truly comes to life.

*   **Responsive Design:** The interface must work flawlessly on screens as small as `360px` wide, meaning no horizontal scrolling and content that stacks and wraps gracefully.

*   **Accessibility:** I need to ensure full keyboard navigation, logical tab order, visible focus states (`:focus-visible`), and screen-reader compatibility with proper labels, ARIA attributes, and semantic HTML. Every input needs a clear associated `<label>`.

*   **Brand & Aesthetic:** The design brief is crucial here. The colors `#1F3A4D` (Harbour navy) and `#C2462B` (Signal red-orange) are anchors. The feel should be "steady, honest, and quietly confident." I'm envisioning a tactile, ledger-like aesthetic with warm, off-white backgrounds (`#F5F2EB`, `#FFFDF9`), using a harmonious palette. Typography will be key: `Fraunces` for headings and brand mark, `IBM Plex Sans` for UI text, and `IBM Plex Mono` for currency figures to ensure tabular alignment. The layout will be clean, with a two-column structure on larger screens and stacked content on mobile. Subtle visual cues like a delicate equilibrium bar for balances and a clear "settle up" visual will reinforce the brand. Inline validation messages will use Signal Ink (`#A63820`) with a complementary subtle background and border, never harsh red, aligning with the principle that "owing money between friends is normal."

**Technical Implementation & Edge Cases:**

*   **Single HTML File Output:** The final deliverable must be one complete, self-contained HTML file. This means all CSS and JavaScript will be inlined within `<style>` and `<script>` tags.

*   **Data Handling:** I must use DOM manipulation APIs (like `document.createElement`, `textContent`, `setAttribute`) rather than raw HTML string interpolation to prevent XSS vulnerabilities and ensure correct attribute escaping.

*   **Error Handling:** I need to anticipate and handle various edge cases:
    *   **Person Names:** Trimming, case-insensitivity, empty strings, special characters.
    - **Expense Amounts:** `0`, negative numbers, excessive decimal places, non-numeric input, large values. My `parseAmountToCents` function is designed to catch these specifically.
    *   **Zero People/Expenses:** Graceful empty states for all sections.
    *   **Form State Preservation:** When adding a person while an expense is being drafted, the expense form's inputs and selections must be preserved.
    *   **Focus Management:** After actions like adding a person or deleting an expense, focus must be managed intelligently for keyboard users.
    *   **`localStorage` Failures:** Wrap storage operations in `try...catch`.
    *   **`form-error` Consistency:** I've realized that only one `data-testid="form-error"` element should be present in the DOM at any time to avoid Playwright locator collisions. This means clearing one form's error when the other form is interacted with or submitted.

*   **QA Hook Compliance:** Every specified `data-testid` and attribute (`data-person`, `data-cents`, `data-from`, `data-to`) must be implemented precisely as described. This includes ensuring elements with `data-testid="form-error"` only exist when an error is actively shown.

*   **ID Generation:** A simple, reliable ID generation strategy using `crypto.randomUUID` or a fallback.

*   **Currency Formatting:** A consistent `Intl.NumberFormat` instance for 'en-CA' will handle all currency displays.

*   **"Start a New Trip" Reset:** A subtle, low-prominence reset option will be added for convenience, requiring confirmation and only appearing when there's data to clear, to avoid interfering with the primary workflow or tests.

In essence, this is a blueprint for a highly polished, robust, and visually distinct application. The detailed breakdown of logic, design, and QA hooks gives me extreme confidence that the final product will meet all specifications and deliver a truly "Even Keel" experience.

