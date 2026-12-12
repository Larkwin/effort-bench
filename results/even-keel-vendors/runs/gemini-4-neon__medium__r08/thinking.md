**This is how I'm thinking through building this "Even Keel" trip expense splitter.**

Right, the goal is a single, self-contained HTML file. No preamble, no postamble. Just the whole shebang. I've got a detailed checklist here, and I'm going through it methodically, making sure every requirement and QA hook is nailed down.

First, **People**: I need to be able to add people by name. Those names need to be trimmed, can't be empty, and have to be unique, ignoring case – so "Ana" and "ana" are the same person. If I try to add a duplicate or an invalid name, I must show a clear inline error message with `data-testid="form-error"`. And, of course, I need to list everyone currently on the trip, with each person's element getting a `data-testid="person"`.

Next, **Expenses**: This is the core of it.
*   When adding an expense, I'll need a description (required, `data-testid="expense-desc"`), an amount in CAD (required, greater than 0, at most 2 decimal places, `data-testid="expense-amount"`), and who paid for it (one person from the list of trip members, using a `<select data-testid="expense-payer">` with `<option value="<name>">`).
*   I also need to specify who the expense is split between. By default, it should be everyone. This will be a `<div/fieldset data-testid="expense-split">` containing a checkbox for each person (`<input type="checkbox" value="<name>">`).
*   There's an "Add Expense" button (`data-testid="add-expense"`).
*   The trickiest part here is the splitting. Expenses need to be split equally in integer cents. Any leftover cents get distributed one by one to the people selected for the split, *in the exact order they were added to the trip*. This ensures the shares add up perfectly to the total amount.
*   Expenses need to be listed, with the newest ones appearing first. Each listed expense (`data-testid="expense"`) should show its description, amount, payer, and who it was split between. Crucially, each expense must have a "Remove" button (`data-testid="delete-expense"`).
*   If I try to add an invalid expense (like a zero amount or missing description), I need to show a clear inline error (`data-testid="form-error"`) and, importantly, *keep what the user had typed* in the form fields so they don't lose their input.

Then comes **Balances and Settling Up**:
*   I need to display each person's balance: the total they paid minus their total share of all expenses. A positive balance means they are owed money, and a negative balance means they owe money.
*   Each person's balance element needs to be clearly identifiable with `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`.
*   The most complex part here is generating the "Settle up" list. This should be a list of transfers (who pays whom, and how much) that brings *everyone's* balance to exactly zero. The key is to use the minimum number of transfers, which is at most `k - 1` where `k` is the number of people with a non-zero balance.
*   Each individual transfer in the "Settle up" list needs the attributes `data-testid="transfer"`, `data-from="<name>"`, `data-to="<name>"`, and `data-cents="<positive integer cents>"`.

Finally, the **General requirements and QA Hooks**:
*   All money needs to be formatted as Canadian Dollars using `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`.
*   Everything – people, expenses – needs to be saved in `localStorage` so that reloading the page doesn't wipe out the trip.
*   I need to think about the empty states: what the app looks like before anyone is added, or before any expenses are logged.
*   It has to work well across different screen sizes, from 360px wide up to desktop, without any horizontal scrolling.
*   Accessibility is paramount: every input needs a visible label, it must be navigable by keyboard, focus indicators need to be clear, and WCAG AA contrast ratios must be met.
*   It all needs to be in one plain HTML, CSS, and JS file. The only external resource allowed is Google Fonts.

And the **QA Hooks**: I've listed all the exact `data-testid` attributes I need to include for automated testing. I'm paying close attention to how `data-testid="form-error"` should work – ideally, the element is either inserted into the DOM or removed when an error is shown or cleared, so tests can reliably find it *only when it's visible*. Using an `aria-live` container for errors seems like the way to go.

Then there are the **subtle edge cases** I'm considering:
*   **Amount Parsing**: I'm going with `type="text" inputmode="decimal"` for amounts and a robust custom regex `/^\d+(\.\d{1,2})?$/` to validate. I'll be careful to parse amounts to integer cents using string manipulation to avoid floating-point errors. My `parseAmountToCents` function will be strict, rejecting non-numeric input, negative numbers, and anything over two decimal places, providing very specific error messages.
*   **Expense Form with Zero People**: The expense form inputs should remain in the DOM even if there are no people, with a helpful hint. If someone tries to submit an expense with no people, a `data-testid="form-error"` should appear.
*   **Adding a New Person**: When a new person is added, they need to be automatically included in the `expense-payer` select and, by default, checked in the `expense-split` checkboxes. Existing checkbox states should be preserved. After adding an expense, all split checkboxes should reset to checked.
*   **Splitting Cents Order**: The `people` array will maintain the exact order of addition, and this order will dictate how leftover cents are distributed during splitting.
*   **Balances and Settle Up Algorithm**: I've detailed the calculation for balances (paid minus share) and the greedy algorithm for generating the minimal `k-1` transfers between debtors and creditors.
*   **Money Formatting**: Beyond just `Intl.NumberFormat`, I'm thinking about how to display positive and negative balances CALMLY. Not alarming reds for owing money. Clear, quiet typographic indicators and perhaps subtle color accents. The `data-cents` attribute will always be a signed integer.
*   **Brand & Design**: I'm envisioning a "Steady, honest, quietly confident" personality. A warm, off-white canvas, deep navy for structure, and a controlled use of a warm accent color for key actions or "owes" indicators. I'm looking at specific Google Fonts for a trustworthy, crafted feel. The layout will be responsive, with a two-column structure on desktop and a single column on mobile. No horizontal scrolling, ever.
*   **localStorage**: A simple `even-keel-trip-v1` key for storing the state, with robust `try/catch` error handling for safety.
*   **Double-checking QA Hooks**: Re-reading the list of `data-testid`s to ensure nothing is missed and that they are placed correctly. I'm also thinking about distinct elements for people in the list vs. people in the balance section.
*   **XSS Prevention**: A critical point is to *always* use `document.createElement` and `.textContent` or `.setAttribute` for user-generated content, never `innerHTML`. This prevents any security vulnerabilities.
*   **Keyboard & Accessibility**: Explicit labels for all inputs, `<fieldset>` and `<legend>` for checkboxes, `aria-live` for errors, and `aria-invalid` on invalid fields. Delete buttons will have clear accessible text.

Okay, with all that clarity and detail, I feel ready to construct the complete HTML file.

