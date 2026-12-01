**Navigating the Blueprint: Crafting the "Even Keel" Trip Expense Splitter**

My objective here is clear and precise: to architect a singular, self-contained HTML web application for "Even Keel," a trip expense splitter. This isn't just about functionality; it's about meticulous adherence to specific requirements: precise functional mandates, crucial QA `data-testid` hooks for automated testing, robust accessibility standards, and a deeply considered brand design, all while ensuring a calm, utility-driven nautical aesthetic.

**Deconstructing the Requirements and QA Hooks:**

The foundation of this project lies in the strict interpretation of the provided QA hooks. I must ensure:

*   The `<main>` element carries the `data-testid="app"`.
*   For **People management**:
    *   The person name input is marked with `data-testid="person-name"`.
    *   The "add person" button gets `data-testid="add-person"`.
    *   Each individual person displayed in the roster receives `data-testid="person"`.
    *   Critically, person names must be trimmed, non-empty, and unique, ignoring case differences (e.g., "ana" and "Ana" are considered the same).
    *   Any inline validation message, when it's visible, must be identified by `data-testid="form-error"`. The requirement is that this element should *only* exist in the DOM when an error is actively being displayed. This means I need to conditionally render it, ensuring it's removed when the error clears.
*   For **Expenses**:
    *   The description input needs `data-testid="expense-desc"`. It must be required and trimmed non-empty.
    *   The amount input requires `data-testid="expense-amount"`. This field has a dual constraint: it must be greater than zero and contain at most two decimal places. For robust validation and to precisely capture user input (even malformed strings that browsers might silently discard with `type="number"`), I'll opt for `type="text"` with `inputmode="decimal"`. This allows me to implement strict parsing, ensuring that input like `12.345` or `abc` is rejected cleanly with a clear error message, while preserving the user's exact entry. My validation logic will focus on the pattern `^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$` after trimming, and a subsequent check that the parsed integer cents are greater than zero.
    *   The payer selection element (a `<select>` dropdown) is tagged with `data-testid="expense-payer"`. Its option values must correspond to the person's name.
    *   The container for expense split options must have `data-testid="expense-split"`. Within this, each person on the trip will have a corresponding `<input type="checkbox">`, its `value` set to their name. By default, everyone will be checked. A crucial consideration is how newly added people affect existing expense drafts; they should automatically be checked in the split options, and upon successful expense submission, all split checkboxes should reset to a checked state for the *next* expense.
    *   The "add expense" button is marked with `data-testid="add-expense"`. I need to handle the scenario where there are no people on the trip; in this case, the form should either be disabled or, more proactively, clicking the "add expense" button should display a specific `form-error` message, like "Add at least one person to the trip before logging an expense." This ensures the form elements are consistently available for inspection by automated tests, even in an empty state.
    *   The split calculation must be done in integer cents. The algorithm is: `share = Math.floor(totalCents / k)` and `rem = totalCents % k`, where `k` is the number of selected people. The first `rem` individuals in the selected list (ordered by their addition to the trip) receive `share + 1` cents, and the rest receive `share` cents. This guarantees exact sums.
    *   The list of expenses must display newest items first. Each item, with `data-testid="expense"`, should show its description, formatted Canadian dollar amount, payer, the individuals it was split amongst, and a remove button, `data-testid="delete-expense"`.
*   For **Balances and Settling Up**:
    *   Each person's balance is identified by `data-testid="balance"`, paired with `data-person="<name>"` and `data-cents="<signed integer cents>"`. This includes zero balances.
    *   Settle-up transfers will have `data-testid="transfer"`, along with `data-from="<name>"`, `data-to="<name>"`, and `data-cents="<positive integer cents>"`.
    *   The core algorithm for transfers is a greedy matching of the largest debtor (most negative balance) with the largest creditor (most positive balance). This method is guaranteed to produce a maximum of `N - 1` transfers for `N` people with non-zero balances, ensuring efficiency and determinism. I'll ensure sorting by debt/credit amount and then by trip order for consistent results.
*   **Currency Formatting**:
    *   I'm mandated to use `const cadFormatter = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });`.
    *   The critical nuance here is displaying negative balances without resorting to "alarmist red." The brand emphasizes that "owing money between friends is normal, not a problem." My approach will be to use `cadFormatter.format(cents / 100)` directly. The `en-CA` locale usually formats negative numbers with a leading hyphen (`-$1,234.50`), which is clear and non-alarming. I will pair this with calm textual indicators like "is owed," "owes," or "even" to provide context. For example, displaying `cadFormatter.format(cents / 100)` and a label like "Owes" for negative amounts, and "Is owed" for positive amounts, maintains both the exact formatted output and its human-readable meaning.

**Embracing the "Even Keel" Brand and Design Language:**

The aesthetic is paramount: a calm, steady, nautical-utility vibe.

*   **Color Palette**:
    *   **Harbour `#1F3A4D`**: This deep navy will be my primary structural ink, used for headers, core layout elements, and primary button text. It provides a solid, grounding anchor.
    *   **Signal `#C2462B`**: This warm red-orange will serve as a strategic accent. It's my "maritime signal flag" color, reserved for primary Calls To Action (like the "Log expense" button), active focus states, and subtle visual cues such as a thin top rule or validation error borders. I've already verified that white text on `#C2462B` provides sufficient contrast (around 5.0:1), meeting WCAG AA standards for normal text. I might consider a slightly darker shade for hover states for improved contrast.
    *   **Backgrounds & Neutrals**: I envision a warm, chart-paper-like canvas (`#F5F3EE`), card surfaces in crisp white (`#FFFFFF`) or a subtle ledger tint (`#ECE8DF`), and borders in muted stone (`#D5CFC3`). Muted ink (`#4A5D6B`) will handle secondary text, offering good contrast against both white and canvas backgrounds.
    *   **The "No Alarmist Red" Rule**: This is key. Negative balances will NOT be rendered in bright red. Instead, I'll use the Harbour navy or a calm neutral. Positive balances could lean towards a muted seafoam/slate-teal, and "even" states will be a clear, understated stone. Signal `#C2462B` is exclusively for intentional UI actions and errors, not for signifying debt.
*   **Typography**: A thoughtful typographic trio will define the brand's voice:
    *   `Fraunces`: For the main brand wordmark and section headings, its optical sizing and subtle serif nature evoke a sense of refined, calm editorial quality with a hint of maritime logbook warmth. I'll use a steady weight like 600.
    *   `Plus Jakarta Sans`: This will be my workhorse for general UI text, offering excellent legibility and a clean, modern feel.
    *   `IBM Plex Mono`: For tabular data like dollar amounts and balances, this monospaced font will provide crisp alignment and a professional ledger-like appearance, crucial for financial clarity.
*   **Layout**: The app will be responsive, adapting from a 360px mobile width up to approximately 1080px for larger screens.
    *   **Header**: A compact, grounded bar featuring the "Even Keel" title (likely in Harbour ink on the warm canvas), potentially a subtle SVG emblem (a geometric hull or waterline), trip summary stats (total spent, number of people), and a discreet "Reset trip" button. This reset button will require a two-step confirmation to prevent accidental data loss, steering clear of native `confirm()` dialogs which can be intrusive.
    *   **Desktop Two-Column Layout**:
        *   **Left / Primary Column**: This area will house the core interaction flows:
            1.  **People on the trip**: Input for adding new individuals, followed by a roster of those already added.
            2.  **Log an expense**: The form for new expense entries.
            3.  **Expense log**: A chronological list of all logged expenses, newest first.
        *   **Right / Ledger Column (Sticky)**: This sidebar will provide an overview and settlement actions:
            1.  **Settle up**: A prominent, calm section displaying the calculated transfers needed to zero out all balances, or a clear "Everyone is even" state.
            2.  **Balances**: A summary of each person's net balance.

**Edge Case Management and QA Rigor:**

Every potential user interaction and automated test scenario has been anticipated:

*   **Person Names**: Rigorous trimming, empty checks, and case-insensitive duplicate detection are standard. The addition of a new person will automatically update the payer dropdown and ensure the new person is checked in the expense split options. Handling of special characters in names will rely on `textContent` and safe DOM manipulation, not raw string interpolation, to prevent injection or parsing issues.
*   **Expense Validation**: The critical condition of zero people on the trip will trigger a specific `form-error`. Description and amount validation are strict. For the amount, the `parseAmountToCents` function I've devised is designed to eliminate floating-point precision errors by working exclusively with integer cents, validating format, ensuring positivity, and handling inputs like `.50` or `12` correctly. Payer and split selections must also be validated to ensure at least one person is selected for splitting.
*   **Leftover Cents**: The distribution of cents, ensuring the first `rem` selected people receive an extra cent, will be clearly calculated and displayed, offering transparency.
*   **Expense List & Removal**: Unshifting new expenses into an array and rendering in reverse ensures "newest first" ordering. Removing an expense will trigger an immediate recalculation of all balances and transfers, without affecting any in-progress form drafts.
*   **Form Draft Persistence**: I will ensure that when users add a person, delete an expense, or trigger other UI updates, the content of the expense form (description, amount, payer, split selections) is preserved. Upon successful expense submission, only the description and amount fields will clear, while payer selection may persist or reset to the first person, and all split checkboxes will reset to checked.
*   **Validation Error Display (`data-testid="form-error"`)**: The `form-error` element will be conditionally rendered and removed to strictly adhere to the "while shown" requirement, preventing spurious elements from interfering with testing.
*   **Settle Up Algorithm**: The greedy algorithm using `Math.min` and the careful shifting of debtors and creditors guarantees the minimum number of transfers and deterministic outcomes. I have validated its proof that transfers will always be `<= N-1`.
*   **`localStorage` Persistence**: Data will be persisted using `localStorage`, with `try...catch` blocks to handle potential storage restrictions and robust validation of loaded data to prevent app crashes from corrupted storage.

**Refining Visual Craft and User Experience:**

The goal is a genuinely calm, tactile experience, like a well-crafted maritime ledger for friends.

*   **Visual Hierarchy**: A clear distinction will be made between the header (Harbour ink on canvas, perhaps with a crisp double rule), main content, and summary stats.
*   **Responsive Grid**: A fluid, single-column layout on mobile, expanding to a balanced two-column structure on larger screens. The placement of Settle Up and Balances will intelligently follow the DOM order on mobile while CSS Grid positions them in the right-hand column on desktop.
*   **Micro-details**:
    *   **Live Split Preview**: A subtle caption beneath the split selection, showing the per-person breakdown of the current expense amount as the user interacts with checkboxes, offering immediate feedback on the math.
    *   **Expense Card Clarity**: Each logged expense will clearly show description (bold Harbour), formatted amount (IBM Plex Mono), payer, and explicitly list all individuals it was split among.
    *   **Balance Breakdown**: For each person, I'll display their paid amount, their share, a status pill ("Gets back," "Owes," "Even"), and the final formatted CAD balance. This transparency is key to the "calm" experience.
    *   **Settle Up Messaging**: Clear messaging for empty states, situations where everyone is even, and the count of transfers required. Transfers themselves will be presented as `FROM pays TO — AMOUNT`, with explicit names and amounts.
*   **Accessibility**: Strict adherence to WAI-ARIA standards: explicit labels for all form controls, fieldsets for related controls (like split checkboxes), focus indicators (`:focus-visible`) on all interactive elements, and robust color contrast ratios (above WCAG AA, aiming for AAA where possible) for all text and UI elements. A 360px width check will ensure no horizontal overflow and that all elements are comfortably usable at small screen sizes.

Every aspect, from the exact `data-testid` attributes to the nuanced color choices and interaction design, has been meticulously planned to create an application that is not only functional but also a pleasure to use, embodying the calm, reliable spirit of "Even Keel."

