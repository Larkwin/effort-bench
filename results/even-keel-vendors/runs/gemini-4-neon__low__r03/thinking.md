**My Thought Process for Building "Even Keel"**

Alright, let's break down the development of this "Even Keel" application. My primary goal is to create a robust, self-contained HTML file that meticulously adheres to all specified requirements. This means no external files, just one single, beautiful HTML document.

First, I'm meticulously reviewing each requirement. It's crucial to get this right from the start.

**People Management:**
*   I need to be able to add people. The name input must be validated: it can't be empty, and it needs to be trimmed. Uniqueness is key, and case-insensitivity ("ana" and "Ana" are the same) must be handled.
*   If adding a person fails, there needs to be a clear inline error message, identifiable by `data-testid="form-error"`.
*   When people are successfully added, they need to be displayed in a list, each clearly marked with `data-testid="person"`.

**Expense Tracking:**
*   Expenses have a description, which is required, trimmed, and must not be empty.
*   The amount is critical: it must be in CAD, strictly positive, and formatted to at most two decimal places. I've decided on a specific regex `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/` for validation after trimming, and I'm opting for `type="text" inputmode="decimal"` for the input field. This gives me fine-grained control over decimal precision, avoiding potential browser quirks with `type="number"`.
*   To avoid floating-point precision issues, I'll convert amounts to integer cents. The most reliable way is string manipulation: splitting by the decimal, padding the fractional part to two digits, and then calculating `parseInt(whole || '0', 10) * 100 + parseInt(frac.padEnd(2, '0'), 10)`. This guarantees accuracy.
*   Each expense needs to record who paid. This will be a `<select>` element (`data-testid="expense-payer"`) populated with options for each person.
*   The split needs to be managed. A container `data-testid="expense-split"` will hold checkboxes (`<input type="checkbox" value="PersonName">`) for each person. By default, everyone should be selected. This selection state needs to be maintained – when a new person is added, they should also be checked by default in any open expense form, and when the form resets after adding an expense, all people should be re-selected.
*   Expenses are split equally in integer cents. Any remaining cents (the remainder of the total amount in cents divided by the number of people) will be distributed one by one to selected people, in the order they were initially added to the trip.
*   Expenses must be listed, with the newest appearing first (`data-testid="expense"`). Each entry will show the description, amount, payer, and who it was split between. Crucially, each expense will have a remove button (`data-testid="delete-expense"`).
*   Invalid expense entries must trigger a clear `data-testid="form-error"` message and retain the user's input so they don't have to re-type everything.

**Balances and Settlements:**
*   I need to calculate each person's balance: total paid minus their total share. A positive balance means they are owed money, and a negative balance means they owe money.
*   These balances will be marked with `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`.
*   For settling up, I'll generate a list of transfers (`data-testid="transfer"`). Each transfer will specify `data-from="<name>"`, `data-to="<name>"`, and `data-cents="<positive integer cents>"`.
*   The algorithm for settling up will be greedy: I'll separate debtors (negative balance) and creditors (positive balance). The key is to match the largest debtors with the largest creditors. This greedy approach ensures the minimum number of transfers, which is at most `k-1` where `k` is the number of people with non-zero balances, because each transfer effectively resolves at least one person's balance.

**General Functionality & Design:**
*   Money formatting will be consistent using `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`.
*   Persistence is essential. I'll use `localStorage` to ensure trip data survives page reloads.
*   I'll design for graceful empty states – what the user sees before any people or expenses are added.
*   Responsiveness is a must, from 360px wide up to desktop, ensuring no horizontal scrolling.
*   Accessibility is a high priority: clear labels for all inputs, keyboard navigation, visible focus states, and WCAG AA contrast ratios.
*   The entire application will be contained within a single HTML file, with only Google Fonts being an allowed external resource.

**Branding and Aesthetics ("Even Keel"):**
*   The core color palette is defined: Harbour (`#1F3A4D` - deep navy) and Signal (`#C2462B` - warm red-orange) as anchor colors.
*   Supporting colors include Warm paper/linen (`#F6F4EF`), crisp white (`#FFFFFF`), subtle warm border (`#E2DDD3`), muted slate (`#52606A`), soft harbour tint (`#EEF2F5`), positive sage (`#2A6B4F`), soft sage tint (`#EAF3EE`), and soft signal tint (`#FDF1EE`). These are chosen to ensure WCAG AA compliance and a calm, inviting feel.
*   Typography: Google Fonts will provide `Fraunces` (a confident serif for brand elements and key headings) and `Plus Jakarta Sans` (a legible humanist sans-serif for UI, labels, and tabular numbers, using `font-variant-numeric: tabular-nums`).
*   The voice will be plain, calm, and direct, using "You". The messaging will emphasize that owing money among friends is normal and not a problem. This means negative balances won't be presented as alarming errors but rather in calm, neutral, or warm tones, using the brand colors thoughtfully.

**QA Hooks Verification:**
I've cross-referenced the requirements with the provided `data-testid` list to ensure every interactive element and key data point has the correct hook for automated testing. This includes the main app container (`<main data-testid="app">`), person input and button (`<input data-testid="person-name">`, `<button data-testid="add-person">`), expense inputs and buttons (`<input data-testid="expense-desc">`, `<input data-testid="expense-amount">`, `<select data-testid="expense-payer">`, `<button data-testid="add-expense">`), individual people (`data-testid="person"`), individual expenses (`data-testid="expense"`), delete buttons (`data-testid="delete-expense"`), balance displays (`data-testid="balance"`), and transfer details (`data-testid="transfer"`). The `data-testid="form-error"` hook is also specifically noted for inline validation messages, with the added insight that rendering the element only when an error exists is the most robust approach for automated checks.

**Edge Case: No People Yet:**
I've considered the scenario where there are no people added yet. The expense form inputs will still be present in the DOM, ready to be enabled once people are added. If someone tries to add an expense without people, a clear error message like "Add at least one person before logging an expense" will be displayed using `data-testid="form-error"`. This keeps the UI consistent and the DOM structure predictable for testing.

Now, I'm ready to assemble this into a complete HTML document.

