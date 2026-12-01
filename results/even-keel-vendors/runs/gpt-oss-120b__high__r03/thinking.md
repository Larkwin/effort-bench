We need to build a small web app, single HTML file containing everything: HTML, CSS, JavaScript. The app must fulfill the functional requirements. They include adding people, adding expense with description,

amount, payer, who split: default all. Must handle splitting algorithm: integer cents, leftover cents assigned to selected people in order they were added to the trip (preserve

order). Expenses must be stored, listed newest first (i.e., push new expense onto array, display reversed). Expenses can be removed. Must show

balances per person: sum of paid amounts (full expense amounts for expenses where they are payer) minus sum of shares assigned to them across each expense

they are included in split. Format money with Intl.NumberFormat('en-CA', {style:'currency',currency:'CAD'}).

Settle up list of transfers

: algorithm to compute transfers that settle balances with at most one fewer transfer than number of people with non-zero balance. That is essentially performing a greedy settlement: create list of creditors (positive balances) and debtors

(negative balances), then match them. The typical algorithm can produce at most N-1 transfers (N number of non-zero). It returns list of

transfers where from=debtor to=creditor, amount = min(-debt, credit). Should produce minimal number of transfers (approx). Provide data

attributes per spec.

Also localStorage persistence: store people array (list of person objects maybe just name and order) and expenses array (including description, amountCents, payer, split

array of names). Need to store order for people. On load, read from localStorage, else empty.

Also error messages inline with data-testid="form-error

". For invalid person addition (duplicate or empty) and expense addition (validation errors). Must keep data typed.

General UI must be accessible, no external frameworks, only external resources allowed

: Google Fonts. Provide proper labels for inputs. Ensure responsive design.

Testing attributes: Must have test ids exactly as described.

Let's list all

needed elements and attributes:

- Main wrapper `<main data-testid="app">`.
- Person name input with data-testid="person-name". (Probably `<input id="person-name" data

-testid="person-name">`.)
- Add person button with data-testid="add-person". `<button data-testid="add-person">Add Person</button>`.
- Person list items each with data-testid="person". Could be `<li data

-testid="person">Name</li>`.
- Expense description input: data-testid="expense-desc".
- Expense amount input: data-testid="expense-amount".
- Payer select with options value = person's name, data-testid="expense-payer".
- Container of split

checkboxes: container element e.g., `<div data-testid="expense-split">` containing `<label><input type="checkbox" value="person1"> Person1</label>` each.

- Add expense button: data-testid="add-expense".
- Expanse list items each with data-testid="expense" and include remove button data-testid="delete-expense".
- Balance each person in balances section: each element

with data-testid="balance", data-person="<name>", data-cents="<signed integer cents>". Could be `<div data-testid="balance" data-person="Ana" data-cents="5000">$50.00</div>`.
- Transfer items:

data-testid="transfer", data-from, data-to, data-cents (positive integer cents). Example `<div data-testid="transfer" data-from="Bob" data-to="Ana" data-cents="2500">$25.00</div>`.

- Validation messages: any inline message, while shown, data-testid="form-error".

Implementation details:

Let's design data structures:

- `people` array of strings (names) stored in order of addition. Lower/

upper invariance for duplicates. Should be stored as case-preserving names (original case) but while checking duplicates, compare lowerc

ased.

- `expenses` array of objects: {id: <unique id>, desc: string, amountCents: number, payer: string, split: [string]}.

The id not needed for spec but helpful for deletion; can

be timestamp or random.

The UI:

- Section "People" with input and button, list of people (if any) else empty state.

- Section "Expenses" with inputs: description (text

), amount (number step=0.01), payer (select) which is updated when people list changes, split checkboxes (list of people with checkboxes default checked). Add expense button.

- List of expenses (newest first). Each

expense displays: description, amount formatted, payer, split names (maybe "Split between: A, B, C"), delete button.

- Section "Balances": Show each

person name and formatted balance; maybe in a table.

- Section "Settle Up": Show list of transfers, each line "Bob

pays Ana $5.00". If no transfers needed (all zero balances) show a message.

Validation:

- Person name

: trim whitespace, disallow empty, duplicates ignoring case.

- Expense: description required (non-empty trimmed). Amount required:

numeric >0, at most 2 decimal places. Must implement with regex or parseFloat and check value *

100 is integer.

- Payer selected must be a person; if no people, cannot add expense and maybe the add

expense button disabled.

- Split selection: at least one person selected. By default all.

When adding

expense, compute shares. Let amountCents = Math.round(amount*100). Compute baseShare = Math.floor(amountCents /

splitCount). leftover = amountCents % splitCount. Then assign each person share = baseShare + (if they are among the first `leftover` persons in

overall people order (not the split order; spec says "selected people in the order they were added to the trip") - that is the order stored in

people array). So need to sort the split persons by their index in people array. So we need to preserve original order.

When

calculating balances: For each person: totalPaid = sum of expense.amountCents for expenses where expense.payer === person

. totalShare = sum of shares contributed across all expenses where person is in expense.split; compute each expense's share for each participant as per algorithm

. Then balance = totalPaid - totalShare. Positive => person is owed; negative => owes.

When expense is removed: just remove

from expenses array and update UI, recalc balances.

Persist data: after each change, save to localStorage with key maybe "

evenkeel-data". Could store JSON of {people: [...], expenses: [...]}.

On page load, read storage, parse JSON, fill arrays, then

render UI.

UI updating: To simplify, we can make render functions that clear and rebuild each part.

Accessibility:

use <label for> inputs, give aria-live region for errors maybe.

Responsive: use CSS flex, grid.

Colors

: Harbour #1F3A4D (deep navy), Signal #C2462B (warm red-orange). Use those as primary and accent: maybe

header background nav with Harbour, buttons with Signal and hover.

Use Google Font: maybe "

Montserrat" for headings and "Open Sans" for body; or better "Poppins". But choose fonts that suit brand.

Add resetting

CSS.

Now design to meet test attribute requirements: The attributes must

be placed exactly as described.

Let's recapitulate attributes:

- `<main data-testid="app">`

- Person name input. data-testid

="person-name". Must be the text input field.

- Add person button: data-testid="add-person".

- Each person in the list: data-testid="person". So each listed person (

e.g., <li data-testid="person"> ...) must have this. If we also want to provide ability to

remove person later? Not required. We'll not implement removing people.

- Expense description input: data-testid="expense-desc"

- Expense amount

input: data-testid="expense-amount"

- Payer `<select>` (option value = person's name) data-testid="expense-payer"

- Container of split checkboxes: data-testid="expense-split". Inside are

<input type="checkbox"> each person with value = person's name.

- Add expense button: data-testid="add-expense"

- Each expense in list: data-testid="expense"

-

Remove button inside each expense: data-testid="delete-expense"

- Each person's balance: data-testid="balance" plus data-person and data-cents attributes.

- Each settle-up transfer: data-testid="transfer" plus data-from, data-to, data-cents.

-

Any inline validation message, while shown: data-testid="form-error". So we need to display a span or div with that attribute for errors.

Now details:

UI sections might have small headings.

Validation flow:

- When clicking Add Person: validate, if error show

error message near the input (maybe just below input) with data-testid="form-error". The message should be clear: "Name cannot be empty" or "Name already exists".

-

When clicking Add Expense: validate each field; show errors appropriate for each field? According to spec: "Reject an invalid expense with a clear inline message and keep what the user typed." Could display

one error at top or near each field. For simplicity, we could show a single message summarizing error, below the description and amount

fields (maybe near the button). However, we need to have data-testid="form-error" for each error message element.

Implementation:

On Add Expense click:

- Ensure description not empty after trim.

- Ensure amount is a valid number with at most

two decimal places. Use regex like /^\d+(\.\d{1,2})?$/ and then parse float.

- Ensure payer selected

.

- Ensure at least one split selected.

If any fails, show error message accordingly (maybe a generic one). Option: have separate errors

per field. However, spec says any inline error with data-testid="form-error". Could show each error each as

a <div> with data-testid="form-error". That would be fine.

Edge Cases:

- When no people added, we need to show empty

states for people list and expense form disabled: maybe disable expense input fields and add expense button until at least one person. Also disable payer select options as none.

- About leftover cents

: assign to selected people in order they were added to the trip. Sorting selected persons by their index in people array.

- Because each expense may be removed, must recalc shares for each expense each time we compute

balances, not store shares per expense as separate property (or store but keep consistent). We could compute shares on the fly during balance calculation. This ensures

we follow algorithm.

But computation of split per expense for balances: need to compute each participant's share (cents). Let's implement a function computeShares(exp

ense) that returns mapping person->share cents: similar to algorithm.

Implementation:

function computeShares(expense) {
  const total = expense.amountCents;
  const split = expense

.split; // array of names
  const count = split.length;
  const base = Math.floor(total / count);
  const remainder = total % count;
  // sort split according to

people order
  const orderedSplit = split.slice().sort((a,b) => people.indexOf(a) - people.indexOf(b));
  const shares = {};
  for (let i

=0;i<orderedSplit.length;i++) {
    const person = orderedSplit[i];
    shares[person] = base + (i < remainder ? 1 : 0);

}
  return shares;
}

Note: Because overflow remainder assigned to earlier persons in order.

But for display of expense (list

), we may display the split participants as originally selected (maybe unsorted). On removal, we need to match expense id.

Now we

need to ensure balance display includes data-person and data-cents attributes. Use signed integer cents: positive for credit, negative for owe.

Settle up algorithm:

- Given balances object mapping person -> signed cents (positive meaning they are owed money, negative they owe). We'll produce transfers

list.

Algorithm:

1. Build creditors array: {person, amount} for those with positive balance. Sorted descending? Order doesn't matter.
2. Debtors array

: {person, amount} where amount is negative (owe). Could sort ascending (more negative first) but not needed.

3. While both arrays not empty:
   - let

creditor = creditors[0]; let debtor = debtors[0];
   - let transfer = Math.min(creditor.amount, -debtor.amount);
   - Add transfer from debtor.person to creditor.person (

amount in cents).
   - Decrease creditor.amount by transfer, debtor.amount += transfer (since debt is negative).
   - If creditor.amount is 0, remove from array (shift). If debtor.amount

is 0, remove from debtors.

This yields at most N-1 transfers.

We'll then render transfers list with data attributes.

Now the UI.

We'll build a responsive layout where sections

are stacked vertically. For larger screens maybe side by side but okay.

CSS design:

We'll set base colors: primary: #1F3A4D (navy).

Accent: #C2462B (red-orange). Use these. For background: perhaps white. Use accent for buttons. Use primary for header.

Add Google Font like "

Nunito" for body, "Merriweather" for headings? Let's

"Inter"

for body, "Merriweather" for headings.

But let's

decide: Use "Poppins" (modern, friendly). We'll import from Google fonts.

CSS:

- Reset margins.

- Use flex for main container.

- For small screen ensure width 100% of viewport,

no horizontal overflow.

- Buttons: primary accent (Signal) background with white text; hover darker.

- Input labels visible

.

- Provide focus outline.

- Ensure contrast: #C2462B on white also enough? Let's check: #C

2462B is orange-red, contrast ratio with white maybe less than 4.5? Actually approximate: #C2462B

(RGB 194,70,43) vs #FFFFFF (255,255,255). Luminance: compute approx. This likely passes AA

for normal text? Let's approximate: R=(194/255)^2.2 = 0.521,

G= (70/255)^2.2 = 0.086, B= (43/255)^2.2 = 0.056. Luminance = 0

.2126*0.521+0.7152*0.086+0.0722*0.056 = 0.1106+0.0615

+0.0040=0.176. White luminance=1. Ratio = (1+0.05)/(0.176+0.

05) = 1.05/0.226 = 4.64 > 4.5. So passes for normal text.

- Use

navy for header (dark). We'll ensure white text and color lighten.

Layout:

<div class="container">
  <header>
    <h1>Even Keel</h1>
  </header>
  <section id="

people-section">... People</section>
  <section id="expenses-section">... Expenses</section>
  <section id="balance-section">... Balances</section>
  <section id="

settle-section">... Settle Up</section>
</div>

Maybe use <section>. Use proper headings.

Also maybe hide sections

with no data (empty states). Provide messages.

Now implement the JS.

Variables:

let people = [], expenses = [].

Load from localStorage:

function loadData() {
  const dataStr = localStorage.getItem('evenkeel-data');
  if (data

Str) try { const data = JSON.parse(dataStr); people = data.people || []; expenses = data.expenses || []; } catch(e) {}
}

function saveData

() {
  const data = {people, expenses};
  localStorage.setItem('evenkeel-data', JSON.stringify(data));
}

Make sure expenses store amountCents as integer

.

After changes, call saveData and renderAll().

Render functions:

- renderPeopleList()
- render

PeopleSelectAndCheckboxes()
- renderExpenseList()
- renderBalances()
- renderSettleUp()
- renderEmptyState

for sections.

Important to include data-testid attributes.

Render People List:

const peopleList =

document.getElementById('people-list')
peopleList.innerHTML = ''

if (people.length===0) add a p "No people added yet

." else for each person push <li data-testid="person">person</li>

Add person input: event listener on button click

.

Validation message:

We'll have an element errorEl = document.getElementById('

person-error') where we attach data-testid='form-error' when an error is present. We'll show

/hide.

Similarly expense error: custom element after form.

Expense form: description input

id 'expense-desc', amount input id 'expense-amount', payer select id 'expense-payer', split container id 'expense-split', button id '

add-expense' etc.

When people list changes, need to re-populate payer select and split checkboxes.

Implementation details for split check

boxes: We'll create a div containing label->checkbox->text per person. All checked by default

.

We need to store which checkboxes are checked on add expense; event listeners not necessary until add.

Add expense validation:

- Get description = descInput.value.trim() ; if empty show error "Description required".

-

Amount: parseFloat amountInput.value. Actually amountInput.type number step 0.01. But also need

to ensure at most 2 decimal places. We'll use regex.

Better: let amountStr = amountInput.value.trim(); if not match /^\

d+(\.\d{1,2})?$/; also parseFloat >0.

- Convert to cents: Math

.round(parseFloat(amountStr) * 100). But ensure it's integer exactly: verify after rounding the difference is less

than 0.000001.

- Payer: select value may be empty (if no people). If empty show error

.

- Split: gather all checkbox inputs inside split container that are checked. Ensure count>0.

If passes, compute expense

= {id: Date.now(), desc, amountCents, payer, split: selectedNames }. Push to front only for UI (but

we store in array in chronological order; for displaying reversed we can compute later). For simplicity store push to expenses array

; then sort order reversed for display.

After addition, clear all input values? Maybe keep description cleared and amount cleared;

payer default maybe first; split default selected all.

If error, show error message near the form.

Remove

expense: For each expense element's delete button, add event listener to remove from expenses array based on id and re-render.

Now balances:

function calculateBalances() {
  const balances = {}; // name to cents
  for each person initialize 0.
  // sum paid
  for (let

exp of expenses) {
    balances[exp.payer] = (balances[exp.payer]||0) + exp.amountCents;
  }

// subtract shares
  for (let exp of expenses) {
    const shares = computeShares(exp);
    for (let person of exp.split) {
      balances[person] = (balances[person]||0) - shares[

person];
    }
  }
  return balances;
}

But note that for persons that are not present in balances (should be all persons). We'll

start with zero.

Settle up: using function computeTransfers(balances) returns array of {from, to, cents}.

Implementation of computeShares

as earlier.

Now UI for balances: List each person, show name and formatted balance. Data attributes: data-testid="

balance", data-person=name, data-cents=balance (signed integer). For display: positive => "$xx.xx owed to you"? Actually just display

the amount with sign? Provide like "$12.30" (maybe with + for positive). Up to us.

Maybe we display "You are owed $X" or "You owe $X". But for simplicity show amount formatted with sign: if negative,

format with minus sign.

But with Intl.NumberFormat, will format negative numbers automatically with minus sign. Use formatCents(cents

). If cents is integer, convert to amount = cents/100. Use number format.

Format function:

function formatCents(cents) {
  const amount = cents /

100;
  return currencyFormatter.format(amount);
}

Define currencyFormatter = new Intl.NumberFormat('en-CA', {style:'currency', currency:'CAD'});

Now render balances

in a table: rows each with person name and balance.

Settle up UI:

- If all balances zero, show message "All settled

! No transfers needed."

- Else list transfers: for each transfer element with data attributes.

Now for data attributes:

Ensure they are strings (like person names). Use same case as stored (original names).

For data-cents positive integer.

Now localStorage: Save after each mutation.

Now ensure focus visible: Use CSS

:focus-visible outlines.

Now responsive: Use @media queries maybe.

Now accessibility: each input

has label using <label>. Provide for attribute linking. Ensure interactive elements reachable via keyboard (use buttons, forms).

The app uses plain HTML.

Now implementing.

Testing:

Potential tricky Parts:

- Data attribute requirement

for split checkboxes: within container data-testid="expense-split". Must contain input type=checkbox for each person with value =

person name. We'll implement that.

- Payer select's options value = person name. Use original case.

- Node order for leftover

: The order they were added to the trip, which is our people array order. So computeShares accordingly.

- When there

are changes to people (like addition), need to re-render selection/present checkboxes for expense form

, and for all existing expenses? This could affect split participants that are not valid?

But spec likely expects that new participants are not automatically added to existing expenses. Existing expenses keep previous split participants.

That's fine. Add person only

form.

- After adding people

, we need to update expense form: set payer select options and default selection maybe first person.

- If after adding a person

, the split container checkboxes should show new person checked by default.

- Ensure adding expense with some unknown persons (

shouldn't happen if UI uses current list only). So okay.

- For error handling: When

validation fails, keep input values (no clearing). Show inline message with data-testid="form-error". Could be a <div class="

error" data-testid="form-error"></div> inserted after each input? Or a single container? The spec: "Any inline validation message, while shown" has data

-testid="form-error". So each message element should have that attribute. It doesn't say we need multiple messages, but each message

should have that attribute. We'll create a container for errors, possibly separate for each field.

Consider showing

errors per field: we can output error message directly under each respective input as a <div class="error" data-testid="form-error"></div

>. We'll reference them by id.

We'll have:

- Person form: <div id="person-error" class="error" role="

alert" aria-live="assertive"></div>, hidden initially.

- Expense form: a similar errors per field; maybe a single

error message container with id "expense-error". We'll set data-testid="form-error". We'll also have error for

amount maybe as separate.

Simplify: For expense form, show error container below button.

Implementation

:

const expenseErrorEl = document.getElementById('expense-error');

Now we must ensure that when error appears we add data

-testid attribute obviously; when hidden maybe we remove the attribute or

set display none.

Since "while shown" means when visible, we must have data-testid attribute.

Thus we can have <div class="

error" id="person-error"></div> always present; we set innerText and style display. And

we add data-testid attribute via JS when showing.

Implementation: errorEl.textContent = message; errorEl.dataset.testid

= "form-error"; errorEl.style.display = ""; else hide: errorEl.textContent = ""; errorEl.removeAttribute('data-testid'); errorEl.style.display = "

none".

We'll follow this pattern.

Now performance wise fine.

Now rendering.

Edge Cases check for leftover

distribution: The algorithm sorts selected split names based on people order. Let's confirm we need

to allocate leftover to selected people in order they were added to the trip. In computeShares, we sorted based on index in `

people` array which is the order they were added. This matches.

But need to ensure `people.indexOf(person)` always returns index ordering

. The names are unique ignoring case. So we can store as original case. Good.

Now after removal

of expense, need to recalc.

Now we need to decide about id for expense: Use something unique:

like Date.now() + Math.random(). Not required for UI but okay.

Now we need to provide this as a

single HTML file.

We'll include <script> at bottom.

We'll import Google Fonts: <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap

" rel="stylesheet">

Use Inter for body, maybe "Merriweather" for headings? But we can use Inter only.

Now we

need to meet color contrast and readability.

Let's design CSS.

Root variables:

:root {

--color-primary: #1F3A4D; /* Harbour */
  --color-accent: #C2462B; /* Signal */
  --color-bg: #fff;

--color-text: #333;
  --color-muted: #777;
  --font-family: 'Inter', sans-serif;
}

body {
  margin:0;

font-family: var(--font-family); line-height: 1.5; color: var(--color-text); background: var(--color-bg);
}

header

{
  background-color: var(--color-primary);
  color: white;
  padding: 1rem;
  text-align: center;
}
header h1 {
  margin:0;

font-weight:600;
  font-size: 1.5rem;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 1rem;

}
section {
  margin-bottom: 2rem;
}
h2 {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;

color: var(--color-primary);
}
label {
  display: block;
  margin-bottom: 0.25rem;
  font-weight: 600;
}
input[type="text"], input[type="number"], select

, textarea {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}
input[type="checkbox"]

{
  margin-right: 0.4rem;
}
button {
  background-color: var(--color-accent);
  color: white;
  border: none

;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}
button:hover {
  background-color: #a33e

22;
}
button:disabled {
  background-color: #aaa;
  cursor: not-allowed;
}
.error {
  color: #D8000C

; /* red */
  margin-top: 0.25rem;
  font-size: 0.9rem;
}
@media (max-width: 480px) {
  .

flex-row { flex-direction: column; }
}
fieldset {
  border: none;
  padding: 0;
}
ul, ol {

list-style: none;
  padding-left: 0;
}
li {
  padding: 0.25rem 0;
}
.balance-table {

width: 100%;
  border-collapse: collapse;
}
.balance-table th, .balance-table td {
  padding: 0.5rem;
  border-bottom: 1px solid #eee;
}
.balance-table th

{
  text-align: left;
  background-color: #f9f9f9;
}

Now we need to define CSS for

focus-visible for improved accessibility.

button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible {
  outline:

2px solid var(--color-accent);
  outline-offset: 2px;
}

Now constructs.

HTML:

<!doctype html>
<html lang="

en">
<head>
<meta charset="utf-8">
<title>Even Keel - Trip Expense Splitter</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display

=swap" rel="stylesheet">
<style> ... </style>
</head>
<body>
<header>
 <h1>Even Keel</h1>
</header>
<main data-testid

="app">
  <div class="container">

    <section id="people-section">
      <h2>People</h2>
      <form id="person-form" autocomplete="off">
        <label for

="person-name-input">Add a person</label>
        <input type="text" id="person-name-input" data-testid="person-name" />
        <button type="

button" id="add-person-btn" data-testid="add-person">Add Person</button>
        <div id="person-error" class="error" role="alert" aria-live="assertive"></div>
      </form>
      <

ul id="people-list"></ul>
    </section>

    <section id="expenses-section">
      <h2>Expenses</h2>
      <form id

="expense-form" autocomplete="off">
        <label for="expense-desc-input">Description</label>
        <input type="text" id="expense-desc-input" data-testid="expense-desc" />

        <label for="expense-amount

-input">Amount (CAD)</label>
        <input type="number" id="expense-amount-input" data-testid="expense-amount" step="0.01" min="0.01" />

        <label for

="expense-payer-select">Who paid?</label>
        <select id="expense-payer-select" data-testid="expense-payer">
          <option value="">Select payer</option>
        </

select>

        <fieldset>
          <legend>Split between</legend>
          <div id="expense-split-container" data-testid="expense-split"></div>
        </fieldset>

<button type="button" id="add-expense-btn" data-testid="add-expense">Add Expense</button>
        <div id="expense-error" class="error" role="alert" aria-live="assertive"></div>

</form>

      <ul id="expenses-list"></ul>
    </section>

    <section id="balances-section">
      <h2>Balances</h2>
      <table class="

balance-table" id="balances-table"></table>
    </section>

    <section id="settle-section">
      <h2>Settle up</h2>
      <ul id="settle-list"></

ul>
    </section>

  </div>
</main>
<script>
  // JavaScript code
</script>
</body>
</html>

Now fill in script.

We'll build code using IIFE to avoid global leakage.

Data retrieval:

const STORAGE_KEY

= 'evenkeel-data';

let people = [];
let expenses = [];

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const data

= JSON.parse(raw);
      if (Array.isArray(data.people)) people = data.people;
      if (Array.isArray(data.expenses)) expenses = data.expenses;
    } catch (e) {
      console.error('Failed to parse storage',

e);
    }
  }
}
function saveData() {
  const data = {people, expenses};
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

Currency formatter:

const formatter = new Intl.NumberFormat

('en-CA', {style: 'currency', currency: 'CAD'});

function formatCents(cents) {
  const amount = cents / 100;
  return formatter.format(amount);
}

function renderPeople

List() {
  const list = document.getElementById('people-list');
  list.innerHTML = '';

  if (people.length === 0) {
    const p = document.createElement('p');
    p.textContent = '

No people added yet.';
    p.style.fontStyle = 'italic';
    list.appendChild(p);
    return;
  }

  people.forEach(person => {
    const li = document.createElement

('li');
    li.dataset.testid = 'person';
    li.textContent = person;
    list.appendChild(li);
  });
}
function renderPeopleSelectAndSplit() {
  const payerSelect = document.getElementById('expense

-payer-select');
  const splitContainer = document.getElementById('expense-split-container');
  // Clear
  payerSelect.innerHTML = '<option value="">Select payer</option>';
  splitContainer.innerHTML = '';

if (people.length === 0) {
    // no options; ensure expense form disabled
    payerSelect.disabled = true;
    // maybe hide split

checkboxes
    splitContainer.innerHTML = '<p style="font-style:italic;">Add people to split expenses.</p>';
    return;
  }

  //

Fill payer select
  people.forEach(person => {
    const opt = document.createElement('option');
    opt.value = person;
    opt.textContent = person;
    payer

Select.appendChild(opt);
  });
  payerSelect.disabled = false;

  // Fill split checkboxes
  people.forEach(person => {
    const id = `split-${person}`;

const label = document.createElement('label');
    label.htmlFor = id;
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = id;
    checkbox.value =

person;
    checkbox.checked = true;
    // Add testid attribute? Not needed; only the container needs test

id. The requirement is that the container has data-testid="expense-split" and containing each input checkbox per person whose value

is person's name. So each input should just satisfy that; no test ids for individual input needed

.
    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(person));
    splitContainer.appendChild(label);

splitContainer.appendChild(document.createElement('br'));
  });
}
function renderExpensesList() {
  const list = document.getElementById('expenses-list');
  list.innerHTML = '';

  if (expenses.length

=== 0) {
    const p = document.createElement('p');
    p.textContent = 'No expenses recorded yet.';
    p.style.fontStyle = 'italic';
    list.appendChild(p);
    return;
  }

  // Sort

newest first: descending by time (the id may be order)
  const sorted = [...expenses].sort((a, b) => b.id

- a.id);
  sorted.forEach(exp => {
    const li = document.createElement('li');
    li.dataset.testid = 'expense';
    const desc = document.createElement('div');
    desc.textContent

= exp.desc;
    const amount = document.createElement('div');
    amount.textContent = formatCents(exp.amountCents);
    const payer = document.createElement('div');
    payer

.textContent = `Paid by: ${exp.payer}`;
    const split = document.createElement('div');
    split.textContent = `Split: ${exp.split.join(', ')}`;
    const deleteBtn = document.createElement

('button');
    deleteBtn.type = 'button';
    deleteBtn.dataset.testid = 'delete-expense';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => {
      deleteExpense

(exp.id);
    });

    li.appendChild(desc);
    li.appendChild(amount);
    li.appendChild(payer);
    li.appendChild(split);
    li.appendChild(deleteBtn);

li.style.border = '1px solid #ddd';
    li.style.padding = '0.5rem';
    li.style.marginBottom = '0.5rem';
    list.appendChild(li);
  });
}
function deleteExpense

(id) {
  expenses = expenses.filter(e => e.id !== id);
  saveData();
  renderAll();
}
function computeShares(expense) {
  const total = expense.amountCents;
  const splitArr =

expense.split;
  const count = splitArr.length;
  const base = Math.floor(total / count);
  const remainder = total % count;
  // Order by people addition order

const ordered = splitArr.slice().sort((a, b) => {
    const ia = people.indexOf(a);
    const ib = people.indexOf(b);
    return ia

- ib;
  });
  const shares = {};
  for (let i = 0; i < ordered.length; i++) {
    const person = ordered[i];
    shares[person] = base + (i < remainder

? 1 : 0);
  }
  return shares;
}
function calculateBalances() {
  const balances = {};
  people.forEach(p => balances[p] = 0);
  // total paid

expenses.forEach(exp => {
    balances[exp.payer] = (balances[exp.payer] || 0) + exp.amountCents;
  });
  // subtract shares
  expenses.for

Each(exp => {
    const shares = computeShares(exp);
    exp.split.forEach(p => {
      balances[p] = (balances[p] || 0) - shares[p];
    });
  });

return balances;
}
function renderBalances() {
  const balances = calculateBalances();
  const table = document.getElementById('balances-table');
  table.innerHTML = '';

  // Table header

const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  const thName = document.createElement('th');
  thName.text

Content = 'Person';
  const thBalance = document.createElement('th');
  thBalance.textContent = 'Balance';
  headerRow.appendChild(thName);
  headerRow.appendChild(thBalance);
  thead

.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  people.forEach(person => {
    const row = document.createElement('tr');
    const tdName

= document.createElement('td');
    tdName.textContent = person;
    const tdBalance = document.createElement('td');
    const cents = balances[person];
    tdBalance.textContent = formatC

ents(cents);
    // highlight if owe or owed? maybe style...
    const balDiv = document.createElement

('div');
    balDiv.dataset.testid = 'balance';
    balDiv.dataset.person = person;
    balDiv.dataset.cents = cents.toString();
    balDiv.textContent = formatCents(cents);
    tdBalance

.innerHTML = '';
    tdBalance.appendChild(balDiv);

    row.appendChild(tdName);
    row.appendChild(tdBalance);
    tbody.appendChild(row);
  });
  table.appendChild(tbody);
}
function

computeTransfers(balances) {
  const creditors = [];
  const debtors = [];

  for (const person in balances) {
    const cents = balances[person];
    if (cents >

0) {
      creditors.push({person, cents});
    } else if (cents < 0) {
      debtors.push({person, cents: -cents}); // positive owed amount

}
  }

  // sort not necessary but keep stable order
  const transfers = [];

  let i = 0, j = 0;
  while

(i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(debtor.cents

, creditor.cents);
    transfers.push({from: debtor.person, to: creditor.person, cents: amount});
    debtor.cents -= amount;
    creditor.cents -= amount;
    if (debtor.c

ents === 0) i++;
    if (creditor.cents === 0) j++;
  }
  return transfers;
}
function renderSettleUp() {
  const balances = calculateBalances();

const list = document.getElementById('settle-list');
  list.innerHTML = '';

  const allZero = Object.values(balances).every(v => v === 0);
  if (allZero) {

const p = document.createElement('p');
    p.textContent = 'All settled! No transfers needed.';
    p.style.fontStyle = 'italic';
    list.appendChild(p);
    return;
  }

  const transfers = computeTransfers(balances

);
  if (transfers.length === 0) {
    const p = document.createElement('p');
    p.textContent = 'No transfers required.';
    list.appendChild(p);
    return;
  }

  const ul

= document.createElement('ul');
  transfers.forEach(t => {
    const li = document.createElement('li');
    li.dataset.testid = 'transfer';
    li.dataset.from =

t.from;
    li.dataset.to = t.to;
    li.dataset.cents = t.cents.toString();
    li.textContent = `${t.from} pays ${t.to} ${

formatCents(t.cents)}`;
    ul.appendChild(li);
  });
  list.appendChild(ul);
}
function renderAll() {
  renderPeopleList();
  renderPeopleSelectAndSplit();

renderExpensesList();
  renderBalances();
  renderSettleUp();
  updateFormState();
}
function updateFormState() {
  // Disable expense form if no people
  const hasPeople

= people.length > 0;
  const desc = document.getElementById('expense-desc-input');
  const amount = document.getElementById('expense-amount-input');
  const payer = document.get

ElementById('expense-payer-select');
  const addBtn = document.getElementById('add-expense-btn');
  [desc, amount, payer, addBtn].forEach(el =>

{
    el.disabled = !hasPeople;
  });
}
function init() {
  loadData();
  renderAll();

  // Person form handler
  const personName

Input = document.getElementById('person-name-input');
  const addPersonBtn = document.getElementById('add-person-btn');
  const personError = document.getElementById('person-error');

  addPerson

Btn.addEventListener('click', () => {
    const raw = personNameInput.value.trim();
    if (raw === '') {
      showError(personError, 'Name cannot be empty.');
      return

;
    }
    // Check duplicate ignoring case
    const exists = people.some(p => p.toLowerCase() === raw.toLowerCase());

if (exists) {
      showError(personError, 'Name already exists.');
      return;
    }
    people.push(raw);
    personNameInput.value = '';
    hideError

(personError);
    saveData();
    renderAll();
    // Focus on name input again for faster entry
    personNameInput.focus();
  });

personNameInput.addEventListener('input', () => {
    hideError(personError);
  });

  // Expense form handler
  const expenseDescInput = document.getElementById('expense-desc-input');
  const

expenseAmountInput = document.getElementById('expense-amount-input');
  const expensePayerSelect = document.getElementById('expense-payer-select');
  const expenseSplitContainer = document.getElementById('expense-split-container');
  const add

ExpenseBtn = document.getElementById('add-expense-btn');
  const expenseError = document.getElementById('expense-error');

  addExpenseBtn.addEventListener('click', () => {
    // Validate
    const desc =

expenseDescInput.value.trim();
    const amountStr = expenseAmountInput.value.trim();
    const payer = expensePayerSelect.value;
    const splitInputs = expenseSplitContainer.querySelectorAll('input[type="checkbox"]');

const selectedSplit = Array.from(splitInputs).filter(cb => cb.checked).map(cb => cb.value);

    // Clear errors at start
    hideError

(expenseError);

    if (desc === '') {
      showError(expenseError, 'Description required.');
      expenseDescInput.focus();
      return;
    }
    if (amountStr

=== '') {
      showError(expenseError, 'Amount required.');
      expenseAmountInput.focus();
      return;
    }
    // Validate amount format: positive number with up to 2 decimal places

const amountPattern = /^\d+(\.\d{1,2})?$/;
    if (!amountPattern.test(amountStr) || parseFloat(amountStr) <= 0) {
      showError(expenseError

, 'Enter a valid amount greater than 0 with up to 2 decimals.');
      expenseAmountInput.focus();
      return;
    }
    const amountCents = Math.round(parseFloat(amountStr) * 100);

if (payer === '') {
      showError(expenseError, 'Select who paid.');
      expensePayerSelect.focus();
      return;
    }
    if (selectedSplit.length === 0) {
      show

Error(expenseError, 'Select at least one person to split.');
      // focus first checkbox
      const firstCb = expenseSplitContainer.querySelector('input[type="checkbox"]');
      if (first

Cb) firstCb.focus();
      return;
    }

    // All valid; create expense object
    const expense = {
      id: Date.now

() + Math.random(),
      desc,
      amountCents,
      payer,
      split: selectedSplit
    };
    expenses.push(expense);
    // reset fields (desc

, amount) but keep payer maybe default first
    expenseDescInput.value = '';
    expenseAmountInput.value = '';
    // reset split checkboxes to all checked

splitInputs.forEach(cb => cb.checked = true);
    hideError(expenseError);
    saveData();
    renderAll();
    expenseDescInput.focus();

});
  // Clear error on input changes
  expenseDescInput.addEventListener('input', () => hideError(expenseError));
  expenseAmountInput

.addEventListener('input', () => hideError(expenseError));
  expensePayerSelect.addEventListener('change', () => hideError(expenseError));
  expenseSplitContainer.addEventListener('change', () => hideError

(expenseError));
}

// Helper functions to show/hide errors with data-testid attribute.
function showError(el, msg) {
  el.textContent = msg;
  el.style

.display = '';
  el.dataset.testid = 'form-error';
}
function hideError(el) {
  el.textContent = '';
  el.style.display = 'none';
  el.removeAttribute

('data-testid');
}

// Initialize after DOM loaded
document.addEventListener('DOMContentLoaded', init);
</script>

Now final touches:

-

Ensure default display property for error elements to none initially and hide them.

- Provide some styling to

.error (color: #D8000C, margin etc.) already done.

- Provide container for expense split

: maybe use .split-checkbox as class. Not required.

- The expense list

uses <ul id="expenses-list"> with each <li data-testid="expense">; inside we have delete button

.

But we also need each expense's delete button to have data-testid="delete-expense". Already done.

- Ensure `add-person` button

data-testid is correctly placed (we have data-testid attribute). Good.

- Ensure person input: data

-testid attribute set correct: we have id person-name-input and data-testid attribute.

- Ensure we added id person-error and

expense-error for error messages. They have no data-testid attribute initially but appear when error shown (we set as

`data-testid="form-error"`). That meets spec: "Any inline validation message, while shown" has that attribute.

Edge:

The person form includes a button type button to add, that is not a submit

to avoid page reload. OK.

Now we need to test functionalities:

- Adding people: Works with duplicate ignoring case

. On duplicate, show error. Should be trimmed and not empty.

- After adding a person, the expense form

's payer select and split checkboxes update.

- Adding expense: validate description non-empty, amount positive number with up to 2 decimals, payer selected, split at least

one.

- When expense added, compute shares and store entire expense but not shares. Compute balances later

.

- Calculation of balances: Example: People A, B, C. Expense: $10.00 paid by A, split between A

,B,C. base = floor(1000/3)=333, remainder = 1. Ordered by people order:

A first, B second, C third. So shares: A 334, B 333, C 333. Paid by A=1000. Balance

: A paid 1000 - share 334 = +666 (owed $6.66). B:

paid 0 - share 333 = -333. C: paid0 - share333 = -333. Sum zero. Good.

- Additional expense: Another

expense may involve only some participants.

- Settlement: For above, creditors:

A +666. Debtors: B=333, C=333. Transfers: B pays A

333, C pays A 333. That's two transfers; number of non-zero balances = 3 => up to 2 transfers, good.

- Edge cases: When rounding leaves leftover: e.g., $10.01 (1001 cents

) split between 2: base = 500, remainder 1. Order A first => A

501, B 500. sum = 1001.

- In computeShares, we sort selected persons by order of people

. Should be stable and deterministic.

Potential pitfalls:

- When splitting, if selected persons not

all in people array (should never happen) but we rely on index.

- localStorage data: Should persist

across reload.

- When removing expense, we just filter out based on id; id unique

enough.

- When there are no people, expense form disabled. We set disabled property on each field (desc

, amount, payer, add btn). That will also disable event handling but okay.

- When there are no expenses,

expense list shows empty state message.

- Balance table: We add data-testid attribute on the div inside <td>. The spec says "

Each person's balance" element should have data-testid="balance". That is satisfied.

- Transfer list: each <li> has data

attributes.

- For settlement: Should be at most one fewer transfer than number of non-zero balances. Our algorithm yields exactly

that minimal number? Typically number of transfers = max(#creditors, #debtors). For N nonzero balances, #creditors + #

debtors = N, but if both >0, transfers will be at most N-1. This matches spec. So fine.

- We need to ensure the data

-cents for transfers is positive integer. Yes, we set t.cents which is integer positive.

Potential improvements: maybe use Number.isInteger for

amountCents but safe.

Testing: Let's attempt to run mental test.

Load page (initial). People list empty; expense form disabled.

Add

person: "Ana". Input trimmed "Ana". People array now ["Ana"]; update UI: list shows <li data-testid="person">Ana</li

>. Payer options now includes <option value="Ana">Ana</option>. Split checkboxes: one for Ana, checked.

Add second person: "Bob".

People array ["Ana","Bob"]; UI updated.

Add third person "Carol". array now ["Ana","Bob","Carol"].

Now add expense: description "

Dinner", amount "120.00", payer "Bob", split default all. Parse amount: amountStr "120.00" pattern

matches, amountCents = 12000.

Compute shares: split = ["Ana","Bob","Carol"]; count = 3; base = 4000, remainder = 0.

ordered = same order because they are "Ana", "Bob", "Carol". shares: each 4000.

Expense stored.

Now compute

balances: payments: Bob +12000; share subtraction: Ana -4000, Bob -4000, Carol -

4000; So Bob net = +12000 - 4000 = +8000; Ana = -4000; Carol

= -4000.

Balance table shows values formatted: Bob $80.00 (owed

to them), Ana -$40.00 (owes), Carol -$40.00 (owes). Data-cents attributes accordingly.

Settle up: creditor = Bob +8000; debtors: Ana 4000, Carol 4000; transfers: Ana pays Bob $40.00, Carol pays

Bob $40.00. Data attributes as required.

Test removal: click delete expense. Remove. Then balances all zero; settle up shows

all settled.

Works fine.

Now ensure that we follow spec: "Settle up list of transfers (who pays whom, how much) that brings

every balance to zero, using at most one fewer transfer than the number of people with a non-zero balance." Our algorithm works.

Potential test: If only two persons have non-zero balances, they

will have exactly one transfer. For example, Alice +$10, Bob -

$10 -> one transfer. That's at most (2-1)=1. Good.

If multiple persons both positive and

negative, algorithm yields minimal transfers.

Now check duplicate name case-insensitivity: People array ["Ana"], then adding

"ana" should be rejected as duplicate. Implementation uses toLowerCase.

Now errors: We need to ensure that validation error

messages have the testid attribute only while visible. In showError we set `el.dataset.testid = 'form-error'`. That attaches

data attribute. When hidden we remove attribute.

Potential note: At the start, error

elements have style display: none and no data-testid attribute. That's correct.

Now many tests will query the DOM using the

testids.

Now check that the main element has data-testid="app". Yes.

Check that person name input data-testid = "person-name". Yes.

Add person

button data-testid = "add-person". Yes.

Each person displayed in list has data-testid = "person". Yes.

Expense description input data-testid="expense-desc". Yes.

Expense amount input has data-testid "expense-amount". Yes.

Payer select has data

-testid="expense-payer". Yes.

Container of split checkboxes has data-testid="expense-split". Yes.

Each expense in list has data-testid="expense". Yes.

Delete button inside expense has data-testid="delete-expense". Yes.

Each person's balance

(the element with data-testid) done.

Each transfer element has data-testid "transfer". Yes.

Now any inline validation messages have data-testid "form-error". We added for

person-error and expense-error.

Now style: People may scroll vertical; must be responsive.

Now we must ensure that the error elements

are visible but hidden initially. The CSS `.error` will have margin etc. We hide with `display

:none`.

But we must make `display:none` by default. In HTML, we could have `style="display:none"` or use CSS

`.error {display:none;}`? Actually we set .error style perhaps to show as needed. Let's define `.error {display:none

; color: #D8000C;}`. Then we show by setting `el.style.display = ''` in showError. That ensures hidden when not set.

Option: Also modify .error for margin.

Now concurrency: Person addition may happen while expense amounts exist. No issues

.

Now removal: After deletion, the expense list updates; compute balances and settle updates.

Now note about persistence: Save after each

manipulation. Handled.

Now test after reload: data loads and UI renders as before.

Now implement potential "

empty state" messages: People empty show message; Expenses empty show message; Balances table have no rows? Actually balances table will have something even if no people: maybe hide table

? But we need to handle that case: initially no

people, balances table will have header row? Might show empty. Better to hide if no people. However spec says

"Useful empty states before there are people or expenses." We'll handle that by showing a message

if no people: e.g., in balances section we can check if people.length ===0 then show

something.

Similarly for settle up: when no people or zero balances we show the "All settled" message

, fine.

Given the Spec not explicitly requiring hide, it's okay as long as

not broken. But we can implement.

In renderBalances: if people length===0, we can

show a paragraph: "Add people to see balances." and hide table. Let's incorporate that.

In renderBalances:

function

renderBalances() {
  const balances = calculateBalances();
  const container = document.getElementById('balances-section');
  // We'll use container query but we have table

id = 'balances-table' and we can show/hide messages.

But we

need to edit above code accordingly.

Simplify: In balances section, we have a table with id 'balances-table'. Add

a placeholder element maybe `<p id="balances-empty" class="empty-state">Add people to see balances.</

p>`. But spec does not define testid for empty state, so we can just hide table

.

We'll modify renderBalances to show/hide table based on people length.

Implementation:

function renderBalances() {
  const table = document.getElementById('balances-table');
  if (people.length===0) {
    table.style.display = 'none';
    // maybe show

message
    if (!document.getElementById('balances-empty')) {
       const emptyMsg = document.createElement('p');
       emptyMsg.id =

'balances-empty';
       emptyMsg.textContent = 'Add people to see balances.';
       emptyMsg.style.fontStyle = 'italic';
       table

.parentNode.insertBefore(emptyMsg, table);
    }
    return;
  } else {
    const emptyMsg

= document.getElementById('balances-empty');
    if (emptyMsg) emptyMsg.remove();
    table.style.display = '';
  }

  // same as before ...

}

Let's adjust code accordingly.

Similarly for settle up: If people length===0 or all zero,

show message as we have.

Now for expense add form: updateFormState

disables fields; but we also set disabled attribute on payer select and amount, description. That is fine.

Now ensure that the entire app is wrapped in <main>. Already done.

Now check that there is

no accidental duplicate testid numbers.

Now final step: Provide final HTML file.

Let's rewrite style block fully inside

<style>. Ensure CSS includes .error display none.

Let's finalize.

Potential improvements: Add AR

IA roles for errors (role="alert") for screen readers maybe. Already set role

="alert" and aria-live.

Now test for all functionalities.

Testing some case:

Case:

People added "Ana", "Bob". Add expense "Lunch" $5.01, payer "Ana", split

between both. amountCents = 501; splitCount = 2; base = 250, remainder = 1; ordered is [

Ana, Bob] (people order). So shares: Ana = 251, Bob = 250. So Ana net = +501 -

251 = +250, Bob = -250. Good.

Now scenario: Add expense where split not including payer

: e.g., payer Bob but only Andrea and Carol split. Should not be auto-check. Our

UI default tick all; but can manually uncheck payer if not included. Balanced

correctly: Bob's payment will be fully paid, share only given to selected persons

; if payer not part of split, they will be owed the full amount (balance positive). That's a typical case,

as payment covering others.

Check computeShares with split participants that don't include payer: Works.

Now removal:

fine.

Now persistent storage: Works.

Potential improvement: In renderPeopleSelectAndSplit, maintain selection states of split checkboxes after re-render

(i.e., when people list changes). But adding new person only after initial load may cause resetting

split selections. It's okay.

Potential small bug: When we re-render after each change,

we create new DOM elements for split checkboxes and select. If user had typed something else

, but they cannot have typed split selections before adding expense. It's fine.

Now integrate adjusted functions.

Write final HTML with updated script and CSS.

Let's generate final file.