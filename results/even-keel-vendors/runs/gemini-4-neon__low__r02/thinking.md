**My Journey Building "Even Keel": A Thoughtful Approach to Trip Expense Splitting**

As I embark on creating "Even Keel," my primary goal is to craft a user experience that's not just functional but also genuinely delightful and trustworthy. I want to build a self-contained HTML file that’s robust, clean, and elegantly handles the nuances of splitting trip expenses. My process has been a systematic breakdown of the requirements, a deep dive into the brand identity, and careful consideration of edge cases and technical details.

First, the core structure: it *must* be a single, self-contained HTML file, starting with `<!doctype html>`, with absolutely no extraneous text before or after. This is non-negotiable for deployment ease.

Next, managing the people involved. I need to allow users to add individuals by name. Crucially, these names must be unique, ignoring case, and any empty or duplicate entries need to be clearly flagged with an inline error message (`data-testid="form-error"`). Every person added should be visible on the trip roster (`data-testid="person"`).

Expenses are the heart of the application. For each expense, I need to capture:
*   A required, trimmed description.
*   A positive amount in Canadian dollars, strictly with at most two decimal places.
*   Who paid – this will be a dropdown (`<select data-testid="expense-payer">`) populated with the names of trip members.
*   Who the expense is split amongst. By default, everyone is included. This will be a group of checkboxes (`<input type="checkbox" value="<person's name>">` within a `data-testid="expense-split"` container).

The most complex part here is the money math. The split needs to be in integer cents, and when the total amount doesn't divide evenly, the leftover cents must be distributed one by one to selected individuals in the order they were added to the trip. This ensures the total spent always perfectly matches the sum of individual shares. Expenses should be listed in reverse chronological order (`data-testid="expense"`), showing the description, amount, payer, and split participants. Each expense must also have a delete option (`data-testid="delete-expense"`). Any invalid expense entry should be rejected with a clear inline error (`data-testid="form-error"`), and I must preserve the user's input so they don't have to re-type everything.

Then comes the crucial "settling up" phase. I need to display each person's balance – their total paid minus their total share. A positive balance means they are owed money, and a negative balance means they owe money. These balances must be explicitly marked with `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`. The real magic happens in generating the "Settle up" list. This list should show a series of transfers (who pays whom, how much) that zero out all balances. The key constraint here is to minimize transfers, ideally using at most `k - 1` transactions where `k` is the number of people with non-zero balances. A greedy algorithm, matching the biggest debtor with the biggest creditor, is the way to go. Each transfer needs specific `data-testid` attributes: `data-testid="transfer"`, `data-from="<name>"`, `data-to="<name>"`, and `data-cents="<positive integer cents>"`.

For the general look and feel, the brand "Even Keel" dictates a specific palette. The primary color is a deep navy (`#1F3A4D`), complemented by a warm red-orange accent (`#C2462B`) for highlights and validation. A warm off-white (`#F6F4EF`) and white (`#FFFFFF`) provide the canvas, with subtle tints (`#ECE8DF`) for borders. The typography is a blend of `Fraunces` for headings, lending a literary and authoritative feel, and `Plus Jakarta Sans` for UI elements, ensuring clarity and friendliness. Tabular numbers are essential for financial alignment.

The layout needs to be responsive, flowing from a two-column desktop view (people/expense entry on the left, balances/settle up/expense log on the right) to a single column on mobile devices (minimum 360px width) without any horizontal scrolling. Accessibility is paramount: visible labels for all inputs, keyboard navigability, clear focus indicators, and WCAG AA contrast are mandatory.

I've also thought about the technical underpinnings. Money will be formatted using `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`. Persistence is key, so everything will be saved to `localStorage` to survive page reloads. Empty states need to be handled gracefully, guiding the user when there are no people or expenses yet.

Specific edge cases are on my mind:
*   **Amount Parsing**: Strict validation for positive numbers with up to two decimal places, and converting to integer cents to avoid floating-point issues is a must.
*   **Splitting Cents**: The logic for distributing remainder cents needs to be robust, leveraging the order in which people were added.
*   **Adding People to an Existing Trip**: When a new person is added, they must seamlessly appear in the expense split options, defaulting to being selected.
*   **Validation Errors**: The `data-testid="form-error"` element should only exist in the DOM when an error is actively displayed. It needs to be cleared on success or correction. Importantly, user input in the expense form must be preserved on validation failure.
*   **Settle Up Algorithm**: The greedy approach for minimizing transfers is the chosen path. Sorting debtors and creditors and iteratively matching them will ensure efficiency.

Finally, all the specified QA hooks (`data-testid="..."`) are meticulously planned. I'm essentially architecting this entire application in my head, ensuring every requirement is met with a clean, maintainable, and user-centric design, all within the confines of a single HTML file.

