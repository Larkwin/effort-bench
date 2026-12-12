**My Thought Process for Building "Even Keel"**

Okay, diving into this project, my primary goal is to create a single, self-contained HTML file that manages trip expenses with a focus on fairness and clear communication. I'm going to meticulously go through each requirement and QA hook to ensure everything is covered perfectly.

First, the fundamental structure: it *must* be a single HTML file, starting right with `<!doctype html>`, no preamble. It'll contain just plain HTML, CSS, and JavaScript, with the sole exception of Google Fonts for our chosen typography.

Next, the core functionalities.

**Handling People:**
I need a way to add people to the trip. Their names must be unique, case-insensitive, and trimmed. When I try to add a duplicate or an empty name, a clear inline error message should appear, specifically marked with `data-testid="form-error"`. Every person added will be listed, identifiable by `data-testid="person"`. I'm contemplating whether to allow removing people, but the prompt only explicitly asks for *adding* and *listing*. For simplicity and to avoid complex edge cases (like deleting someone with expenses), I'll stick to just adding for now. If the user wants to clear everything, a subtle "Clear trip" button with an inline confirmation (not `window.confirm` to avoid test interference) in the footer would be a nice touch for resetting the whole state.

**Managing Expenses:**
This is where the real complexity lies. Each expense needs:
*   A description: required, trimmed, and non-empty.
*   An amount: in Canadian dollars, strictly positive, and with at most two decimal places.
    *   The parsing is crucial. I can't just rely on `type="number"` because browsers can be too lenient or too strict for good testing. I'll use `type="text"` with `inputmode="decimal"` and then validate rigorously using regex and string manipulation to avoid floating-point issues entirely. I'll parse cents as integers. For instance, `"12.345"` is out, as is `"0"`, `"-5"`, or `"abc"`. `"12"`, `"12.5"`, `"12.50"`, and even `"1,200.50"` (though I'll stick to plain numbers for input, letting formatting handle commas) should be parseable. I'll specifically check for negative inputs and ensure the cents part, when parsed, is greater than zero.
*   Who paid: a dropdown (`<select data-testid="expense-payer">`) populated with the names of people on the trip.
*   Who it's split between: a set of checkboxes (`<input type="checkbox">`) within a `data-testid="expense-split"` container. By default, everyone should be checked. When a new person is added, they should automatically be checked in future expense splits. If an expense submission fails validation, *all* current input values (description, amount, payer, and which checkboxes are checked) must be preserved. If there are no people on the trip yet, the expense form should probably show a hint like "Add at least one person above..." rather than being completely disabled, to ensure QA hooks remain stable.

The split needs to be equitable. If an expense of `amountCents` is split among `n` people, the calculation will be `base = floor(amountCents / n)` and `remainder = amountCents % n`. Each person gets `base + (i < remainder ? 1 : 0)` cents, distributed in the order they were added to the trip. This guarantees exact cents and avoids floating-point math.

Expenses will be listed in the UI, newest first, with each entry clearly marked by `data-testid="expense"`. This includes the description, formatted amount, payer, and the names of everyone it was split between. Crucially, each expense will have a "Remove" button (`data-testid="delete-expense"`).

**Balances and Settling Up:**
For each person, I'll calculate their balance: `totalPaidCents - totalShareCents`. A positive balance means they are owed money; a negative one means they owe. These will be displayed using `data-testid="balance"` along with `data-person` and `data-cents` attributes. The display order should match the order people were added to the trip.

A key design principle is "Owing money between friends is normal." So, the visual treatment for balances will be calm and matter-of-fact, not alarming. I'll use the brand's anchor colors thoughtfully: Harbour navy for positive/settled, and a warm Signal rust/terracotta for negative balances, avoiding harsh red.

The "Settle up" section will list the minimum number of transfers (at most `k-1` where `k` is the number of people with non-zero balances) needed to bring everyone to zero. I'll use a greedy two-pointer algorithm on sorted debtors and creditors. First, I'll try to match exact debits/credits to clear pairs, then process the remaining largest debtor against largest creditor. Each transfer will be clearly marked with `data-testid="transfer"` and have `data-from`, `data-to`, and `data-cents` attributes.

**QA Hooks are Paramount:**
I'll be cross-referencing every requirement against the specified QA hooks: `app`, `person-name`, `add-person`, `person`, `expense-desc`, `expense-amount`, `expense-payer`, `expense-split`, `add-expense`, `expense`, `delete-expense`, `balance`, `transfer`, and `form-error`. The `form-error` hook needs special attention: it should *only* exist in the DOM when an error is actively shown. This is critical for reliable automated testing. If there's an error on the "Add Person" form, and then I trigger one on the "Add Expense" form without fixing the first, only one `form-error` should be visible at a time, achieved by clearing errors from other forms upon submission.

**Money Formatting:**
All monetary values will use `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`. I'll ensure amounts like `12.5` are formatted as `$12.50` and that negative balances are displayed correctly (e.g., `-$12.50`). For balances, I'll display the formatted amount and a clear textual status ("gets back", "owes", or "all even").

**Persistence:**
The app's state (people and expenses) will be saved to `localStorage` under a key like `'even-keel-trip-v1'`. I'll wrap `localStorage` operations in `try/catch` blocks and validate the loaded data structure to prevent corruption from breaking the app.

**Design and Aesthetics ("Even Keel"):**
This is where the brand personality comes alive.
*   **Personality**: Steady, honest, quietly confident. A blend of tactile, paper-and-ink ledger clarity with modern Swiss utility.
*   **Anchor Colors**: Harbour `#1F3A4D` (deep navy) as the primary ink and for strong elements, and Signal `#C2462B` (rust/terracotta) as a decisive accent for focus and validation. I've mentally verified the WCAG AA contrast ratios for these colors against background options like warm linen (`#F5F2EB`) and crisp white (`#FFFEFB`). Supporting colors will be subtle and earthy, like a muted slate for secondary text and a calm sea-pine for positive accents.
*   **Typography**: `Fraunces` for headings and display text (warm, bookish, confident), `DM Sans` for UI and body text (clean geometric warmth), and `IBM Plex Mono` for numbers and currency (crisp ledger honesty).
*   **Layout**: A balanced two-column layout on desktop, with a compact, purposeful header. The left column will house the people list, the expense form, and the list of expenses. The right column will be a sticky summary showing balances and settle-up transfers. On mobile, it will stack vertically in a logical flow: People -> Add Expense -> Balances/Settle Up -> Expenses. I'm prioritizing zero horizontal overflow and using `overflow-wrap: anywhere` for long user-entered text.
*   **Interactive Elements**: Clean, accessible styling for inputs, buttons, and checkboxes. Crisp focus indicators using `:focus-visible` and custom `accent-color` for checkboxes. Tab order will be impeccable. Labels will be clearly associated with their inputs.

**Edge Cases and Robustness:**
*   **Duplicate Names**: Handling case-insensitivity and whitespace trimming rigorously for names.
*   **HTML Escaping**: Ensuring all user-generated content (names, descriptions) is escaped when displayed to prevent XSS. `textContent` and standard attribute setting methods will be used.
*   **Long Text**: Ensuring no horizontal scrolling on any screen size by employing `min-width: 0`, `overflow-wrap: anywhere`, and `word-break: break-word`.
*   **Splitting Logic**: Specifically handling edge cases like tiny amounts split among many, and ensuring leftovers are distributed correctly according to the trip order. Also, verifying that a payer can be outside the split group, or even split only with themselves.
*   **Expense Validation Messages**: Providing specific, helpful messages for various invalid inputs (empty, non-numeric, too many decimals, zero amount, missing payer, no split recipients). Crucially, keeping user input intact on validation failure.
*   **Form Error Consistency**: Ensuring only one `form-error` is present at a time across the two forms.
*   **State Management**: When adding a person, existing expense form data must be preserved, and the new person checked by default in split options. Payer selection should also be managed gracefully.
*   **Expense Deletion**: Immediate re-rendering of balances and transfers, plus accessible focus management after deletion.

Every detail, from the precise formatting of currency to the `data-testid` attributes and the subtle visual cues reflecting the brand's personality, is being considered to create a functional, reliable, and aesthetically pleasing application. I'm meticulously checking each requirement against the QA hooks to ensure complete coverage.

