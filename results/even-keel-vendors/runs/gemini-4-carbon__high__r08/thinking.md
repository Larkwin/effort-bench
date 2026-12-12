**My Thought Process for Building "Even Keel"**

As I approached this task, my primary goal was to meticulously craft an HTML document that not only met every functional requirement but also embodied the sophisticated and user-centric design principles of "Even Keel." I meticulously dissected the prompt, treating each requirement, QA hook, brand cue, accessibility concern, edge case, and mathematical detail as a critical constraint guiding my design and implementation.

**1. Deconstructing the Requirements: Functionality First**

My initial pass focused on understanding the core mechanics:

*   **HTML Structure**: The absolute non-negotiable was delivering a single, self-contained HTML file, starting exactly with `<!doctype html>` and ending with `</html>`. No preamble, no markdown. This meant all CSS and JavaScript needed to be embedded.
*   **People Management**: Names must be unique (case-insensitive, whitespace-trimmed), added sequentially, and presented in that exact order. Crucially, the `data-testid="person"` elements must contain *only* the person's name for reliable testing. I noted that individual person deletion wasn't specified and decided against adding it to maintain simplicity and avoid potential referential integrity issues with expenses.
*   **Expense Management**: Expenses have descriptions, amounts, payers, and split participants. Each expense must be removable, and the list should be newest first. The prompt's strict requirement for using `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for all money formatting was a key detail.
*   **Core Calculations**: The heart of the app lies in the cent-level splitting and settlement.
    *   **Even Splitting**: Expenses must be split equally, with any remainder distributed one cent at a time to selected people in their trip-addition order. This required a robust algorithm to handle integer cents precisely and avoid floating-point errors.
    *   **Balances**: Each person's balance is `paid - share`. Positive means owed, negative means owes. This balance must be displayed with `data-person` and `data-cents="<signed integer cents>"`.
    *   **Settle Up**: The app must generate a list of transfers to zero out all balances using at most `k-1` transfers for `k` people with non-zero balances. This pointed towards a greedy settlement algorithm, potentially optimized for exact matches.
*   **Persistence**: `localStorage` is essential for maintaining the trip's state across reloads. This means robust saving and loading logic, including data validation on load.

**2. Diving Deep into QA Hooks and Test Expectations**

This section was paramount for building a testable and robust application. I analyzed each `data-testid` and its implications:

*   **`[data-testid="app"]`**: The root element. Straightforward enough.
*   **`[data-testid="person-name"]` & `[data-testid="add-person"]`**: These inputs and buttons form the person-adding mechanism. I immediately thought of using a `<form>` element, ensuring Enter key submission worked naturally. Critically, upon successful addition, the input should clear; upon rejection, it should retain user input for better UX and testing.
*   **`[data-testid="person"]`**: The most significant insight here was that `textContent` must be *only* the name. Any extra characters like " × " would break tests expecting just the name. This reinforced the need for clean DOM manipulation.
*   **`[data-testid="expense-desc"]` & `[data-testid="expense-amount"]`**: The input fields for expenses. The prompt's warning about native HTML validation blocking JS validation was a huge red flag. This immediately led to the decision to use `novalidate` on all forms and implement all validation purely in JavaScript, ensuring `[data-testid="form-error"]` is always the single source of truth for validation feedback.
    *   For `expense-amount`, the choice of `type="text" inputmode="decimal"` over `type="number"` was deliberate. It offers greater flexibility with user input (accepts `.50`, `5`, `5.`, etc. gracefully), works better with mobile keyboards, and ensures `input.value` perfectly preserves user typing, as required when validation fails. The detailed cent-parsing logic was crucial here.
*   **`[data-testid="form-error"]`**: The "while shown" requirement was critical. This implied the element should *only* exist in the DOM when an error is active. Even more importantly, the realization that `screen.getByTestId('form-error')` (or Playwright's `page.getByTestId`) would fail if *two* such elements existed simultaneously led to the design of a single, unified error state for the entire app, preventing conflicts between the "add person" and "add expense" forms.
*   **`[data-testid="expense-payer"]`**: This select input needs to dynamically populate with people's names. The default state when no people exist was a key consideration: a placeholder option that disappears once people are added.
*   **`[data-testid="expense-split"]`**: This container must hold only one checkbox per person. The default state is "all checked," and the user's unchecked state must be preserved across re-renders if they are still drafting an expense. The use of a `<fieldset>` and `<legend>` emerged as the best practice for accessibility.
*   **`[data-testid="add-expense"]`**: This button, like `add-person`, must never be disabled in a way that prevents Playwright clicks. JavaScript validation handled by `[data-testid="form-error"]` is the preferred mechanism.
*   **`[data-testid="expense"]`**: Ordered newest first. The content must be precise: description, formatted amount, payer, and *explicitly listed* split participants (not just a count).
*   **`[data-testid="delete-expense"]`**: No `window.confirm()`. This is a critical point for headless testability. Deletion must be immediate, and focus management after deletion is an important accessibility consideration.
*   **`[data-testid="balance"]`**: The `data-cents` attribute must be a *signed integer string*. The display text needs to be informative and align with the brand voice.
*   **`[data-testid="transfer"]`**: `data-cents` must be *positive integer cents*.

**3. Considering Brand, Aesthetics, and User Experience ("Even Keel")**

This was where the project moved beyond pure functionality to become a *product*. I internalized the "Even Keel" ethos:

*   **Personality**: Steady, honest, confident, trustworthy, like a well-made tool, not a game or a bank. This informed every design choice.
*   **Colours**: `#1F3A4D` (Harbour) and `#C2462B` (Signal) were the anchors. My critical analysis of Signal's contrast ratio against light backgrounds revealed it wasn't sufficient for small text on `canvas` backgrounds. This led to strategic use: Signal for primary CTAs, focus rings, and directional elements, while using darker shades of Harbour or custom "Deep Signal Ink" for text on light backgrounds to ensure WCAG AA compliance everywhere. The "waterline/keel" concept for balance visualization was born here – a departure from typical fintech "green=good, red=bad" to a more neutral, symmetrical representation of owing/being owed.
*   **Typography**: I selected `Newsreader` for gravitas and a literary feel, `Plus Jakarta Sans` for clarity and warmth in UI elements, and `IBM Plex Mono` for tabular numeric precision, especially for currency.
*   **Layout**: The responsive design was planned with mobile-first principles, transitioning from a single column to a two-column ledger on larger screens. The distinct roles of input/setup (left column/top) versus output/settlement (right column/bottom) became clear.
*   **Voice**: Plain, calm, specific, and direct ("you"). This was applied to all user-facing text, especially error messages and helper captions. The specific phrasing for errors like "Ana is already on this trip. Give one of them a last initial to tell them apart" or balance descriptions like "is owed" or "owes" stems directly from this.
*   **The Principle**: "Owing money between friends is normal, not a problem." This fundamentally shaped the balance display – no alarming reds for debt, but a calm, symmetrical representation.

**4. Architectural Decisions for Robustness and Maintainability**

To ensure the application was not just functional but also resilient and maintainable, I made several key architectural choices:

*   **DOM Manipulation**: The biggest realization was the danger of re-rendering entire sections blindly, which would wipe out user input and keyboard focus. I committed to targeted DOM updates:
    *   Inputs (`person-name`, `expense-desc`, `expense-amount`) retain their `value` property unless explicitly cleared upon successful action.
    *   Selects and checkboxes for payers/splits are updated dynamically but preserve user choices where appropriate.
    *   Error messages are dynamically inserted/removed from a specific mount point, ensuring only one `[data-testid="form-error"]` exists at a time.
    *   Lists (people, expenses, transfers, balances) are updated by adding/removing specific elements rather than wholesale recreation where possible, except for the expense list which is re-rendered newest-first.
*   **State Management**: A centralized state object for `people` and `expenses` would drive all UI updates.
*   **Event Handling**: Delegated event listeners for dynamic elements (expenses, transfers) where appropriate, alongside direct listeners for form submissions.
*   **Accessibility**: Visible labels for *every* input and control were a strict requirement. The use of `<fieldset>`/`<legend>` for checkbox groups and ensuring `:focus-visible` states were prominent and contrasting was crucial.
*   **Input Sanitization**: Using DOM properties (`element.value`, `element.textContent`, `element.dataset`) directly instead of `innerHTML` or string concatenation when setting values derived from user input is paramount to prevent XSS and ensure correct handling of special characters in names and descriptions.

**5. Edge Case Analysis and Algorithm Verification**

I ran through numerous scenarios to stress-test the logic:

*   **Empty States**: What does the app look like with 0 people, 0 expenses? With people but no expenses? These needed calm, helpful prompts.
*   **Input Validation Details**: Every possible invalid input for names and amounts was considered, ensuring specific, helpful error messages and that user input was preserved as per the prompt. The intricate logic for parsing dollar amounts into cents was painstakingly detailed.
*   **Cent Splitting Logic**: The `computeShares` function was designed and mentally traced to ensure it correctly handled remainders based on the *order of people on the trip*, not the order of checkboxes.
*   **Transfer Generation Logic**: The `computeTransfers` function was designed to handle exact matches first, then greedy settlement, proving mathematically that it would always use `≤ k-1` transfers and be deterministic.
*   **`localStorage` Resilience**: Error handling around `getItem` and `setItem` was planned, as was validation of loaded data.
*   **Special Characters**: The implication for DOM manipulation when names contained `'`, `<`, `>`, `&`, etc., was addressed by sticking to safe DOM API usage.
*   **Focus Management**: Ensuring focus didn't jump erratically or disappear, especially after form submissions or item deletions, was a key accessibility and UX consideration.

By following this rigorous, step-by-step process, layering functionality, QA hooks, brand identity, and robust architectural patterns, I arrived at the final HTML document. Every line of code and CSS within that file is a direct result of this detailed, first-person thought process.

