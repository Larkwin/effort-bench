**My Thought Process for Building "Even Keel"**

Alright, let's break down how I'd approach building "Even Keel," that self-contained HTML trip expense splitter. The core goal is a robust, user-friendly, and perfectly functional tool, all within a single HTML file. My thinking process is structured around meticulously fulfilling each requirement, paying close attention to user experience, accessibility, and the subtle but crucial details that make an application truly shine.

First off, the foundation: **the single HTML file requirement**. This means all HTML, CSS, and JavaScript will be embedded directly. The very first thing that will hit the browser is `<!doctype html>`, and from there, it’s a structured document with embedded `<style>` and `<script>` tags. No external links, except for the approved Google Fonts.

Then, the **core requirements checklist** is my blueprint. I'm going through each point as if I'm building it myself, anticipating the user's interaction and the system's response.

For **People**:
*   Adding a person by name is straightforward: a dedicated input field.
*   **Trimming names and uniqueness**: This is critical. As soon as a name is entered, I'll trim whitespace from both ends. Then, I'll compare the lowercase version of the new name against the lowercase versions of all existing names. If it's a duplicate, an immediate, clear error message will pop up.
*   **Error messaging**: This is where `data-testid="form-error"` comes in. It's not just about showing an error; it's about showing it *inline* and *only when shown*. This means the element should ideally be dynamically added or shown, and importantly, *removed* when the error condition clears. This is crucial for automated tests to reliably find an error element when one exists and not find anything when the input is valid.
*   **Listing people**: Each person added will be presented clearly, likely in a list format. Crucially, each person's representation will have the `data-testid="person"` attribute, making them easily identifiable for testing.

Next, **Expenses**:
*   Each expense needs a **description** (`data-testid="expense-desc"`) and an **amount**. The amount has strict rules: Canadian dollars, required, greater than zero, and at most two decimal places.
*   **Who paid** (`data-testid="expense-payer"`) is a dropdown (`<select>`) populated with the names of the people added to the trip.
*   **Who it's split between** (`data-testid="expense-split"`) is handled by checkboxes. By default, *everyone* will be checked. This implies that when an expense is added, the system will need to generate a checkbox for each person, with their name as the `value`.
*   The **add expense button** (`data-testid="add-expense"`) triggers the validation and addition of the expense.
*   **Splitting evenly in integer cents** is a core calculation. I'll convert the amount to cents immediately to avoid floating-point issues. The remainder logic (distributing leftover cents to the first people added to the trip) needs careful implementation to ensure the total split equals the exact amount paid.
*   **Listing expenses**: Newest first is a standard `unshift` operation on an array. Each expense listing (`data-testid="expense"`) must show all its details: description, formatted amount, payer, and who it was split amongst.
*   **Removing an expense** (`data-testid="delete-expense"`) is vital. This action must trigger a recalculation of balances and settle-up plans.
*   **Rejecting invalid expenses**: Similar to adding people, invalid expense entries will trigger an inline error message (`data-testid="form-error"`), and importantly, *retain* the user's input so they don't have to retype everything.

The heart of the application lies in **Balances and Settling Up**:
*   **Each person's balance** is calculated as `total paid - total share`. A positive balance means they are owed money, and a negative balance means they owe money. These balances will be marked with `data-testid="balance"`, along with `data-person` and `data-cents` attributes containing the signed integer cent value.
*   **The "Settle up" feature** is a complex but critical algorithm. The requirement for at most `k - 1` transfers (where `k` is the number of people with non-zero balances) strongly suggests a greedy approach. My plan is to separate people into debtors and creditors, then iteratively match the largest debtor with the largest creditor, or handle exact matches first, to minimize transfers. Each transfer will have `data-testid="transfer"`, `data-from`, `data-to`, and `data-cents` (always positive cents for a transfer).

**General requirements** are about polish and robustness:
*   **Money formatting**: `new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` is the standard. I'll ensure it's used consistently for displaying all monetary values. For balances, I'll consider how to represent positive/negative clearly. Displaying "Owed $X" and "Owes $Y" alongside the formatted currency is a good, human-readable approach.
*   **Persistence**: `localStorage` is the go-to for keeping trip data across reloads. I'll need to handle cases where `localStorage` is missing, corrupted, or full gracefully. A "Start a new trip" option with an inline confirmation (not `window.confirm` which can be disruptive) is a good addition for usability.
*   **User Experience**: Clean empty states, responsiveness across devices (especially ensuring no horizontal scrolling on 360px width), and overall accessibility (labels for all inputs, keyboard navigation, visible focus states, WCAG AA contrast) are paramount.
*   **Plain HTML, CSS, JS**: This is the constraint I'm working within. All styling will be in a `<style>` block, and all logic in a `<script>` block.

**QA Hooks Verification**: I'm going through the `data-testid` list with a fine-tooth comb. Each one is essential for testing. The detailed notes on `data-testid="form-error"` (dynamically shown/hidden, not present when valid) and how `expense-payer`, `expense-split` behave when people are added or during invalid submissions are crucial for a robust implementation that passes automated tests reliably. The requirement to keep user input on invalid expense submissions is a key UX detail.

**Amount Validation Specifics**: The decision to use `<input type="text" inputmode="decimal" novalidate>` is a strategic one. This avoids browser native validation quirks and gives me full control over parsing and validation using regular expressions and integer arithmetic for cents. The detailed regex `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/` and the subsequent cent conversion logic, including handling `.50` or `5.`, are carefully considered to be precise and robust.

**Cent Splitting Algorithm**: The trace examples for splitting cents confirm the logic: divide total cents by the number of participants, get a base amount and a remainder. Distribute the remainder one by one to the first participants in the trip's established order. This ensures exact sums.

**Balance and Settle Up Algorithms**: The mathematical guarantees that the sum of balances is zero and the reasoning behind the `k - 1` transfer limit are sound. I'll implement the greedy algorithm, potentially with an exact-match pre-pass, ensuring deterministic output through sorting.

**Edge Cases**: I'm thinking about names with special characters (handled by `textContent` and DOM APIs), duplicate names (case-insensitive), long text (wrapping), zero expenses, single-person trips, and the critical behavior when adding people while an expense is being drafted. Deleting expenses also requires careful focus management for keyboard users.

**Visual Design**: The "Even Keel" theme evokes calm, clarity, and fairness. The colour palette (`Harbour #1F3A4D` and `Signal #C2462B`), font choices (`Fraunces`, `IBM Plex Sans`, `IBM Plex Mono`), and layout (responsive grid with a sticky summary on desktop) are all geared towards this. The idea of a central "keel line" for balances, with positive extending one way and negative the other, is a powerful visual metaphor that reinforces the app's name and purpose. WCAG AA contrast ratios are checked rigorously.

**Layout and IA**: The shift from a two-column desktop layout to a single-column mobile flow is standard and well-defined. The semantic HTML structure and careful DOM ordering are key for both SEO and accessibility.

**Accessibility Details**: Explicitly checking for visible `<label>` elements for every input, using `aria-invalid` and `aria-describedby`, and ensuring clear `:focus-visible` styles are non-negotiable. Tab order and logical flow are considered.

**Copy and Tone**: The language will be plain, calm, specific, and friendly. Phrases like "Owed" and "Owes" are preferred over potentially alarming financial jargon.

**Responsive Width at 360px**: I'm mentally simulating how each UI element will adapt. Padding, margins, flexbox wrapping, and word-breaking are all considered to ensure a seamless experience on small screens without any horizontal overflow.

**Keyboard Accessibility**: This is a continuous consideration. Every interactive element must be focusable and clearly indicate its focused state.

In essence, my process is one of meticulous planning, anticipating user actions and system responses, rigorous validation, and a deep commitment to user experience, accessibility, and the specific technical constraints of the project. Each requirement, no matter how small, is a critical piece of the puzzle that contributes to the overall quality and usability of "Even Keel."

