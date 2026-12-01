We need to output a single HTML file with everything. Must include required data-testid attributes.

Implement functionality: manage people list, expenses, balances, settle up.

Key logic:

- Store arrays in localStorage: people (

array of names), expenses (array objects with id, desc, amountCents, payer, splitNames array, timestamp). Use JSON.

- Add person: trim, non

-empty, unique case-insensitive. Show inline error (data-testid="form-error") near input.

- Expense form: description, amount, payer select (options from people), split checkboxes (all selected by

default). Validate: description non-empty, amount positive number with up to 2 decimals, payer selected, at least one split checked.

- Split calculation: total cents = Math.round(amount*100). Note amount may have more decimals; we need to parse as string,

ensure at most 2 decimals, then convert.

- Distribute remainder: baseShare = Math.floor(totalCents / splitCount

); remainder = totalCents % splitCount; assign extra cent to first 'remainder' people according to order added to trip (people array

). So need to order split participants according to people order.

- When computing balances: For each person, totalPaid

= sum of expense.amountCents where payer==person; totalShare = sum over expenses of person's share (calc similar

). Compute balance = totalPaid - totalShare.

- Settle up algorithm: classic: create arrays of creditors (positive balances) and debtors (negative). Use greedy: while both arrays

non-empty, take first creditor and debtor, transfer = min(creditor.balance, -debtor.balance). Record transfer. Adjust balances,

move to next when zero. This yields at most N-1 transfers (actually could be N-1). Works.

- Show transfers list with attributes.

- UI: sections: People, Expenses, Balances, Settle Up.

- Use CSS responsive.

- Use Google Fonts: maybe "Montserrat" for headings, "Open Sans" for body.

- Colors: anchor #1F3A4D as primary

, #C2462B as accent.

- Ensure accessible: label for each input, focus visible with outline.

- Data-testid attributes as per table.

Edge Cases: When there

are no people, expense form disabled.

When expense added, need to store ID (timestamp or uuid) for removal.

Implement functions

: saveData, loadData, renderPeople, renderExpenses, renderBalances, renderSettle.

Also need to update payer select and split checkboxes on people change.

Implement inline errors

: we can create a <div class="error" data-testid="form-error"> text. For person add and expense add. When validation passes, hide.

Expense list: newest first; sort by timestamp descending.

Implement localStorage keys: 'evenkeel_people', 'evenkeel_expenses'.

Now code.

We must ensure inline messages clear after successful add or when user changes input.

Add functions to format cents to $

format: use Intl.NumberFormat.

Will need to compute amount strings.

Implement event listeners for forms.

Ok produce full HTML.

Let's craft.