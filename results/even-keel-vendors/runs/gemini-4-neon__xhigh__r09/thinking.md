**My Thoughts on Building "Even Keel"**

Alright, let's dive into the meticulous process of bringing "Even Keel" to life, aiming for a single, perfect HTML file. My primary directive is absolute clarity and adherence to every single requirement, both functional and aesthetic. I need to approach this as if I were personally crafting this tool for a group of friends, ensuring it's not just functional, but also a joy to use and utterly trustworthy.

First, I'm meticulously dissecting the requirements. This isn't just a quick read-through; it's an audit. I need to ensure that every `data-testid` attribute is exact, every functional behavior is captured, and every design principle is translated into code.

**Functional & QA Requirements Audit: The Devil's in the Details**

1.  **QA Hooks:** The first thing on my mind is ensuring all these `data-testid` attributes are perfectly in place. They are the bedrock for automated testing, and precision is key.
    *   `<main data-testid="app">` is the root. Straightforward.
    *   Inputs for person name (`person-name`), expense description (`expense-desc`), and amount (`expense-amount`) are all mapped.
    *   Buttons for adding people (`add-person`) and expenses (`add-expense`) are accounted for.
    *   List items for people (`person`) and expenses (`expense`) are marked.
    *   Crucially, payer selection (`expense-payer`) and the split checkboxes container (`expense-split`) need to be present *always*, even when empty, so tests can reliably find them. If there are no people, the expense form should be visible but perhaps disabled or show a clear `data-testid="form-error"` message prompting the user to add people first. This is vital for test stability and user experience.
    *   The remove button within each expense (`delete-expense`) is a must.
    *   Balance displays (`balance`) need their `data-person` and `data-cents` attributes.
    *   Transfer displays (`transfer`) need `data-from`, `data-to`, and `data-cents`.
    *   **Validation Messages:** This is a critical point – `data-testid="form-error"` should *only* exist in the DOM when an error is actually being shown. It should be removed when the input is valid or the error is cleared. This ensures tests correctly identify when an error is present and avoid false positives. Using `aria-live="polite"` and `role="alert"` for these messages is a good accessibility practice to keep in mind.

2.  **People Management:**
    *   Adding a person is simple: trim whitespace, ensure non-empty, and crucially, unique *ignoring case*. `.toLowerCase()` is my go-to for reliable case-insensitive comparison.
    *   If a name is rejected (duplicate or empty), a clear `data-testid="form-error"` message is essential, and I must preserve what the user typed in the input so they can easily correct it.
    *   The order of people matters for distributing leftover cents. I'll store people as an ordered array.
    *   The spec doesn't explicitly mention removing people, so I'll stick to that. If a "New Trip" functionality is added, that will handle resetting. The `data-testid="person"` element should contain *only* the person's name, ensuring tests that look for `textContent` aren't broken by extra characters like "×".

3.  **Expense Management: The Core Logic**
    *   **Description:** Required, trimmed, non-empty. Standard stuff.
    *   **Amount:** This is where it gets detailed. Required, greater than 0, at most 2 decimal places.
        *   I'm leaning towards `type="text"` with `inputmode="decimal"` for the amount input. This avoids browser native validation quirks that can prevent custom `data-testid="form-error"` messages from appearing. It also provides a numeric keyboard on mobile.
        *   My validation logic will be robust: check for empty, negative, non-numeric characters (beyond a single decimal point), too many decimal places, and zero. For each failure, a specific `data-testid="form-error"` message will appear, and crucially, the exact input the user typed will be preserved.
        *   The conversion to integer cents is paramount to avoid floating-point drift. I'll use a helper function to parse the string input into whole cents using `parseInt` after careful string manipulation and padding.
    *   **Payer:** A `<select>` element, populated with options for each person. If no people are added yet, a placeholder option like "Add people first" will be displayed. When the first person is added, they should ideally be auto-selected.
    *   **Split Between:** This container (`data-testid="expense-split"`) will hold checkboxes for each person. By default, *all* checkboxes must be checked. If 0 are checked on submit, it's an error, again with a `data-testid="form-error"`. I'll ensure the actual `<input type="checkbox">` elements are within this container, with their `value` set to the person's name. Any "Select All/None" controls will be outside this specific `data-testid` container to keep test selectors clean.
    *   **Validation on Submit:** If *any* condition fails (no people, invalid description, invalid amount, no payer, no split selection), an error is shown, and *everything* the user typed and selected must be preserved. This is key for user trust and efficiency.
    *   **Successful Expense Add:** The expense is recorded, prepended to the list (newest first), and the form resets (description cleared, amount cleared, checkboxes reset to all checked, payer to first person).

4.  **Splitting & Integer Cents Math: The Heart of "Even Keel"**
    *   This is where the precision truly matters. The spec is clear: equal split, with leftovers distributed one by one to selected people in the order they were added to the trip.
    *   I'll implement a dedicated function to handle this calculation, ensuring it works with integer cents throughout. This function will take the expense amount and the ordered list of people who are splitting it, and return the exact cents each person is responsible for.
    *   The math must be demonstrably exact: `base = floor(total_cents / num_splitters)`, `remainder = total_cents % num_splitters`. The first `remainder` people in the ordered list get `base + 1` cent, others get `base`. This guarantees the shares always sum up perfectly to the expense amount.

5.  **Balances and Settlement Algorithm:**
    *   **Balances (`data-testid="balance"`):** These need to be calculated dynamically from all expenses. The `data-cents` attribute must hold the signed integer cent value. Positive means "owed to you," negative means "you owe." I'll ensure the signed integer string representation is used (e.g., `"666"`, `"-333"`, `"0"`).
    *   **Settlement Algorithm:** This is another critical piece of logic. The goal is to minimize transfers while ensuring everyone ends up at zero. The algorithm must produce at most `N-1` transfers for `N` people with non-zero balances. I'll implement a greedy approach: pair up the largest debtors with the largest creditors. The goal is to achieve the fewest transfers possible, ideally fewer than `N-1` by finding exact matches. Each transfer needs `data-from`, `data-to`, and `data-cents` (always a positive integer).

6.  **Money Formatting:**
    *   `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` is the golden rule. I'll create a helper function to format cents into Canadian dollars. This ensures consistency and professional presentation. Special care will be taken to handle zero correctly (e.g., `0` cents formats as `$0.00`).

7.  **Persistence (`localStorage`):**
    *   Saving and loading trip data is essential for continuity. I'll use a specific key for `localStorage` (e.g., `'even-keel-trip-v1'`).
    *   All `localStorage` operations will be wrapped in `try...catch` blocks to handle environments where it might be restricted.
    *   On load, I'll thoroughly validate the structure of the data retrieved from `localStorage` to prevent corrupted data from breaking the application.
    *   Changes will trigger immediate saves. Listening for `storage` events to sync across tabs is a thoughtful touch for a seamless user experience.

8.  **Accessibility and Responsiveness:**
    *   This tool must be usable on any device. From `360px` wide phones with no horizontal scrolling to larger desktops. I'll use CSS techniques like `overflow-wrap: anywhere` and `word-break: break-word` on text-heavy elements (like names or descriptions) to prevent overflow.
    *   Every input needs a correctly associated `<label>`. Keyboard navigation must be flawless using semantic HTML (forms, buttons) and logical tab order. Focus indicators (`:focus-visible`) will be crisp and high-contrast.
    *   WCAG AA contrast ratios will be met for all text and UI elements. This is non-negotiable.

**Brand & Design System: Crafting the "Even Keel" Aesthetic**

This is where the product truly comes alive. "Even Keel" needs to feel steady, honest, and quietly confident. It's a tool, not a game, and the design should reflect that grounded professionalism.

1.  **Color Palette:**
    *   **Harbour `#1F3A4D`**: The anchor. Deep, calming navy. This will be my primary for structural elements, headings, and the masthead.
    *   **Signal `#C2462B`**: The accent. Warm, purposeful red-orange. This will be used for primary calls-to-action (`Add expense`, transfer arrows) and validation highlights.
    *   **Canvas `#F6F3EC`**: A warm, natural paper/linen background. Far more inviting than stark white.
    *   **Surface `#FFFDF9`**: A warm off-white for cards and inputs, providing clean contrast.
    *   **Recessed Surface `#EFECE3`**: For subtle UI elements, table headers, or chips.
    *   **Lines/Borders (`#D8D2C5`, `#7C878E` etc.)**: Crisp, warm, and subtle, never heavy. I'll ensure strict adherence to WCAG contrast rules for text and UI elements against these backgrounds.
    *   **Ink (`#192A36`, `#4B5D6B`)**: Varying shades of greyed-out black for text, ensuring readability.
    *   **Sea-pine (`#245C56`)**: A calm, muted green. This will represent "owed money" (positive balances) – serene and reassuring.
    *   **Harmonious "Owing" Color:** Instead of red (which implies error), I'll use **Harbour `#1F3A4D`** or a muted blend of Harbour and Signal for negative balances, reinforcing the "normal, not a problem" principle. The **Even Keel balance rail** will be key here: positive balances extending right in Sea-pine, negative balances extending left in Harbour, with a central keel line. This visual metaphor is brilliant.
    *   **Validation Alerts:** A subtle `--signal-wash` background with a `--signal` border will clearly mark errors without being alarming.

2.  **Typography:**
    *   **`Fraunces` (Serif)** for headings and the brand name – gives that editorial, crafted feel.
    *   **`IBM Plex Sans` (Sans-Serif)** for all UI elements, inputs, and body text, with `font-variant-numeric: tabular-nums` for all currency displays. This pairing provides warmth and gravitas with the serif, and modern, honest, precise utility with the sans-serif.

3.  **Layout & Information Architecture:**
    *   **Masthead:** Clean, purposeful. Logo + Name + Tagline + Trip Summary (`Total spent`, `people count`). A subtle Harbour bar with a Signal accent. A "New trip" button with a calm inline confirmation.
    *   **Desktop (`>= 900px`):** A two-column layout.
        *   **Left Column (The Log):** People panel (add person form + list of names), Log Expense panel (all expense inputs), Expenses List (newest first). This flows naturally for adding data.
        *   **Right Column (The Settlement):** Balances card (showing each person's status and the subtle keel bar), Settle Up card (the actionable transfers). These are sticky on desktop, always visible.
    *   **Mobile (`< 900px`):** A single, clean column stack: People -> Log Expense -> Balances -> Settle Up -> Expenses List. This respects the natural workflow. A subtle jump link for "Settle Up" might be useful for long expense lists.
    *   **Interaction:** Forms will submit cleanly, focus will move intelligently, and transitions will be smooth but restrained.

4.  **Visual Craft Details:**
    *   **Cards:** Warm paper `#FFFDF9` on linen canvas `#F6F3EC`, with subtle borders and shadows.
    *   **Pills/Chips:** Tactile, rounded, with gentle background tints.
    *   **Checkboxes:** Custom-styled pills that are fully accessible and visually distinct when checked/unchecked.
    *   **Buttons:** Primary CTAs in Signal, ghost/secondary in Harbour.
    *   **"Even Keel" Balance Rail:** The centerpiece for the balance card – a subtle, horizontal visual meter showing relative debt/credit around a central "even keel" line.

**Deep-Dive into Edge Cases: Fortifying the Design**

1.  **Special Characters & XSS:** Absolutely no `innerHTML`. All dynamic content will be inserted via `textContent` or `.setAttribute` to prevent any XSS vulnerabilities. Emoji, accented characters, quotes – handled correctly by DOM APIs.
2.  **Name Uniqueness:** Case-insensitive, whitespace-trimmed checks are key. Error messages will be specific.
3.  **Expense Validation:** The `parseAmountCents` function will be robust, handling all specified edge cases and returning specific error messages while preserving user input. A single `[data-testid="form-error"]` will be active at any time across the entire app by clearing errors in other forms when a new one is shown.
4.  **Checkbox States:** Managing checkbox states when adding new people mid-expense is crucial. I'll track *unchecked* people, so new additions are checked by default. On successful submission, all checkboxes reset to checked. Reading the actual DOM checked state on submit is the ultimate guarantee.
5.  **Expense Removal:** Instantaneous removal, no blocking modals, immediate recalculation. Focus management after removal is important for keyboard users.
6.  **Math Purity:** Dedicated functions for share calculation, balance computation, and transfer generation are essential. These must operate purely on integer cents.
7.  **`localStorage` Sanitization:** Rigorous validation on load is required to handle corrupted data.
8.  **Mobile First (`360px`):** Every element will be designed with the smallest screen in mind, ensuring no horizontal scrolling and graceful wrapping. Flexbox and `min-width: 0` will be my friends.

This level of detail is what makes a product feel polished and trustworthy. It's about anticipating every user action, every potential error, and every subtle aesthetic choice. The single HTML file requirement means all CSS and JavaScript must be inline, which will demand careful organization and scoping to maintain readability.

I'm ready to start building, focusing on each of these points with extreme care. The goal is a tool that is not only functional and bug-free but also a pleasure to interact with, reflecting the calm, honest, and fair nature of "Even Keel."

