**My Thought Process for Building "Even Keel"**

Alright, let's dive into crafting this single-file web app for "Even Keel." My primary goal is to create a truly robust, user-friendly, and visually calm application that feels as steady and trustworthy as its name suggests. I want this to be a single, self-contained HTML file, adhering strictly to all functional requirements and QA hooks.

**1. Functional Requirements & QA Hooks: The Blueprint**

*   **Output Format**: The absolute must-have is a single, complete HTML document, starting precisely with `<!doctype html>`. No preamble, no postamble. Just the app.

*   **People Management**:
    *   I need to be able to add people by name.
    *   Crucially, names must be trimmed, not empty, and unique, ignoring case. So, "ana" and "Ana" are duplicates.
    *   Any rejected name entry needs a clear, inline error message, marked with `data-testid="form-error"`.
    *   I need to list everyone on the trip, with each person identified by `data-testid="person"`.
    *   The spec only mentions adding and listing, but I feel a "Clear trip" or "Reset" option would be useful. I'll opt for a subtle, unobtrusive inline "Start a new trip" reset in the footer or header. No jarring `window.confirm` — perhaps an inline two-step confirmation like "Clear trip?" followed by a "Yes, clear" button, to avoid accidental resets. I must ensure no other elements steal `data-testid`s from this.

*   **Expense Management**:
    *   **Fields**:
        *   **Description** (`data-testid="expense-desc"`): Must be a trimmed, non-empty string.
        *   **Amount in CAD** (`data-testid="expense-amount"`): This is tricky. It must be required, greater than 0, and have at most two decimal places. I'm going to use `type="text" inputmode="decimal"` instead of `type="number"`. Why? `type="number"` is notoriously inconsistent across browsers, sometimes clearing invalid input, accepting `e`/`+`/`-`, or showing disruptive native validation popups. `type="text"` lets me control validation precisely via JavaScript, ensuring my custom `data-testid="form-error"` is always the authority and that the user's typed input is preserved on error. I'll also add `novalidate` to the form itself.
        *   Amount validation details: I'll trim the input first. Then, I need a robust regex to ensure it's a positive decimal with one or two decimal places. The regex `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/` seems appropriate. After matching, I'll convert it to integer cents to avoid floating-point inaccuracies. The logic will be: split by `.`, parse the whole and fractional parts, and construct `cents = parseInt(whole || '0', 10) * 100 + parseInt((frac + '00').slice(0, 2), 10)`. I'll then ensure `cents > 0` and that it's a safe integer.
        *   **Who Paid** (`data-testid="expense-payer"`): A `<select>` element, populated with `<option>`s for each person on the trip. The selected value must be a valid person.
        *   **Who it's split between** (`data-testid="expense-split"`): This will be a container holding one `<input type="checkbox">` per person. All people must be selected by default.
    *   **Adding New People Mid-Expense**: This is a critical interaction. If a new person is added to the trip *while* I'm filling out an expense, they *must* be checked by default in the split checkboxes. Existing selections should be preserved. After a successful expense addition, all checkboxes should reset to "everyone selected" by default.
    *   **Payer Preservation**: When a new person is added, if the current payer is still valid, I'll keep them. Otherwise, I'll default to the first person on the trip.
    *   **Splitting Logic**: Expenses will be split equally among selected people using integer cents. Any leftover cents will be distributed one by one to selected people in the order they were added to the trip. This guarantees exact sums. For example, $10.00 (1000 cents) split between Ana, Ben, Cara (in that order) means Ana gets 334, Ben 333, Cara 333. I'll use the `state.people` array (which maintains trip addition order) to filter the split recipients and ensure this order.
    *   **Expense Listing**: Expenses will be listed newest first. Each will have `data-testid="expense"`, showing description, formatted CAD amount, payer, and who it was split between. A `data-testid="delete-expense"` button will be present for each.
    *   **Expense Validation**: Any invalid expense will trigger an inline error (`data-testid="form-error"`) and crucially, **preserve all user input** (description, amount, payer, split selections) so they can easily correct it. When validation passes or an error is cleared, the `data-testid="form-error"` element should not be present in the DOM.

*   **Balances and Settling Up**:
    *   **Individual Balances**: Each person's balance will be `totalPaid - totalShare`, represented in signed integer cents. These will be rendered with `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`. The `data-cents` attribute will be a plain signed integer string (e.g., `"500"`, `"-500"`, `"0"`).
    *   **Settlement Transfers**: The app must generate a list of transfers that brings every balance to zero. The key constraint is using **at most one fewer transfer than the number of people with non-zero balances** (`<= k - 1`). I'll implement a greedy algorithm, potentially prioritizing exact matches first, to achieve this efficiently and deterministically. Each transfer will have `data-testid="transfer"`, `data-from="<name>"`, `data-to="<name>"`, and `data-cents="<positive integer cents>"`.

*   **Money Formatting**:
    *   I'll use `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for all monetary displays.
    *   For balances, I'll adopt a calm, non-judgmental tone. Positive balances will be "Is owed" and negative balances "Owes," without harsh error styling. The brand principle "Owing money between friends is normal, not a problem" is paramount.

*   **Persistence (`localStorage`)**:
    *   All trip data (people, expenses) will be saved to `localStorage` under a clear key like `even-keel-trip-v1`.
    *   I'll include robust `try/catch` blocks for loading and saving to gracefully handle corruption or unavailability.
    *   Expense data saved will include `splitBetween`, `amountCents`, `payer`, `description`, `id`, and `createdAt`.
    *   The crucial part here is that shares and balances must be computed dynamically or deterministically from the saved `people` order and `expense.splitBetween` to maintain consistency.

*   **QA Hooks Double-Check**: I've meticulously reviewed every `data-testid` mentioned: `app`, `person-name`, `add-person`, `person`, `expense-desc`, `expense-amount`, `expense-payer`, `expense-split`, `add-expense`, `expense`, `delete-expense`, `balance`, `transfer`.
    *   **Edge Case: Zero People**: If there are no people, the expense form inputs (description, amount, payer, split, add button) must *remain in the DOM*. Hiding the form entirely would break tests trying to interact with these elements. Instead, I'll display a helpful message in the split section and a clear `data-testid="form-error"` if someone tries to add an expense. The inputs themselves will remain enabled.
    *   **Attribute Safety**: Names with special characters (e.g., `O'Brien`, `A & B`) must be handled safely. I'll use `textContent` or proper HTML escaping to prevent XSS and attribute corruption.

*   **Design & Brand Direction: "Even Keel" Aesthetic**
    *   **Brand Feel**: "Even Keel keeps money between friends simple and fair. It is steady, honest and quietly confident: a well-made tool people trust, not a game and not a bank."
    *   **Core Principle**: "Owing money between friends is normal, not a problem."
    *   **Colour Palette**:
        *   Primary Ink/Structure: **Harbour** (`#1F3A4D` - deep navy).
        *   Accent/Call to Action: **Signal** (`#C2462B` - warm red-orange). I've checked its contrast ratios; it passes WCAG AA for legibility on white and a warm paper background. For darker elements or higher contrast needs, I'll use a deeper `#A93921`.
        *   Background: **Canvas** (`#F5F3EE` - calm, warm paper).
        *   Cards/Sheets: **Surface** (`#FFFFFF`) with subtle borders.
        *   Subtle Tints: **Surface Subtle** (`#EFECE4`).
        *   Body Copy: **Harbour Deep** (`#162A38`) for excellent contrast.
        *   Muted Ink: **Slate Harbour** (`#4E606D`) for secondary text.
        *   Positive Indicator (Owed): **Seafoam Green** (`#245B52`) – subtle, not garish.
        *   "Owes" Indicator: Neutral Harbour slate (`#2F4A5C`) or warm driftwood (`#704A24`) to reinforce the "normal, not a problem" principle.
        *   Focus Rings: High-visibility `#C2462B` for clarity.
    *   **Typography**:
        *   Headings/Brand: **Fraunces** (for its warm, editorial, slightly maritime feel).
        *   Body/UI: **DM Sans** (clean, human, calm).
        *   Monetary Figures: **IBM Plex Mono** with `font-variant-numeric: tabular-nums` for perfect ledger-like alignment.
    *   **Layout**:
        *   Responsive from 360px to desktop.
        *   **Desktop (`>= 860px`)**: Two-column layout.
            *   Left (Input & Activity): People list, Expense form, Expenses list.
            *   Right (Sticky Summary): Balances, Settle up.
        *   **Mobile (`< 860px`)**: Single column stack. I'll order the DOM logically (People -> Expense Form -> Expenses -> Balances -> Settle Up) and use CSS Grid to arrange them visually. This ensures a consistent DOM order for accessibility and keyboard navigation. A compact live trip total bar or anchor links could be useful on mobile with many expenses.
    *   **Micro-interactions**: Subtle hover states, clean transitions, and a minimalist brand SVG logo.

*   **Micro-Interaction & Visual Polish**:
    *   A subtle `3px` Harbour top hairline with a short Signal keel accent.
    *   Brand mark: a minimal SVG logo embodying balance.
    *   People list: tactile chips with monogram circles, using a palette derived from Harbour/Driftwood/Sea-pine for variety, all high contrast.
    *   Split checkboxes: styled custom checkboxes using `accent-color` for full accessibility, contained within `data-testid="expense-split"`, with an external "All/None" toggle.
    *   Expenses list: crisp ledger entries, clear `Remove` button.
    *   Settle up card: Harbour-accented top bar, clear `From` → `To` transfers with Signal arrows.
    *   Balances card: detailed `Paid $X · Share $Y`, clear text, and a subtle keel balance bar (green for owed, navy for owing).
    *   Responsive elements: `box-sizing: border-box`, `overflow-wrap: anywhere`, `word-break: break-word` on text, `min-width: 0` for flex/grid items, touch targets >= 40px.

*   **Accessibility**:
    *   All form controls have associated labels.
    *   Inline errors use `aria-live="polite"` or `role="alert"`.
    *   Semantic landmarks are used.
    *   Visible `:focus-visible` styles.
    *   Strict adherence to WCAG AA contrast ratios.
    *   No reliance solely on colour for information.

Now, with this detailed plan, I will meticulously construct the HTML, CSS, and JavaScript to bring "Even Keel" to life, ensuring every requirement is met with a calm, nautical-steady, and trustworthy implementation.

