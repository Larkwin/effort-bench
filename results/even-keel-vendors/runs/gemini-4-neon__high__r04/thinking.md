**My Thought Process for Building "Even Keel"**

Alright, let's dive deep into crafting this trip expense splitter, "Even Keel." My primary goal is to build something incredibly solid, reliable, and pleasant to use – a tool that feels as steady and dependable as a well-maintained vessel. Every detail needs to be considered, from the precise technical requirements to the nuanced emotional connection users will have with the interface.

First, the absolute bedrock: **technical and QA requirements**. I need to ensure zero bugs and perfect contract adherence. This means meticulously going through the checklist item by item.

1.  **Self-contained HTML**: The entire application must reside within a single `<!doctype html>` document. No extraneous preamble or postamble. This is non-negotiable.

2.  **External Resources**: Only Google Fonts allowed. No frameworks, build tools, or external scripts. This forces a lean, efficient, and highly controllable implementation.

3.  **QA Hooks**: This is crucial for testing and automation. I need to ensure every interactive and display element has the exact `data-testid` attribute as specified:
    *   The main app container: `<main data-testid="app">`.
    *   For adding people: `<input data-testid="person-name">` and `<button data-testid="add-person">`.
    *   Listing people: each person element gets `data-testid="person"`.
    *   For logging expenses: `<input data-testid="expense-desc">`, `<input data-testid="expense-amount">`, `<select data-testid="expense-payer">` (with person names as values), and the split container `<div data-testid="expense-split">` containing individual `<input type="checkbox">` for each person (values are names).
    *   The add expense button: `<button data-testid="add-expense">`.
    *   Listing expenses: each expense element `<div data-testid="expense">`, including its own `<button data-testid="delete-expense">`.
    *   For balances: `<div data-testid="balance">` needs `data-person` and `data-cents` attributes.
    *   For settlement transfers: `<div data-testid="transfer">` needs `data-from`, `data-to`, and `data-cents` attributes.
    *   **Inline Validation**: This is a key interaction point. Any validation message displayed must use `data-testid="form-error"`. The requirement to *only* render this element when an error is shown, and keep it within a polite `aria-live="polite"` container, is critical for a clean DOM and robust testing. This means no lingering `data-testid="form-error"` elements when no error is active. I'll manage this by ensuring AT MOST ONE `form-error` is ever in the DOM at any time.

4.  **People Management**:
    *   Adding people must be straightforward: trimmed, non-empty, and unique names (case-insensitive).
    *   Rejections need a clear inline message via `data-testid="form-error"`, and the user's typed input should be preserved.
    *   The list of people (`data-testid="person"`) must be dynamic.
    *   The spec doesn't explicitly ask for removing people, and I'll stick to that to avoid complexity. A "Start fresh" or "Reset trip" functionality could be nice for users, but it needs an inline, two-step confirmation to prevent accidental data loss, not a disruptive `window.confirm`. For now, I'll focus on the core features and keep the UI clean.

5.  **Expense Management**:
    *   **Description**: Required, trimmed, non-empty.
    *   **Amount (CAD)**: This is where things get fiddly. Required, greater than zero, max 2 decimal places. I'm going with `type="text" inputmode="decimal"` over `type="number"`. Why? `type="number"` has inconsistent browser validation, can silently strip invalid input, and behaves strangely with scientific notation or excessive decimals. Using `type="text"` with JavaScript validation gives me precise control. I'll use a robust regex and string manipulation for parsing cents to avoid any floating-point inaccuracies. The parser I've designed handles strings like `"100"`, `"12.5"`, `".50"`, and rejects invalid formats, negatives, and excessive decimals. It also checks for `Number.isSafeInteger` to prevent overflows. I'll ensure the form has `novalidate` to prevent browser pop-ups from interfering with my custom inline errors.
    *   **Payer**: A `<select>` element populated with people's names. Defaults to the first person added or keeps the current selection if valid.
    *   **Split Between**: A container (`data-testid="expense-split"`) with checkboxes for each person. **Everyone is checked by default**. When a new person is added, they should also be checked by default in any existing split lists. Upon successful expense submission, all split checkboxes reset to checked. Crucially, if 0 people are on the trip, the expense form should show a clear message and the payer/split inputs should reflect this state gracefully, perhaps with disabled options and helpful text, or by showing a specific `data-testid="form-error"` for this scenario.
    *   **Validation**: If no one is checked, a `data-testid="form-error"` is displayed. Importantly, when an expense is rejected for any reason, all user input (description, amount, payer, checkboxes) must be preserved.

6.  **Splitting Math**: This is the core calculation. I'll work exclusively in **integer cents** to avoid floating-point hell. The rule for remainders is key: distribute leftover cents one by one to the selected participants **in the order they were added to the trip**. This ensures shares always sum up exactly to the expense amount. I've outlined a `computeShares` function that handles this deterministically.

7.  **Balances Calculation**: Straightforward: `total paid` minus `total share`. Positive means owed, negative means owes. The sum of all balances must always be zero. The `data-cents` attribute will store signed integer cents.

8.  **Settle Up Algorithm**: This needs to be efficient and minimal. The goal is to show the fewest transfers to bring everyone to zero. The algorithm will identify debtors and creditors, and then use a greedy approach, prioritizing exact matches first (which zero out two people in one transfer), then iteratively matching the largest debtor with the largest creditor. This guarantees at most `k-1` transfers for `k` people with non-zero balances. All transfer details (`data-from`, `data-to`, `data-cents`) must be precise. If everyone is settled, a clear "Everyone is settled up" message will appear.

9.  **Expenses List**: Newest expenses first. Each needs to clearly show description, formatted CAD amount, payer, and who it was split between. The list of split participants should always be explicit (e.g., "Split between Ana, Ben, Cam") for clarity and testability. Each expense must have a remove button with `data-testid="delete-expense"` and an accessible label.

10. **Money Formatting**: I'll use `Intl.NumberFormat` for Canadian dollars (`'en-CA'`), ensuring consistent currency formatting. Cents will be safely divided by 100 for display, and balances will be presented with clear positive/negative indicators and plain language ("is owed," "owes," "even").

11. **Persistence**: `localStorage` is the way to go. The entire trip state (`{ people, expenses }`) will be saved and loaded, with robust error handling for `localStorage` unavailability or corruption. Every action that mutates state triggers an immediate save.

12. **Design & Brand: "Even Keel"**: This is where the "tactile, warm, nautical-adjacent utility" comes into play.
    *   **Personality**: The tool should feel honest, dependable, and quietly confident. Like a trusted friend helping settle up after a shared adventure.
    *   **Core Principle**: Owing money between friends is normal, not a problem. This means avoiding aggressive red for negative balances.
    *   **Color Palette**: Built around `Harbour #1F3A4D` and `Signal #C2462B`.
        *   `Canvas/Paper`: `#F6F3EC` (warm, like nautical chart paper).
        *   `Surface/Card`: `#FCFBF8` (crisp ivory).
        *   `Primary Ink`: `#172A38` (deep, for readability).
        *   `Secondary Ink`: `#4A5D6A` (slate).
        *   `Harbour Anchor`: `#1F3A4D` for headers, primary buttons.
        *   `Signal Anchor`: `#C2462B` for accents, active states, primary expense logging button – it's warm, not alarming.
        *   `Balanced/Owed`: Sea-Pine `#1D5E55`.
        *   `Settled/Even`: Slate `#4A5D6A`.
        All colors will be checked against WCAG AA contrast ratios.
    *   **Typography**:
        *   `Fraunces` (600/700) for the "Even Keel" wordmark and section headings – adds a touch of humanistic craft.
        *   `Plus Jakarta Sans` (400-700) for UI labels and body text – clean and friendly.
        *   `IBM Plex Mono` (500) for all monetary figures – provides tabular alignment and a ledger-like feel.
    *   **Visual Structure**:
        *   **Header**: A `#1F3A4D` bar with a subtle `#C2462B` "waterline" accent. Minimalist brand mark, wordmark, tagline, and a compact trip summary. A "Start fresh" button with inline confirmation.
        *   **Main Workspace**: A two-column layout on desktop (`<main data-testid="app">`).
            *   **Left Column**: People list (inline form, person chips), Expense Logging (fields with clear labels, split checkboxes, primary "Add expense" button).
            *   **Right Column (Sticky)**: Balances (visual keel gauge, text display), Settle Up (clear transfer instructions).
        *   **Mobile Responsiveness**: Everything stacks into a single, well-managed column with generous touch targets and careful consideration for text wrapping. The DOM order will remain logical for tab navigation across all screen sizes.
    *   **Key Visual Elements**:
        *   A subtle SVG brand mark in the header.
        *   Custom-styled checkboxes that remain accessible and keyboard-friendly.
        *   A "keel gauge" balance bar for quick visual scanning.
        *   Fast, smooth CSS transitions respecting `prefers-reduced-motion`.

**Edge Cases & QA Scenarios**: I've meticulously considered:
*   Duplicate/invalid person names (case/whitespace insensitive).
*   Expense validation (empty fields, invalid formats, zero amounts, payer/split selection).
*   Preserving user input on rejection.
*   Correctly updating payer dropdowns and split checkboxes when people are added.
*   Ensuring absolute safety against XSS by using `textContent` and DOM manipulation, never raw `innerHTML`.
*   Precise `data-cents`, `data-person`, `data-from`, `data-to` attributes.
*   Thorough testing of the settlement algorithm with various scenarios.
*   Clean focus management after removing an expense.
*   Full keyboard navigation and accessibility (`aria-live`, `role="alert"`, `fieldset`/`legend`, `label for`, `:focus-visible`).
*   Contrast ratios checked across the board.

In essence, every decision is driven by a desire for a robust, clear, and exceptionally user-friendly experience that embodies the "Even Keel" metaphor. I want this to feel less like a transactional app and more like a silent, competent partner in navigating the sometimes awkward waters of shared expenses among friends.

