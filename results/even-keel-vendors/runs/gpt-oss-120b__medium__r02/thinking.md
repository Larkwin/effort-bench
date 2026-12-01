We need to output a self-contained HTML file with all required functionality. Must include testid attributes. Use localStorage to persist people,

expenses. Compute balances and settlement list.

Implementation plan:

Data structures:
- people: array of names strings (original case as entered

, but unique case-insensitive). Stored as array in localStorage key 'people'.
- expenses: array of objects: {

id, desc, amountCents, payer, split: [names]}. id incremental.

Add person:

validate trimmed non-empty, case-insensitive unique. Show inline error with data-testid="form-error". Append to list.

Add expense: fields required

. Amount validation: parse to number, ensure >0, max 2 decimal places. Convert to cents integer. payer must be selected. split must have

at least one selected. Show errors similarly.

When adding expense, compute shares by integer division; leftover cents to earliest added

people among split (according to people order). Not needed to store shares; can compute when calculating balances.

Balance calculation:

- For each person, totalPaid = sum expense.amountCents where expense.payer == name.
- totalShare = sum over expenses: share for

that person computed as floor division + leftover allocation if applicable.

Compute share: For each expense, let split

Count = expense.split.length, base = Math.floor(amountCents / splitCount), remainder = amountCents % splitCount. The remainder

cents distributed to first remainder people in order of global people list (order of addition) that are in expense.split. So we need to compute for each

person: base + (if they are among first remainder in that order). So we can compute while iterating.

Balances = paid - share.

Settlement algorithm: classic - list of

creditors (positive balance) and debtors (negative). Use greedy transfers: while both lists nonempty, transfer min(credit, -

debt) from debtor to creditor. This yields at most n-1 transfers (if sum zero). Provide transfers with data attributes.

Update UI on any change.

LocalStorage: store JSON strings.

Responsive and accessible: use simple CSS, flex, media queries.

Implement event

listeners: add person button, add expense button, delete expense button.

Inline error: create a <div class="error" data-testid="form-error"> message.

Ensure test

IDs.

Let's craft HTML skeleton with sections: People, Expenses, Balances, Settlement.

Implement functions: saveData, loadData, renderPeople,

renderExpenses, renderBalances, renderSettlement.

Also need to update payer select and split checkboxes when people change.

Add CSS: Use Google

Fonts e.g., "Montserrat" for headings, "Roboto" for body. Colors: primary harbour #1F3A4D, accent signal #C2462B

. Use accessible contrast.

Implement focus outline.

Now produce final HTML file.

Edge Cases: deleting expense must recalc.

LocalStorage

keys: 'evkeel_people', 'evkeel_expenses', 'evkeel_nextExpenseId'.

Implement generation of unique id for expense using timestamp+increment.

Now produce HTML.

Will ensure each person list item has data-testid="person". For persons we can display name.

Expense list each with data-testid="expense". Inside button with

data-testid="delete-expense".

Balances each displayed with data-testid="balance" and data-person, data-cents.

Transfers each with data-testid="transfer" and attributes.

Now code.