**Project Plan and Design for "Even Keel"**

My primary goal here is to meticulously design and implement "Even Keel," a single-file, self-contained HTML web application. I've gone through the requirements with a fine-tooth comb, ensuring every functional detail and QA hook is accounted for.

First, I've laid out all the required `data-testid` attributes for testing, making sure they match precisely. This includes elements for the main app container, person name input, add person button, individual people in the list, expense inputs (description, amount, payer select), split checkboxes, add expense button, individual expenses, delete buttons, balance displays (with person name and signed cents), and settle-up transfers (from, to, and amount in cents). I've also paid special attention to the `data-testid="form-error"`, noting that it should *only* be present in the DOM when an actual error message is being displayed, and preferably removed when cleared.

Moving onto the functional requirements:

**People Management:** I need to allow users to add people by name. The system must trim whitespace from names, reject empty names, and enforce uniqueness, ignoring case. If a duplicate name is entered, a clear inline error message should appear. The list of all trip participants needs to be displayed, each clearly marked.

**Expense Logging:** This is a core part.
*   **Description:** Must be required, trimmed, and non-empty.
*   **Amount:** This needs robust validation. It must be a positive number, denominated in Canadian dollars, with at most two decimal places. I'll use a regex like `^\d+(\.\d{1,2})?$` after trimming, and crucially, I'll parse this into integer cents to avoid floating-point inaccuracies. The amount must also be greater than zero cents.
*   **Payer:** A single person must be selectable from a dropdown.
*   **Split:** Expenses can be split between one or more people. By default, everyone should be selected. When a new person is added to the trip, they should automatically be checked for splits. Upon successful expense addition, the form should reset for the next entry.
*   **Splitting Logic:** The split must be calculated in integer cents. When the amount doesn't divide evenly, the leftover cents will be distributed one by one to the selected individuals in the order they were added to the trip. This ensures the total shared amount always equals the expense amount precisely.
*   **Expense List:** Expenses should be listed with the newest appearing first. Each entry needs to show its description, amount, payer, and who it was split amongst. Every expense should have a delete button.
*   **Validation Errors:** Similar to people, any invalid expense submission should result in a clear inline error message, and the user's entered data should be preserved.

**Balances and Settling Up:**
*   **Individual Balances:** I need to calculate each person's balance as total paid minus total share, expressed in integer cents. A positive balance means they are owed money, and a negative balance means they owe. These balances will be displayed with specific test IDs and attributes.
*   **Settle-Up Transfers:** The system needs to generate a list of transfers to bring everyone's balance to zero. The goal is to minimize the number of transfers, ideally using no more than `k-1` where `k` is the number of people with non-zero balances. I'll implement a standard greedy algorithm: separating debtors and creditors, sorting them, and matching the largest debtor with the largest creditor, transferring the minimum of the debt or credit. This process will repeat until all balances are zero. Each transfer needs to be clearly marked with origin, destination, and the amount.

**General Requirements:**
*   **Currency Formatting:** All monetary values will be formatted as CAD using `Intl.NumberFormat`. I'll aim for clean display, whether positive or negative.
*   **Persistence:** All trip data must be saved to `localStorage` so that the state is preserved across page reloads.
*   **User Experience:** I'll design for clear empty states when there are no people or expenses. The application needs to be responsive, working from 360px width without horizontal scrolling. Accessibility is also paramount: inputs will have visible labels, the app will be keyboard navigable, focus indicators will be clear, and WCAG AA contrast ratios will be met.
*   **Single File Architecture:** The entire application will be contained within a single HTML file, using inline CSS and JavaScript. The only external resource permitted will be Google Fonts stylesheets.

**Brand and Visual Design ("Even Keel"):**
The personality is intended to be steady, honest, and quietly confident. It's a trustworthy tool, not a game or a bank. Money matters between friends are normal, so I'll avoid harsh "danger" colors for owing money.
*   **Color Palette:** I've defined anchor colors (Harbour `#1F3A4D`, Signal `#C2462B`), and supporting colors for backgrounds, cards, borders, text, and specific accents for positive (owed) and negative (owing) balances. I've ensured appropriate contrast ratios for accessibility.
*   **Typography:** I'll use `Fraunces` for headings and `Plus Jakarta Sans` for body text, with `tabular-nums` for precise financial figures.
*   **Layout:** A compact top header with the wordmark and trip summary will be present. On desktop, a responsive grid will feature People and Add Expense on the left, and Balances/Settle Up (sticky) and the Expenses ledger on the right. Mobile will adopt a clean single-column flow. Generous padding, crisp borders, and subtle elevation will enhance clarity.

**Edge Case Considerations:**
I've specifically thought about:
*   **Zero People:** The expense form will be disabled or show a prompt, and submission will trigger an error. Balances and Settle Up will show empty states.
*   **Zero Expenses (with people):** Each person will have a $0.00 balance, and the Settle Up section will indicate everyone is even. The expenses list will show an empty state message.
*   **Whitespace in Names:** Names will be trimmed, and duplicates will be caught even if case differs.
*   **Invalid Expense Amounts:** Malformed or zero/negative amounts will be rejected with errors, and input will be preserved.
*   **Unchecking All Split Options:** This will trigger an error, requiring at least one person to be selected for the split.
*   **Adding People with Existing Splits:** New people should be checked by default, and existing checkbox states should be handled correctly.
*   **XSS Prevention:** I'll ensure proper HTML escaping for all user-generated content to prevent security vulnerabilities and rendering issues.

With all these details meticulously planned, I'm ready to proceed with writing the complete, self-contained HTML file for "Even Keel."

