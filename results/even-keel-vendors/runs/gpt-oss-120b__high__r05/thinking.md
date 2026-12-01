We need to construct a self-contained HTML file with all the required functionality: people management, expense management, compute balances and settle up list.

Constraints: only plain HTML, CSS, JavaScript in one file. Use Google Fonts. Use data-testid attributes as per spec.

We need to abide

by the features and functionality exactly.

We'll need to store data in localStorage, including people (list order

matters), expenses (list likely with timestamp). The UI must show people, expenses, balances, settle up list.

Add Person section

:
- Input text for name with data-testid person-name.
- When adding, we must trim, ensure not empty, ensure unique ignoring case. If invalid, show inline message (with data

-testid form-error). Probably directly under input.

List people: container with each person (data-testid=person). Might show just name (maybe a remove person? Not required but typical).

No explicit requirement to remove people; not needed.

Add Expense section:
- Input for description (data-testid=expense-desc)
- Input for amount (type=number step=0.

01 perhaps) but we need to limit to >0 and max 2 decimal places.
- Payer select: options for each person with value name (must be same as

previously used)
- Split checkboxes: container with data-testid=expense-split; each person has an input*checkbox with value = name.
- All groups selected by default initially.
- Also after

adding expense, expense list displayed with newest first. Contains description, amount, payer, split group, and a delete button with data-testid=delete-expense. Each

expense container should have data-testid=expense.

When an expense is removed, recalc balances.

Inline validation: if any required fields missing or invalid, show message(s) with data-testid=form-error.

Computations

: We need to store expense amount in integer cents for precision. Input may be decimal. Convert to number of cents (e.g., Math.round(parseFloat(amount) *

100)). To check for max 2 decimal places, can examine string pattern.

When splitting: amountDistributed = amountCents. Let selectedCount =

number of selected persons. 
Each receive share = Math.floor(amountCents / selectedCount) (floor integer division). Remainder = amountCents % selectedCount. Then allocate the remainder cent(s) one each

to selected people in order they were added to the trip. So we need to have a method to get selection order consistent: the order of people list. However, only selected people get extra cent(s). So we need to add 1

cent to the first remainder people among the selected people based on the original people order (trip order). This ensures fairness.

For each expense, we likely need to store: id (

timestamp or uuid), description, amountCents, payerName, splitNames (array of person names). That is enough.

Compute balances: For each person, totalPaid = sum expense.amountCents where payerName === person. totalOwed = sum of shares

for each expense where person in splitNames (share value per expense). Balance = totalPaid - totalOwed. Positive: others owe them; Negative: they owe.

Settle up algorithm:

Given balances array (some positive, some negative). We must produce transfers that bring all to zero using at

most one fewer transfer than number of non-zero participants. The typical algorithm: sort positive balances descending, negative ascending (i.e., negative values). Then iteratively match the biggest creditor with biggest

debtor.

Implementation: create arrays of {name, balance} where balance != 0. Sort creditors (balance>0) descending by balance, debtors (balance<0

) ascending (most owed). While both arrays non-empty:
- let creditor = creditors[0]; debtor = debtors[0];
- transfer = min(creditor.balance, -debtor

.balance); (both positive amounts)
- Add transfer from debtor to creditor: debtor pays creditor amount.
- Update balances: creditor.balance -= transfer, debtor.balance += transfer (since it's negative).
- If creditor

.balance === 0, pop from creditors; similarly for debtor.
This yields at most (p-1) transfers where p = number of non-zero participants. Actually typical algorithm produce at most p-1

, maybe exactly p-1.

We need to store transfers to display: with data attributes: data-testid=transfer, data-from=debtor name,

data-to=creditor name, data-cents=transfer (positive integer). Show amount as formatted CAD.

Balance display: Each person's balance element includes data-testid=balance and also

attributes "data-person" and "data-cents" holding signed integer cents. Should be accurate.

Additionally we need to update localStorage on each change: store people list order

; keep expense list; perhaps store them separately as arrays. Use JSON.

Other aspects: UI design with

anchor colors #1F3A4D (navy) and #C2462B (red-orange). Use accessible contrast, responsive layout. Use Google font: perhaps "Roboto" or "Merriweather

" but need to pick a good pair - maybe "Open Sans" and "Roboto Slab

" but pick one for readability. Let's decide to use "Montserrat" for headings and "Open Sans" for body, both Google

fonts.

We'll need to ensure all input labels have visible label for accessibility.

Focus management: after adding person or expense, reset form

fields and focus appropriate.

Inline messages: We'll create a small span with class error and data-testid=form-error displayed as needed.

Now let's

design the page layout: top has header: "Even Keel". Then sections: People,

Expenses, Balances, Settle Up.

We'll put all in a main container with data-testid=app.

Add CSS: Use

CSS variables for colors. Provide mobile-first (max width maybe 600px). Use flex for sections.

Add a small container for each

section with appropriate headings.

Add ability to delete expense: clicking button triggers removal.

Consider resetting localStorage on testing environment

? Not needed.

Edge Cases:
- If no people: expense form can't have payer select or split checkboxes;

maybe hide expense section until at least one person added.
- If no expenses: balances and settle up will all be

zero; we need empty state messages.

Now implement.

Implementation details in JavaScript:

Define keys:
const STORAGE_KEY

= 'even-keel-data';
Data shape: {people: [{name: string}], expenses: [{id: string, description: string, amountCents: number, payer: string, split

: [string]}]}

Load data from storage (JSON.parse) else default.

Helper: saveData = ()

=> localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

Functions:
- renderPeople()
- renderExpenseForm()
- renderExpenses()
- renderBalances()
- renderSettleUp()
- computeBalances

() => map of name -> cents.

AddEventListeners for:
- Add person button click, and

also support "Enter" key in input (e.g., keypress 'Enter' triggers add).
- expense form: maybe a form

element to handle submit. Use button click.

- Delete expense: for each expense row, button with data-testid=delete

-expense triggers remove expense by id.

- When adding/removing people: Note that when a person is removed (if we implement

removal), we need to adjust expenses. Not required. Let's not implement removal of people for simplicity. Not required by spec.

Though spec says

"Show everyone on the trip". No mention of removal. So keep simple.

Add person input: When creating a

new <div> for person, we need to embed data attributes.

The expense form: Usually we may keep

the payer select updated when people added.

Update UI when people added:

need to re-render expense form components (payer select, checkboxes) as they rely on people list.

When the split checkboxes are default

selected all persons: set checked = true in render.

Now handling validation:

- Person name invalid:

show error message just below input: maybe a p element with role="alert" and class error.

Use data-testid=form-error.

- Expense validation:
  - description not empty
  - amount not empty and >0 and regex to ensure at most 2 decimals e.g

., /^\d+(\.\d{1,2})?$/
  - payer selected (should be always selected as they come from option list

)
  - split selected at least one person

When any invalid, we show inline error message(s). Might have multiple errors; we can display each separate

message in a container; but spec just mentions "a clear inline message" not plural. Possibly one message

per field. Let's create per field error container. Could be simpler: if any error,

show overall error message list.

Simplify: We'll show error message(s) in a single <div> under the form with data-testid=form-error, showing first error.

But we may need separate messages for each

field because they need to be visible next to each field perhaps. The spec doesn't say necessarily location. We may show after the offending input.

We'll implement something like: for each input that fails, create

an error span after the input with that data-testid. We'll ensure there is only one per field by first clearing old errors.

Spec says "Any inline validation message, while shown" has data-testid "form-error". That means each

displayed error element must have that attribute.

Thus if we have multiple errors across fields, each error span will have data-testid="form-error". That's fine.

Implementation of showing

error: create span element with class 'error', set data-testid='form-error', set text.

Now about IDs: For expense delete button within each expense element, maybe we can

put data-id attribute, but not needed for test. The button with data-testid=delete

-expense can be inside each expense container.

Now about the settle-up transfer data-attributes: 'data-from',

'data-to', and 'data-cents' (positive integer). Provide proper formatting.

Now about handling empty states: Show messages

like "No people added yet", "No expenses added yet", "All balances are settled", "No transfers needed" as appropriate.

Now localStorage: after any add or delete expense, update storage and

re-render all UI.

Now we need to meet responsive design: Use max-width: 600px for container; use CSS.

Now import Google fonts: For this brand

maybe "Lato" (sans) for body, "Merriweather" for headings. Let's pick "Montserrat" for headings due to its strong presence, and "Open Sans" for body. Use <link href="https://

fonts.googleapis.com/css2?family=Montserrat:wght@600&family=Open+Sans:wght@400;600&display=swap" rel="stylesheet">.

Now base CSS: apply CSS variables for colors:

:root {
  --color-primary

: #1F3A4D;  // Harbour
  --color-accent: #C2462B; // Signal
  --color-bg: #f9f9f9;
  --color-text: #212529

;
}
Set background, fonts.

Set focus outlines visible.

Now implement JavaScript after DOM load: have init

function to attach event listeners.

Better to use a script at bottom of body.

Now culminating HTML file.

Now we need to ensure all data-testid attributes exactly as required.

Detailed spec per element:

| Element

| Attribute(s) |
|---|---|
| The `<main>` element wrapping the app | `data-testid="app"` |
| Person name input | `data-testid="person-name"` |
| Add person button | `data-testid="add-person"` |
| Each person in the people list | `data-testid="person"` |

| Expense description input | `data-testid="expense-desc"` |
| Expense amount input | `data-testid="expense-amount"` |
| Payer `<select>` (option `value` = person's name) | `data-testid="expense-payer"` |
| Container of the split checkboxes | `data-testid="expense-split"

`, containing one `<input type="checkbox">` per person whose `value` is the person's name |
| Add expense button | `data-testid="add-expense"` |
| Each expense in the list | `data-testid="expense"` |
| Remove button inside each expense | `data-testid="delete-expense"` |
|

Each person's balance | `data-testid="balance"` plus `data-person="<name>"` and `data-cents="<signed integer cents>"` |
| Each settle-up transfer | `data-testid="transfer"` plus `data-from="<name>"`, `data-to="<name>"`, `data-cents="<positive

integer cents>"` |
| Any inline validation message, while shown | `data-testid="form-error"` |

Thus we need to ensure each item contains those attributes.

Spec for expense payer select: It is the select element itself has

data-testid=expense-payer. Each option's value attribute holds the person's name; we will set the same.

Expense split container: could be <div data-testid

="expense-split"> with child input checkboxes each with value=person. That container must have the attribute.

Now for each expense: we can have <div class="expense-item"

data-testid="expense">, containing preview and delete button.

Each person in people list: probably <li ... data-testid="person"> name.

Now each balance: we can render a <div class="balance-item">

with an attribute data-testid="balance" and data-person=Name, data-cents=BalanceCents. Inside we display Name and formatted money with sign (maybe

"Alice is owed $10.00").

But optionally show "owes" vs "is owed". We'll do: If balance

>0 => "is owed $x" else "owes $x".

Now settle-up transfers: also <div class="transfer-item" data-testid="transfer" data

-from=Debtor data-to=Creditor data-cents=TransferCents>. Display "<Debtor> pays

<Creditor> $x".

Now final HTML and script.

Edge Cases: Balanced amounts formatting. Use formatCents

to string.

Compute share per expense: but just need for balances, not for saving.

But we may also compute and store the share for each expense? Simplify: compute on the fly

each time we calculate balances.

Implementation: In computeBalances, iterate over expenses. For each expense:
- totalC

ents = expense.amountCents.
- selected = expense.split (array of names). count = selected.length.
- baseShare = Math.floor(totalC

ents / count).
- remainder = totalCents % count.
- For each selected person in order of people list (global order). We need to allocate extra cent

if remainder > 0 and this person is among first remainder selected people in order of trip.

Thus we need a global

order: we have array state.people (list of objects with name). We'll map person name to index order. In compute

Balances, we should create a map of name->order index for convenience.

Calculate each person's share: For each

selected name:
    let share = baseShare;
    if (remainder > 0 && orderIndex < remainder?) Actually we need to allocate extra cent to selected

people in the order they were added to the trip, not per the order of the expense's split selection. So we need to sort the selected persons by their original order

index, then assign extra cents to first "remainder" persons.

Implementation: sort selectedCopy = selected.slice().sort

((a,b)=>order[a]-order[b]); Then for i from 0 to selectedCopy.length-1: if i < remainder then share

= baseShare+1 else baseShare. While computing we need to add share to that person's total owed.

Thus compute

share for each person each expense.

Now also compute totalPaid: expense.payer gets whole amount. This

is straightforward.

Now (if remainder is zero, all shares equal).

Now settle up

algorithm.

Now test for correct data attributes:

- data-testid attributes must be

set exactly; Additionally, we must not have multiple elements with same id, but that's fine.

- The date key for

localStorage: maybe 'even-keel-data'.

Now we need to ensure the expense split checkboxes are all checked by

default.

Implementation specifics:

When people added, we need to re-render expense payer select and split checkboxes. Also we

need to attach change listeners for checkboxes to allow customizing selection.

Add expense: On click of add

expense button or form submission, we need to retrieve values: description (trim), amount string (trim),

parse as cents, ensure >0 and at most two dec places. Payer from select's value (should exist

). split selections: gather all checkboxes that are checked.

Validation:

- If description.trim() === '' => error: 'Description

required'.

- amount string: ensure it's numeric and parseFloat >0. Use RegExp ^\

d+(\.\d{1,2})?$ (allow leading/trailing zeros). Note: Could also be decimals like .5? Not allowed? Let's

enforce digits before decimal. Use Number and then compare cents.

- Ensure split length > 0.

For each validation error, display a error

span next to the relevant input (or collectively below). We will show near each invalid field.

Potential approach: For each field, we clear any

existing .error after the input, then if invalid, create after that input.

Now edge: When there are multiple errors, display multiple errors. That's

fine.

After successful addition, push new expense object to state.expenses with id = Date.now().toString() + random perhaps; but not needed.

Add expense to top

of list: Add to beginning of array or use unshift.

After adding, reset form: clear description and amount

; keep payer default maybe the first person; check all boxes.

Set focus to description for convenience.

Now removal: On clicking delete expense button,

find expense id (store as data-id on container perhaps). Then filter out of state.expenses. Save and re-render.

Now re-render entire UI

.

Potential performance: All small.

Now layout: We'll create main children: (section) People, Expenses, Balances, Settle Up.

Add each with <

section> with h2 etc.

Now incorporate CSS for color

scheme: anchor colors used in header background etc.

Use CSS for .error

class: color: var(--color-accent); maybe show in red.

Accessible contrast: Ensure background is

white or light.

Now implement wrappers.

Potential details for user experience:

- Add Person: input

+ button.

- People list: list with bullet points of names.

- Expense form: description (label + input), amount (label

+ input type="number" step="0.01"), payer (label + select), split checkboxes (label + each). Add expense button.

Better to wrap in

<form> to allow Enter to submit. Use <button type="button"> for Add Person, and <

button type="submit"> for expense? Use preventDefault to handle.

But for simpler, we can just use <button type="button"> events.

However, for user pressing Enter in description or amount field, a form submit is helpful; we can add <form id="expense-form"> inside

which pressing Enter triggers default, we intercept (e.preventDefault()).

But you need separate Add Person

field, maybe also a form.

We'll add event listeners for keypress/keyup 'Enter'.

Now check for accessibility: all input

elements have associated <label for="id">.

Use unique ids.

Now implement.

Now produce final HTML.

Will

need script handle all.

Now let's start piecewise.

Start with DOCTYPE.

<!doctype

html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Even Keel - Trip Expense Splitter</title>
<meta name="viewport" content="width=device-width, initial-scale=

1">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600&family=Open+Sans:wght@400;600&display=swap" rel="stylesheet">
<style> ... </style

>
</head>
<body>
<header> ... </header>
<main data-testid="app">
...
</main>
<script>
    // JS code

</script>
</body>
</html>

Now define CSS:

Set base fonts: body {font-family:'Open

Sans', sans-serif; background: var(--color-bg); color: var(--color-text);} h1/h2 use Montserrat.

Define container: .container

{max-width: 800px; margin:0 auto; padding:1rem}.

Define controls: .field {margin-bottom:1rem; display:flex; flex-direction:column;} with label {margin

-bottom:0.25rem; font-weight:600;}

Input and select: width:100%; padding:0.5rem; border:1px solid #ccc; border-radius:4px; font:inherit.

Button: background: var(--color-primary); color:white; border:none; border-radius:4px; padding:0.5rem 1rem; cursor:pointer; font-weight:600; display:inline-block; transition background .2s; :hover {background

: #163539} maybe.

Error style: .error {color: var(--color-accent); font-size:0.9rem; margin-top:0.25rem;}

List styling: .people-list

, .expenses-list, .balances-list, .transfer-list as ul with list-style-type: none; padding:0 ; Each li have margin-bottom:0.5rem

.

Mobile: Use @media (max-width: 600px) adjust.

Now color (anchor) for header maybe background: var(--color-primary) with white text.

Now declare CSS

variables: --color-primary: #1F3A4D; --color-accent: #C2462B; --color-bg: #F5F7FA; maybe.

Now final CSS.

Now JavaScript.

Define function formatCents(cents) => formatted CAD: uses Number(cents / 100). Use Intl

.NumberFormat.

We need an instance: const formatter = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

function formatCents(cents) { let

num = cents / 100; return formatter.format(num); }

Now store data: const STORAGE_KEY = 'even-keel-data'; let

state = {people: [], expenses: []};

function loadState() { const json = localStorage.getItem(STORAGE_KEY); if(json) { try { state = JSON.parse(json); } catch(e){ console

.error('Failed to parse state', e); } } }

function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

Now render functions.

We'll create elements

via DOM manipulation; but we can clear container innerHTML and re-add.

Multiple sections: produce coming

up.

Let's define getPeopleOrderMap = () => { const order = {}; state.people.forEach((p

,i)=>{order[p.name]=i;}); return order; }

Compute balances:

function computeBalances() {
   const orderMap =

getPeopleOrderMap();
   const balances = {};
   // Initialize
   state.people.forEach(p=>{ balances[p.name] = 0; });
   // Iterate expenses
   state.exp

enses.forEach(exp=>{
       const payer = exp.payer;
       balances[payer] = (balances[payer] || 0) + exp.amountCents;
       //

Split share
       const selected = exp.split;
       const count = selected.length;
       if(count===0) return; // should not happen
       const baseShare = Math

.floor(exp.amountCents / count);
       const remainder = exp.amountCents % count;
       // Determine which selected persons get extra cent based on original order
       const sortedSelected

= selected.slice().sort((a,b)=>orderMap[a] - orderMap[b]);
       sortedSelected.forEach((name, idx)=>{
           let share = baseShare;
           if(idx < remainder) share +=

1;
           balances[name] = (balances[name] || 0) - share;
       });
   });
   return balances; // map name->cents signed

}

That will then compute final balances.

But careful: for payer also we must subtract the share if they are also in

split selected. Our algorithm adds the full amount to payer, then subtracts his share if part of split. This ensures net: what they actually owe

for that expense (so if they paid for themselves, net zero; if they are not part of split, they are owed the full amount). This matches

typical.

Now render balances: For each person (state.people order), compute balance from map; generate element with data attributes.

Now settle-up

:

function computeTransfers(balances) {
  // Input: map name->cents.
  const creditors = [];
  const debtors = [];
  for(const name in

balances){
      const bal = balances[name];
      if(bal > 0) creditors.push({name, balance: bal});
      else if(bal < 0) debtors.push({name, balance: bal}); // negative

}
  // Sort
  creditors.sort((a,b)=>b.balance - a.balance); // descending
  debtors.sort((a,b)=>a.balance - b.balance); // more negative

first
  const transfers = [];
  let i = 0, j = 0;
  while(i <

creditors.length && j < debtors.length) {
      const cred = creditors[i];
      const debt = debtors[j];
      const amount = Math.min(cred.balance,

-debt.balance);
      if(amount > 0) {
          transfers.push({from: debt.name, to: cred.name, cents: amount});
          cred

.balance -= amount;
          debt.balance += amount;
          // If creditor zero, move to next
          if(cred.balance === 0) i++;

// If debtor zero, move to next
          if(debt.balance === 0) j++;
      } else {
          // Should not happen, but break to avoid infinite loop

break;
      }
  }
  // returns array of transfers
  return transfers;
}
Now render transfers.

Now re-render all UI after each

action:

function render() {
   renderPeopleList();
   renderExpenseForm();
   renderExpensesList();
   renderBalances();
   renderSettleUp();
}

But

we need to ensure that each component uses the appropriate container div.

Simplify: In HTML

we have sections with empty container placeholders that we will fill by innerHTML via DOM.

Also we need to add event

listeners after each render for dynamic elements (e.g., delete expense button). So either attach them each time or delegate with

event listeners on container.

Simplify: We'll use event delegation for expense deletion: Add a listener on expenses container with click

and check if target matches [data-testid="delete-expense"].

Similarly for checkboxes - no need special handling

.

Now writing the HTML skeleton.

Implementation plan:

<body>
<header class="header"><h

1>Even Keel</h1></header>
<main data-testid="app">
  <section class="section" id="people-section">
    <h2>People</h2>
    <

form id="person-form" autocomplete="off">
      <div class="field">
        <label for="person-name-input">Name</label>
        <input type="text" id="person-name-input" data-testid

="person-name" />
        <!-- error placeholder -->
      </div>
      <button type="button" data-testid="add-person">Add Person</button>
    </form>

<ul id="people-list" class="people-list"></ul>
  </section>

  <section class="section" id="expenses-section">
    <h2>Expenses</h2>
    <form id

="expense-form" autocomplete="off">
      <div class="field">
        <label for="expense-desc-input">Description</label>
        <input type="text" id="expense-desc-input" data-testid="expense-desc

" />
      </div>
      <div class="field">
        <label for="expense-amount-input">Amount (CAD)</label>
        <input type="number" id="expense-amount-input" data-testid

="expense-amount" step="0.01" min="0" />
      </div>
      <div class="field">
        <label for="expense-payer-select">Paid by</label>
        <select id="

expense-payer-select" data-testid="expense-payer">
          <!-- options -->
        </select>
      </div>
      <div class="field">
        <label>Split between

</label>
        <div id="expense-split-container" data-testid="expense-split">
          <!-- checkboxes -->
        </div>
      </div>
      <button type="submit" data-testid="add

-expense">Add Expense</button>
    </form>
    <ul id="expenses-list" class="expenses-list"></ul>
  </section>

  <section class="section" id="balances-section">
    <h

2>Balances</h2>
    <ul id="balances-list" class="balances-list"></ul>
  </section>

  <section class="section" id="settleup-section">
    <h2>Settle

Up</h2>
    <ul id="transfers-list" class="transfers-list"></ul>
  </section>
</main>

Script will populate.

Now we need to handle empty

states: If people list empty, show message like "No people added yet. Add people above." In the people-list container,

we can display <p class="empty">No people added yet.</p>.

But per requirement, "Useful empty states before there are people

or expenses." So could have those messages.

If no people, hide expense form or disable controls and show note

: Let's keep expense form disabled (payers/sh

We can hide expense

section entirely or show disabled message. Simpler: The expense form's payer select and split container will be empty; the add expense button

disabled until there is at least one person. We can also display a message at top of expense form like "Add at least

one person to register expenses". Let's implement a small conditional.

If state.people length===0: hide expense form (maybe disable

). We'll adjust renderExpenseForm function to check.

Now implement functions.

Implementation details:

In

renderPeopleList():
- const ul = document.getElementById('people-list');
- ul.innerHTML = '';
- if(state.people.length===0) { ul.innerHTML='<li class

="empty">No people added yet.</li>'; } else add each li.

- For each person: <li data-testid="person"> <span>name</span></li>

.

Now renderExpenseForm():
- Payer select: get element by id; clear innerHTML; if no people then create

<option disabled>No people</option>. else add each person as option. Additionally, we may set selected option to first person if none selected.

- Checkboxes

: container div; clear; if no people then container can show <p class="empty">Add people first.</p>. else

for each person create <label><input type="checkbox" value=person.name checked> person.name</label>.

The checkboxes

should be checked by default; we may preserve previous selections when re-render but after adding person there's not much. Sim

pler: Always set checked true for each.

Will we have ability to change which people split? Yes, user can uncheck

some. This selection stored in the expense when added. So we don't need to preserve across re-renders; we

can leave as default (all). However if a user modifies before adding, they will be captured.

Thus should not reset

the state of checkboxes for users currently editing when we re

-render after adding a new person. When we re-render after adding a new person, we may be rebuilding the container and resetting all checkboxes to checked; this

might clear any modifications the user had typed. But this is acceptable since we re-render

after adding a person or after expenses list changes. If user is currently editing an expense and they haven't submitted, it's possible a

new person added changes the checkboxes resetting. But that's okay.

Now expense list: for each expense object, create li

with data-testid="expense". Display description, amount (formatted), payer (name), split: maybe join names with commas. Also a delete button: <button data-testid="

delete-expense">Delete</button>. Also store data-id on li perhaps for easier deletion: e.g.,

data-id attribute.

Now balancing list: after computeBalances, produce li with each person: <

li data-testid="balance" data-person="Name" data-cents="balance">Name: $X (or "owes $X" if negative). Ensure positive sign can

be indicated but not required.

Make sure data-cents contains signed integer. Negative numbers include negative sign.

Now transfers:

compute team via computeTransfers, then produce li with data-testid="transfer" plus attributes, and display text.

Now

after each operation (add person, add expense, delete expense) call render() and save

State.

Now event listeners:

- Add person: document.getElementById('add-person').addEventListener('click', addPersonHandler). Also allow '

Enter' in input? If we wrap in a form we can have a submit event with button type=button

then maybe form submission not needed. Simpler: add button click.

But we also need to ensure the button click triggers validation and add

. Let's implement.

- addPersonHandler: get rawName = input.value.trim(); if invalid, show error if duplicate

ignoring case. Use case-insensitive check: state.people.map(p=>p.name.toLowerCase()). includes(rawName.lower).

If error, show inline error message after input (line after input). Use data-testid form-error.

Implement error removal

: each time we re-validate, we remove any existing error spans.

- If success: state.people.push

({name: rawName}); save; clear

input; render();

Now expense form submit: Add event listener to expense form's submit event. In handler

, e.preventDefault(); Validate fields.

- description: element.value.trim(), if empty error.

- amount: element.value.trim, try

parseFloat, also check regex. Maybe after parseFloat you get a number. To check decimal precision

, we can check if (Math.round(amount * 100) !== amount * 100). But input type=

number may produce string possibly with decimals. Suppose user enters "12.345", parseFloat gives 12.345,

*100 = 1234.5 => not integer.

Check validCents = Math.round(amount*100). Then verify

that Math.abs(validCents - amount*100) < epsilon (like 0.001) and that amount > 0.

But allow

two decimal places only. Or use string regex: /^\d+(\.\d{1,2})?$/. Use this.

- payer: check if selected; if no people, invalid.

- split: from checkboxes checked.

If any error,

show error messages next to fields.

If valid: compute amountCents = Math.round(parseFloat(amountStr)*100). 

Create expense object: {

id: generateId(), description, amountCents, payer:name, split: arrayOfSplitNames

}. Use unshift (add to beginning of array for newest first) or push and later sorting by timestamp

. We'll use unshift to store newest at front, and render accordingly.

Now generateId:

Use Date.now() + Math.random() to get unique.

After adding: saveState; render(); Reset fields:

description, amount; set payer select to first person; set all checkboxes to checked.

Now delete expense: Container for expenses list will have

click handler: if e.target.matches('[data-testid="delete-expense"]') then get expense id from parent (maybe li.dataset.id). Then state.exp

enses = state.expenses.filter(e=>e.id!==id). Save and render.

Now events for checkboxes may not need any. We'll just

capture their state when adding expense.

Now implement UI updates.

Now think about reloading page:

loadState() and render.

Now to ensure accessibility: All input have label with for attribute referencing id

.

Focus style: CSS: :focus-visible {outline: 2px solid var(--

color-accent); outline-offset: 2px;}

Now about no horizontal scrolling: Use width: 100% for container; set

max-width; use overflow-x hidden.

Now details.

Now start building the HTML file.

Will include CSS

and JS inside.

Add CSS for error messages: .error {color: var(--color-accent); font-size: 0.875rem

;}

Now write correct HTML.

Make sure to include classes for proper spacing.

Now final step:

Write the HTML file.

As we need to embed script

bottom after elements loaded.

Make sure there are no references to unknown variables in script.

Now write

script.

We'll wrap code in IIFE.

Will define functions.

Let's

start writing.

Take care of naming to avoid collisions.

Potential variables: elements cached

.

Now explicit steps:

(() => {
   const STORAGE_KEY = 'even-keel-data';
   let state = {people: [], expenses: []};

   const currency

Formatter = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

   function loadState() {
       const json = localStorage.getItem(STORAGE_KEY);
       if

(json) {
           try {
               const parsed = JSON.parse(json);
               // ensure valid shape
               state = {
                   people: Array.isArray(parsed.people) ? parsed.people : [],

expenses: Array.isArray(parsed.expenses) ? parsed.expenses : []
               };
           } catch (e) {
               console.error('Failed to parse state', e);
           }
       }
   }

   function saveState() {
       localStorage.setItem(ST

ORAGE_KEY, JSON.stringify(state));
   }

   function formatCents(cents) {
       return currencyFormatter.format(cents / 100);
   }

   function generateId() {
       return Date.now().to

String(36) + Math.random().toString(36).substr(2,5);
   }

   function getPeopleOrderMap() {
       const map = {};
       state.people

.forEach((p,i) => {
           map[p.name] = i;
       });
       return map;
   }

   function computeBalances() {
       const orderMap = getPeopleOrderMap();
       const balances = {};
       // init

state.people.forEach(p => balances[p.name] = 0);
       // iterate expenses
       state.expenses.forEach(exp => {
           const amount = exp

.amountCents;
           const payer = exp.payer;
           balances[payer] = (balances[payer] || 0) + amount;
           const splitNames

= exp.split;
           const count = splitNames.length;
           if (count === 0) return;
           const baseShare = Math.floor(amount / count);
           const remainder = amount % count;
           // sort

selected by order
           const sorted = splitNames.slice().sort((a,b)=> orderMap[a] - orderMap[b]);
           sorted.forEach((name, idx) => {
               let share = baseShare;

if (idx < remainder) share += 1;
               balances[name] = (balances[name] || 0) - share;
           });
       });
       return balances;
   }

   function computeTransfers(balances) {
       const

creditors = [];
       const debtors = [];
       for (const name in balances) {
           const bal = balances[name];
           if (bal > 0) creditors.push({ name, balance: bal });
           else if

(bal < 0) debtors.push({ name, balance: bal });
       }
       // sort
       creditors.sort((a,b)=> b.balance - a.balance);
       debtors.sort((a,b)=> a.balance - b.balance); // more negative

first
       const transfers = [];
       let i = 0, j = 0;
       while (i < creditors.length && j < debtors.length) {
           const cred = creditors[i];
           const debt = debtors[j];
           const amt = Math.min(cred.balance, -debt.balance

);
           if (amt <= 0) break;
           transfers.push({ from: debt.name, to: cred.name, cents: amt });
           cred.balance -= amt;
           debt.balance += amt;
           if (cred.balance === 0) i++;
           if (debt.balance

=== 0) j++;
       }
       return transfers;
   }

   // Rendering functions
   function renderPeopleList() {
       const ul = document.getElementById('people-list');
       ul.innerHTML = '';
       if (state.people.length === 0) {
           const li

= document.createElement('li');
           li.className = 'empty';
           li.textContent = 'No people added yet. Add people using the form above.';
           ul.appendChild(li);
           return;
       }
       state.people.forEach(p => {
           const li

= document.createElement('li');
           li.dataset.testid = 'person';
           li.textContent = p.name;
           ul.appendChild(li);
       });
   }

   function renderExpenseForm() {
       const payerSelect = document.getElementById('expense-payer-select');
       const splitContainer = document.getElement

ById('expense-split-container');

       // Clear existing
       payerSelect.innerHTML = '';
       splitContainer.innerHTML = '';

       if (state.people.length === 0) {
           // Show disabled message
           const opt = document.createElement

('option');
           opt.textContent = 'Add people first';
           opt.disabled = true;
           opt.selected = true;
           payerSelect.appendChild(opt);
           payerSelect.disabled = true;

           const msg = document.createElement('p');
           msg.className = 'empty';

msg.textContent = 'Add people to be able to add expenses.';
           splitContainer.appendChild(msg);
       } else {
           payerSelect.disabled = false;
           // Populate payer options
           state.people.forEach(p => {
               const

opt = document.createElement('option');
               opt.value = p.name;
               opt.textContent = p.name;
               payerSelect.appendChild(opt);
           });
           // Populate split checkboxes
           state.people.forEach(p => {
               const label = document.createElement('label');

label.style.display = 'inline-flex';
               label.style.alignItems = 'center';
               label.style.marginRight = '0.5rem';
               const checkbox = document.createElement('input');
               checkbox.type = 'checkbox';
               checkbox.value = p.name;
               checkbox.checked =

true;
               checkbox.style.marginRight = '0.25rem';
               // Set data-testid attribute? Not required per spec for each checkbox, only container.
               label.appendChild(checkbox);
               label

.appendChild(document.createTextNode(p.name));
               splitContainer.appendChild(label);
           });
       }
   }

   function renderExpensesList() {
       const ul = document.getElementById('expenses-list');
       ul.innerHTML = '';
       if (state.expenses.length

=== 0) {
           const li = document.createElement('li');
           li.className = 'empty';
           li.textContent = 'No expenses recorded yet.';
           ul.appendChild(li);
           return;
       }
       state.expenses.forEach(exp => {
           const li = document.createElement

('li');
           li.dataset.testid = 'expense';
           li.dataset.id = exp.id; // store id for later deletion
           const desc = document.createElement('div');
           desc.textContent = `${exp.description}`;
           desc.style

.fontWeight = '600';
           const amount = document.createElement('div');
           amount.textContent = `Amount: ${formatCents(exp.amountCents)}`;
           const payer = document.createElement('div');
           payer.textContent = `Paid by

: ${exp.payer}`;
           const split = document.createElement('div');
           split.textContent = `Split between: ${exp.split.join(', ')}`;
           const delBtn

= document.createElement('button');
           delBtn.type = 'button';
           delBtn.dataset.testid = 'delete-expense';
           delBtn.textContent = 'Delete';
           delBtn.style.margin

Top = '0.5rem';
           delBtn.style.backgroundColor = '#C2462B';
           delBtn.style.color = '#fff';
           delBtn.style.border = 'none';
           del

Btn.style.padding = '0.25rem 0.5rem';
           delBtn.style.borderRadius = '3px';
           delBtn.style.cursor = 'pointer';
           // Append

children
           li.appendChild(desc);
           li.appendChild(amount);
           li.appendChild(payer);
           li.appendChild(split);
           li.appendChild(delBtn

);
           ul.appendChild(li);
       });
   }

   function renderBalances() {
       const ul = document.getElementById('balances-list');
       ul.innerHTML = '';
       const balances =

computeBalances();
       if (state.people.length === 0) {
           const li = document.createElement('li');
           li.className = 'empty';
           li.textContent = 'No balances yet.';

ul.appendChild(li);
           return;
       }
       let anyNonZero = false;
       state.people.forEach(p => {
           const bal = balances[p.name] || 0;

if (bal !== 0) anyNonZero = true;
           const li = document.createElement('li');
           li.dataset.testid = '

balance';
           li.dataset.person = p.name;
           li.dataset.cents = bal.toString();
           const nameSpan = document.createElement('span');
           nameSpan.textContent = p

.name + ': ';
           const amountSpan = document.createElement('span');
           amountSpan.textContent = formatCents(Math.abs(bal));
           if (bal >

0) {
               amountSpan.textContent = `${formatCents(bal)} (owed to you)`;
               // Maybe add plus sign:

but show "is owed"
               li.style.color = 'green';
           } else if (bal < 0) {

// Show owes
               amountSpan.textContent = `${formatCents(-bal)} (you owe)`;
               li.style.color

= 'red';
           } else {
               amountSpan.textContent = `${formatCents(0)}`;
           }
           li.appendChild(nameSpan);
           li.appendChild(amountSpan);
           ul.appendChild(li);
       });

if (!anyNonZero) {
           const li = document.createElement('li');
           li.className = 'empty';
           li.textContent = 'All balances are settled.';
           ul.appendChild(li);
       }
   }

   function render

SettleUp() {
       const ul = document.getElementById('transfers-list');
       ul.innerHTML = '';
       const balances = computeBalances();
       const transfers = computeTransfers(balances);
       if (transfers.length === 0) {

const li = document.createElement('li');
           li.className = 'empty';
           li.textContent = 'No transfers needed. Everyone is settled.';

ul.appendChild(li);
           return;
       }
       transfers.forEach(t => {
           const li = document.createElement('li');
           li.dataset.testid = 'transfer';
           li

.dataset.from = t.from;
           li.dataset.to = t.to;
           li.dataset.cents = t.cents.toString();
           li.textContent = `${t.from} pays ${t.to} ${formatCents(t.cents

)}`;
           ul.appendChild(li);
       });
   }

   function render() {
       renderPeopleList();
       renderExpenseForm();
       renderExpensesList();
       renderBalances();
       renderSettleUp();
   }

   // Event handlers
   function addPerson() {
       const

input = document.getElementById('person-name-input');
       const nameRaw = input.value.trim();
       // Clear previous error
       clearError(input);
       if (nameRaw === '') {
           showError(input, 'Name cannot be

empty.');
           return;
       }
       const lower = nameRaw.toLowerCase();
       const duplicate = state.people.some(p => p.name.toLowerCase() === lower);
       if (duplicate) {
           showError(input, 'This name

is already added.');
           return;
       }
       state.people.push({name: nameRaw});
       saveState();
       input.value = '';
       input.focus();
       render();
   }

   function clearError(element) {

// Remove any following sibling with data-testid="form-error"
       const next = element.nextElementSibling;
       if (next && next.dataset && next.dataset.testid === 'form-error') {

next.remove();
       }
   }

   function showError(element, message) {
       const error = document.createElement('span');
       error.dataset.testid = 'form-error';
       error.className = 'error';
       error.textContent = message;

element.insertAdjacentElement('afterend', error);
       element.focus();
   }

   function handleExpenseSubmit(event) {
       event.preventDefault();
       // Get fields

const descInput = document.getElementById('expense-desc-input');
       const amountInput = document.getElementById('expense-amount-input');
       const payerSelect = document.getElementById

('expense-payer-select');
       const splitContainer = document.getElementById('expense-split-container');

       // Clear previous errors
       clearError(descInput);
       clearError(amountInput);
       clearError(payerSelect);

// split errors for checkboxes will be placed after the container
       // We'll clear any existing error

after container
       const existingSplitError = splitContainer.nextElementSibling;
       if (existingSplitError && existingSplitError.dataset && existingSplitError

.dataset.testid === 'form-error') {
           existingSplitError.remove();
       }

       const desc = descInput.value.trim();
       const amountStr = amountInput

.value.trim();

       let hasError = false;

       if (desc === '') {
           showError(descInput, 'Description required.');
           hasError = true;
       }

if (amountStr === '') {
           showError(amountInput, 'Amount required.');
           hasError = true;
       } else {
           // Validate format: number

with at most two decimal places
           const amountPattern = /^\d+(\.\d

{1,2})?$/;
           if (!amountPattern.test(amountStr)) {
               showError(amountInput, 'Enter a valid amount with up to 2 decimals.');
               hasError = true;

} else {
               const amountNum = parseFloat(amountStr);
               if (isNaN(amountNum) || amountNum <= 0) {
                   showError(amountInput,

'Amount must be greater than 0.');
                   hasError = true;
               }
           }
       }

       // Payer validation (should be present

if people exist)
       const payer = payerSelect.value;
       if (!payer) {
           showError(payerSelect, 'Select a payer

.');
           hasError = true;
       }

       // Split selection
       const checkboxes = splitContainer.querySelectorAll('input[type="checkbox"]');
       const selected = [];
       checkboxes

.forEach(cb => {
           if (cb.checked) selected.push(cb.value);
       });
       if (selected.length === 0) {
           const err = document.createElement('

span');
           err.dataset.testid = 'form-error';
           err.className = 'error';
           err.textContent = 'Select at least one person to split.';
           splitContainer.insertAdjacentElement('afterend

', err);
           hasError = true;
       }

       if (hasError) return;

       // All good, create expense

const amountCents = Math.round(parseFloat(amountStr) * 100);
       const expense = {
           id: generateId(),
           description: desc,
           amountCents: amountCents,
           payer

: payer,
           split: selected
       };
       // Add to front to show newest first
       state.expenses.unshift(expense);
       saveState

();
       // Reset form fields
       descInput.value = '';
       amountInput.value = '';
       payerSelect.selectedIndex = 0;
       // Reset split check

boxes to all checked
       checkboxes.forEach(cb => { cb.checked = true; });
       descInput.focus();
       render();
   }

   function handle

ExpenseDelete(event) {
       const target = event.target;
       if (target.dataset && target.dataset.testid === 'delete-expense') {

const li = target.closest('li[data-testid="expense"]');
           if (!li) return;
           const expenseId = li.dataset.id;

state.expenses = state.expenses.filter(e => e.id !== expenseId);
           saveState();
           render();
       }
   }

   // Add listeners after DOM loaded

document.addEventListener('DOMContentLoaded', () => {
       loadState();

       // Bind add person
       document.getElementById('add-person').addEventListener('click', addPerson);
       // Also allow pressing Enter in person name input to add

document.getElementById('person-name-input').addEventListener('keypress', e => {
           if (e.key === 'Enter') {
               e.preventDefault();
               addPerson();
           }
       });

       // Bind expense

form submit
       const expenseForm = document.getElementById('expense-form');
       expenseForm.addEventListener('submit', handleExpenseSubmit);

       // Delete expense via delegation
       document.getElementById('expenses-list').addEventListener('click', handleExpense

Delete);

       render();
   });

   // Helper to clear all error. Already defined for single element.
})();

Now incorporate

above script into HTML.

Now verify data-testid attributes all match.

List of attributes:

- main: data-testid="app". We'll set <main

data-testid="app">.

- Person name input: data-testid="person-name". We'll set id="person-name-input" with that attribute.

- Add person button: data-testid="add-person".

- Each person

in people list: data-testid="person". We added li.dataset.testid = 'person'.

- Expense description input: data-testid="expense-desc". Yes.

- Expense amount input: data-testid="expense-amount". Yes.

- Payer

select: data-testid="expense-payer". Yes.

- Container of split checkboxes: data-testid="expense-split". Yes.

- Add expense button: data-testid="add-expense". In form, button of type submit has

that attribute.

- Each expense in list: data-testid="expense". In li we set.

- Delete button inside each expense: data-testid="delete-expense". Yes.

- Each person's balance: data-testid="balance" and data

-person and data-cents. In renderBalances we set.

- Each settle-up transfer: data-testid="transfer" plus data-from, data-to, data-cents. In renderSettleUp we set.

- Inline error

message: data-testid="form-error". We create <span class="error" data-testid="form-error"> messages.

Potential missing: we didn't set data

-testid on the split checkboxes themselves; not required.

We've used data-testid for each person list element, expense list,

etc.

Now ensure that we don't leak any missing references.

Testing style: For a person list without any person, we display UI message

. Good.

What about the expense form: we disabled payerSelect when no people; but we also left split container with a message and disabled

. The add expense button currently not disabled. Pressing it will attempt to submit and show an error "Select a payer." etc. Could keep as

is. Not required.

Note: The expense form may have no options for payer: we add placeholder option with disabled and selected.

PayerSelect has .disabled = true. OK.

Now ensure event listeners for those attributes.

Now final piece: CSS.

We'll

need to define focusing.

Let's construct CSS:

:root {
  --color-primary: #1F3A4D;
  --color-accent: #C2462B;
  --color

-bg: #F5F7FA;
  --color-text: #212529;
}
html {
  box-sizing: border-box;
}
*, *:before,

*:after {
  box-sizing: inherit;
}
body {
  margin: 0;
  font-family: 'Open Sans', sans-serif;
  background: var(--color-bg);
  color: var(--color-text);
  line-height:

1.5;
}
header {
  background: var(--color-primary);
  color: #fff;
  padding: 1rem;
  text-align: center;
}
header h1 {
  margin: 0;
  font-family:

'Montserrat', sans-serif;
  font-weight: 600;
}
main {
  max-width: 800px;
  margin: 0 auto;
  padding: 1rem;
}
section {
  margin-bottom:

2rem;
}
h2 {
  font-family: 'Montserrat', sans-serif;
  font-weight: 600;
  color: var(--color-primary);
  margin-top: 0;
  margin-bottom: 1rem;
}

.field {
  margin-bottom: 1rem;
  display: flex;
  flex-direction: column;
}
label {
  margin-bottom: 0.25rem;
  font-weight: 600;
}
input[type="text

"],
input[type="number"],
select {
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font: inherit;
}
input[type="checkbox"] {

width: 1rem;
  height: 1rem;
}
button {
  cursor: pointer;
  font: inherit;
  font-weight: 600;
  padding: 0.5rem 1

rem;
  border: none;
  border-radius: 4px;
}
button[type="button"], button[data-testid="add-person"] {
  background: var(--color-primary);
  color:

#fff;
}
button[data-testid="add-expense"] {
  background: var(--color-primary);
  color: #fff;
}
button[data-testid="delete-expense"] {
  background: var(--color-accent);

color: #fff;
}
button:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}
.error {
  color: var(--color-accent);

font-size: 0.875rem;
  margin-top: 0.25rem;
}
ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
li {
  margin-bottom

: 0.5rem;
}
.empty {
  font-style: italic;
  color: #666;
}
@media (max-width: 600px) {
  body {

padding: 0.5rem;
  }
  header {
    padding: 0.75rem;
  }
}
We also used some

inline style for delete button: we set style in JS as backgroundColor etc

. But we also can include a CSS rule.

Better to have CSS rule: button[data-testid="delete-expense"] { background

: var(--color-accent); color:#fff;}

Now incorporate these.

Now confirm no external scripts except google fonts

.

Now final file.

We'll write the full HTML now.

Potential improvements:

- Regarding the

error clearing: currently clearError only checks immediate sibling nextElementSibling. That's fine for each

field.

- For split errors, we will check after container.

- After resetting expense form, we also need to set payer select

first option again.

- For expense form: we set payerSelect.selectedIndex = 0; Should work.

Potential errors: If after adding people, we call renderExpenseForm, which will repopulate payer select and split check

boxes. The expense form remains with fields: description, amount. After adding expense we call render

which cause form to be refreshed (payers repopulated) but also

resets amount field? Actually render will call renderExpenseForm which resets payer select and split

checkboxes, but description and amount are not part of renderExpenseForm, they are separate in the form. However we

clear the entire expense form's fields after adding expense manually; then render may not

modify them; but the renderExpenseForm only changes payer and split container; it does

not modify description or amount inputs. The fields for description and amount remain (we cleared them in handle

ExpenseSubmit). The render will not touch them, so fine.

But after adding person, the expense form will be

re-rendered (payers and checkboxes), might also wipe out whatever is selected for split

checkboxes; but that's okay.

Now need to ensure that after someone starts editing expense (i.e

., typing description), and then adds a new person, the split checkboxes will be cleared and resetting all to checked;

the description and amount will stay (since they are separate inputs). This is okay.

Now maybe

test for correct attribute usage.

Now we need to ensure that each expense's list

item includes data-testid attribute "expense" and also contains delete button inside with data-testid="delete-expense". Also we need each pay.

Now the expense list container's ID is "expenses-list". Good.

Now need to

ensure that the main element has data-testid="app". We'll set that.

Now final code:

We'll embed CSS

in <style>.

Script after DOM loading.

Potential leftover: We used .error

class but need to ensure .error style accessible.

Now check for potential errors:

-

In renderExpenseForm we set payerSelect.disabled = true if no people; but still have placeholder

option selected. That's fine.

- In adding expense, we validate payerSelect.value; if disabled and placeholder used, value may be

'' (i.e., no payer). We'll catch and show error.

- The split container when disabled

will have a message "Add people to be able to add expenses."

Edge Cases: When there is exactly 0

people, expense form will have disabled payer and message; add expense will be prevented because error

messages appear. Good.

Now we need to compute balances using computeBalances after each render (

some may be needed). We'll compute inside renderBalances.

One nuance: computeBalances uses state.people

(list order). Good.

If there are new people, we need also to update existing expenses if these

people were referenced in any past expense (maybe not). But we assume not necessary.

Now we also need to ensure computeTransfers uses correct sign: only positive transfers from debtor to

creditor.

Now final HTML.

Now ensure that all the elements required have the proper data

-testid attributes.

Check:

- Person name input: <input id="person-name-input" data-testid="person-name"...> Good.

- Add person button: <button

id="add-person" data-testid="add-person">.

- Person list: each <li data-testid="person">.

- Expense description input: data-testid="expense-desc" (id expires).

Good.

- Expense amount input: data-testid="expense-amount". Good.

- Payer select: data-testid="expense-payer". Good.

- Container for split checkboxes

: <div id="expense-split-container" data-testid="expense-split">. Good.

- Add expense button: button type="submit" data-testid="add-expense

".

- Each expense: <li data-testid="expense">.

- Delete expense button: <button data-testid="delete-expense">. Good.

- Balances: each <li

data-testid="balance" data-person, data-cents>. Good.

- Transfers: each <li data-testid="transfer" data-from, data-to, data-cents>. Good

.

- Inline error messages have data-testid="form-error". In code we generate <span class="error" data-testid="form-error

">.

Now confirm event splitting.

Now ensure that list elements inside .balances-list and .transfers

-list may be empty; we will add empty messages accordingly.

Now final file must start with <!

doctype html>.

Now compile final HTML code.

Let's write the final answer.