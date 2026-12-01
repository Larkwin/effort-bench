**Building Even Keel: A Thoughtful Approach to Expense Splitting**

My process for designing the Even Keel web app began with a deep dive into the requirements, focusing on creating a robust, user-friendly, and visually appealing single-file HTML application. The core objective is to provide a calm, nautical-editorial, and rock-solid experience for managing shared trip expenses.

First, I meticulously broke down the **Core Functional Requirements**:

**People Management:**
*   My priority for adding people is simplicity and robustness. Names need to be trimmed, non-empty, and strictly unique, ignoring case.
*   For validation feedback, I'm committed to clear, inline error messages. Crucially, the `data-testid="form-error"` attribute will only be present on the DOM element *when an error is actively displayed*. This means dynamically adding/removing the element or attribute, ensuring tests targeting this hook only find active errors. Best practice is to render an empty element inside an `aria-live="polite"` container and only attach the `data-testid` when there's an actual error message, or better yet, render the `<p data-testid="form-error">` element itself only when visible.
*   Listing everyone on the trip will be straightforward, with each person clearly marked using `data-testid="person"`.
*   I debated a "Clear Trip" option but decided against it for now to maintain a clean UX and avoid accidental data loss. Removing individuals from the trip also introduces complexity when they're involved in expenses, so I'll stick to adding and listing people cleanly, as per the explicit requirements.

**Expense Tracking:**
*   Adding an expense involves a description (trimmed, non-empty) and an amount in Canadian dollars. The amount validation is critical: it must be greater than zero and have at most two decimal places.
*   **Amount Input Strategy**: I've opted for `type="text" inputmode="decimal"` over `type="number"`. This is because `type="number"` can be quirky with browser-native validation and `input.value` can become an empty string for invalid inputs, which complicates preserving user input on error. `type="text" inputmode="decimal"` allows me to capture the exact string the user typed, handle validation strictly myself, and never block submission with native popups. This ensures my custom inline validation (`data-testid="form-error"`) always takes precedence.
*   **Parsing Amounts**: I'll implement strict parsing. After trimming whitespace and optionally handling a leading `$` (decided against this for simplicity to avoid locale confusion), I'll use a robust regex `/^\d+(\.\d{1,2})?$/` or `/^(\d+(\.\d{1,2})?|\.\d{1,2})$/` to validate formats like `"10"`, `"10.5"`, `"10.50"`, `".50"`. Amounts of `"0"` or `"0.00"` will be rejected as they must be greater than $0.00. Invalid formats like `"-5"`, `"10.123"`, or `"abc"` will trigger specific error messages.
*   **Preventing Floating-Point Errors**: To avoid common floating-point inaccuracies, I'll convert the validated string amount directly into integer cents. This involves splitting by the decimal point, parsing dollars and cents separately, padding cents to two digits, and then calculating `dollars * 100 + cents`. I'll also add a check for `Number.isSafeInteger` to be thorough.
*   **Payer Selection**: This will be a `<select>` element with `data-testid="expense-payer"`, populated with `<option>`s for each person. It's required, so a placeholder will appear if no people are added yet.
*   **Split Distribution**: A container `data-testid="expense-split"` will hold a checkbox for each person. Everyone will be checked by default. When a new person is added to the trip, they will also be automatically checked in the split distribution for any *new* expenses being logged, and importantly, existing expense split selections will be preserved. Crucially, *if an expense submission fails validation*, the description, amount, payer, and split selections will *not* be reset; the user's input will be kept.
*   **Equal Split Calculation**: The logic for splitting amounts will be precise. For a given `amountCents` and a list of `selected` participants (ordered by trip entry), the base share will be `Math.floor(amountCents / selected.length)`, with the remainder distributed one cent at a time to the first `rem` participants in that ordered list. This ensures the sum of shares always equals the total expense amount.
*   Expenses will be listed newest first, each with `data-testid="expense"`. This includes the description, formatted amount, payer, and the clearly listed names of who it was split between. A remove button (`data-testid="delete-expense"`) will be present for each expense.

**Balances and Settling Up:**
*   Each person's balance will be calculated as `totalPaidCents - totalShareCents`. I'm adhering to the principle that "owing money between friends is normal," so balances won't be visually alarming. Positive balances will indicate money owed *to* someone, negative balances mean they *owe* money, and zero means they are even.
*   **Visual Cues**: I'll use calm, balanced visual cues, avoiding harsh error indicators. The color palette will reflect this.
*   **QA Hooks for Balances**: Each balance will have `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`.
*   **Settle Up Transfers**: The core of this feature is generating the minimal number of transfers to bring all balances to zero. The algorithm is guaranteed to use at most `k - 1` transfers where `k` is the number of people with non-zero balances. I'll implement a greedy approach, sorting debtors and creditors by amount (descending), prioritizing exact matches first for cleaner settlements, and then iteratively transferring the minimum of the current debtor's and creditor's amounts until all balances are zero.
*   **QA Hooks for Transfers**: Each transfer will have `data-testid="transfer"`, `data-from="<name>"`, `data-to="<name>"`, and `data-cents="<positive integer cents>"`.

**General Application Features:**
*   **Currency Formatting**: I'll use `new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for consistent and accurate Canadian dollar formatting.
*   **Persistence**: `localStorage` will be used to save trip data (`people` and `expenses`) under a versioned key (`'even-keel-trip-v1'`). Error handling with `try/catch` will ensure graceful degradation if `localStorage` is unavailable or corrupt.
*   **Empty States**:
    *   When no people are added, a calm message will guide the user to start by adding people. The expense form will be present but clearly indicate that people must be added first, ensuring essential form elements remain accessible for automated tests.
    *   When people are added but no expenses, balances will show `$0.00`, and the expenses list will have a "No expenses logged yet" message.
*   **Responsiveness**: The app must be fully responsive from `360px` wide, with no horizontal scrolling. This means careful use of `overflow-wrap: anywhere` and `word-break: break-word` for long text content.
*   **Accessibility**: This is paramount. I'll ensure:
    *   Visible `<label>` elements for all inputs.
    *   `<fieldset>` and `<legend>` for the split checkboxes.
    *   Keyboard navigability with clear `:focus-visible` styles (a 2px solid outline with an offset).
    *   WCAG AA contrast ratios for all text and UI components, carefully chosen from the palette.

Secondly, I've developed a detailed **Visual Design and Brand Craft** for "Even Keel":

*   **Personality**: The brand identity aims for steady, honest, and quietly confident, evoking a nautical editorial ledger or fine Canadian stationery aesthetic, intentionally steering clear of cliché nautical imagery.
*   **Color Palette**:
    *   Primary Ink/Anchor: Harbour `#1F3A4D`
    *   Warm Accent: Signal `#C2462B`
    *   Canvas/Paper: `#F6F4EF`
    *   Surface: `#FFFFFF`
    *   Subtle Tints and Borders: A range of warm, muted tones like `#F0EDE6`, `#DDD7CC`, and `#E9E4DB` for a delicate ledger feel.
    *   Harmonious "Balanced" Green-Teal: `#246158` (Sea Pine) for positive balances, complementing the primary Harbour.
    *   All colors are carefully checked for AA and AAA contrast ratios.
*   **Typography**:
    *   Display/Headings: **Fraunces** (serif, warm, editorial).
    *   Body/UI: **DM Sans** (geometric-humanist, clean, friendly).
    *   Amounts: **DM Sans** with `font-variant-numeric: tabular-nums` enabled for clean decimal alignment, or potentially **IBM Plex Mono** for a stricter ledger feel. I'm leaning towards `tabular-nums` in DM Sans for approachability.
*   **Brand Mark**: A minimalist inline SVG—a horizontal waterline/balance beam with a single Signal dot on the keel line.
*   **Layout & Information Architecture**:
    *   **Header**: A compact, deep Harbour `#1F3A4D` band with crisp cream text for the brand name and a live trip summary (Total Spent, People Count) on the right.
    *   **Main Workspace**: A balanced, asymmetric 2-column ledger grid on desktop (`>= 880px`):
        *   **Left Column (Input & Crew - ~420px)**: The "Trip Crew" card (Add Person form + list) and the "Log an Expense" card.
        *   **Right Column (Ledger & Settlement - ~7fr)**: The "Balances & Settle Up" card (prominently placed for immediate visibility of impact) and the "Expenses" list.
    *   **Mobile Layout (`360px` - `879px`)**: A single column, stacking logically: People -> Log Expense -> Balances/Settle Up -> Expenses.

Finally, I conducted a thorough **Double-Checking of All QA Hooks and Subtle Test Scenarios**:

*   Every data-testid (`app`, `person-name`, `add-person`, `person`, `expense-desc`, `expense-amount`, `expense-payer`, `expense-split`, `add-expense`, `expense`, `delete-expense`, `balance`, `transfer`, `form-error`) has been meticulously planned to ensure comprehensive test coverage.
*   I've paid close attention to edge cases for `data-testid="person"` to ensure its `textContent` is clean for assertions.
*   The `expense-payer` `<select>` will handle the "no people" state gracefully.
*   The `data-testid="expense-split"` container will contain *only* the person checkboxes, with helper buttons placed outside.
*   Input fields will be preserved on validation errors.
*   **XSS Safety**: User input will *never* be interpolated into `innerHTML`. All DOM manipulation will use `textContent` and `setAttribute` to guarantee safety.
*   **Name Uniqueness**: Case-insensitivity is handled via `.toLocaleLowerCase()` comparison, while original casing is preserved for display.
*   **Expense Validation**: I've detailed specific error messages for empty fields, invalid formats, zero amounts, invalid payers, and no selected split participants, using robust regex and clear logic.
*   **Split Remainder Logic**: Traced examples to confirm precise cent distribution and ensure correct ordering based on trip entry.
*   **Newest-First Expenses**: Employing `unshift` for expense storage will ensure correct ordering and deterministic rendering.
*   **Expense Removal**: Confirmed that removing an expense triggers a full state update (save, re-render) without disrupting existing user input in other forms.
*   **Settle-Up Algorithm**: Tested various scenarios to verify the `k-1` transfer guarantee and the effectiveness of prioritizing exact matches.
*   **`localStorage` Structure**: Defined a clear, versioned payload structure.
*   **Formatting Signed Balances**: Ensured `Intl.NumberFormat` will handle positive, negative, and zero balances correctly, with clear visual differentiation.

The **Crafting of UI Details** involved mapping the color palette and typography to specific components:

*   Fonts (`Fraunces` + `DM Sans` + `tabular-nums`) are selected for their readability and brand fit.
*   The header will be a striking but calm deep Harbour band.
*   Cards will feature subtle shadows, borders, and rounded corners on a warm paper background.
*   Person lists will use neat, tag-like elements.
*   The Expense form will have clear input adornments (`$` and `CAD`) and a prominent Signal accent for the "Add expense" button.
*   The Balances section will use subtle color coding (Sea Pine for positive, Harbour for negative, Muted Ink for zero) with clean typographic status.
*   Settle-up transfers will be presented as crisp rows with clear "pays" indicators.
*   Expenses will be listed with clear description/amount pairings and payer/split details.
*   Accessibility considerations, like `:focus-visible` states and `aria-live` regions, are integrated throughout.

Finally, a last check on currency formatting ensures that `'+'` is prepended for positive balances where appropriate for utmost clarity, matching `Intl.NumberFormat`'s behavior while ensuring explicit positive signage. The entire structure will be a single, clean HTML file, making deployment and development straightforward.

