We need to produce a single HTML file, self-contained, containing the whole app (HTML, CSS, JS). It must meet the functional requirements described, plus QA hooks (specific test

IDs). Additional disclaimers: no external scripts besides Google Fonts CSS. Use plain HTML/JS/CSS. Use localStorage for persistence. Write accessible

labels, keyboard, focus visible. Use colour palette: primary: #1F3A4D (Harbour) and #C2462B (Signal). Provide style; use Google

Fonts. The form must have validation with messages that have data-testid="form-error". The UI needs to handle empty states. Provide responsive design: mobile-first

.

Need to implement:

- People management: ability to add person (name). Need to validate: trimmed, non-empty, unique ignoring case. Show inline message. List all people.

- Expenses: Add expense with description (required), amount (CAD

, require >0, max 2 decimal places), payer (one of persons), split between (multiple persons). The split between checkboxes: default all selected. Use integer cents for internal representation.

For splitting: even division floor: share = Math.floor(amountCents / count). leftover = amountCents - share*count. Distribute leftover cents to selected persons in order they were added to the trip (the order of people list). So each person

gets either share or share+1. 

- List expenses in reverse chronological order (newest first). Show details and delete button.

- Balances: For each person compute sumPaid - sumShare among all expenses. Compute

signed integer cents. Show formatted as CAD (positive or negative). Show each person's balance with data attributes: data-testid="balance", data-person="<name>", data-cents="<signed integer cents>".

- Settling up: compute minimal

transfers to bring balances to zero using algorithm: list of positive balances (creditors) and negative balances (debtors). Transfer from debtor to creditor until one zeroed, use at most n-

1 transfers. Provide list of transfers: each with data-testid="transfer", data-from="<debtor>"? Actually typical: "who pays whom". From : who pays (debtor), To

: who receives (creditor). Provide data-cents as positive integer cents (absolute). Show formatted amount. Use "Pay $X to Y". Provide a heading.

- Data persistence: Store people and expenses in localStorage

(JSON). On load, parse and set state.

- Elements with IDs and data-testid attributes as given.

- We'll need to handle updates: when adding/deleting people or expenses, recalculate balances, settle up, update

UI. Also ensure payer selects options based on current people; split checkboxes similarly.

- When a person is removed? There's no mention of removing person. Probably not required. Only can add people, not

delete. That simplifies.

- When deleting expense, update localStorage and recalc.

- UI: Use some structure: sections: People, Expenses, Balances, Settle up. Use heading elements, forms.

- For inline

validation messages: use <div data-testid="form-error"> (maybe a <p> or <span>) placed near the field.

- Implement focus outlines for accessibility, ensure color

contrast.

- Use type attributes for numeric inputs: type="number" step="0.01" min="0.01" locale? Accept only numbers. But also need to restrict to at most 2 decimal places.

- Use event

listeners for form submissions (e.g., add person, add expense). Prevent default.

- Use IDs for fields for labels.

- The test attributes must be unique maybe; we need to make them accessible

for multiple elements: e.g., each person in list has data-testid="person". So multiple elements with same data-testid. Must have data-person attribute maybe too? Not required; just data-testid.

- Each expense has data

-testid="expense". Also inside delete button: data-testid="delete-expense". Good.

- Balance: each person has data-testid="balance". Must also have data-person and data-cents.

- Transfer: each transfer: data-testid="transfer" with data-from, data-to, data-cents.

- Use

localStorage: key "evenKeelData" maybe storing JSON object with people (ordered array of names) and expenses (array of expense objects). Expense object fields: id (unique, maybe timestamp), description, amountCents

(int), payer (name), splitBetween (array of names). Also may store createdAt timestamp for ordering, but we can push and later sort.

- Ensure data is updated on change.

- Provide ability to remove expense:

add button attr data-testid="delete-expense". When clicked, remove expense by ID.

- When no people added: show empty state for people list, use a message like "Add participants to begin". Also

hide expense form maybe disabled because need people to select payer and split. Should still show but maybe disabled.

- When no expenses: show empty state for expenses list. Balances all zero. Sett

ling list empty.

- Responsive design: use CSS Flexbox, container width at most 800px, margins auto.

- Ensure accessible: Use label elements, input's required attributes, use aria-live region for errors maybe

.

- Use theme colors: maybe background #f5f5f5, header #1F3A4D (nav bar?), accent #C2462B for buttons.

- Use Google Font: maybe "Inter" for body, "Merri

weather" for headings. We'll decide.

- Format money: use Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }) as description.

- Provide focus outlines: maybe using outline: 2px solid #C2462B.

-

Must be fully functional.

Implementation details:

- Let's create global state object: { people: [], expenses: [] } reading from localStorage.

- localStorage key: "evenKeelData". When saving, JSON.stringify(state).

- On load: read and

parse; if empty, init with { people: [], expenses: [] }.

- People order: maintain addition order; use array.

- For splitting: function splitAmount(amountCents, persons) returns object map

person => share cents. Implementation: share = Math.floor(amountCents / persons.length); leftover = amountCents - share * persons.length; Then for each person in state.people order: assign share + 1 for first leftover persons

(if they are selected); else share. But need mapping only to selected persons; order must be according to order of people (not the individuals selected order). So we need to sort selected people

by index of name in state.people.

Pseudo:

function calculateShares(expense) {
  const selected = expense.splitBetween;
  const totalCents = expense.amountCents;
  const count = selected.length;
  if (count===0) return {};
  const base = Math.floor(totalCents / count);

const remainder = totalCents - base * count;
  // order selected by index in state.people
  const orderedSelected = selected.slice().sort((a,b)=>peopleIndex(a)-peopleIndex(b));
  const shares = {};
  orderedSelected.forEach((name, i) => {
    shares[name

] = base + (i < remainder ? 1 : 0);
  });
  return shares;
}

But we also need to compute per-person total share across all expenses, and total paid.

Paid amount: expense.payer

receives the whole amountCents.

Share: persons in splitBetween each get their share.

Thus totalPaid[person] = sum of amountCents for expenses where person==expense

.payer.

totalShare[person] = sum of shares (calculated per expense) of that expense.

Balance = totalPaid - totalShare.

Implement computeBalances() returning Map name -> balance

in cents.

Compute settle up (transfers). Approach: Get arrays of positive balances (credits) and negative (debits). Use algorithm:

Let creditors = array of {name

, amount: positive balance}
Let debtors = array of {name, amount: -negative balance} (positive amount they owe). Sort maybe any order.

Initialize i=0, j=0. While

i < creditors.length && j < debtors.length:
  let credit = creditors[i];
  let debt = debtors[j];
  let transferAmt = Math.min(credit.amount, debt.amount);
  record transfer: from debt.name (payer) to credit.name (receiver) with amount transferAmt

credit.amount -= transferAmt;
  debt.amount -= transferAmt;
  if credit.amount ===0: i++; else keep.
  if debt.amount===0: j++; else keep.

This yields at most (p + d - 1) transfers (

where p is number of creditors, d number of debtors). That's at most number of non-zero balances - 1.

Edge Cases: zero balances -> ignore.

Implement adapt to signed zero.

After creating transfers, each transfer should have data attributes:

from = debt.name, to = credit.name, cents = transferAmt (positive integer). Format amount with currency.

Display transfers

; maybe show "X pays Y: $Z".

If there are no non-zero balances -> show "All settled!" message.

Also need to show balances list: each person with name,

formatted balance with sign prefix maybe.

Implementation details for UI:

- People Section:
  - Form: input type="text" data-testid="person-name" with id "person-name-input". label "Name".

button type="button" data-testid="add-person" labelled "Add Person". Inline validation message container: <div class="error" data-testid="form-error" aria-live="polite"></div> will appear when

needed.
  - List: <ul> each <li data-testid="person">Name</li>

- Expense Section: 
  - Form fields:
    - description: input type="text" data-testid

="expense-desc" id "expense-desc"
    - amount: input type="number" step="0.01" min="0.01" data-testid="expense-amount" id "expense-amount"
    - payer: select data-testid="expense-payer"

- split: <div data-testid="expense-split">, inside containing <label><input type="checkbox" value="Name"> Name</label> for each person.
  - Add expense button: button type="button"

data-testid="add-expense".
  - Inline error messages: maybe one per field or overall. For simplicity, we can have a <div data-testid="form-error"> placed at top of expense form. When

error occurs, set its textContent to error.

  - The expense list: <ul id="expense-list"> each <li data-testid="expense"> with details and

delete button inside (data-testid="delete-expense").

  - The expense list should show latest first: when adding, unshift onto array and re-render list accordingly.

- Balances Section:
  - List: <ul id="balance-list"> each <li data-testid="balance" data-person="..." data-cents="...">Name: $X</li>

- Settling Up Section:
  - List: <ul id="settle-list

"> each <li data-testid="transfer" data-from="..." data-to="..." data-cents="...">X pays Y: $Z</li>

- Use roles: maybe <section aria-labelledby="people-heading"> etc.

- Add empty

states: if no people: <p> Add people to start planning your trip.</p> Show message.

- Expense form disabled if no people; add

disabled attribute to inputs and button.

- Need to ensure that when a new person is added, payer select and split checkboxes update.

- When deleting expense, re-calc.

- For persistent data

: store people array of strings and expenses array of objects: each expense {id, description, amountCents, payer, splitBetween, timestamp}. Add timestamp for ordering.

- Save to

localStorage after each modification.

- On page load: restore and render all sections.

Edge Cases: If someone is removed (not required). Not needed.

Proceed with HTML

.

Plan for CSS: Use root variables for colors: --color-primary: #1F3A4D; --color-accent: #C2462B; --color-bg: #F5

F5F5; --color-card-bg: #FFF; etc. Font family: 'Inter', sans-serif. For headings maybe use "Merriweather". We'll import Google fonts: Inter 400

600 maybe; Merriweather 700.

CSS layout: container max-width 800px, margin auto, padding 1rem.

Section headings with color primary

.

Buttons: background var(--color-accent), color white, border none, border-radius, padding, hover effect.

Disable style: opacity:0.5 pointer-events:none

.

Error messages: color #D8000C (red), maybe set margin.

Focus visible: outline: 2px solid var(--color-accent).

Define .

visually-hidden for sr-only as needed.

Responsive: Use mobile-first, width 100% for inputs.

Set fields to display block with

100% width maybe.

Focus states: as described.

Now implement JS.

JS will be modular: functions: loadData, saveData, renderPeople,

renderExpenseForm (or update form options), renderExpenses, renderBalances, renderSettleUp. Event listeners for addPerson, addExpense, deleteExpense.

The state: let

state = { people: [], expenses: [] };

When adding a person: get value, trim, validate not empty, unique ignoring case: state.people.some(p=>p.toLowerCase()===name.toLowerCase()). If invalid,

show error in error container near person input.

On success: push name to state.people, save, re-render people list, expense form options (payer select

, split checkboxes), re-calc balances and settle.

Add expense: gather values, validate all required: description non-empty; amount parse float; ensure >0 and two decimals max: maybe

verify regex /^\d+(\.\d{1,2})?$/ and also ensure amount *100 is integer. If invalid, show error message. Payer:

must be selected; splitBetween: at least one selected. If OK: compute amountCents = Math.round(parseFloat(amountInput.value) * 100). Ensure not NaN. Use

selected splitBetween names via querySelectorAll inside split container: checked checkboxes -> value. Create expense object: {

id: Date.now()+Math.random() or GUID, description, amountCents, payer, splitBetween, timestamp: Date.now() }. push onto

state.exp

(maybe unshift for newest on top). Save. Clear form fields (except maybe payer default to

first person?). Re-render expense list, balances, settle list etc.

Delete expense: get id attribute (maybe

data-id). Remove from array: filter.

Make sure each expense list item includes its id in an

attribute data-id for deletion. Also maybe put ID in data-testid? Not required.

When rendering

expense list: for each expense, generate li with data-testid="expense". Show description, amount formatted, payer, split list (maybe as comma separated

). Also delete button (data-testid="delete-expense").

Now compute each person's total paid and share:

function

computeBalances() {
  const paid = {}; const share = {};
  state.people.forEach(p=>{paid[p]=0; share[p]=0;});

state.expenses.forEach(exp => {
    // amount paid by payer
    paid[exp.payer] = (paid[exp.payer

]||0) + exp.amountCents;
    // calculate shares for selected persons
    const shares = calculateShares(exp);
    Object.entries(shares).

forEach(([name, cents])=>{
      share[name] = (share[name]||0) + cents;
    });
  });
  const balances = {};
  state.people.forEach(p => {

balances[p] = (paid[p]||0) - (share[p]||0);
  });
  return balances;
}

calc shares as earlier.

Now compute settle

transfers:

function computeTransfers(balances) {
  const creditors = [];
  const debtors = [];
  Object.entries(balances).forEach(([name

, bal]) => {
    if (bal > 0) creditors.push({name, amount: bal});
    else if (bal <0) debtors.push({name, amount: -bal});
  });
  // sort optional: maybe descending amounts;

but order doesn't matter.
  const transfers = [];
  let i=0, j=0;
  while(i<creditors.length && j<debtors.length) {
    const cred = creditors[i];
    const debt = debtors[j];
    const transfer =

Math.min(cred.amount, debt.amount);
    if (transfer > 0) {
      transfers.push({from: debt.name, to: cred.name, cents: transfer});
      cred.amount -= transfer;
      debt.amount -= transfer;
    }
    if (cred.amount===0

) i++;
    if (debt.amount===0) j++;
  }
  return transfers;
}

Now render balances: list each with formatted value using format

Cents function:

function formatCents(cents) {
  const formatter = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });
  return formatter.format(cents/100

);
}

But use negative sign included.

In the balance list: maybe show name: either $

X.00 (positive) with + sign? Good. Provide data-cents attribute = signed integer.

Settling Up list:

each <li> with "X pays Y: $Z". Transfer's from is debtor (pays) to creditor (receives), cents positive

.

Add empty states: If no people: show message "No participants yet. Add people to start." For people list maybe just show nothing.

If no expenses: show message "

No expenses recorded. Add an expense above."

If all balances zero: maybe show "All balances are settled."

Now do focus outlines.

Adding

emphasis: use button type "submit"? We'll use type="button" and manage events manually.

Add using form

? We'll use <form> with submit event for both add person and add expense to support Enter key. Alternatively, we can

use button type="submit" and form element. For accessibility, using form provides built-in submit on Enter.

Ok: We'll use

<form id="person-form"> etc. data-testid for input and button; form can be submitted via Enter. Use event.preventDefault in JS

.

Likewise expense form.

Now integrate getters:

Mapping:

- Person name input: input[field] with data-testid="person-name". We also need

label and required. We'll use <label for="person-name-input">Name</label>.

- Add person button: <button type="submit" data-testid="add-person">Add Person</button> inside form.

- For

inline error: maybe <div data-testid="form-error" class="error"></div> after button. However the test expects attribute to be present while shown. So we could always have

element but hide with display:none when no error. The test may query `[data-testid="form-error"]` maybe expecting existence. So we need element present always. We'll have <div data-testid="form-error" class="

error" aria-live="polite"></div>. Hidden by default (empty). Good.

Similarly for expense form: <div data-testid="form-error" class="error" aria-live="polite"></div> inside expense form.

Note:

Overlap of same data-testid elements might conflict but tests referencing particular forms might find first element. Ideally each form's error element can

have data-testid, but there will be two separate elements with same data-testid. That's acceptable for tests expecting maybe presence; they likely query all.

Now mapping: Payer select: <select data-testid="expense-payer"></select> each option's value is person's name.

Split checkboxes container: <div data-testid="expense-split"></div>. For each person: <

label><input type="checkbox" value="Name" checked> Name</label>.

Now balancing: each li's class maybe "balance-item". Provide data attributes.

Settle up: each li's

class maybe "transfer-item". Provide data attributes.

Now localStorage saving:

function saveData() {
  const data = JSON.stringify(state);
  localStorage.setItem('evenKeelData', data);
}
function load

Data() {
  const data = localStorage.getItem('evenKeelData');
  if (data) {
    try {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed.people) && Array.isArray(parsed.expenses)) {
        state = {

people: parsed.people,
          expenses: parsed.expenses
        };
        // Ensure each expense has proper fields: id, description, amountCents, payer, splitBetween, timestamp.
      }
    } catch (e) {

console.error('Failed to parse stored data', e);
    }
  }
}

If there are older models may not have timestamp, but fine.

Note: We need to ensure each

expense ID unique for delete. Can generate id = Date.now() + "_" + Math.random(). toString(36). Or use incremental id.

Now more details on

UI updates:

- renderPeopleList: generate list items each li with data-testid="person". Also this function updates payer select and split checkboxes. While splitting

, mark checkboxes as checked by default (maybe all). Also ensure payer select default choice maybe first person.

- renderExpenseForm: after each render, maybe need to repopulate payer

select and split checkboxes. But we also need to preserve user choices if they typed description etc. Since the form is probably separate from page re-render; we

don't want to replace entire form each time or lose user input. However we can re-fill the options/select each time without resetting selected values. We'll manage to preserve

values.

Simplify: When updating options for payer select, we will clear and re-add options; if any previously selected payer is still

present, we preserve selection; else default to first.

For split checkboxes: Manage by clearing container and re-adding checkboxes; For each we set checked as true by default. If user had changed check

boxes before hitting "Add Expense", we don't want to clear when we add a person later. But it's okay; after adding a new person, the new checkbox appears and defaults to

checked (makes sense). Existing checkboxes will have default checked; they may lose user modifications if they had unchecked previously. For simplicity we can

preserve based on current state: maybe store which persons are selected in the form before clearing; but if the form is simple and user can adjust

before adding expense, and adding a new person after they possibly changed selections is less common. Acceptable.

We'll implement renderPeopleAndForms

to always generate selects and checkboxes accordingly; resetting selection for payer to first and all split selected.

Alternatively,

we can update only addition but not disrupt; but easier: always repopulate on each render. Not big.

But note: After adding

an expense, we want to clear the form fields; after re-render we will set description and amount to empty and also default selected all checkboxes and payer

.

Therefore after using event to add expense, after saving and clearing inputs, we call renderPeople

() and expense list and balances, etc. It will also repopulate the options.

Now design CSS

for cards and sections.

Let's think of overall structure:

<body>
  <header> <h1>Even Keel</h1> </header>
  <main

data-testid="app">
    <section id="people-section">
      <h2>People</h2>
      <form id="person-form">
        <label for="person-name-input">Name</label>
        <

input type="text" id="person-name-input" data-testid="person-name" autocomplete="off"/>
        <button type="submit" data-testid="add-person">Add Person</button>
        <div data-testid="form

-error" class="error" aria-live="polite"></div>
      </form>
      <ul id="people-list">
        <!-- li items -->
      </ul>
      <p

id="people-empty" class="empty-state">Add participants to begin.</p>
    </section>

    <section id="expense-section">
      <h2>Expenses</h2>
      <form id="expense-form">
        <label for

="expense-desc">Description</label>
        <input type="text" id="expense-desc" data-testid="expense-desc"/>
        <label for="expense-amount">Amount (CAD)</label>
        <input type="number" id="expense-amount" data-testid="expense-amount" step="

0.01" min="0.01"/>
        <label for="expense-payer-select">Paid by</label>
        <select id="expense-payer-select" data-testid="expense-payer"></select>
        <fieldset>
          <legend>Split between</

legend>
          <div id="expense-split" data-testid="expense-split"></div>
        </fieldset>
        <button type="submit" data-testid="add-expense">Add Expense</button>
        <div data-testid="

form-error" class="error" aria-live="polite"></div>
      </form>
      <ul id="expense-list">
        <!-- expenses -->
      </ul>
      <p id="expense-empty" class="empty

-state">No expenses yet.</p>
    </section>

    <section id="balance-section">
      <h2>Balances</h2>
      <ul id="balance-list"></ul

>
    </section>

    <section id="settle-section">
      <h2>Settle Up</h2>
      <ul id="settle-list"></ul>
      <p id="settle-empty"

class="empty-state">All settled!</p>
    </section>
  </main>
  <footer> ... optional </footer>
  <script>...</script>
</body>

Need to

ensure that empty states show/hide appropriately.

Balance and settle sections: They can be shown always; but if there are no people, nothing displayed. We'll show message for

settle empty.

Now test IDs for each person: each <li> in people-list should have data-testid="person". Already.

Balance

list: each <li> for each person with data-testid="balance" plus data-person and data-cents attributes.

Expense: each <li> with data-testid="expense". Delete button: <button

type="button" data-testid="delete-expense">Delete</button>

Transfer: each <li> with data-testid="transfer" plus data attributes.

Now we also need to ensure proper labeling and accessibility: Use <label> for each input. Use

fieldset for split.

Now start coding.

Implementation steps:

In JS:

1. declare state = { people: [], expenses: [] };
2. load data from localStorage (call

loadData).
3. cache DOM elements: reference to forms, input fields, lists, error containers, etc.
4. Functions:

- saveData(): localStorage

.setItem.
- formatCents(cents): using Intl.
- updatePeople(): renders people list and form options.
- updateExpenses(): renders list.
- updateBalancesAndSet

tle(): compute balances, display per person and transfers.
- renderPeople

List():
  - clear list; if no people, hide list and show empty message; else fill.
-

renderExpenseFormControls(): populate payer select and split container.
  - If no people: disable entire expense form

fields (set disabled attribute). Hide maybe expense-empty? obviously.
- renderExpenseList():
  - If no expenses: show

empty message.
  - Else fill list with items.
- renderBalances():
  - compute balances; for

each person create li with #...
- renderSettle():
  - compute transfers; if any, render list

; else show "All settled!" message.

- handleAddPerson(e): e.preventDefault(); get name; validate; if error data-testid error

container show message; else add to state, save, clear input, clear error, re-render all.

- handleAddExpense(e): e.preventDefault(); collect

fields; validate: desc non-empty; amount parse; payer selected; split selected length>0

; if any validation error, display message in error container; else create expense object; push onto state.expenses (unshift to keep newest first

), save, clear inputs, clear error, re-render.

- handleDeleteExpense(e): e.target.closest('[data-testid="expense"]') maybe; get expense

id stored as data-id attribute on li; remove from state.expenses; save; update.

Implementation details for expense list item

:

<li data-testid="expense" data-id="${exp.id}" class="expense-item

">
  <div class="expense-details">
    <span class="expense-desc">desc</span>
    <span class="expense-amount">formatted

amount</span>
    <span class="expense-payer">Paid by: name</span>
    <span class="expense-split">Split: names separated by

', '</span>
  </div>
  <button type="button" data-testid="delete-expense">Delete</button>
</li>

On delete button

click, we need to know which expense; easiest is to set data-id on button as well.

Implementation

: Inside re-render expense list, add button and set data-id attribute.

Alternatively, we can attach event listener to parent <ul>

and detect event.target.matches('[data-testid="delete-expense"]') and then get parent li's dataset.id.

Let's do

event delegation: expenseList.addEventListener('click', function(e){ if(e.target.matches('[data-testid="delete-expense"]')) { const li = e.target.closest('[data-testid="expense"]

'); const id = li.dataset.id; ... } }).

We'll store dataset.id as exp.id.

Dataset property mapping: dataset.id = exp.id.

Now

hidden notes for memory: use ID as string to avoid numeric overflow.

Now implement event listeners

:

- personForm: add event listener 'submit', handleAddPerson.

- expenseForm: add event listener 'submit', handleAddExpense.

- expenseList

: add event listener for delete.

Now ensuring values for validation error message: show messages like "Name is required

" or "Name already exists" etc. Provide inline error.

Now handle splitting distribution: In computeBalances and computeShares

we need to compute share's portion for each expense. That will need people list order.

Potential performance: simple.

Now create functions:

function calculateShares(exp) {
  const selected = exp.splitBetween;
  const total = exp.amountCents;
  const count = selected

.length;
  if (count === 0) return {};
  const base = Math.floor(total / count);
  const remainder = total - base * count;

  // sort selected by order in state.people
  const

orderMap = {};
  state.people.forEach((name, idx)=>{orderMap[name]=idx;});
  const sorted = selected.slice().sort((a,b)=>orderMap

[a]-orderMap[b]);

  const shares = {};
  sorted.forEach((name, index) => {
    shares[name] = base + (index < remainder ? 1 : 0);
  });
  return shares;
}

Edge

Cases: If amountCents less than count, base=0, remainder = total, leftover cents assigned to first remainder persons

. Works.

Now compute total shares across all expenses: In computeBalances we can combine.

Now implement update steps

.

Now localStorage: on each add / delete:

function saveData(){ localStorage.setItem('evenKeelData',

JSON.stringify(state)) }

Now ensure to call saveData after each operation.

Now finalize HTML with proper meta tags

.

Add <meta charset="utf-8"> <meta name="viewport" content="width=device-width, initial-scale=1">, Title "Even

Keel - Trip Expense Splitter".

Now include link to Google Fonts: perhaps Inter (400,600) and Merriweather (700). Include <link href="https

://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Merriweather:wght@700&display=swap" rel="stylesheet">.

Now define CSS.

Let's

design color palette:

:root {
  --color-primary: #1F3A4D;
  --color-accent: #C2462B;
  --color-bg: #F5F5F5;
  --color-card:

#fff;
  --color-text: #212529;
  --color-error: #D8000C;
  --border-radius: 4px;
  --spacing: 1rem;
}

body { font-family: 'Inter', sans-serif; background: var(--color-bg); color

: var(--color-text); margin:0; padding:0; }

.container { max-width: 800px; margin: 0 auto; padding: var(--spacing); }

header { background: var(--color-primary); color: #fff; padding: var(--spacing);

text-align: center; }

header h1 { margin:0; font-family: 'Merriweather', serif; font-size: 1.75rem; }

section { background: var(--color-card); border-radius: var(--border-radius); padding: var(--spacing); margin-top:

var(--spacing); box-shadow: 0 2px 4px rgba(0,0,0,0.1); }

section h2 { margin-top:0; color:

var(--color-primary); font-size: 1.5rem; }

input, select, button, textarea { font-family: inherit; font-size: 1rem; }

input, select

{ width: 100%; padding: .5rem; border: 1px solid #ccc; border-radius: var(--border-radius); margin-bottom: .5rem; }

input:focus, select:

focus, button:focus { outline: 2px solid var(--color-accent); outline-offset: 2px; }

button { background: var(--color-accent); color: #fff; border: none; border-radius

: var(--border-radius); padding: .5rem 1rem; cursor: pointer; }

button:hover { background: #a33f28; }

button:disabled { background: #aaa; cursor: not-

allowed; }

ul { list-style: none; padding:0; margin:0; }

li { margin-bottom: .5rem; }

.error { color: var(--color-error); margin-top: .25rem; }

.empty-state { color: #666; font-style

: italic; margin-top: .5rem; }

.balance-positive { color: green; } .balance-negative { color: #d8000c; }

.balance-item { display: flex; justify-content: space-between; }

.transfer-item { display: flex; justify-content: space-between; }

fieldset { border: 1px solid #ccc; border

-radius: var(--border-radius); padding: .5rem; margin-bottom: .5rem; }

legend { font-weight: 600; }

Now responsive: container's width adjust; inputs already 100%; for bigger screen it's fine.

Now apply responsive

typography.

Now implement UI details: add some spacing between form fields: maybe use .form-group class.

But proceed.

Now we need to hide expense form when less

than 1 person. Let's implement disabling. In renderExpenseFormControls, after populating, if people length===0: disable fields. We can set disabled attribute on each input, select, and also disable submit

button; plus possibly hide entire form or show message. We'll show message via empty state maybe.

Simplify: On no people, hide expense-section entirely or show message: "Add people first". We'll keep expense-section

visible but with disabled fields.

Better: In expenseSection, we already have empty state messages: expense empty. But they refer to expense list empty. For expense form we must disable.

We'll implement:

function updateExpenseFormState() {
  const disabled = state.people.length===0;
  // disable all inputs, selects, button
  expenseDescInput.disabled = disabled;
  expenseAmountInput.disabled = disabled;
  expensePayerSelect.disabled = disabled;
  // disable check

boxes
  const checkboxes = expenseSplitContainer.querySelectorAll('input[type=checkbox]');
  checkboxes.forEach(cb => cb.disabled = disabled);
  expenseAddButton.disabled = disabled;
  // maybe indicate placeholder in fields? We'll leave as is.
}

Add comment

.

Now define elements:

- personForm = document.getElementById('person-form')
- personNameInput = document.querySelector('[data-testid="person-name"]')
- personError = personForm.querySelector('[data-testid="form-error"]')
- personAddButton = document.querySelector('[data-testid="add-person"]

')
- peopleList = document.getElementById('people-list')
- peopleEmpty = document.getElementById('people-empty')

Similarly for expense.

Proceed to implement.

Now any additional features: cleansing input before validation: trimmed. For uppercase vs lowercase

duplicates ignoring case.

Now potential race conditions: user can add expense with non-existent person? Options only populate from people list, so ok.

Now order of people: based on

array.

Now in expense element we need to show details nicely maybe using <strong> for description.

Now regarding localStorage: Use key "evenKeelData". On save we only

store arrays simplified.

Now making sure that after fetch, we maintain functionality; People order is important for leftover distribution.

Potential issues: When computing splits: need to consider only selected

persons; they may not include the payer. That's fine.

Note: For remainder allocation: leftover goes to persons in order they were added to trip, not alphabetical. Use state.people order.

Potential scenario where payer

also selected for split: yes, that's typical; they will share cost. So they pay the whole amount but also

have share assigned.

The algorithm for calculating shares later uses the expense object stored earlier; each expense will have

array splitBetween (the original selected names) in the order that they were selected? We'll store as per the input order (maybe the order of checkboxes). So we

must know the original selected persons for later splits. That's fine.

Now implement splitting: we can implement a function computeAll

Shares(expense) inside computeBalances.

Simplify: In computeBalances, we can compute share using calculateShares for each expense.

Now ensure to use integer math.

Now final steps

: Do final rendering after load.

Now design design.

Let's start coding the HTML file.

We need to implement all described functionalities.

Potential bug: The idle "

data-testid='form-error'" occurs twice: one in person form and one in expense form. That's okay.

One more requirement: "Show each person's balance: total they paid minus their total share.

Positive means they are owed money; negative means they owe." So sign representation: include green for positive maybe. We'll display sign as e.g., "$12.34" for positive, "-$12.

34" for negative automatically by formatter? Intl formatting for negative numbers includes minus sign before the currency symbol: e.g., -$12.34? Actually for en-CA, negative numbers are displayed as -$

12.34 (with minus sign before currency). That's fine.

Now ensure that the format uses cents/100.

Now there may be function to create sample data for testing. Not

needed.

Now ensure that each person's balance element has data-person attribute and data-cents attribute with signed integer cents. So we set li.dataset.person = name; li.dataset.cents = balance; dataset.cents always string. Provide positive/negative.

Make sure

that if there are no people, the balance list is empty; appropriate.

Similarly for transfers: each li data-from/from and data-to and data-cents positive integer.

Implementation intangible: for

each transfer we compute cents positive integer; set attributes accordingly.

Now details: localStorage persists. For context, after user adds people and expenses, they are saved

.

Now ensure that after page load we call renderAll.

Now implement initialization:

window.addEventListener('DOMContentLoaded', function(){ loadData(); renderAll(); });

Now function renderAll() calls renderPeopleList, renderExpense

FormControls (which also updates disabled state), renderExpenseList, renderBalancesAndSettle().

Now implement functions:

function renderPeopleList() { ... 
   if (state.people.length===0) { peopleList.style.display='none'; peopleEmpty

.style.display='block'; } else { peopleList.style.display='block'; peopleEmpty.style.display='none'; populate list }
}

Similarly for expenses.

Now implement renderBalances() and renderSettleUp().

Settle: compute transfers;

If transfers length===0 => show settle-empty message, hide list; else show list.

Now define settleEmpty element.

Now ensure we handle HTML classes for easy styling

.

Now ensure we have considered all required data-testid attributes.

Now start constructing final HTML.

Testing: After building, need to test manually (virtually). Let's outline.

Potential functions:

function formatCents(cents) { return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(cents/100); }

Now to preserve minimal transfers: algorithm ensures at most

n-1 transfers.

Potential nuance: There might be many zero balances; we ignore them.

Now handle rounding ensures sum of balances is zero (within rounding error). Using integer math ensures sum zero.

Now to get consistent leftover distribution across computeBalances uses the same calculateShares function that uses order of people from state.people; that's consistent.

Now small nuance: When computing shares, we may

allocate leftover based on order but we already sorted selected per order map; but we also need to guarantee leftover distribution consistent with splitting algorithm used for each expense

(when added). Since we compute shares from stored expense data and selected persons, using same algorithm each time ensures correctness.

But when expense added, we may also compute shares to check anything (maybe not

needed). However we store splitBetween and amountCents. Later compute shares exactly same way.

Thus we don't need to compute per-person shares at expense addition.

Now building UI for expense list: Should show split members;

we could pre-calc share amounts per person and display but not required.

Simplify: Show "Split: " plus comma separated selected names.

Will we need to show who owes

who? Not required, but helpful.

Now events:

- Person form Add Person: We'll get name. Form error container expects show message while shown.

So we set personError.textContent = errorMessage; if empty string, container becomes blank. Ensure CSS keeps height maybe.

- Expense form error: same.

Set proper aria

-live: data-testid="form-error" in both error containers. Have role attribute maybe.

Now ensure we use appropriate labels: <label for="person-name-input">Name</label>. Input id is same

.

Now adjust UI to show the input fields first.

Now script: All functions defined inside IIFE to avoid global.

Now test IDs presence.

Potential conflict:

data-testid="form-error" appears in both forms; some tests might query for the first one. But they just test if validation message appears. Possibly they look for any element with that attribute. So should

be fine.

Now look at required attributes:

- test attribute for expense split container must be `data-testid="expense-split"` and it must contain checkboxes each with value =

person's name. Good.

- test attribute for payer <select> must have `data-testid="expense-payer"` and option value = person's name.

Ensure we assign those correctly.

Now ready

to code.

Potential issues: In the expense form, the description and amount could be missing; we need to ensure validation returns message accordingly, but also keep user's typed values

(per requirements). The error container sits below the button; we can set text; the input values remain.

Now ensure we handle the condition "No people

selected for split" (should not happen because all checkboxes default to checked). However if user unchecks all, we need to display error: "Select at least one person to split".

Now when the form is

submitted by pressing Enter while focusing amount or description etc., the default submit event triggers. Ensure we handle e.preventDefault.

Now implement inside handleAddExpense:

function handle

AddExpense(e){
  e.preventDefault();
  // Clear previous error
  expenseError.textContent = '';
  // get values
  const description = expenseDescInput.value.trim();
  const amountStr = expenseAmountInput.value.trim();
  const payer = expensePayerSelect.value;
  const splitCheckboxes

= Array.from(expenseSplitContainer.querySelectorAll('input[type=checkbox]'));
  const splitSelected = splitCheckboxes.filter(cb=>cb.checked).map(cb=>cb.value);
  // Validation
  if (!description)

{ expenseError.textContent = 'Description is required.'; expenseDescInput.focus(); return; }
  if (!amountStr) { expenseError.textContent = 'Amount is required.'; expenseAmountInput.focus(); return; }
  const amountNumber

= Number(amountStr);
  if (Number.isNaN(amountNumber) || amountNumber <= 0) { expenseError.textContent = 'Enter a positive amount.'; expenseAmountInput.focus(); return; }
  if (!/

^\d+(\.\d{1,2})?$/.test(amountStr)) { expenseError.textContent = 'Amount can have up to 2 decimals.'; expenseAmountInput.focus(); return; }
  const amountCents = Math.round(amountNumber * 100);
  if (payer === '') { expenseError

.textContent = 'Select who paid.'; expensePayerSelect.focus(); return; }
  if (splitSelected.length===0) { expenseError.textContent = 'Select at least one person to split.'; return; }
  // create expense
  const expense = {
    id: Date.now().toString() + Math.random().toString(36).substr(

2,5),
    description,
    amountCents,
    payer,
    splitBetween: splitSelected,
    timestamp: Date.now()
  };
  // Insert at start of array
  state.expenses.unshift(expense);
  saveData();
  // Clear form fields
  expenseDescInput.value = '';
  expenseAmountInput

.value = '';
  // Reset payer select to first person
  expensePayerSelect.selectedIndex = 0; // maybe
  // Reset split checkboxes to checked
  splitCheckboxes.forEach(cb=>cb.checked = true);
  // Re-render

renderAll();
}

Now ensure after renderAll, expense form will have fresh options; but we may have manually cleared fields already; re-render may override them if we reset after clearing

? To avoid overriding user typed after clearing, we can clear after resetting and before renderAll and after renderAll might fill again unchanged. Let's design:

-

In renderExpenseFormControls, we populate payer select with options; after building options we may set selected index to 0 (first person). That means we disregard previously selected payer. That's fine.

- For split check

boxes we also generate them with checked = true.

Thus after rendering after addition, the form will be reset, achieving our requirement. So we may not need to manually clear. To preserve some behavior

, we will call renderAll after adding.

Potential re-render duplication: if we reassign innerHTML for expense split container, any previously typed input lost, but after adding we

don't need them.

Now also after adding person, we re-render to update select options.

Now implement these functions.

Now event listeners:

document.getElementById('person-form').

addEventListener('submit', handleAddPerson);
document.getElementById('expense-form').addEventListener('submit', handleAddExpense);
document.getElementById('expense-list').addEventListener('click', function(e){
   if(e.target.matches('[data-testid="delete-expense"]')){
     const li = e.target.closest('[

data-testid="expense"]');
     const id = li.dataset.id;
     deleteExpenseById(id);
   }
});

Now function deleteExpenseById:

function deleteExpenseById(id){
   const index = state.expenses.findIndex(exp=>exp.id===id);
   if (index !== -1

) {
      state.expenses.splice(index,1);
      saveData();
      renderAll();
   }
}

Now for delete expense: perhaps we also need to confirm? Not required.

Now test behaviours.

Now let's implement renderAll

:

function renderAll(){
   renderPeopleList();
   renderExpenseFormControls();
   renderExpenseList();
   renderBalancesAndSettle();
   updateExpenseFormState();
}

But renderExpenseFormControls also updates arrays but also clears form maybe;

need careful ordering: after adding person, we want to re-render people list and then update expense form. So as defined.

Now implement each function.

renderPeopleList:

function renderPeopleList(){
   // clear

list
   peopleList.innerHTML = '';
   if (state.people.length===0){
     peopleList.style.display='none';
     peopleEmpty.style.display='block';
   } else {
     peopleList.style.display='block';
     peopleEmpty.style.display='none';
     state.people.forEach(person=>{
        const

li = document.createElement('li');
        li.textContent = person;
        li.dataset.testid = 'person';
        li.setAttribute('data-testid','person');
        peopleList.appendChild(li);
     });
   }
}

Alternatively, we can use li.dataset.testid etc but

setting attribute easier.

Also each person list element may not need data-person attribute, but we can add.

Now renderExpenseFormControls:

function renderExpenseFormControls(){
   // payer select
   const select = expensePayerSelect;
   const currentValue

= select.value;
   select.innerHTML = '';
   state.people.forEach(person=>{
      const opt = document.createElement('option');
      opt.value = person;
      opt.textContent = person;
      select.appendChild(opt);
   });
   // Try to preserve selection if still

present
   if (state.people.includes(currentValue)){
      select.value = currentValue;
   } else if (state.people.length>0){
      select.selectedIndex = 0;
   }
   // split checkboxes container
   const container = expenseSplitContainer;
   container.inner

HTML = '';
   state.people.forEach(person=>{
      const id = 'split-' + person.replace(/\s+/g,'_') + '_' + Math.random().toString(36).substr(2,5);
      const label =

document.createElement('label');
      label.style.display='block'; // block for vertical layout
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = person;
      checkbox.checked = true;
      checkbox.id = id;
      label.append

Child(checkbox);
      const span = document.createElement('span');
      span.textContent = person;
      label.appendChild(span);
      container.appendChild(label);
   });
}

Now after creating, we may need to ensure data-testid container present; but is in

HTML already.

Now renderExpenseList:

function renderExpenseList(){
   const list = expenseList;
   list.innerHTML = '';
   if (state.expenses.length===0){
     expenseList.style.display='none';
     expenseEmpty.style.display='block';
   } else {
     expense

List.style.display='block';
     expenseEmpty.style.display='none';
     // show in newest first; already in that order because we unshift new expenses. We'll just iterate over state.expenses.
     state.expenses.forEach(exp=>{

const li = document.createElement('li');
        li.setAttribute('data-testid','expense');
        li.dataset.id = exp.id;
        // Build content
        const descSpan = document.createElement('span');
        descSpan.textContent = exp.description;
        const amountSpan = document.createElement('

span');
        amountSpan.textContent = formatCents(exp.amountCents);
        const payerSpan = document.createElement('span');
        payerSpan.textContent = `Paid by ${exp.payer}`;
        const splitSpan = document.createElement('span');
        splitSpan.textContent = `

Split: ${exp.splitBetween.join(', ')}`;
        // Use small container for details
        const detailsDiv = document.createElement('div');
        detailsDiv.className = 'expense-details';
        // maybe style as column with line breaks?

We'll use <div> each line or <p>.
        // Simpler: set innerHTML with template string.
        detailsDiv.innerHTML = `<strong>${escapeHTML(exp.description

)}</strong> — ${formatCents(exp.amountCents)} — Paid by ${escapeHTML(exp.payer)} — Split: ${escapeHTML(exp.splitBetween.join(', '))}`;
        // delete button
        const delBtn = document.createElement('button');

delBtn.type = 'button';
        delBtn.textContent = 'Delete';
        delBtn.setAttribute('data-testid','delete-expense');
        // Append
        li.appendChild(detailsDiv);
        li.appendChild(delBtn);
        list.appendChild(li);
     });
   }
}

But need escapeHTML to avoid

injection. We'll implement function escapeHTML(str) returning safe string. We'll need to use for HTML content. But we can use textContent to avoid HTML injection.

Simplify

: create detailsDiv as container with spans appended via textContent.

But also we can use <p> with textContent set to combined string.

Let's create a <p> element:

const p =

document.createElement('p');
p.textContent = `${exp.description} — ${formatCents(exp.amountCents)} — Paid by ${exp.payer} — Split: ${exp.splitBetween.join(', ')}`;
detailsDiv.appendChild(p);

Better.

Now after created, we can apply CSS

to wrap.

Now renderBalancesAndSettle:

function renderBalancesAndSettle(){
    const balances = computeBalances();
    // Render balances list
    const list = balanceList;
    list.innerHTML = '';
    state.people.forEach(person=>{
       const bal =

balances[person] || 0;
       const li = document.createElement('li');
       li.setAttribute('data-testid','balance');
       li.dataset.person = person;
       li.dataset.cents = bal.toString();
       li.textContent = `${person}: ${formatCents(bal)}`;

li.className = 'balance-item';
       if (bal > 0) {
          li.classList.add('balance-positive');
       } else if (bal < 0) {
          li.classList.add('balance-negative');
       }
       list.appendChild(li);

});
    // Render settle up
    const transfers = computeTransfers(balances);
    const settleList = settleListElem; // rename ids
    settleList.innerHTML = '';
    if (transfers.length===0){
       settleList.style.display='none';
       settleEmpty

.style.display='block';
    } else {
       settleList.style.display='block';
       settleEmpty.style.display='none';
       transfers.forEach(t=>{
          const li = document.createElement('li');
          li.setAttribute('data-testid','transfer');
          li.dataset.from = t.from;
          li.dataset

.to = t.to;
          li.dataset.cents = t.cents.toString();
          li.textContent = `${t.from} pays ${t.to}: ${formatCents(t.cents)}`;
          li.className = 'transfer-item';
          settleList.appendChild(li);
       });
    }
}

But we

defined IDs: settle-list maybe id="settle-list". We'll create var settleListElem = document.getElementById('settle-list'); and settleEmpty for empty message.

Now implement compute

Balances.

function computeBalances(){
    const paid = {};
    const share = {};
    // init
    state.people.forEach(p => {paid[p]=0; share[p]=0;});
    state.expenses.forEach(exp => {
        //

payer
        paid[exp.payer] = (paid[exp.payer]||0) + exp.amountCents;
        // calculate shares
        const shares = calculateShares(exp);
        Object.keys(shares).forEach(name => {
            share[name] = (share[name

]||0) + shares[name];
        });
    });
    const balances = {};
    state.people.forEach(p => {
        balances[p] = (paid[p]||0) - (share[p]||0);
    });
    return balances;
}

Now implement calculateShares.

function calculateShares(exp){
    const selected =

exp.splitBetween;
    const total = exp.amountCents;
    const count = selected.length;
    if (count===0) return {};
    const base = Math.floor(total / count);
    const remainder = total - base * count;
    // map people's order
    const orderMap = {};
    state

.people.forEach((name, idx)=>{orderMap[name]=idx;});
    const sorted = selected.slice().sort((a,b)=>orderMap[a] - orderMap[b]);
    const shares = {};
    sorted.forEach((name, i) => {
        shares[name] = base + (i < remainder

? 1 : 0);
    });
    return shares;
}

Now computeTransfers as earlier.

function computeTransfers(balances){
    const creditors = [];
    const debtors = [];
    Object.entries(balances).forEach(([name, bal]) => {
        if (bal

> 0) creditors.push({name, amount: bal});
        else if (bal < 0) debtors.push({name, amount: -bal});
    });
    // No sort needed but optional: sort descending so transfers maybe fewer

? Not needed.
    const transfers = [];
    let i=0, j=0;
    while(i < creditors.length && j < debtors.length){
        const cred = creditors[i];
        const debt = debtors[j];
        const transfer = Math.min(cred.amount, debt.amount);
        if (

transfer > 0){
            transfers.push({from: debt.name, to: cred.name, cents: transfer});
            cred.amount -= transfer;
            debt.amount -= transfer;
        }
        if (cred.amount === 0) i++;
        if (debt.amount === 0) j++;

}
    return transfers;
}

Now implement saveData and loadData.

function saveData(){
    try{
        localStorage.setItem('evenKeelData', JSON.stringify(state));
    }catch(e){
        console.error('Could not save data',

e);
    }
}

function loadData(){
    try{
        const raw = localStorage.getItem('evenKeelData');
        if (raw){
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed.people) && Array.is

Array(parsed.expenses)){
                state.people = parsed.people;
                state.expenses = parsed.expenses;
            }
        }
    }catch(e){
        console.error('Could not load data', e);
    }
}

Now some constants: get elements by id.

Now we need to set up ARIA attributes for error messages: aria-live=polite.

Now we need to implement function escapeHTML: but we can use textContent to avoid.

In expense

list, we used p.textContent; just set string; no injection.

Now final step: integrate all components.

Now early page load: we must have DOM with needed

IDs. I'll define:

- <ul id="people-list"></ul>
- <p id="people-empty" class="empty-state">Add participants to get started.</p>

- For expense form: <input ... id

="expense-desc"> and similar.

- Expense form error container: <div data-testid="form-error" class="error" aria-live="polite"></div>

- <ul id="expense-list"></ul>
- <p id="expense-empty" class="empty-state

">No expenses yet.</p>

- Balances: <ul id="balance-list"></ul>

- Settling: <ul id="settle-list"></ul>
- <p id="settle-empty" class="empty-state">All settled!</p>

Now CSS:

adopt simple styles.

Now finalize.

Potential issues: cleaning error messages after successful addition; we must set error container text to ''.

Now handling disabled

expense form when no people: In renderExpenseFormControls we populate options; but if no people, no options. So we need to disable fields. In updateExpenseFormState we can set disabled attribute for fields.

Implement:

function updateExpenseFormState(){
   const disabled = state.people.length===0;
   // disable fields
   expenseDescInput.disabled = disabled;
   expenseAmountInput.disabled = disabled;
   expensePayerSelect.disabled = disabled;
   const checkboxes = expenseSplitContainer.querySelectorAll

('input[type=checkbox]');
   checkboxes.forEach(cb=> cb.disabled = disabled);
   expenseAddButton.disabled = disabled;
}

Need to get references for expenseDescInput, etc. Affirm.

Now also if disabled, we may set placeholder

text? Not needed.

Now set HTML for expense form: create fields inside a <fieldset> maybe.

Now re-run through all features.

Add Person: ensure

validation message appears inline.

Our person error container: `<div data-testid="form-error" class="error" aria-live="polite"></div>`.

On invalid add: set its textContent accordingly.

Now for duplicate name validation ignoring case: implement condition:

if (state.people.some(p => p.toLowerCase()===name.toLowerCase())) { error 'Name already exists.' }

Now after

adding person, we need to clear the input and error. We'll also focus back to input.

Now implement.

Now we must ensure the UI stays accessible: Use

alt text for images (none); use proper high contrast.

Now code packaging.

Now final HTML file.

Let's write the full HTML with all required

code.

Will need to use script at bottom.

Testing for required IDs.

Now constructing the final HTML step by step.

Add <!doctype html>.

Add

<html lang="en"> with head: meta charset, viewport, title, link to Google Fonts, basic styles.

Then <body> header: <header><h1>Even Keel</h1

></header>.

Then <main data-testid="app"> with sections.

Now adding IDs.

We'll need to reference inside script.

Will assign variable names to DOM elements.

Now provide CSS.

Proceed to

write final HTML.

Potential pitfalls:

- Ensure that the attribute for the payer select: data-testid="expense-payer". There may be multiple selects? Only one.

- Ensure that the container for split check

boxes has data-testid="expense-split". Provide id "expense-split" as same.

- Ensure that each person in list has data-testid="person". We'll set that attribute.

- Ensure that each expense li has data-testid="expense". Provide

attribute.

- Inside each expense li, delete button must have data-testid="delete-expense". Provide.

- Balance li: data-testid="balance". Provide data-person and data-cents attributes.

- Transfer li: data-testid="transfer". Provide

data-from, data-to, data-cents attributes.

- For inline validation messages: any element with data-testid="form-error" shows message. We'll have two: one for person form, one for expense form.

Now

we need to ensure that the form elements have the proper data-testids: person-name input, add-person button, expense-desc input, expense-amount input, expense-payer select, expense-split container, add-exp

ense button. We'll match those.

Now we have used personNameInput with data-testid person-name; Good.

- Add person button: data-testid add-person inside form;

Good.

- Expense description input: data-testid expense-desc.

- Expense amount input: data-testid expense-amount.

- Expense payer select: data-testid expense-payer.

- Split container: data-testid expense-split.

- Add expense button: data-testid add-exp

ense.

- Delete expense button: data-testid delete-expense.

- Expenses list entries: data-testid expense.

Now Ensure that the delete button is inside the expense li and works.

Now finalize.

Consider possible errors

with ID duplication of HTML input name.

Now final step: test the code manually.

We'll produce final HTML.

Now go ahead craft final answer.