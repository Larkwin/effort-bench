We need to create a single HTML single page app that includes CSS and JavaScript to satisfy functional specifications and UI

guidelines. Must be self-contained, with google fonts allowed.

We need to implement:

- People management:
  - Input to add a person name.

- Validation: trimmed, not empty, unique ignoring case. Inline error message.
  - Show list of people (each with data-testid="person").

- Expenses management:
  - Input:

description, amount (Canadian dollars), payer (select), split between (checkboxes list).
  - Amount is numeric, required, >0, at most 2 decimal places.
  - Payer is mandatory.

- Splitting: default all people selected.
  - Compute shares: using integer cents. Use leftover distribution based on order of people added.
  - Show list of expenses (newest first). Each expense includes description, formatted amount

, payer name, split between list. Delete button.
  - Delete expense removes from list.

- Balances:
  - For each person compute total paid - total share.
  - Show each person's balance with data-testid="balance", data-person="<name>",

data-cents="<signed integer cents>".
  - Positive: they are owed; negative: they owe.
  - Format with CAD currency.

- Settle up:
  - Compute transfers that bring balances to zero using at most one fewer transfer than number of people with non-zero balances (

i.e., typical algorithm: match positive with negative, using greedy).
  - Show list of transfers: each with data-testid="transfer", data-from (who pays), data-to (who receives), data-cents (positive integer). Also format amount as

CAD.

- Persistence:
  - Save people (as array of names) and expenses (as array of objects) to localStorage, maybe also order of people (so splitting order is correct).
  - On load, initialize state

from localStorage.

- UI/UX:
  - Accessible: labels for each input.
  - Focus visible.
  - Responsive layout up to 360px width; no horizontal scroll.
  - Use specified anchor colors

: harbour #1F3A4D (navy) and signal #C2462B (red-orange). Use for primary colors (e.g., header, buttons).
  - Use Google Fonts for typography, e.g., "Montserrat

" for headings, "Open Sans" for body, or "Roboto". Choose appropriate.

- QA hooks:
  - Provide elements with the specified data-testid attributes. Ensure they exactly match.

List the data-testid

elements requirements:

| Element | Attribute(s) |
|---|---|
| main element wrapping the app | data-testid="app" |
| Person name input | data-testid="person-name" |
| Add person button | data-testid="add-person" |
| Each person

in the people list | data-testid="person" |
| Expense description input | data-testid="expense-desc" |
| Expense amount input | data-testid="expense-amount" |
| Payer <select> (option value = person's name) | data-testid="expense-payer" |
| Container of the split checkboxes | data-testid="

expense-split", containing one <input type="checkbox"> per person whose value is the person's name |
| Add expense button | data-testid="add-expense" |
| Each expense in the list | data-testid="expense" |
| Remove button inside each expense | data-testid="delete-expense" |

| Each person's balance | data-testid="balance" plus data-person="<name>" and data-cents="<signed integer cents>" |
| Each settle-up transfer | data-testid="transfer" plus data-from="<name>", data-to="<name>", data-cents="<positive integer cents>" |
| Any inline validation message, while shown | data-testid="form

-error" |

We need to ensure we have separate areas for people list, expense list, balances, settle up.

Edge Cases:

- The people list order is the order added (since

leftover distribution uses order they were added to the trip). So store people in order array.

- When a person is removed? There's no functionality to remove persons. Only add persons.

- Must handle

duplicate name ignoring case.

- Inline validation messages for both person addition and expense addition: Should appear under the specific input, with data-testid="form-error" attribute. Possibly multiple errors? Use a

generic region.

- Validate expense form: description required, amount > 0 and max 2 decimals, payer selected (should be among people), split selected at least one person. Show inline messages accordingly

.

- Keep user typed values when error occurs.

- When adding a new person, we need to update the payer select options and split checkboxes.

- When deleting an expense, recalc balances.

- When splitting, we have to calculate each participant

's share of the expense: floor division of total_cents / num_people = base_share; remainder = total_cents % num_people; allocate +1 cent to the first 'remainder' people in

people order (not just selected order?). It says "give the leftover cents one each to the selected people in the order they were added to the trip". So if we have selected set of people, we need to allocate leftover only to those selected, following their

order in the overall people list. So previous explanation: Among selected people, order them according to their index in the people array; allocate +1 cent to the earliest selected people.

So compute shares for each

expense: produce an object mapping person name -> cents share.

We might need to store the expense's data: description, amountCents, payer (string), split (array of strings). And also perhaps the computed per

-person share to recalc later; but we can compute on the fly.

However, for simplicity, store: description, amountCents, payer, split (array). That is sufficient; we can recompute shares each time we rec

alc balances.

Implementation Steps:

Define a global state:

```
let state = {
  people: [], // array of names
  expenses: [] // array of expense objects
};
```

We load from localStorage: with keys: 'people' and 'expenses'.

local

Storage format: JSON.stringify(state). Or store separately.

When updating state (add/remove), store to localStorage.

Rendering functions:

- renderPeopleList(): iterate state.people, display each name with data-testid="person

". Show maybe a remove button? Not required. But we need to ensure we can use these to calculate balances.

- updatePayerSelect(): set options to people array;

when there are no people, disable expense form.

- updateSplitCheckboxes(): generate checkboxes inside container with data-testid="expense-split". Each checkbox: type="checkbox", name maybe something. It has value

=person name, and label. Checked by default.

- renderExpensesList(): each expense object, newest first -> iterate reversed. For each expense, display description, formatted amount, payer, split list as names (maybe a joined

string). Provide a delete button with data-testid="delete-expense". Data attribute maybe data-index for removal.

- computeBalances(): returns a map name -> integer cents balance. For each person, start 0. For each expense:

  - Add to

payer's balance: amountCents.

  - For each split participant, subtract share (their share) from their balance (i.e., they owe that amount). Or rather, pension: total paid minus share.

So we can add amount to payer, then subtract each participant's share. Note that payer could also be in split list; then they both get addition and subtraction resulting in net amount = amountCents - share.

Compute per expense shares: base = Math.floor(amountCents / numSelected), remainder = amountCents % numSelected. Then for each selected person, allocate share = base + (i < remainder ?

1 : 0) where i is the index order among selected persons sorted by original people order. So we need to sort selected persons according to the order they appear in state.people. Compute shares map.

Then adjust balances.

At the

end, create map of balances.

- renderBalances(): For each person, show name and balance formatted (positive: "$X" as owing to them; negative: "-$X" maybe). Also data-testid="balance", with data

-person and data-cents attributes (cents integer sign). Also we might apply CSS to show green or red color.

- computeSettleTransfers(balances): Input map name->

cents integer balance; target is to produce array of transfers (from owe person with negative balance to positive). Use algorithm: create arrays of debtors (negatives) and creditors (

positives). While both arrays not empty:

  - Take first debtor (name, debt), creditor (name, credit). Set transfer amount = min(-debt, credit). Add transfer: from debtor to creditor (debt owes).

Output object: from = debtorName, to = creditorName, amount = transferAmount. Update debt += transferAmount, credit -= transferAmount. If debt == 0, remove debtor; if credit == 0, remove creditor. Continue. This

uses at most (#debtors + #creditors - 1) transfers = at most one fewer than non-zero participants. Good.

- renderSettleTransfers(): Show each Transfer with formatted amount and from/to names. Include data attributes: data

-testid="transfer", data-from="<from>", data-to="<to>", data-cents="<amount>", where amount is positive integer.

- Validate expense form: On click add expense:

  - Get description, amount, payer, split selections (list of values checked). Validate each

.

  Description: required, not empty after trim. Show error.

  Amount: parse as number. Should be >0, match regex: /^\d+(\.\d{1,2})?$/ for up to 2 decimals.

Convert to integer cents: Math.round(amount*100). Actually using parseFloat, maybe multiply and round. Ensure after conversion to integer cents >0.

  Payer: should be non-empty (selected) and exist.

split: at least one checked.

  If multiple errors, show for each? We can show separate error messages maybe each with data-testid="form-error". For simplicity, we can display a single combined error message (like a <div> or <

p>) with data-testid="form-error". Not required a specific location; they can be placed near each field.

But requirement: "Any inline validation message, while shown" must contain data-testid="form-error". So any element with that attribute

qualifies.

Hence for each validation error, we can create a small <div class="error" data-testid="form-error">Message</div> placed below the relevant input.

We'll implement form-level validation messages for each individual input

.

Switch to form in each section.

Need to ensure that errors persist while form is not successfully submitted.

Also, "keep what the user typed", meaning after an error we should

not clear input values. So we just not clear on error, and after success we clear all fields (reset to defaults).

Event handling: Use addEventListener on forms

/submission prevented default.

Need to make all functionality accessible: ensure labels with for/id, enable tab navigation, button type "button" vs "

submit".

Now UI design.

We'll create sections: header with title "Even Keel". Then sub-sections: People, Expenses, Balances, Settle Up.

Add proper spacing.

Define CSS

: Use container width max 800px, centered, with responsive.

Consider font: 'Montserrat', 'Open Sans', or 'Roboto'.

Set root colors: primary navy #1F3A4D, accent red

#C2462B, background white, maybe light grey #f5f5f5 for sections.

Set button styles: primary background navy, text white.

Error message color: #C2462B (accent

) maybe.

Input fields: default border, focus outlines.

Add styling for mobile: Use flex or grid.

Use data attributes for tests. Ensure no extra data-testid for other

elements.

Now code.

Outline structure:

```
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Even Keel - Trip expense splitter</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="https://fonts.googleapis.com/css

?family=Montserrat:600|Open+Sans:400,600&display=swap" rel="stylesheet">
  <style>
    ... CSS ...
  </style>
</head>
<body>
  <main data-testid="app">
    <header>
      <

h1>Even Keel</h1>
    </header>

    <section id="people-section">
      <h2>People</h2>
      <form id="person-form">
        <label for="person-name-input">Add a person</label>
        <div class="input-group">
          <input type="text" id="person-name-input" data-testid="person-name"

autocomplete="off">
          <button type="submit" data-testid="add-person">Add</button>
        </div>
        <div id="person-error" class="error" data-testid="form-error" aria-live="assertive"></div>
      </form>
      <

ul id="people-list"></ul>
    </section>

    <section id="expenses-section">
      <h2>Expenses</h2>
      <form id="expense-form">
        <div class="field">
          <label for="expense-desc">Description</label>
          <input type="text" id="expense-desc" data-testid="expense-desc

">
          <div class="error" id="expense-desc-error" data-testid="form-error" aria-live="assertive"></div>
        </div>
        <div class="field">
          <label for="expense-amount">Amount (CAD)</label>
          <input type="number" step="0.01" min="0" id="expense-amount" data-testid="

expense-amount">
          <div class="error" id="expense-amount-error" data-testid="form-error" aria-live="assertive"></div>
        </div>
        <div class="field">
          <label for="expense-payer">Paid by</label>
          <select id="expense-payer" data-testid="expense-payer"></select>
          <div class="error" id="expense-p

ayer-error" data-testid="form-error" aria-live="assertive"></div>
        </div>
        <fieldset class="field">
          <legend>Split between</legend>
          <div id="expense-split" data-testid="expense-split"></div>
          <div class="error" id="expense-split-error" data-testid="form-error" aria-live="assertive"></div>

</fieldset>
        <button type="submit" data-testid="add-expense">Add expense</button>
        <div id="expense-form-error" class="error" data-testid="form-error" aria-live="assertive"></div>
      </form>
      <ul id="expenses-list"></ul>
    </section>

    <section id="balances-section">
      <h2>Balances</h

2>
      <ul id="balances-list"></ul>
    </section>

    <section id="settle-section">
      <h2>Settle up</h2>
      <ul id="settle-list"></ul>
    </section>
  </main>
  <script>
    // JavaScript code...
  </script>
</body>
</html>
```

Implementation details

:

- All list items can be <li>.

- For each person: <li data-testid="person">Name</li>

- For each expense: <li data-testid="expense">... <button data-testid="delete-expense" ...>Delete</button> </li>

- For each

balance: <li data-testid="balance" data-person="..." data-cents="...">Name: $amount</li>

- For each transfer: <li data-testid="transfer" data-from="..." data-to="..." data-cents="...">From X to Y: $

amount</li>

Make sure to set attributes correctly with proper escaping. Since names may contain quotes? Usually not; but to be safe use encode.

Edge Cases:

- No people yet -> expense form should be disabled (maybe hide or show message). We'll disable inputs and show empty state message.

- Provide empty states before there are people or expenses: Could show

message like "Add people to get started." Under people list or expenses list.

- For balances and settle up: Show "All settled" when no balances.

Implement responsive design using CSS flexbox.

Now implement JavaScript

:

```
document.addEventListener('DOMContentLoaded', init)

function init() {
  loadState()
  renderPeople()
  renderExpenses()
  renderBalances()
  renderSettleUp()
  setUpFormHandlers()
}
...
```

Define functions:

- loadState: read

from localStorage. If missing, set empty arrays.

- saveState: store.

- addPerson: validate; if error show error; else push trimmed name (preserve case? Use trimmed string as entered). For uniqueness

ignoring case, check using lowercasing: state.people.some(p=>p.toLowerCase()===newName.toLowerCase()).

- renderPeople: update #people-list UI; also update payer select and split container; also

recalc expenses representation.

- updatePayerSelect: clear options; if no people, disable select/expense fields.

- updateExpenseSplit: clear container; for each person, create <label> <input

type="checkbox" value=person name checked> <span>person</span> </label>. Append to container.

- addExpense: get values; validate; compute amountCents = Math.round(parseFloat(amount) * 100); This might cause rounding errors: we

must ensure only 2 decimals. Use regex.

- Validate amount: if parseFloat fails, or amount <=0, or more than 2 decimal places. Use Number.isFinite.

Define regex

: /^\d+(\.\d{1,2})?$/.

Better to use a function to get amountCents:

```
function parseAmountToCents(str) {
  const trimmed = str.trim();
  if (!/^\d+(\.\d{1,

2})?$/.test(trimmed)) {
    return null;
  }
  const parts = trimmed.split('.');
  let cents = parseInt(parts[0], 10) * 100;
  if (parts[1]) {
    if (parts[1].length ===

1) cents += parseInt(parts[1],10) * 10;
    else cents += parseInt(parts[1].padEnd(2,'0'),10);
  }
  return cents;
}
```

Ensures integer; but must also

ensure amount >0 (cents >0).

- Payer: get selected value; ensure not empty.

- Split: get all checked checkboxes values; ensure list length

>0, else error.

If validation passes, expense object:

```
{
  description: desc,
  amountCents: amountCents,
  payer: payer,
  split: splitArray,
  timestamp: Date.now()
}

```

We might add timestamp for sorting.

Push to expenses at start (so newest first). Or push to array and sort in rendering.

Then save, reset the expense form (clear description, amount, reset

payer to first person; all split checkboxes checked). Re-render.

- deleteExpense: get index (maybe data-index attribute). Remove from expenses.

- computeBalances: loop.

Implementation

details: to preserve order for splitting, we need order of people array.

Computing shares per expense: For each expense, in computeBalances step.

Pseudo:

```
function computeBalances() {
  const balances = {}
  for (let person

of state.people) balances[person] = 0;
  for (let exp of state.expenses) {
    const amount = exp.amountCents;
    const payer = exp.payer;
    const split = exp.split; // array of names

// Add full amount to payer
    balances[payer] = (balances[payer] || 0) + amount;
    // Compute share for each split participant
    const num = split.length;
    if (num === 0) continue; // should not happen
    const base = Math.floor

(amount / num);
    const remainder = amount % num;
    // Need to allocate extra cents to selected people based on order in state.people
    // So sort split according to index in state.people
    const sortedSplit = split.slice().sort((a,b)

=> {
      return state.people.indexOf(a) - state.people.indexOf(b);
    });
    for (let i = 0; i < num; i++) {
      const person = sortedSplit[i];
      const share = base + (i < remainder ? 1 : 0);
      balances[person] = (balances[person] || 0) - share

;
    }
  }
  return balances;
}
```

Note: If payer is also in split participants, they will have +amount then -share, net positive/negative

depending.

Now compute set up transfers.

```
function computeTransfers(balances) {
  const debtors

= [];
  const creditors = [];
  for (let name of state.people) {
    const bal = balances[name];
    if (bal > 0) {

creditors.push({name, amount: bal});
    } else if (bal < 0) {
      debtors.push({name, amount: -bal}); // positive amount

they owe
    }
  }
  // sort: optional but not needed.
  const transfers = [];
  let i = 0, j =

0;
  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const transfer = Math.min(debtor.amount, creditor.amount);
    transfers.push

({from: debtor.name, to: creditor.name, amount: transfer});
    debtor.amount -= transfer;
    creditor.amount -= transfer;
    if (debtor.amount === 0) i++;
    if (creditor.amount === 0) j++;
  }
  return transfers;
}
```

Now rendering

:

- Balances list: show each person with formatted balance, using formatCurrency whatever.

- If all balances zero, show "All settled. No balances."

- Transfer list

: if none, show "Everyone is settled."

Now implement `formatCents(cents)`:

```
function formatCents(cents) {
  const formatter = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });
  const

amount = cents / 100;
  return formatter.format(amount);
}
```

Will ensure $ sign and proper format.

For negative balances we may display e.g., "-$12

.34". The default format will include minus sign automatically.

Now UI.

CSS:

We'll style the body: font-family "Open Sans

", background #f5f5f5, text color #333.

Header: background #1F3A4D (navy) with white text, pad.

Sections: white background, rounded corners, margin.

Buttons:

primary with background #C2462B (signal), white text; border none; border radius; on hover darker.

Inputs: border 1px solid #ccc; padding;

width 100% (responsive). Provide accessible focus: outline.

Error messages: color #C2462B, margin top.

Enable scroll container?

For small screens.

Implement no horizontal scroll: container max-width.

Set `meta viewport`.

Now specifics:

In

the persons section: Input group with input width 70% and button width maybe auto. Use flex.

The expense form: Use fields

stacked.

Set id on dynamic error messages.

Add ARIA live region for errors: `aria-live="assertive"`.

Set `type="

number"` with step=0.01; but will parse ourselves.

Edge Cases: Must handle if no people: disable expense form but still show it maybe with

disabled fields and placeholder message. We can disable payer select and checkboxes, and the add expense button disabled attribute.

Implement by setting attribute disabled

on all fields of expense form if state.people.length===0.

When people added, enable them.

In the expense form, when there are no people, also

hide or disable the split container.

Implement reliable re-render.

Now implement event listeners.

**Add Person Form:**

```
document.get

ElementById('person-form').addEventListener('submit', function(e) {
  e.preventDefault();
  clearError('person-error');
  const input = document.getElementById('person-name-input');
  const name = input.value.trim();
  if (!name) {
    showError('person-error

', 'Name cannot be empty.');
    return;
  }
  if (state.people.some(p => p.toLowerCase()===name.toLowerCase())) {
    showError('person-error', 'Name already exists.');
    return;
  }
  state.people.push(name

);
  saveState();
  input.value = '';
  renderPeople();
  renderExpenses(); // maybe update payer and split
  renderBalances();
  renderSettleUp();
});
```

The error display: create generic function `showError(elementId, msg)` and `clearError(elementId)`.

Set `role

="alert"` not needed as aria-live handles.

**Expense Form:**

```
document.getElementById('expense-form').addEventListener('submit', function(e) {
  e.preventDefault();

clearAllExpenseErrors();
  const descInput = document.getElementById('expense-desc');
  const amountInput = document.getElementById('expense-amount');
  const payerSelect = document.getElementById('expense

-payer');
  const splitContainer = document.getElementById('expense-split');

  const description = descInput.value.trim();
  const amountStr = amountInput.value.trim();
  const payer = payerSelect.value;
  const split = Array

.from(splitContainer.querySelectorAll('input[type=checkbox]'))
               .filter(cb => cb.checked)
               .map(cb => cb.value);

  let valid = true;
  if (!description

) {
    showError('expense-desc-error', 'Description is required.');
    valid = false;
  }
  const amountCents = parseAmountToCents(amountStr);
  if (

amountCents === null || amountCents <= 0) {
    showError('expense-amount-error', 'Enter a valid amount greater than zero (max 2 decimals).');
    valid = false

;
  }
  if (!payer) {
    showError('expense-payer-error', 'Select who paid.');
    valid = false;
  }
  if (split.length === 0) {
    showError('expense-s

plit-error', 'Select at least one person to split.');
    valid = false;
  }
  if (!valid) return;

  const expense = {
    description,
    amountCents,
    payer,

split,
    timestamp: Date.now()
  };
  state.expenses.unshift(expense); // newest first
  saveState();
  // Reset form: clear desc,

amount; payer default to first person; all split checked.
  descInput.value = '';
  amountInput.value = '';
  // set payer to first person (or keep)

payerSelect.value = state.people[0] || '';
  // check all split boxes
  splitContainer.querySelectorAll('input[type=checkbox]').forEach(cb => cb.checked = true

);
  
  renderExpenses();
  renderBalances();
  renderSettleUp();
});
```

The `clearAllExpenseErrors` function loop through known error id elements

and set innerHTML to ''.

**Delete Expense:**

Add event listener to expenses list container:

``

`
document.getElementById('expenses-list').addEventListener('click', function(e) {
  if (e.target.matches('[data-testid="delete-expense"]')) {
    const index = parseInt

(e.target.dataset.index, 10);
    if (!isNaN(index)) {
      state.expenses.splice(index, 1);
      saveState();
      renderExpenses();
      renderBalances();
      renderSettleUp();

}
  }
});
```

But we need to know index: When rendering each expense, we can assign `data-index` attribute from its

index in state.expenses (since we want to delete correct). However we reverse order (newest first). Let's store

expense index in original array order (since we push new expenses at beginning). So each expense's index is its position

in `state.expenses` array. When we render, we can set `data-index="${i}"` using loop `for (let i=0

; i<state.expenses.length; i++)`. Use `data-index="${i}"`. This works.

Alternatively use `data-id`

if we want unique.

Now the render functions.

**renderPeople**: populate #people-list.

```

function renderPeople() {
  const list = document.getElementById('people-list');
  list.innerHTML = '';
  if (state.people.length===0) {
    const empty = document.createElement('

li');
    empty.textContent = 'No people added yet.';
    list.appendChild(empty);
  } else {
    state.people.forEach(name => {
      const li = document.createElement('li');
      li.textContent

= name;
      li.setAttribute('data-testid', 'person');
      list.appendChild(li);
    });
  }
  // Update payer and split.
  updateExpensePayerOptions();

updateExpenseSplitOptions();
  // Enable/disable expense form based on people presence.
  toggleExpenseForm(state.people.length > 0);
}
```

**updateExpensePayerOptions**:

``

`
function updateExpensePayerOptions() {
  const select = document.getElementById('expense-payer');
  const prevValue = select.value;
  select.innerHTML = '';
  if

(state.people.length===0) {
    const option = document.createElement('option');
    option.textContent = '-- No people --';
    option.value = '';
    select.append

Child(option);
    select.disabled = true;
    return;
  }
  state.people.forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    select

.appendChild(opt);
  });
  // Restore previous value if still exists.
  if (state.people.includes(prevValue)) {
    select.value = prev

Value;
  } else {
    select.value = state.people[0];
  }
  select.disabled = false;
}
```

**updateExpenseSplitOptions**:

```
function updateExpenseSplitOptions() {
  const container = document.getElementById('expense-s

plit');
  container.innerHTML = '';
  if (state.people.length===0) {
    container.innerHTML = '<p>No people to split.</p>';
    return;
  }
  state.people.forEach(name =>

{
    const id = `split-${name}`;
    const label = document.createElement('label');
    label.style.display = 'block';
    const checkbox = document.createElement('input');
    checkbox

.type = 'checkbox';
    checkbox.value = name;
    checkbox.checked = true;
    checkbox.id = id;
    label.appendChild(checkbox);
    const span = document.createElement('span');
    span.textContent = ' ' + name;
    label

.appendChild(span);
    container.appendChild(label);
  });
}
```

**toggleExpenseForm**: enable/disable fields.

```
function toggleExpenseForm(enabled) {
  const form = document.getElementBy

Id('expense-form');
  const inputs = form.querySelectorAll('input, select, button');
  inputs.forEach(el => el.disabled = !enabled);
  // perhaps hide form error area

if (!enabled) {
    document.getElementById('expense-form-error').textContent = 'Add people first to record expenses.';
  } else

{
    document.getElementById('expense-form-error').textContent = '';
  }
}
```

But the "Add expense" button should be disabled too if no people.

**renderExpenses

**:

```
function renderExpenses() {
  const list = document.getElementById('expenses-list');
  list.innerHTML = '';
  if (state.expenses.length===0) {
    const li = document.createElement('li');
    li

.textContent = 'No expenses added yet.';
    list.appendChild(li);
    return;
  }
  state.expenses.forEach((exp, idx) => {
    const li = document.createElement('li');
    li.setAttribute('data-testid', 'expense');
    // Format

const desc = document.createElement('div');
    desc.textContent = exp.description;
    const amt = document.createElement('div');
    amt.textContent = formatCents(exp.amountCents);
    const payer = document.createElement('div');
    payer.textContent = `

Paid by: ${exp.payer}`;
    const split = document.createElement('div');
    split.textContent = 'Split: ' + exp.split.join(', ');
    // delete button
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = 'Delete';
    delBtn.setAttribute('data-testid', 'delete-exp

ense');
    delBtn.dataset.index = idx; // assign index
    // layout - maybe use div wrapper.
    li.appendChild(desc);
    li.appendChild(amt);
    li.appendChild(payer);
    li.appendChild(split);
    li.appendChild(delBtn);
    list.appendChild(li);
  });
}
```

We need

to show "newest first": Since we unshift on addition (state.expenses.unshift) we can just iterate as is; idx corresponds to order.

**renderBalances**:

```
function

renderBalances() {
  const list = document.getElementById('balances-list');
  list.innerHTML = '';
  const balances = computeBalances();
  const anyNonZero = Object.values(balances).some(b => b !== 0);
  if (!anyNonZero) {
    const li = document.createElement('li');
    li.textContent = '

All settled. No balances.';
    list.appendChild(li);
    return;
  }
  state.people.forEach(name => {
    const bal = balances[name] || 0;
    const li = document.createElement('li');
    li.setAttribute('data-testid', 'balance');
    li.dataset.person = name;
    li.dataset.cents = bal;
    const formatted = formatCents(bal);
    li.textContent =

`${name}: ${formatted}`;
    list.appendChild(li);
  });
}
```

**renderSettleUp**:

```
function renderSettleUp() {
  const list = document.getElementById('settle-list');
  list.innerHTML = '';
  const balances = computeBalances();
  const transfers = computeTransfers(balances);
  if (transfers.length===0

) {
    const li = document.createElement('li');
    li.textContent = 'Everyone is settled.';
    list.appendChild(li);
    return;
  }
  transfers.forEach(t => {
    const li = document.createElement('li');
    li.setAttribute('data-testid', 'transfer');
    li.dataset.from = t.from;
    li.dataset.to = t.to;
    li.dataset.cents = t.amount;

const formatted = formatCents(t.amount);
    li.textContent = `${t.from} pays ${t.to}: ${formatted}`;
    list.appendChild(li);
  });
}
```

**computeBalances** and **computeTransfers** already defined.

**saveState**:

```
function saveState() {
  localStorage.setItem('evenkeel-people

', JSON.stringify(state.people));
  localStorage.setItem('evenkeel-expenses', JSON.stringify(state.expenses));
}
```

**loadState**:

```
function loadState() {
  const people = localStorage.getItem('evenkeel-people');
  const expenses = localStorage.getItem('evenkeel-expenses');
  state.people = people ? JSON.parse(people) : [];

state.expenses = expenses ? JSON.parse(expenses) : [];
}
```

We may need to validate that expenses reference known people; but assume they do.

**Helper functions**:

- showError(elementId, msg): set textContent of element

, maybe style.

- clearError(elementId): empty.

- clearAllExpenseErrors: call for each id.

We'll need to maintain references.

Now let's think about the UI design - coloring.

Use `:focus-visible` pseudo-class for visible focus.

We'll define CSS variables for primary colors.

Add `html, body { height:100%; }` maybe.

Implement style:

```
:root {
  --color

-primary: #1F3A4D;
  --color-accent: #C2462B;
  --color-bg: #f5f5f5;
  --color-card: #fff;
  --color-text: #333;
}
```

body: margin:0; font-family: 'Open Sans', sans-serif; background: var(--color-bg);

color: var(--color-text);

header: background: var(--color-primary); color: white; padding: 1rem; display:flex; justify-content:center; margin-bottom: 1rem; h1 {font-family: 'Montserrat', sans-serif; margin

:0;}

section: container max-width: 700px; margin: 0 auto 1rem; padding: 1rem; background: var(--color-card); border-radius:8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1

);

Oppose using `ul` with list-style:none; etc.

Inputs: width:100%; padding: .5rem; border: 1px solid #ccc; border-radius:4px; box-sizing:border-box;

Labels: block.

Button primary: background: var(--color-accent); color:white; padding: .5rem 1rem; border:none; border-radius:4px; cursor:pointer; font-weight:600; transition:background .2s;

Hover

: background darken.

Disabled: opacity .5, pointer-events:none.

Error message style: color var(--color-accent); margin-top: .25rem; font-size: .9

rem;

For list items: padding: .5rem 0; border-bottom: 1px solid #eee; last-child border none.

Make scrollable if needed but height limited

; not needed.

Make layout responsive: sections width: 90% at small screens.

Testing: check that each element has required data-testid.

Potential pitfalls:

ensure that the data attribute `data-person` and `data-cents` for balance list, and `data-from`, `data-to`, `data-cents` for transfer list. Ensure that numeric

data-cents is integer cents exclusive sign.

Transaction detection: there might be hidden amounts negative. Use signed integer cents for balance. For

transfer, positivity.

Now double-check all QA hooks.

List:

- `<main>` with `data-testid="app"`: done.

- Person name input: `data-testid="person-name"`: yes,

input id person-name-input has data-testid.

- Add person button: `data-testid="add-person"`: yes button.

- Each person in list: li with `data-testid="person"`.

- Expense description input: data-testid="expense-desc":

yes.

- Expense amount input: data-testid="expense-amount": yes.

- Payer select: data-testid="expense-payer": yes.

- Container of split checkboxes: data-testid="expense-split". This container includes `<input type="checkbox">` per person, with

value the person's name. Good.

- Add expense button: data-testid="add-expense".

- Each expense in list: li with data-testid="expense". Good.

- Remove button inside each expense: data-testid="delete-expense".

-

Each person's balance: li with data-testid="balance", plus data-person and data-cents attributes: we set `li.dataset.person = name; li

.dataset.cents = bal`, that'll produce `data-person="name" data-cents="cents"`.

- Each settle-up transfer:

li with data-testid="transfer" plus data-from, data-to, data-cents, that we set.

- Inline validation messages: any element with data-testid="form-error". For each error field we have a div

with that attribute. Also generic error for expense form but we used maybe one additional error area.

Implemented.

Edge Cases: When there are multiple error messages for the same form (e.g., description and amount), there will be multiple elements each

with data-testid="form-error". That's allowed: "any inline validation message, while shown" just the attribute.

One nuance: In expense form we also

have a generic error area `expense-form-error` for the case where no people. It uses data-testid="form-error". Good.

Now we

need to ensure the error messages are accessible, maybe using role=alert; but we did `aria-live`.

All

right.

Potential improvements: Ensure we clear errors for each field upon start of new validation.

Now think about persistence and updates after adding expense: we shift `state.expenses.unshift` to put new

expense at front. That ensures order for display.

Now we need to compute shares each expense properly: Person order for

leftover distribution is based on order they were added to the trip (state.people). In computeBalances we sorted split participants using state

.people index. That's correct.

Edge Cases:

- People list may have duplicate name with different case; we reject.

-

When we add and remove expenses, the shares recalc correctly.

- If a person is not in split list, then they simply didn't

owe that expense.

Then if a payer is not in split, they still paid the whole amount

but didn't owe share; they will be owed more.

Now final step: Ensure `handleError` messages show

.

Potential additional behavior: After adding a person, we should automatically set focus back to the input for convenience

.

Implement inside add person: after clearing, personNameInput.focus().

Now final code.

Let's produce final HTML code.

We'll need to embed JavaScript after HTML elements.

Will ensure compatibility with older browsers? Use modern (ES

6) features.

Check browser compat: `document.querySelectorAll`, `dataset`, `forEach`, `let`, `const` - fine.

Now produce final file.

Let's craft the final HTML with proper indentation.

Potential issues:

- When we delete an expense, we used `data-index` attribute on delete button which identifies direct index in current array. But after deletion

, indexes shift. That's okay because we recalc after each deletion.

However, event delegation may need to consider that we might have multiple delete

buttons etc.

Alternatively assign `data-id` unique (timestamp). For simplicity we use index.

Now test mental flow.

**Add Person**: input, add, clear,

render.

**Render**: People list shows.

**Expense form**: update payer options and split checkboxes. The select and checkboxes container are newly built each time;

each input has proper IDs but not needed.

**Add Expense**: Validate.

Potential bug: `exp.amountCents` stored as integer, but in renderExpenses we format using formatCents: passes integer

to function we defined.

**Compute Balances**: For each expense, compute per-person share correctly even if payer is also split. Use sortedSplit array to

allocate remainder.

But one nuance: In computeBalances we allocate share based on sortedSplit but we also added full amount to payer before subtracting shares. If the payer not in split, they will

get full amount - 0 share, i.e., they are owed the amount. Good.

If the payer is in split, net effect: they get amount - share. That's correct: they contributed amount but

also owe part.

Now consider hypothetical: Payer "Ana", split participants ["Bob","Ana"]; amount 101 cents. base=50, remainder=1. sorted split

order based on state.people order.

Suppose people order: ["Ana","Bob"].

SortedSplit => ["Ana","Bob"]; allocate remainder to "Ana". So shares: Ana:

51, Bob: 50.

Balances: Ana gets +101 (payer) then -51 => +50. Bob gets -50. So net: Ana is owed $0.50, Bob owes $

0.50. Works.

If order reversed: ["Bob","Ana"], sortedSplit => ["Bob","Ana"]; remainder allocated to "Bob". shares: Bob:51, Ana:50. Balances: Ana: +101 -

50 = +51, Bob: -51. So total owed = $0.51? Wait sums: +51 -51 = 0; okay.

But remainder distribution is based

on order of addition to trip. So our sorting matches this.

Now about leftover distribution: If remainder > number of selected participants? It cannot exceed because remainder < num selected (

since remainder = total mod num). Good.

Now about rounding of decimals to cents: For input validation, we used regex allowing max 2 decimal places.

However, the number input may have trailing zeros etc. We'll parse to cents precisely: Use parseAmountToCents function.

Potential bug: Suppose input "

10.5". Our parse should treat as 10.50? In code: if decimals length 1, multiply by

10. That's done. Good

.

What about "10."? The regex will not match because after decimal there must be at least one digit: (\.\

d{1,2})? ensures at least 1 digit if decimal dot. So "10." invalid;

fine.

Now implement parseAmountToCents.

Edge Cases: Input large numbers may cause integer overflow beyond 53 bits?

Not realistic.

Now code the helper functions.

Now contribute to final file.

Let's write final code file.