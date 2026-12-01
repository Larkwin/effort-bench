**My Thought Process for Building "Even Keel"**

As I approach the task of creating "Even Keel," my primary focus is on precision and ensuring every requirement, especially those highlighted by the QA hooks, is met flawlessly. I'm thinking about this as if I'm building it myself, from the ground up, meticulously considering each detail.

First, I'm ensuring the output is a self-contained HTML file, starting precisely with `<!doctype html>`, no preamble or postamble. This is non-negotiable for direct rendering.

The choice of fonts is crucial for both aesthetics and usability. I'm leaning towards a combination that offers a maritime, editorial feel for logbook-like entries, clean UI readability, and crisp numerical displays for currency. `Fraunces` feels right for that steady, honest logbook character, paired with `Plus Jakarta Sans` for its clean, legible UI. For tabular currency numbers, `IBM Plex Mono` with `font-variant-numeric: tabular-nums` is the perfect choice for crispness.

Color is another significant consideration. The core principle "Owing money between friends is normal, not a problem" dictates my approach. Negative balances should *not* look like alarming errors. I’m selecting `Harbour #1F3A4D` (a deep navy) for primary text and containers, and `Signal #C2462B` (a warm red-orange) for accents and primary actions. I've already performed the necessary contrast ratio checks:
*   `#C2462B` on white (`#FFFFFF` or `#F6F4EF`) provides a 5.00:1 contrast, meeting the WCAG AA requirement of 4.5:1. This means I can use it for primary actions and accents without accessibility issues.
*   For error text, I'll use a darker variant like `#A6361E` (with ~6.4:1 contrast) on a soft tint like `#FDF3F0`.
*   Crucially, I'm ensuring that white text on `#C2462B` or `#1F3A4D` has excellent contrast (11.5:1 for `#1F3A4D` on white).
*   For balances, I'm deliberately avoiding alarming reds. Positive balances (money owed *to* someone) will use calmer, steady tones like the Harbour navy or a sea-glass teal/sage. Negative balances (money owed *by* someone) will use calm warm slate or crisp Harbour pills, always maintaining that essential WCAG AA contrast of 4.5:1. This reinforces the idea that owing money is just part of the ledger, not a crisis.

Now, let's meticulously go through each QA hook. This is where the rubber meets the road, and I'm thinking about how these elements will be queried and validated by automated tests.

1.  **`<main data-testid="app">`**: This is straightforward; the entire application will be wrapped in a `<main>` element with this test ID.
2.  **Person name input (`data-testid="person-name"`)**: I’ll ensure this has a visible `<label for="...">` for accessibility.
3.  **Add person button (`data-testid="add-person"`)**: This will be a standard submit button for the person form.
4.  **Each person in the people list (`data-testid="person"`)**: This is a key point for Playwright testing. If a test expects `toHaveText(['Ana', 'Ben'])`, then the element with `data-testid="person"` *must* contain exactly that text. I'll be using a clean structure like `<li class="person-pill" data-testid="person">Ana</li>` and applying any visual flair (like a colored dot) purely through CSS pseudo-elements (`::before` or `::after`) that don't affect the element's `textContent`. This ensures tests asserting exact text content will pass.
5.  **Expense description input (`data-testid="expense-desc"`)**: Standard input with a visible label.
6.  **Expense amount input (`data-testid="expense-amount"`)**: This requires careful thought. The requirement is for `type="text"` with `inputmode="decimal"`. This is *critical* for robust custom validation. Using `type="number"` or `type="tel"` can lead to silent input loss or browser interference that breaks custom validation logic, especially with inputs like `12.345` or `-5`. `type="text"` with `inputmode="decimal"` allows the user to type anything, and I'll handle all validation in JavaScript. The validation regex `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/` and subsequent integer cents conversion will ensure amounts are positive, required, and have at most two decimal places. I'm also building in a check for safe integer limits and a reasonable maximum trip amount to prevent overflow or absurd values.
7.  **Payer `<select>` (`data-testid="expense-payer"`)**: It's vital that this element and its options are always present in the DOM, even if there are no people yet. If there are no people, it will show a prompt like "Add people first" and be disabled. When people are added, options will populate. Visible label is a must.
8.  **Container of the split checkboxes (`data-testid="expense-split"`)**: This container holds *only* the checkboxes, one per person, with their `value` set to the person's name. Any "Select all" functionality will be placed *outside* this container to maintain the integrity of the `data-testid="expense-split"` hook. Default selection will be "everyone," and this state must be preserved if an expense fails validation and the user revises it.
9.  **Add expense button (`data-testid="add-expense"`)**: A standard submit button for the expense form.
10. **Each expense in the list (`data-testid="expense"`)**: Each expense item will have this test ID. I'll ensure they are displayed with newest first, likely by using `unshift` for adding new expenses.
11. **Remove button inside each expense (`data-testid="delete-expense"`)**: Clearly labeled for accessibility (e.g., `aria-label="Remove expense: [description]"`).
12. **Each person's balance (`data-testid="balance"`)**: This is where I'll implement the "even keel" design. It will have `data-person="<name>"` and `data-cents="<signed integer cents>"`. The visual representation will include a "keel bar" that centers on $0.00, with subtle visual cues for owing vs. being owed, reinforcing that this is normal. The text content will be the `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` output, ensuring it passes text content checks while the attributes provide the raw data.
13. **Each settle-up transfer (`data-testid="transfer"`)**: Similar to balances, these will have `data-from`, `data-to`, and `data-cents` attributes, with the formatted currency string as the visible text.
14. **Inline validation message (`data-testid="form-error"`)**: This is a critical detail: "while shown." This means the element *must not exist in the DOM* when there is no active error. This is crucial for Playwright's strict mode, which would fail if multiple `data-testid="form-error"` elements were present. I'll ensure only one error message (either for person or expense form) is visible at a time and is rendered directly within the relevant form's scope.

Beyond the hooks, several other requirements are shaping my thinking:

**Math Requirements**:
*   **Integer Cents**: All calculations will be done in integer cents to avoid floating-point inaccuracies.
*   **Even Splitting**: The logic for distributing leftover cents "one each to the selected people in the order they were added" is clearly defined and will be implemented precisely. I'm storing the `splitBetween` array in the same order as the people were added to the trip, ensuring deterministic calculations and display.
*   **Balances**: The formula `paid[person] - share[person]` is clear. I’ll maintain running totals for `paid` and `share` for each person, ensuring the sum of all balances always equals zero.
*   **Settle Up Algorithm**: The requirement for "at most one fewer transfer than the number of people with a non-zero balance" guides the settle-up algorithm. My plan is to use a greedy approach, sorting debtors and creditors and pairing them up. At each step, at least one participant's balance will be resolved, guaranteeing the $\le k-1$ transfer count. I'll prioritize exact matches to potentially reduce transfers further.

**Currency Formatting**:
*   I will use `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for all monetary displays. This handles Canadian dollar formatting, including currency symbols and decimal places. For negative values, I expect the output to be like `-$12.50`, which is standard and accessible.

**Expense & People List Details**:
*   Expenses will be listed newest first, each with its description, amount, payer, and who it was split between. The "split between" detail will explicitly list names for clarity and testability.
*   People will be added with trimmed, unique names (case-insensitive). Input validation will be handled via `data-testid="form-error"`.

**HTML5 Native Validation (`novalidate`)**:
*   Both forms will have the `novalidate` attribute. This is essential because I want my JavaScript to handle *all* validation and display errors using `data-testid="form-error"`. Native browser validation would interfere by showing its own tooltips or preventing form submission before my logic can run.

**Persistence (`localStorage`)**:
*   The entire trip state (people, expenses) will be saved to `localStorage` for persistence. I'll wrap `localStorage` operations in `try/catch` blocks and include basic JSON structure validation to prevent corrupted storage from crashing the app. A "Reset trip" button with a confirmation will also be included for user convenience.

**Design & Brand Direction**:
*   The brand feel is "Steady, honest, quietly confident," with a nautical/logbook aesthetic. Think muted tones, clean lines, and a focus on clarity. The background will be a warm off-white (`#F4F1EA`), surfaces will be white (`#FFFFFF`) with subtle borders, and primary text will be a dark navy (`#162A38`).
*   The "Even Keel" concept will be visually represented not just in the color palette but in the balance display, using a center-aligned bar to show "owing" and "being owed" as two sides of the same coin.
*   Typography will be `Fraunces` for display and headings, `Plus Jakarta Sans` for UI elements, and `IBM Plex Mono` for numbers.
*   Layout will be responsive, starting as a single-column flow on mobile (360px+) and transitioning to a two-column layout on larger screens, with the ledger column remaining sticky.
*   A live split preview for expenses will show the calculated per-person share as the user types, making the odd-cent distribution transparent and reassuring.

**Edge Cases & Robustness**:
*   **Special Characters**: All user-generated content (names, descriptions) will be handled using DOM APIs (`textContent`, `setAttribute`, `.value = ...`) to prevent XSS vulnerabilities and ensure accurate display of characters like quotes or ampersands.
*   **Form Focus & State Preservation**: Static form inputs will remain mounted. When state updates, only dynamic lists will re-render. Focus will be managed carefully, especially after validation errors or successful submissions. For example, after adding a person, focus will return to the person name input for rapid entry. When an expense is added, the form fields will reset, but the payer selection might persist or reset to the first person, and all split checkboxes will be re-checked by default.
*   **Initial State & Empty States**: The application will gracefully handle its initial state (empty trip) with clear prompts.
*   **Validation Errors**: All validation will be handled client-side with clear, accessible inline messages via `data-testid="form-error"`. If an expense fails validation, the user's typed input for description, amount, payer selection, and split choices will be preserved.

My thought process here is deeply rooted in anticipating how these requirements will be tested and used, focusing on accessibility, robust validation, and a user experience that genuinely embodies the "Even Keel" principle of making shared finances a normal, stress-free part of friendships.

