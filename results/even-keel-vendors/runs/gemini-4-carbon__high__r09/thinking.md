**My Thought Process for Building "Even Keel"**

As I approach this project, my primary objective is to meticulously translate the intricate requirements and brand vision of "Even Keel" into a robust, self-contained HTML file. Every decision, from the semantic structure of the HTML to the precise CSS styling and JavaScript logic, is guided by a deep understanding of the prompt's nuances and the user's expert expectations. I'm operating under strict constraints: a single HTML file, plain HTML/CSS/JS, no frameworks, and only Google Fonts for external resources. My goal is to create a tool that feels like a well-crafted, reliable analog instrument for managing shared trip expenses, embodying the "steady, honest, and quietly confident" ethos of the "Even Keel" brand.

Here's a breakdown of my thought process, addressing each requirement and design consideration:

**1. Understanding the Core Brand: "Even Keel"**

*   **Metaphor & Emotion:** The name "Even Keel" immediately conjures a nautical, steady, and fair image. This isn't about gamified finance or alarming debt warnings. It’s about the natural, normal act of friends sharing costs. The feeling should be one of trust, calm, and quiet confidence. Think of a well-made field ledger or a marine chart – functional, precise, and reassuring.
*   **Brand Principle:** "Owing money between friends is normal, not a problem." This is paramount. It dictates a significant departure from typical financial app UIs.
    *   **Color Palette:** The specified colours, **Harbour** (`#1F3A4D` – deep navy) and **Signal** (`#C2462B` – warm red-orange), are anchors. They need to be used intentionally. Red-orange for negative balances or "owes" is not a danger signal; it's a matter-of-fact marker, like a buoy or a mark on a nautical chart. The contrast math (`#FFFFFF` on `#C2462B` is `4.995:1`, passing WCAG AA for normal text) gives me confidence we can use it effectively and accessibly. The neutral palette (`#F6F4EF` for paper, `#FCFBF8` for cards, `#DDD8CE` for borders) further reinforces this steady, tactile feel. Muted inks (`#4A5D6B`) are essential for readability and maintaining visual calm.
*   **Target Audience:** Groups of friends on trips, often using phones or sharing a laptop. This implies a need for clear, accessible UI, especially on smaller screens, and efficient workflows for quick logging and at-a-glance understanding.

**2. Typography: The Foundation of Trust**

The choice of fonts is critical for conveying the brand's personality. I need something that feels precise, honest, and well-crafted.
*   **Heading/Brand:** 'Source Serif 4' or 'Newsreader' offer a crisp, editorial feel, reminiscent of old ledgers or maritime almanacs. 'Source Serif 4' feels particularly sturdy and honest.
*   **UI/Body:** 'IBM Plex Sans' is a superb choice. Its design bridges man-made precision with human warmth, and its partnership with 'IBM Plex Mono' for tabular figures is perfect. This combination evokes a sense of engineered reliability and clear, honest data display, just like a professional tool.
*   **Google Fonts Integration:** The specified Google Fonts URL (`https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,500;8..60,600;8..60,700&display=swap`) ensures these high-quality fonts are loaded efficiently and reliably.

**3. Detailed Functional & QA Requirements: The Rock-Solid Core**

This section is where I meticulously dissect every `data-testid` and functional requirement. This isn't just about implementing features; it's about anticipating how automated tests will interact with the UI and ensuring zero ambiguity or brittle selectors.

*   **`<main data-testid="app">`:** The prompt explicitly states "The `<main>` element wrapping the app". This is crucial for Playwright's `getByTestId('app')` and subsequent `within()` queries. I will ensure the *entire* app, including header elements, resides within this `<main>` tag.
*   **People Management:**
    *   **Input & Add:** `<input type="text" data-testid="person-name">` and `<button type="submit" data-testid="add-person">` will be part of a `<form>` to allow natural Enter key submission.
    *   **Person Representation:** Each person in the list will have `data-testid="person"`. The critical insight here is that the `data-testid="person"` element should contain *only* the person's name as its text content. This ensures `expect(person).toHaveText('Ana')` and `expect(person).toContainText('Ana')` both pass reliably, even if underlying DOM structure changes slightly.
    *   **Validation:** Trimming names, enforcing uniqueness (case-insensitive), and handling empty inputs are critical. The error message will appear under `data-testid="form-error"`.
*   **Form Error Handling (`data-testid="form-error"`)**: This is a major QA insight. Playwright's strict mode will fail if *more than one* element matches `getByTestId('form-error')`. Therefore:
    1.  The `form-error` element should only exist in the DOM *when an error is active*.
    2.  Each form (People, Expense) will have *at most one* error message displayed at any given time.
    3.  Submitting one form will clear any stale error from the *other* form, ensuring only one `data-testid="form-error"` can ever be present. This is vital for robust testing.
*   **Expense Inputs & Validation (`data-testid="expense-desc"`, `data-testid="expense-amount"`)**:
    *   **Description:** Simple text trimming and non-empty validation.
    *   **Amount:** This is complex. I'll use `<input type="text" inputmode="decimal">` to ensure mobile keyboards are appropriate and the input accepts various string formats for later parsing. Native `<input type="number">` can be problematic with `fill()` and precision. The validation logic must handle:
        *   Empty/whitespace inputs.
        *   Non-numeric strings.
        *   Negative numbers.
        *   Zero.
        *   More than two decimal places.
        *   Crucially, the conversion to **integer cents** must be mathematically precise, avoiding floating-point errors. Parsing string representations directly for cents is key.
        *   The validation messages must be calm and informative, e.g., "Enter a valid dollar amount, like 18.50."
    *   **Preserving Input:** When validation fails, the user's typed input for description, amount, payer, and split selections must remain intact. This is standard UX and prevents tedious re-entry.
    *   **`novalidate` attribute:** All forms will have `novalidate` to ensure our custom JavaScript validation logic (and `data-testid="form-error"`) always fires, preventing native browser validation pop-ups from interfering with testing.
*   **Payer (`data-testid="expense-payer"`)**: A `<select>` element populated with the names of people currently on the trip. If no people are added yet, it will show a placeholder like "Add someone first".
*   **Split Between (`data-testid="expense-split"`)**: A container for checkboxes, one per person.
    *   **Default State:** All people are selected by default.
    *   **Dynamic Updates:** When a new person is added to the trip, their checkbox will appear and be checked. If the user is mid-way through filling an expense and adds a person, the new person's checkbox appears checked, while the user's previous selections are preserved.
    *   **Helper Controls:** "Select All" / "Clear" buttons will be placed *outside* `data-testid="expense-split"` to avoid interfering with the QA hook's specific definition (which is for the *container of the checkboxes themselves*).
    *   **Accessibility:** Each checkbox will be correctly associated with its label via `for`/`id` or direct nesting within `<label>`, and the entire group will be wrapped in a `<fieldset>` with a `<legend>`. I will use `appearance: none` with custom styling for checkboxes, ensuring they are keyboard-focusable and visible via `:focus-visible`.
*   **Expense Splitting Math:** This is the most mathematically intensive part.
    *   **Integer Cents:** All calculations must use integer cents to avoid floating-point issues.
    *   **Remainder Rule:** The specified logic for distributing leftover cents to individuals based on their trip addition order is critical. I need to filter the `people` array in its original order to determine the order of remainder distribution.
    *   **Sum Check:** The sum of all calculated shares for an expense must *exactly* equal the expense amount in cents. This is a vital invariant.
    *   **Live Preview:** A subtle, real-time display of the split calculation as the amount and selected people change will significantly enhance user trust and understanding.
*   **Expense Listing & Removal (`data-testid="expense"`, `data-testid="delete-expense"`)**:
    *   **Order:** Expenses must be listed newest first. Prepending to the state array (`expenses.unshift()`) is the most robust way to ensure this, even for same-millisecond additions in automated tests.
    *   **Content:** Each expense item needs description, formatted CAD amount, payer, and *explicitly listed* split members. Listing all split members is important for tests that might assert specific names are present in the expense item.
    *   **Removal:** Deleting an expense must trigger immediate recalculation of balances and settlement transfers, along with `localStorage` updates.
*   **Balances (`data-testid="balance"`)**:
    *   **Calculation:** `Total Paid - Total Share`. Positive means owed, negative means owes.
    *   **`data-person` & `data-cents`:** These attributes are for precise testing. `data-cents` will store the signed integer amount (e.g., `"2000"`, `"-1000"`, `"0"`).
    *   **Formatting:** Money will be formatted as Canadian dollars using `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`. I will display the formatted amount alongside a calm status label ("is owed", "owes", "even"). The visual design will incorporate a "keel gauge" to represent balance, reinforcing the brand.
    *   **Invariant:** The sum of all balances across all people must always be zero.
*   **Settle Up Algorithm (`data-testid="transfer"`)**:
    *   **Goal:** Minimize transfers, aiming for at most `N-1` transfers for `N` people with non-zero balances.
    *   **Algorithm:** A greedy approach, matching the largest debtor to the largest creditor at each step, sorting by amount and then original trip order, is optimal. Each transfer must eliminate at least one non-zero balance.
    *   **`data-from`, `data-to`, `data-cents`:** These attributes are for precise testing of transfers. `data-cents` will always be a positive integer.
    *   **Empty States:** When no expenses exist, or when all balances net to zero, appropriate calm messages will be displayed, and no transfers will be shown.
*   **Persistence (`localStorage`)**:
    *   All application state (people, expenses) will be saved to `localStorage` on every change.
    *   On load, state will be restored from `localStorage`.
    *   Robust error handling (`try...catch`) around `localStorage` operations is necessary to prevent crashes in restricted environments.
    *   Data validation on load will prevent corrupted storage from breaking the app.
    *   A subtle, confirmed "Reset Trip" option is a good UX consideration for a real-world product, though not explicitly required by QA hooks.

**4. Visual & Aesthetic Craft Details: The "Feel" of the Tool**

This is where the brand truly comes alive.
*   **Colour Tokens:** I'll define CSS variables for the colours to ensure consistency and ease of use.
*   **Typography:** As discussed, 'Source Serif 4' for headings, 'IBM Plex Sans' for body, and 'IBM Plex Mono' for numbers.
*   **Brand Elements:**
    *   **Horizon Rule & Emblem:** A subtle two-tone bar (`Harbour` + `Signal`) and a minimal geometric emblem will anchor the header.
    *   **Transfer Cards:** Styled as clear, calm vouchers, featuring the directional arrow and the precise CAD amount.
    *   **Balance Ledger:** The "keel gauge" is key here – a visual representation of balance centered on zero, with `Harbour` for positive and `Signal` for negative, reinforcing the brand metaphor.
    *   **Live Split Preview:** Dynamic display of how the amount is split, including remainder distribution, right below the checkboxes.
*   **Responsiveness:** Ensuring a seamless experience from `360px` to desktop is crucial. This involves careful use of flexbox, grid, `overflow-wrap: break-word`, `word-break: break-word`, and `min-width: 0` on elements that might contain long text. Touch targets (min 44px) will be considered.
*   **Focus States:** Clear `:focus-visible` styles will be applied to all interactive elements, reinforcing accessibility and usability.

**5. Deep Dive into Edge Cases & QA Scenarios: Stress-Testing the Logic**

This phase is about anticipating every possible user interaction and automated test scenario to prevent bugs.

*   **Names with Special Characters:** Using `document.createElement` and `textContent`/`setAttribute` (or string escaping) for names prevents XSS and selector errors from names like `O'Connor`, `Jean-Luc`, or `<script>`. Checkbox `.value` will correctly handle these due to its DOM property nature.
*   **Expense Form State Preservation:** Critical for user experience. Form inputs will retain their state (text, cursor position) when people are added/removed or when the expense list re-renders. Checkboxes will update dynamically, and the split remainder preview will update live.
*   **Timestamp Collisions:** Expense creation timestamps need to be unique to ensure correct "newest first" sorting. Using `unshift` on the state array is the most deterministic approach.
*   **Empty States:** All sections must have clear, calm empty states for when there are no people or no expenses.
*   **Keyboard Navigation & Accessibility:** All interactive elements must be reachable and usable via keyboard, with visible focus indicators. Labels will be correctly associated with inputs.

**Final Check against QA Hooks:**
I have systematically mapped every `data-testid` requirement to a specific DOM element and its expected behavior. The handling of `data-testid="form-error"` (single instance, visible only when needed) is a critical takeaway from this step. The precise attributes on `balance` (`data-person`, `data-cents`) and `transfer` (`data-from`, `data-to`, `data-cents`) are essential for robust testing frameworks.

In essence, my process is one of meticulous planning, deep empathy for the user and the brand, and a relentless pursuit of detail. By anticipating edge cases and QA requirements upfront, I aim to build not just a functional application, but one that is genuinely delightful, trustworthy, and impeccably crafted.

