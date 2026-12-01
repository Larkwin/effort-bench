We need to output a full HTML containing all functionality. Must meet test attributes. We'll create an app with sections: People, Expenses, Balances, Settle up.

Implement localStorage data: store arrays of people (strings,

order added), expenses (objects with id, desc, amountCents, payer, splitNames, timestamp). Update UI on load and changes.

Validation messages: inline element with data-testid="form-error". Show near relevant

field.

Adding person: input with testid person-name. Button testid add-person. On duplicate case-insensitive, show error

.

Expense form: description input testid expense-desc. amount input type number step=0.01 maybe, but we need validation for >0

and 2 decimals. Use pattern or custom.

Payer select testid expense-payer; options per person.

Split container with checkboxes testid

expense-split.

Add expense button testid add-expense.

Expense list: each expense element maybe li with data-testid="expense

". Show fields and a delete button with data-testid="delete-expense".

Balances: show list of persons with balance. Each

element with data-testid="balance", data-person name, data-cents signed integer.

Settle up list: calculate transfers using greedy algorithm: sort positive

balances descending, negatives ascending. While both non-empty, transfer min of abs(neg), pos. Add transfer

element data-testid="transfer" with data-from (who pays, i.e. negative person), data-to (positive person), data-cents positive integer.

Show transfers count <= non-zero persons -1.

Formatting money: using Intl.NumberFormat('en-CA', ...) format

Cents function.

Responsive simple CSS with flexbox, ensure mobile friendly.

Accessibility: labels, etc.

Implement focus

visible.

Add Google Font, maybe "Montserrat" for headings and "Open Sans" for body.

Colors:

primary navy #1F3A4D, accent #C2462B. Use as header background, button colors.

Implement local

Storage keys: "people", "expenses". Use JSON.

On any change, save to localStorage.

Initialize fields.

Make sure no external

scripts except Google Fonts.

Will implement using vanilla JS.

Now produce HTML.

Edge Cases: splitting amount:

compute base share = Math.floor(amountCents / splitCount). leftover = amountCents % splitCount. Distribute leftover to first leftover persons in order of people

array (overall order of people, not split selection order). Because requirement: "give the leftover cents one each to the selected people in the order they were added to the trip". So we need the order of selected people

according to the global people order. We'll compute shares when computing balances: each expense share per person

. Simpler: when processing expense we can compute each person's share as base + (if person

is among first leftover selected according to people order). We'll store expense with amountCents, payer, split array. When computing

balances, do for each expense: for each person in split array, compute share using algorithm.

Implementation: For each expense, let split = expense.split (array of names

). let count = split.length; let base = Math.floor(expense.amountCents / count); let remainder = expense.amountCents % count; // Determine ordering:

sort split based on index in people list (global order). Then for i, person in sortedSplit: share =

base + (i < remainder ? 1 : 0). Add to person's shareTotal. Add amount

Cents to payer's paidTotal.

Thus we need global people order for sorting each time.

Now code.

Ensure data-testid attributes exactly.

Let's craft HTML now.