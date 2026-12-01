The user wants a single HTML file containing a small web app for "Even Keel". Must satisfy certain functional requirements:

- People management: add

person name, validation (trim, not empty, unique ignoring case). Show clear inline message when name rejected. List people.

- Expenses: add expense with

description (required), amount (CAD, >0, at most 2 decimal places). Payer selection (a person). Split between (one or more selected people

; default all). Compute equal split in integer cents. If leftover cents, assign one each to

selected people in order they were added to the trip (so we must keep track of order of people added). List expenses (newest first) with details (desc

, amount, payer, split between). Each expense can be removed. Invalid expense leads to inline error message.

- Balances: Show each person's balance: total they paid minus total share

. Show "Settle up" list: transfers (who pays whom, how much) to bring all to zero, using at most one fewer transfer than number of people with non-zero balance. Implementation

: typical algorithm: compute list of creditors (positive balance) and debtors (negative). While both lists have entries, transfer min

(creditor amount, -debtor amount). That yields at most (n-1) transfers.

-

General: Format money using Intl NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).
- Save everything in localStorage: people

list (in order), expenses. On load, read from storage.

- Empty states: Show messages when

no people, no expenses.

- Responsive: works from 360px wide.

- Accessible: all inputs have labels, keyboard, focus visible, contrast.

- Plain HTML, CSS, JavaScript

in one file. Allowed external Google Fonts only.

- Should have QA hooks: certain elements with data-testid attributes:

   -

main wrapper: data-testid="app"
   - Person name input: data-testid="person-name"
   - Add person button: data-testid="add-person"
   - Each person in people list: data-testid="person"
   -

Expense description input: data-testid="expense-desc"
   - Expense amount input: data-testid="expense-amount"
   - Payer select: data-testid="expense-payer"
   - Container of split checkboxes: data-testid="expense-s

plit", containing an input type=checkbox per person with value person's name
   - Add expense button: data-testid="add-expense"
   - Each expense in list: data-testid="expense"
   - Remove button

within each expense: data-testid="delete-expense"
   - Each person's balance: data-testid="balance" plus data-person="<name>" and data-cents="<signed integer cents>"
   - Each settle-up transfer: data-testid="transfer" plus

data-from="<name>", data-to="<name>", data-cents="<positive integer cents>"
   - Any inline validation message, while shown: data-testid="form-error"

We need to fulfill these. Must

ensure the elements have appropriate attributes.

We also need to manage the UI for people, expenses, balances, settle up.

Must be simple but functional.

Edge Cases:

- When splitting expense among selected people, we must compute share in integer

cents. So let's convert amount (string) to float then to integer cents via Math.round? Actually we need to handle at most

2 decimal places and ensure we capture the correct cents. We'll validate with a regex: /^\d+(\.\d{1,2})?$/ and

>0.

- For splitting: totalCents = Math.round(amount * 100). Then selectedPeopleCount = number of selected persons.

- baseShare = Math.floor

(totalCents / selectedCount). leftover = totalCents % selectedCount.

- Distribute leftover: we need per requirement assign one each to

selected people in order they were added to the trip (overall order of people added). So for each selected person, assign share = baseShare + (if leftover >

0) then leftover-- else 0. But the order of selected persons should be based on people list order, not

selection order; all persons are displayed similarly. So we can iterate over people array (ordered) and if person selected

, assign this distribution.

- Compute each person's paid sum: sum of amounts where they are the payer (full amount). compute share sum: sum of

shares they are assigned for each expense. Balance = paidCents - shareCents.

- Show balances: can format as

positive (owed to them) and negative (they owe). We need to show each person's name and amount,

maybe with color.

- Settle up: Must generate transfers list, using algorithm that matches requirement: at most one fewer transfer than number of people with non-zero

balance. The typical algorithm yields exactly n-1 transfers in worst-case but may be less. We can implement algorithm: creditors = sorted descending positive

, debtors sorted ascending negative. While both arrays non-empty, pop top creditor and debtor, transfer = min(creditor.balance, -deb

tor.balance). New creditor balance -= transfer; new debtor balance += transfer (since negative). If balance becomes zero, remove. transfers push

{from: debtor.name, to: creditor.name, cents: transfer}. That yields minimal number of transfers (maybe less than n-1). The requirement

says "using at most one fewer transfer than the number of people with a non-zero balance". This algorithm works: if there are 'k' non-zero

, at most k-1 transfers, because each transfer resolves at least one party. So fine.

- Data persistence: Use local

Storage, store JSON for people array and expenses array. We need to also store the order of people (i.e., array of name

strings). For expenses, we need to store description, amountCents, payerName, splitNames (array). We'll store as objects.

- Must rebuild UI on load

and after changes.

- Should allow deletion of expense: when removed, update storage, recalc balances, settle-up.

- Must keep UI accessible and responsive: use CSS flex, grid as needed.

- Use nice colors: anchor colors: Harbour

#1F3A4D (deep navy), Signal #C2462B (warm red-orange). Use them for primary and accent. Use background white

, text black/dark. Use fonts from Google Fonts: maybe "Montserrat" for headings and "Open Sans" for body, or "Poppins

". Let's pick "Montserrat" for headings, "Roboto" for body. Use Google Fonts.

- Provide container sections: People, Expenses, Balances

, Settle Up.

- For validation errors: show inline error messages near input field. Use data-testid="form-error".

When multiple errors could be displayed for each field, we can show a single error message per form in a

div.

- Since there are two forms (add person, add expense), we can provide error messages per form.

- Provide focus outlines

, use CSS :focus-visible.

- Ensure all elements have visible labels.

- Use semantic HTML: section, article

, etc.

- Use minimal

external resources.

Now key thing: QA hooks.

List each

hook must have:

- The <main> element wrapping the app: data-testid="app". So create <main data-testid="app">... inside

body.

- Person name input: type text input for adding a person, with data-testid="person-name".

- Add person button: button for

adding person, data-testid="add-person".

- Each person in list: each element representing a person (li maybe) must have

data-testid="person". Could also contain name as text. Should break uniqueness ignoring case.

- Expense description input: data-testid="expense-desc".

- Expense amount input

: data-testid="expense-amount".

- Payer select: data-testid="expense-payer", option values the person's name.

- Container of

split checkboxes: data-testid="expense-split". Inside there will be <input type="checkbox" value="<name>"> per person. It may also

have a label.

- Add expense button: data-testid="add-expense".

- Each expense in list: data-testid="expense".

- Remove button inside each expense: data-testid="delete-expense".

- Each person's balance

: data-testid="balance", with data-person="<name>" and data-cents="<signed integer cents>".

- Each settle-up transfer: data-testid="transfer" with data-from, data-to,

data-cents.

- Any inline validation message while shown: data-testid="form-error". Possibly a small <div class="error">.

Therefore create these attributes.

Next, check everything else:

must handle empty states: "No people added yet. Add a person." And "No expenses recorded yet. Add an expense." etc.

We need to compute sums and display.

Implementation notes

:

- The UI will consist of 4 sections: People, Expenses, Balances, Settle Up.

- People Section: Input field + button. List of people

(ul). Each li will have data-testid="person". Possibly show order number.

- Expenses Section: Input fields for description and amount, payer select, split checkboxes container. Add expense button. Then a

list of expenses (ul). Each expense li (or article) will have data-testid="expense". Inside show desc, amount formatted, payer name, split list, and a delete button with data-testid="

delete-expense". Newest first: We will push to front.

- Balances Section: Show each person's balance. Could be a table or list. Actually each person's balance must have data-testid="balance" with

data-person and data-cents attributes. We'll create ul with li per person.

- Settle Up Section: Good to show list of transfers. Each transfer li with data-testid="transfer" and

data-from, data-to, data-cents attributes. Show message like "Alice pays Bob $10.00". Also if no transfers (all balances zero) show "All balances settled."

Now required

to use int cents for calculations, but display as formatted currency.

Formatting: Use number format: const currencyFormatter = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

- When

formatting cents: currencyFormatter.format(cents/100). Note that to convert, we must use cents/100.

Data schema:

people = [{ name: "Alice", id: something?

But we can just store names unique ignoring case; to preserve order, use array of names strings. Might also store lower case for comparison; but keep the

actual case for display. We'll store persons as objects unless we need more fields. For simplicity, store objects { name: originalCasing }.

But uniqueness ignoring case: we will compare lowercased.

expenses = [
  {
    id: timestamp or uuid,
    description: "...",
    amountCents

: 12345,
    payer: "Alice",
    splitBetween: ["Bob","Alice"...],
  }
]

When storing, use JSON.stringify.

On load: parse and fallback

to empty: [].

Functions:

- saveData(): localStorage.setItem('people', JSON.stringify(people));
- saveExpenses(): localStorage.setItem('expenses', JSON.stringify(exp

enses));
- loadData(): parse.

- renderPeopleList(): for each person, generate li and also update payer select options and split checkboxes.

- And re-render

expenses and balances.

- computeBalances(): returns map name => { paid: cents, share: cents, balance: paid - share }

   compute

as:
     For each person: paid = sum of expense.amountCents where expense.payer == name.
   For

each expense:
     - compute shares: For expense, we need to know distribution of shares per person. The share calculation

must be deterministic (based on total, selected, leftover order). So we need to generate shares each time

we compute balances, not store them. Since we need correct distribution for each expense, we must compute shares like described.

Implementation of compute

Shares(expense):
   total = expense.amountCents
   splitCount = expense.splitBetween.length
   base =

Math.floor(total/splitCount)
   leftover = total % splitCount
   // Get ordered list of people as per global people array order.
   const orderedSplit = people.filter(p=> expense.split

Between.includes(p.name));
   // allocate shares per person:
   let shareMap = {}
   for (let p of orderedSplit) {
       let share = base + (leftover > 0 ? 1 : 0);
       if (leftover > 0) leftover--;

shareMap[p.name] = share;
   }
   return shareMap;

BUT we need to ensure that the leftover distribution goes in order of people added to trip, not any selection order. If there is selection of persons via check

boxes, we need to sort them by the global people order. That is what we did by filter (people order). Good.

Edge Cases: if splitBetween is empty (should not happen because at least one checked, but we need validation),

but also check that selected count >0.

Now after we have shareMap per expense, we can add share to each person's share.

After balances computed, we display each person in balances list.

Now settlement algorithm:

function computeTransfers(balancesMap):
   // balancesMap: name =>

cents (positive owes to them, negative they owe)
   let creditors = []; // objects { name, cents }
   let debtors = [];
   for each name, cents:
       if (c

ents > 0) push to creditors; else if (cents < 0) push to debtors with cents negative.

   // sort descending credit, ascending debtor (most negative

first)
   creditors.sort((a,b)=>b.cents - a.cents);
   debtors.sort((a,b)=>a.cents - b.cents); // a.cents negative, ascend yields most negative first.

   const transfers

= [];

   let i=0, j=0;
   while (i < creditors.length && j < debtors.length) {
       const cred = creditors[i];
       const debt = debtors[j];
       const transferCents = Math.min(cred.cents, -de

bt.cents);
       // debtor pays creditor
       transfers.push({ from: debt.name, to: cred.name, cents: transferCents });
       cred.cents -= transferCents;
       debt.cents += transferCents; // negative increment towards

zero

       if (cred.cents === 0) i++;
       if (debt.cents === 0) j++;
   }
   return transfers;

This yields minimal number of transfers in generic sense, but also ensures

number of transfers <= non-zero participants - 1.

Now we should format each transfer: "Bob pays Alice $5.00".

Now details for UI:

- For each form input,

we will have a <label> with for attribute.

- For error messages: we can insert <div class="error" data-testid="form-error">Message</div> after the relevant field or at top of form

.

- Ensure we have accessible labels: add id on input, label with for.

- Provide focus style: perhaps use CSS :focus-visible { outline: 2px solid #C246

2B; }

- Use accessible color contrast: ensure text color #1F3A4D (dark) vs white background. Use #C2462B for buttons etc.

- Use responsive layout

: Use CSS grid with auto columns; sections stack on small screens.

- Provide vendor fonts:

<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600&

family=Roboto:wght@400;500&display=swap" rel="stylesheet">

We can include in head.

Now more UI details:

- Use a container .app with max width like

800px, margin: auto.

- Provide headings: <h1>Even Keel</h1> maybe.

- Provide sections with headings: "People", "Expenses", "Balances", "Settle Up".

- Provide actions: Add person form

side by side.

- Show people list: ul > li.

- Provide delete functionality: For people removal? Not required; not part of

spec. So no ability

to delete people; if needed we could but no requirement.

- For expense removal: spec says "

Each expense can be removed."

- For removal operation: On clicking delete, remove expense from array, update storage, re-render.

Now we must pay

attention to saving and reloading data.

Define constants:

const STORAGE_PEOPLE_KEY = 'evenkeel

_people';
const STORAGE_EXPENSES_KEY = 'evenkeel_expenses';

Data persisted.

Initialize

:

let people = []; // array of objects {name:string}
let expenses = []; // array of expense objects

On page load: read from local

storage.

Try-catch parse.

Now UI event handling: Add person button

click.

- Get trimmed name from input.

- Validate: name not empty.

- Uniqueness ignoring case: check if any existing person has lower

cased name same.

- If invalid, show error; else add to people array: push { name: name }.

- Clear input, hide error.

- Save to storage.

-

Re-render all sections.

Expense addition:

- On click "Add expense". Validate:

   - desc: trimmed not empty.

- amount: trimmed, numeric, pattern ^\d+(\.\d{1,2})?$ and >0.

   - payer: must be

selected (should be default maybe first person). If no people, can't add expense; but will not present UI.

   -

split between: must have at least one selected. Use checkboxes.

- If valid, create expense object:

   {
       id: Date.now

() + Math.random(),
       description: description,
       amountCents: Math.round(parseFloat(amount) * 100),
       payer: payerName,
       splitBetween: selectedNames

Array // array of names
   }

   Add expense to expenses array at front by unshift.

- Save to storage.

- Clear input

fields (desc, amount) maybe keep split selection default all.

- Remove errors.

- Re-render expenses list, balances, settle-ups.

- Error handling: show error messages as per spec, with data-testid="form-error".

Now we need to keep the UI consistent.

Implementation steps for rendering:

renderPeople(): set innerHTML of #people-list (ul). After each update

, also call renderExpenseFormOptions() function to update payer select and split checkboxes.

renderExpenseFormOptions(): get <select> and <

div> container for split checkboxes. Populate with options in order of people array. Use <option value="...">Name</

option>.

If no people yet, disable expense form? Show message or hide expense form. We'll display empty

states: if no people, show "Add people first" message and disable expense form inputs.

But spec says: Useful empty states before there are people or expenses.

So if no people: Show message under People section and hide expense form? But maybe we still show expense form

disabled.

Simplify: We'll show expense form disabled when no people.

We'll implement:

If people.length===0:

   - Hide expense

form container (maybe show an <p> "Add people to record expenses.").

   - In Add expense form

, also show placeholder.

Else:

   - Show expense form; populate payer options; show split

checkboxes with all people checked by default.

Now each expense list item: Must have data-testid="expense". Inside each expense li: description,

amount (formatted), payer name, split list (maybe as list of names). Also include delete button with data-testid="delete-expense". Use a button with aria-label "Delete

expense".

Add data attribute for expense id maybe for easier removal: maybe data-id attribute.

When delete button clicked: find

expense id via dataset.id and remove.

Now balances:

Compute balances:

function computeBalances() returns an

object mapping name -> balanceCents.

Implementation: iterate over people.

Initialize maps: paidCents

= new Map name->0; shareCents = new Map name->0.

For each expense:

   // payer gets full amount added to paid

.
   add to paid map.

   // share distribution:
   compute shareMap using computeShares(expense) // per person share in

cents.

   Add each share to share map.

After all expenses:

balance = paid - share.

Now we will render:

For each

person:

  const balanceCents = balance;

  const balanceFormatted = currencyFormatter.format(Math.abs

(balanceCents)/100);

  Display: <li data-testid="balance" data-person="Alice" data-cents="-1234">Alice:

-$12.34</li> or maybe separate sign.

We need to ensure data-cents is signed integer for both positive and negative.

Format:

Show sign: If positive, + maybe or indicate they are owed.

Better to show "Alice: $12.34 owed

to you" vs "Alice: $12.34 you owe". Possibly just show with + or -.

In UI,

we can color positive number with green, negative with red.

Thus:

<li ...>Alice owes $12.34</li> could be

reversed.

But spec: Show each person's balance: total they paid minus their total share. Positive means they are owed money; negative means they owe.

So let's display as:

Alice: $12.34 (owed) //

if positive

Alice: -$12.34 // negative.

Simplify: Show sign with - for owe,

+ for owed? Could show "Owed: $12.34".

Let's do: balanceCents >=0 ?

`Owed ${formatted}` : `Owes ${formatted}` (without negative sign). The formatted currency includes $ sign

.

Showing negative sign in formatted maybe not needed. But "calc" expectation for data-cents is signed integer

. Use data-cents attribute accordingly.

Now settle-up transfers:

Use computeTransfers(balances). Now we need to render list of

transfers:

If transfers array is empty: show "All settled!" message.

Else: For each transfer, a li with

data-testid="transfer", data-from, data-to, data-cents.

Example:

<li data-testid="transfer" data-from="Bob" data-to="Alice" data-cents="1234">Bob pays Alice $

12.34</li>

Now we need to generate CSS accordingly.

Now implement code.

Potential pitfalls:

- Must ensure that the splitting algorithm uses order

of people added to trip (global people order). So we must use this order for each expense.

- Must ensure

that when adding expense, we store splitBetween as array of selected people names, not necessarily all. But still

we may compute shares based on that.

- When computing shares for each expense, we need to sort selected names by global

order. For consistent leftover distribution, need the indices. So we can generate orderedSplit = people.filter(p => splitBetweenSet.has

(p.name)).

- For leftover distribution, we loop through orderedSplit and allocate.

Now, ensure that we update payer select

options each time people changes.

 UI details:

Add Person Form:

<div class="section"

id="people-section">
  <h2>People</h2>
  <form id="person-form">
    <label for="person-name">Name:</label>
    <input type="text" id="

person-name" data-testid="person-name" />
    <button type="submit" data-testid="add-person">Add Person</button>
    <div class="error" data-testid="form-error" hidden></div>
  </

form>
  <ul id="people-list"></ul>
</div>

Add Expense Form:

<div class="section" id="expense-section">
  <h2>Expenses</h2>
  <form id="

expense-form">
    <label for="expense-desc">Description:</label>
    <input type="text" id="expense-desc" data-testid="expense-desc"/>
    <label for="expense-amount">Amount (CAD):</label>

<input type="number" step="0.01" min="0" id="expense-amount" data-testid="expense-amount"/>
    <label for="expense-payer">Paid by:</label>

<select id="expense-payer" data-testid="expense-payer"></select>
    <fieldset>
       <legend>Split between:</legend>
       <div id="expense-split" data-testid="expense-s

plit"></div>
    </fieldset>
    <button type="submit" data-testid="add-expense">Add Expense</button>
    <div class="error" data-testid="form-error" hidden></div>
  </form>
  <ul id

="expenses-list"></ul>
</div>

But note that we have two error messages (person form and expense form). They both have data-testid="form-error". Since spec

expects "any inline validation message, while shown" and data-testid="form-error". So each one can be separate but with same data-testid. That is fine.

We need to ensure the error message is visible only

when needed. Use hidden attribute or CSS.

Now expense list:

<ul id="expenses-list">
  <li class="expense-item" data-testid="expense" data-id="...">
    <div class="expense-detail">desc,

amount, payer, split: names</div>
    <button class="delete-btn" data-testid="delete-expense">Delete</button>
  </li>
</ul>

But we must ensure each expense list item includes the necessary

data attributes? Not required but okay.

Now steps:

Let's think about performance and re-rendering.

Simplify: after any change, re

-run functions:

- renderPeopleList()
- renderExpenseForm()
- renderExpenses()
- renderBalances()
- renderSettleUp()

We also need to show total observed.

Now CSS: Provide colors

.

Colors:

- Primary color: #1F3A4D (deep navy). Use for headers maybe.
- Accent color: #C2462B (warm red-orange). Use for primary button backgrounds,

error messages maybe.

Neutral: white for background, #333 for text.

Accessibility: ensure contrast ratio. #1F3A4D on white is dark, fine.

Buttons: Use accent background with

white text.

Inputs: border.

Focus: outline using accent.

Error messages: Use red (maybe #C2462B).

Now layout: Use CSS grid for sections.

Additionally, ensure that

main has an appropriate max-width.

Responsiveness: Use media queries to adjust.

Now we need to implement the logic for adding person and expense.

People addition:

document.getElementById('person-form').addEventListener('submit', function(e){
   e.preventDefault();
   //...
});

Expense addition similar.

When generating options for payer select:

People array

in order.

If people length > 0, set payer select's selected index to 0 or preserve previous selection? For simplicity set default to first person each

time.

Split checkboxes: default all checked.

We also need to manage that the split container may have many checkboxes. Provide label for each.

Implementation details:

function renderPeople

() {
  const list = document.getElementById('people-list');
  list.innerHTML = '';
  for (const person of people) {
    const li = document.createElement('li');
    li.dataset.testid = 'person';
    li.textContent = person.name;
    list.appendChild(li);
  }
}

Note: to set data attribute we need li.setAttribute('data-testid', 'person').

Few details about dataset: li.dataset.testid = 'person'; it's okay.

Now for expense

form rendering proper options:

function renderExpenseFormOptions() {
   const payerSelect = document.getElementById('expense-payer');
   const splitDiv = document.getElementById('expense-split');
   // clear previous
   payerSelect.innerHTML = '';
   splitDiv

.innerHTML = '';
   if (people.length === 0) {
       // disable form maybe hide
       // Show message that need to add people.
       // For simplicity, we can disable all inputs.

const expenseForm = document.getElementById('expense-form');
       expenseForm.querySelectorAll('input, select, button').forEach(el => { el.disabled = true; });
       // Show message
       const formContainer = document.getElementById('expense-section

');
       // Not needed to create message; we can show small p at top.
   } else {
       // Enable

form.
       const expenseForm = document.getElementById('expense-form');
       expenseForm.querySelectorAll('input, select, button').forEach(el => { el.disabled = false; });
       // Populate options:
       people.forEach(person => {
         const

opt = document.createElement('option');
         opt.value = person.name;
         opt.textContent = person.name;
         payerSelect.appendChild(opt);
       });
       // Create split checkboxes:
       people.forEach(person => {
         const id = `split-${person.name}`;
         const label =

document.createElement('label');
         label.htmlFor = id;
         const checkbox = document.createElement('input');
         checkbox.type = 'checkbox';
         checkbox.id

= id;
         checkbox.value = person.name;
         checkbox.checked = true; // default all
         checkbox.dataset.testid = 'split-checkbox'; // optional
         // Append

label.appendChild(checkbox);
         label.appendChild(document.createTextNode(' ' + person.name));
         splitDiv.appendChild(label);
         splitDiv.appendChild(document.createElement('br'));
       });
   }
}

The container splitDiv

will have multiple labels with line breaks.

Make container with id expense-split, data-testid.

Now we need to ensure each checkbox has attribute value = person's name.

Now for

expense list rendering:

function renderExpenses() {
  const list = document.getElementById('expenses-list');
  list.innerHTML = '';
  if (expenses.length === 0) {
    // Show empty state
    const empty = document.createElement('p');
    empty.textContent = 'No expenses recorded yet. Add an expense.';
    list.appendChild

(empty);
    return;
  }
  expenses.forEach(expense => {
    const li = document.createElement('li');
    li.dataset.testid = 'expense';
    li.dataset.id = expense.id; // optional
    // Build content:
    const desc = document.createElement('div');
    desc.textContent = `${expense.description}`;
    const amount = document.createElement('div

');
    amount.textContent = currencyFormatter.format(expense.amountCents / 100);
    const payer = document.createElement('div');
    payer.textContent = `Paid by: ${expense.payer}`;
    const split = document.createElement('div');
    split.textContent = `Split between: ${expense.splitBetween.join(', ')}`;
    // container
    const contentDiv

= document.createElement('div');
    contentDiv.className = 'expense-content';
    contentDiv.appendChild(desc);
    contentDiv.appendChild(amount);
    contentDiv.appendChild(payer);
    contentDiv.appendChild(split);
    // delete button
    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.dataset.testid = 'delete

-expense';
    delBtn.style.marginLeft = 'auto'; // push right maybe
    delBtn.addEventListener('click', function() {
        deleteExpense(expense.id);
    });
    // combine
    const wrapper = document.createElement('div');
    wrapper.className = 'expense-item';

wrapper.appendChild(contentDiv);
    wrapper.appendChild(delBtn);
    li.appendChild(wrapper);
    list.appendChild(li);
  });
}

But we need newest first. We'll iterate expenses array as is if we store newest at front via unshift. That ensures iteration yields

newest first. Or we can iterate reversed.

Now deleteExpense:

function deleteExpense(id) {
  expenses = expenses.filter(e => e.id !== id);
  saveExpenses();
  renderAll();
}

Now compute and render balances:

function

computeBalances() {
  const balances = new Map(); // name => cents
  // initialize
  people.forEach(p => {
    balances.set(p.name, { paid: 0, share: 0 });
  });
  // Process each expense
  for (const expense of expenses) {
    // add to

payer
    const payer = balances.get(expense.payer);
    if (payer) payer.paid += expense.amountCents;
    // compute shares distribution
    const splitMap = computeExpenseShares(expense);
    // Add

share to each person
    for (const [name, share] of Object.entries(splitMap)) {
      const b = balances.get(name);
      if (b) b.share += share;
    }
  }
  // Build final map name->balanceCents
  const final

= {};
  for (const [name, data] of balances) {
    final[name] = data.paid - data.share;
  }
  return final;
}

function computeExpenseShares(expense) {
  const total

= expense.amountCents;
  const selected = expense.splitBetween;
  const count = selected.length;
  if (count === 0) return {}; // shouldn't happen
  const base = Math.floor(total / count);
  let leftover = total % count;
  // Order by global people order

const ordered = people.filter(p => selected.includes(p.name));
  const shares = {};
  for (const person of ordered) {
    let share = base;
    if (leftover > 0) {
      share += 1;
      leftover--;
    }
    shares[person.name] = share;
  }
  return shares;
}

Now renderBalances:

function renderBalances() {
  const container =

document.getElementById('balances-list');
  container.innerHTML = '';
  const balances = computeBalances();
  const anyNonZero = Object.values(balances).some(v => v !== 0);
  people.forEach(person => {
    const balance = balances[person.name] || 0;
    const li = document.createElement('li

');
    li.dataset.testid = 'balance';
    li.dataset.person = person.name;
    li.dataset.cents = balance.toString();
    const amountFormatted = currencyFormatter.format(Math.abs(balance) / 100);
    if (balance > 0) {
       li.innerHTML = `${person.name}: <span class

="positive">Owed ${amountFormatted}</span>`;
       li.style.color = '#006400'; // dark green maybe
    } else if (balance < 0) {
       li.innerHTML = `${person.name}: <span class="negative">Owes ${amountFormatted}</span>`;
       li.style.color = '#B

22222'; // dark red
    } else {
       li.innerHTML = `${person.name}: Settled`;
    }
    container.appendChild(li);
  });
}

Balancing extra: Also could provide total and summary.

Now render

SettleUp:

function renderSettleUp() {
  const container = document.getElementById('settleup-list');
  container.innerHTML = '';
  const balancesMap = computeBalances();
  // filter non-zero
  const nonZero

= Object.entries(balancesMap).filter(([_,c]) => c !== 0);
  if (nonZero.length === 0) {
    const p = document.createElement('p');
    p.textContent = 'All balances are settled!';

container.appendChild(p);
    return;
  }
  const transfers = computeTransfers(balancesMap);
  transfers.forEach(t => {
    const li = document.createElement('li');
    li.dataset.testid = 'transfer';
    li.dataset.from = t.from;
    li.dataset.to = t.to;

li.dataset.cents = t.cents.toString();
    const amountFormatted = currencyFormatter.format(t.cents/100);
    li.textContent = `${t.from} pays ${t.to} ${amountFormatted}`;
    container.appendChild(li);
  });
}

function computeTransfers(balancesMap) {
  const creditors =

[];
  const debtors = [];
  for (const name in balancesMap) {
    const cents = balancesMap[name];
    if (cents > 0) {
      creditors.push({ name, cents });
    } else if (cents < 0) {
      debtors

.push({ name, cents: -cents }); // store as

positive debt magnitude
    }
  }
  // Sort
  creditors.sort((a, b) => b.cents - a.cents);
  debtors.sort((a, b) =>

b.cents - a.cents); // order by owed descending? Might not matter. Use descending to handle biggest first.
  const transfers = [];
  let i

= 0, j = 0;
  while (i < creditors.length && j < debtors.length) {
    const cred = creditors[i];
    const debt = debtors[j];
    const amount = Math.min(cred.cents, debt.cents);
    transfers.push({ from: debt.name, to: cred.name, cents: amount });
    cred.cents -= amount;
    debt.c

ents -= amount;
    if (cred.cents === 0) i++;
    if (debt.cents === 0) j++;
  }
  return transfers;
}

Note: In debtors we store absolute debt amount. Use debt.name = name.

Now renderAll

: function that calls renderPeopleList, renderExpenseFormOptions, renderExpenses, renderBalances, renderSettleUp.

But must also update the UI for split checkboxes (if no people). We'll implement the logic accordingly.

Now also need to handle errors.

For each form, we can have a <div class="error" data-testid="form-error" style="color: #C2462B; margin-top: 0.5rem;"></div>. We'll hide it by default.

Implementation for person form:

function showPerson

Error(msg) {
  const errorDiv = document.querySelector('#person-form [data-testid="form-error"]');
  errorDiv.textContent = msg;
  errorDiv.hidden = false;
}
function hidePerson

Error() {
  const errorDiv = document.querySelector('#person-form [data-testid="form-error"]');
  errorDiv.hidden = true;
}

Similarly for expense form.

Now for validation of expense:

Pseudo:

const desc = description input value

trimmed.

if (!desc) error "Description required."

const amountStr = amount input value.trim()
if (!amountStr) error "Amount required."
validate using regex: /^\d+(\.\d{1,2})?$/. Also >

0.

Possible error message: "Enter a valid amount (up to 2 decimal places)." Use guidelines.

Check payer: ensure selected not empty (but select always has at least one if people exist);

but still check.

Split check: get all checked checkboxes via document.querySelectorAll('#expense-split input[type="checkbox"]:checked'); if none selected -> error "Select at least one person to split."

Then create

expense.

When adding expense, if any fields invalid, we show error and not clear inputs.

Now if there are validation errors, we must display inline messages. These messages must have data-testid="form-error".

So each form has separate error element.

Now ensure we keep user's typed values when invalid: Not clearing fields.

Now final steps: After each operation,

re-render sections and preserve any dynamic UI state.

Edge Cases:

- When a person is added that is used as payer or split in previous expenses, they are unique; okay.

- If people become removed

(no removal spec). So ignore.

- If change to people list (duplicates) not allowed.

Now the app should auto adjust to screen widths. We'll style

CSS accordingly.

Time to produce final HTML.

Attempt to write the code now.

----

Will produce a complete HTML file.

Important: the QA expects the element

attributes exactly.

Let's list elements and their testids:

- main data-testid="app"

- Person name input: <input data-testid="person-name">

- Add person button: <button data-testid="add-person">

- Each person in list: <

li data-testid="person">

- Expense desc input: data-testid="expense-desc"

- Expense amount input: data-testid="expense-amount"

- Payer select data-testid="expense-payer"

- Container of split checkboxes data-testid="expense-split". Inside, each checkbox <input type="checkbox" value="Name">

. No special testid needed for each one.

- Add expense button data-testid="add-expense"

- Each expense li data-testid="expense"

- Delete button inside expense: data-testid="delete-expense"

- Each person's balance: any element (like li) data-testid

="balance" + data-person, data-cents

- Each settle-up transfer: element data-testid="transfer", data-from, data-to, data-cents

- Inline validation messages: any element (like div) with data-testid="form-error". Must be visible only while shown.

Now ensuring that

we don't accidentally use the same data-testid attribute for multiple errors causing conflict? It's okay; they exist separately.

Focus outlines: We'll set outline: 2px solid #C246

2B; maybe use focus-visible for keyboards only.

Now the code.

Let's write the HTML skeleton.

<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Even Keel</title>
  <meta

name="viewport" content="width=device-width, initial-scale=1">
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600&family=Roboto:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root {
      --color-primary: #1F3A4D; /*

Harbour */
      --color-accent: #C2462B;  /* Signal */
      --color-bg: #ffffff;
      --color-text: #212529;
      --color-success: #2E7D32; /* green */
      --color-error: #C2462B;
    }

* {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      font-family: 'Roboto', sans-serif;
      background: var(--color-bg);
      color: var(--color-text);
      line-height: 1.5;
    }
    h1, h2 {
      font-family: 'Montserrat', sans-serif;
      margin-top:

0;
    }
    h1 {
      font-size: 1.8rem;
      color: var(--color-primary);
    }
    h2 {
      font-size: 1.4rem;
      color: var(--color-primary);
    }
    main {
      max-width: 800px;
      margin: 0 auto;
      padding: 1rem;

}
    .section {
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 1rem;
      margin-bottom: 1rem;
      background: #fafafa;
    }
    .section > h2 {
      margin-bottom: 0.5rem;
    }
    form {

display: grid;
      gap: 0.5rem;
    }
    label {
      font-weight: 500;
    }
    input[type="text"],
    input[type="number"],
    select {
      width: 100%;
      padding: 0.4rem;
      border: 1px solid #bbb;
      border-radius

: 4px;
      font-size: 1rem;
    }
    input[type="checkbox"] {
      margin-right: 0.3rem;
    }
    button {
      background: var(--color-accent);
      color: #fff;
      border: none;
      border-radius: 4px;
      padding: 0.5rem 1rem;

font-size: 1rem;
      cursor: pointer;
      font-weight: 500;
    }
    button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    button:hover:not(:disabled) {
      background: #a7331

d;
    }
    button:focus-visible {
      outline: 2px solid var(--color-accent);
      outline-offset: 2px;
    }
    .error {
      color: var(--color-error);
      font-size: 0.9rem;
    }
    ul {

list-style: none;
      padding-left: 0;
    }
    li {
      margin-bottom: 0.5rem;
    }
    .expense-item {
      display: flex;
      flex-direction: column;
      border: 1px solid #ccc;
      border-radius: 4px

;
      padding: 0.5rem;
      background: #fff;
    }
    .expense-item button {
      align-self: flex-end;
      margin-top: 0.5rem;
      background: #d9534f; /* red for delete */
    }
    .expense-item button:hover {
      background: #c

9302c;
    }
    .balance-positive {
      color: var(--color-success);
    }
    .balance-negative {
      color: var(--color-error);
    }
    @media (min-width: 600px) {
      .section form {
          grid-template-columns: 1fr 1

fr;
          align-items: end;
      }
      .section form > .full-width {
        grid-column: 1 / -1;
      }
    }
  </style>
</head>
<body>
<main data-testid="app

">
  <h1>Even Keel</h1>

  <section class="section" id="people-section">
    <h2>People</h2>
    <form id="person-form">
      <div class="full-width">
        <label for="person-name">Name</label>
        <input type="text"

id="person-name" data-testid="person-name" autocomplete="off" />
      </div>
      <div class="full-width">
        <button type="submit" data-testid="add-person">Add

Person</button>
      </div>
      <div class="error" data-testid="form-error" hidden></div>
    </form>
    <ul id="people-list"></ul>
  </section>

  <

section class="section" id="expense-section">
    <h2>Expenses</h2>
    <form id="expense-form">
      <div class="full-width">
        <label for="expense-desc">Description</label>

<input type="text" id="expense-desc" data-testid="expense-desc" autocomplete="off" />
      </div>
      <div class="full-width">
        <label for="expense-amount">Amount (CAD

)</label>
        <input type="number" id="expense-amount" data-testid="expense-amount" step="0.01" min="0" />
      </div>
      <div

class="full-width">
        <label for="expense-payer">Paid by</label>
        <select id="expense-payer" data-testid="expense-payer"></select>
      </div>
      <fieldset class

="full-width">
        <legend>Split between</legend>
        <div id="expense-split" data-testid="expense-split"></div>
      </fieldset>
      <div class="full-width">
        <button type

="submit" data-testid="add-expense">Add Expense</button>
      </div>
      <div class="error" data-testid="form-error" hidden></div>
    </form>
    <ul id="expenses-list"></ul>
  </section>

<section class="section" id="balance-section">
    <h2>Balances</h2>
    <ul id="balances-list"></ul>
  </section>

  <section class="section" id="settleup-section">
    <h2>Settle Up</h2>

<ul id="settleup-list"></ul>
  </section>
</main>

<script>
  // Constants and utilities
  const STORAGE_PEOPLE = 'evenkeel_people';
  const STORAGE_EXPENSES = 'evenkeel

_expenses';
  const currencyFormatter = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

  // State
  let people = [];
  let expenses = [];

  // Load saved data
  function loadData() {
    const peopleData = localStorage.getItem(STORAGE_PEOPLE);

const expensesData = localStorage.getItem(STORAGE_EXPENSES);
    try {
      people = peopleData ? JSON.parse(peopleData) : [];
    } catch (e) {
      people = [];
    }
    try {
      expenses = expensesData ? JSON.parse(expensesData) : [];
    } catch (e)

{
      expenses = [];
    }
  }

  function savePeople() {
    localStorage.setItem(STORAGE_PEOPLE, JSON.stringify(people));
  }
  function saveExpenses() {
    localStorage.setItem(STORAGE_EXPENSES, JSON.stringify(expenses));
  }

  // Rendering functions
  function render

People() {
    const list = document.getElementById('people-list');
    list.innerHTML = '';
    if (people.length === 0) {
      const empty = document.createElement('p');
      empty.textContent = 'No people added yet. Add a person to get started.';
      list

.appendChild(empty);
      return;
    }
    people.forEach(p => {
      const li = document.createElement('li');
      li.dataset.testid = 'person';
      li.textContent = p.name;
      list.appendChild(li);
    });
  }

  function renderExpenseFormOptions() {
    const payerSelect = document.getElementById('expense-payer');
    const splitDiv = document.getElementById('

expense-split');
    const expenseForm = document.getElementById('expense-form');
    // Reset
    payerSelect.innerHTML = '';
    splitDiv.innerHTML = '';

    if (people.length === 0) {
      // Disable the entire expense form
      expenseForm.querySelectorAll('input, select

, button').forEach(el => {
        el.disabled = true;
      });
      const note = document.createElement('p');
      note.textContent = 'Add people first to record expenses.';
      note.style.fontStyle = 'italic';
      expenseForm.insertBefore(note, expenseForm.firstChild);

} else {
      // Ensure everything enabled
      expenseForm.querySelectorAll('input, select, button').forEach(el => {
        el.disabled = false;
      });
      // Remove possible prior note
      const note = expenseForm.querySelector('p');
      if (note) note.remove

();

      // Populate payer options
      people.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.name;
        opt.textContent = p.name;
        payerSelect.appendChild(opt);
      });
      // Create split checkboxes (all checked by default)
      people.forEach(p => {
        const checkboxId

= `split-${p.name}`;
        const label = document.createElement('label');
        label.htmlFor = checkboxId;
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.id = checkboxId;
        cb.value = p.name;
        cb.checked = true;
        // Append
        label.append

Child(cb);
        label.appendChild(document.createTextNode(' ' + p.name));
        splitDiv.appendChild(label);
        splitDiv.appendChild(document.createElement('br'));
      });
    }
  }

  function renderExpenses() {
    const list = document.getElementById('expenses-list');
    list.innerHTML = '';
    if (expenses.length

=== 0) {
      const empty = document.createElement('p');
      empty.textContent = 'No expenses recorded yet. Add an expense.';
      list.appendChild(empty);
      return;
    }
    // Newest first: expenses already stored with newest at front
    expenses.forEach(exp => {

const li = document.createElement('li');
      li.dataset.testid = 'expense';
      // Create inner container
      const container = document.createElement('div');
      container.className = 'expense-item';
      // Description
      const descDiv = document.createElement('div');
      descDiv.textContent = exp.description;
      // Amount

const amountDiv = document.createElement('div');
      amountDiv.textContent = currencyFormatter.format(exp.amountCents / 100);
      // Payer
      const payerDiv = document.createElement('div');
      payerDiv.textContent

= `Paid by: ${exp.payer}`;
      // Split
      const splitDiv = document.createElement('div');
      splitDiv.textContent = `Split between: ${exp.splitBetween.join(', ')}`;
      // Append details

container.appendChild(descDiv);
      container.appendChild(amountDiv);
      container.appendChild(payerDiv);
      container.appendChild(splitDiv);
      // Delete button
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.textContent = 'Delete';
      delBtn.dataset.testid = 'delete-expense';
      del

Btn.addEventListener('click', () => deleteExpense(exp.id));
      container.appendChild(delBtn);
      li.appendChild(container);
      list.appendChild(li);
    });
  }

  function deleteExpense(id) {
    expenses = expenses.filter(e => e.id

!== id);
    saveExpenses();
    renderAll();
  }

  function computeExpenseShares(expense) {
    const total = expense.amountCents;
    const selected = expense.splitBetween;
    const count = selected.length;
    if (count === 0) return {};

const base = Math.floor(total / count);
    let leftover = total % count;
    // order by global people order
    const ordered = people.filter(p => selected.includes(p.name));
    const shares = {};
    for (const person of ordered) {
      let share = base;
      if (left

over > 0) {
        share += 1;
        leftover--;
      }
      shares[person.name] = share;
    }
    return shares;
  }

  function computeBalances() {
    const balanceMap = {};
    // Initialise

people.forEach(p => {
      balanceMap[p.name] = { paid: 0, share: 0 };
    });
    // Process expenses
    expenses.forEach(exp => {
      // Payer
      if (balanceMap[exp.payer]) {
        balanceMap

[exp.payer].paid += exp.amountCents;
      }
      // Shares
      const shares = computeExpenseShares(exp);
      for (const [name, share] of Object.entries(shares)) {
        if (balanceMap[name]) {
          balanceMap[name].share

+= share;
        }
      }
    });
    // Final balances
    const finalBalances = {};
    for (const name in balanceMap) {
      const { paid, share } = balanceMap[name];
      finalBalances[name] = paid - share;
    }
    return finalBalances

;
  }

  function renderBalances() {
    const list = document.getElementById('balances-list');
    list.innerHTML = '';
    const balances = computeBalances();
    if (people.length === 0) {
      const empty = document.createElement('p');
      empty.textContent =

'Add people to see balances.';
      list.appendChild(empty);
      return;
    }
    people.forEach(p => {
      const bal = balances[p.name] || 0;
      const li = document.createElement('li');
      li.dataset.testid = 'balance';
      li.dataset

.person = p.name;
      li.dataset.cents = bal.toString();
      const absFormatted = currencyFormatter.format(Math.abs(bal) / 100);
      if (bal > 0) {
        li.innerHTML =

`${p.name}: <span class="balance-positive">Owed ${absFormatted}</span>`;
      } else if (bal < 0) {
        li.innerHTML = `${p.name}: <span class="balance-negative">O

wes ${absFormatted}</span>`;
      } else {
        li.textContent = `${p.name}: Settled`;
      }
      list.appendChild(li);
    });
  }

  function computeTransfers(balances) {
    const creditors =

[];
    const debtors = [];
    for (const name in balances) {
      const cents = balances[name];
      if (cents > 0) {
        creditors.push({ name, cents });
      } else if (cents < 0)

{
        debtors.push({ name, cents: -cents }); // store as positive debt amount
      }
    }
    // Sort descending to match biggest first (optional

)
    creditors.sort((a, b) => b.cents - a.cents);
    debtors.sort((a, b) => b.cents - a.cents);
    const transfers = [];

let i = 0, j = 0;
    while (i < creditors.length && j < debtors.length) {
      const cred = creditors[i];
      const debt = debtors[j];

const amount = Math.min(cred.cents, debt.cents);
      transfers.push({ from: debt.name, to: cred.name, cents: amount });
      cred

.cents -= amount;
      debt.cents -= amount;
      if (cred.cents === 0) i++;
      if (debt.cents === 0) j++;
    }
    return transfers;

}

  function renderSettleUp() {
    const list = document.getElementById('settleup-list');
    list.innerHTML = '';
    const balances = computeBalances();
    const nonZero = Object.entries(balances).filter(([_, c]) => c !== 0);
    if

(nonZero.length === 0) {
      const p = document.createElement('p');
      p.textContent = 'All balances are settled!';
      list.appendChild(p);
      return;
    }
    const transfers = computeTransfers(balances);
    transfers.forEach(t => {
      const li = document.createElement('li');
      li.dataset.testid = '

transfer';
      li.dataset.from = t.from;
      li.dataset.to = t.to;
      li.dataset.cents = t.cents.toString();
      const amountFormatted = currencyFormatter.format(t.cents / 100);
      li.textContent = `${t.from} pays ${t.to} ${amountFormatted}`;
      list.appendChild(li);

});
  }

  function renderAll() {
    renderPeople();
    renderExpenseFormOptions();
    renderExpenses();
    renderBalances();
    renderSettleUp();
  }

  // Event handlers
  function initPersonForm() {
    const form = document.getElementById('person-form');

const nameInput = document.getElementById('person-name');
    const errorDiv = form.querySelector('[data-testid="form-error"]');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const raw = nameInput.value.trim();
      if (raw === '') {
        errorDiv.textContent = 'Name cannot be

empty.';
        errorDiv.hidden = false;
        return;
      }
      const exists = people.some(p => p.name.toLowerCase() === raw.toLowerCase());
      if (exists) {
        errorDiv.textContent = 'That name is already on the trip.';

errorDiv.hidden = false;
        return;
      }
      // Valid
      errorDiv.hidden = true;
      people.push({ name: raw });
      savePeople();
      nameInput.value = '';
      renderAll();
      nameInput.focus();
    });
    // Hide error

on input
    nameInput.addEventListener('input', () => {
      errorDiv.hidden = true;
    });
  }

  function initExpenseForm() {
    const form = document.getElementById('expense-form');
    const descInput = document.getElementById('expense-desc');
    const amountInput = document

.getElementById('expense-amount');
    const payerSelect = document.getElementById('expense-payer');
    const splitDiv = document.getElementById('expense-split');
    const errorDiv = form.querySelector('[data-testid="form-error"]');

    form.addEventListener('submit', e => {
      e.preventDefault();

// Validation
      const description = descInput.value.trim();
      const amountStr = amountInput.value.trim();
      const payer = payerSelect.value;
      const checkedBoxes = Array.from(splitDiv.querySelectorAll('input[type="checkbox"]:checked'));
      const splitNames

= checkedBoxes.map(cb => cb.value);
      // Validate description
      if (description === '') {
        errorDiv.textContent = 'Description is required.';
        errorDiv.hidden = false;
        return;
      }
      // Validate amount
      if (amountStr === '') {
        errorDiv.textContent = 'Amount is required

.';
        errorDiv.hidden = false;
        return;
      }
      // Validate numeric format: allow integer or decimal up to 2 places
      if (!/^\d+(\.\d{1

,2})?$/.test(amountStr) || Number(amountStr) <= 0) {
        errorDiv.textContent = 'Enter a valid amount greater than 0 with up to 2 decimal places.';
        errorDiv.hidden = false;
        return;
      }
      // Validate payer

(should be selected)
      if (!payer) {
        errorDiv.textContent = 'Select a payer.';
        errorDiv.hidden = false;
        return;
      }
      // Validate split selection
      if (splitNames.length === 0) {

errorDiv.textContent = 'Select at least one person to split the expense.';
        errorDiv.hidden = false;
        return;
      }
      // All good: create expense
      const amountCents = Math.round(parseFloat(amountStr) * 100);
      const expense = {
        id

: Date.now() + Math.random(),
        description,
        amountCents,
        payer,
        splitBetween: splitNames
      };
      expenses.unshift(expense); // newest first
      saveExpenses();
      // Clear inputs (keep split all

checked)
      descInput.value = '';
      amountInput.value = '';
      // Reset split checkboxes to all checked
      splitDiv.querySelectorAll

('input[type="checkbox"]').forEach(cb => cb.checked = true);
      errorDiv.hidden = true;
      renderAll();
      descInput.focus();

});
    // Hide error on inputs change
    [descInput, amountInput, payerSelect].forEach(el =>

{
      el.addEventListener('input', () => {
        errorDiv.hidden = true;
      });
    });
    splitDiv.addEventListener('change', () =>

{
      errorDiv.hidden = true;
    });
  }

  // Initialize
  loadData();
  renderAll();
  initPersonForm();
  initExpenseForm();
</script>
</body>
</

html>

Now double-check if all required testids are present:

- main data-testid="app": present

- Person name input: data-testid="person-name": present in

<input id="person-name" ...>

- Add person button: data-testid="add-person": present.

- Each person list item

: data-testid="person": present.

- Expense description input: data-testid="expense-desc": present.

- Expense amount input: data-testid="expense-amount": present.

- Payer select: data-testid

="expense-payer": present.

- Split container: data-testid="expense-split": present. Contains checkboxes with value names. Good.

- Add expense button: data-testid="add-expense": present.

- Each expense

list item: data-testid="expense": present.

- Delete button inside each expense: data-testid="delete-expense": present.

- Each person's balance: data-testid="balance" plus data-person and data-cents: present.

- Each settle-up transfer:

data-testid="transfer" plus necessary data attributes: present.

- Inline validation message: data-testid="form-error". Both forms have a div with this attribute. When hidden, it's hidden; when shown,

not hidden.

Check interactive logic: expense remove button uses listener closure with expense.id. Good.

Potential issues: When there are no people, we inserted a note inside expense-form.

This may cause duplication of notes or file-level layout. It will insert a <p> earlier each time renderExpenseFormOptions runs when people length

is 0, but we also call renderAll on load and after each change; if no people, each call will add a note again because we might remove prior note

only if exists. We already have code: we check if note = expenseForm.querySelector('p') if present, remove. However note may be the p we inserted

before. But after each call, we remove then add again. That is ok. However we may also accidentally remove a <p> that exists under form for other reasons

(but there is no other <p> initially). So fine.

Potential glitch: When we add a person and that triggers renderExpenseFormOptions, we remove note and

re-enable form.

Now ensure that we hide error messages correctly.

Now verify that the CSS ensures focus visible. Use button:focus-visible.

Also ensure

input:focus-visible not styled? We'll rely on default.

Now check default options for payer select: using options for each person. When a

person is added after existing expense, payer select updates. For existing expenses referencing old names, they will still be recognized (they are

names, not IDs). The removal of a person is not allowed, so fine.

Potential issues: When an expense is added, we set split checkboxes

to all checked as default. When the user changes them for a particular expense, validated on submission reading checked boxes. That's fine. After expense

added, we reset to all checked. Good.

Potential issue: The expense amount input of type="number" can allow e.g., "12.

345". Browser may automatically enforce step attribute 0.01. But we also validate with regex. Good.

Potential issue: The leftover distribution logic uses

order of people via filter. Might need to ensure people order preserved earlier after reload; we store people as an array of objects with name, preserving order

.

Potential issue: Duplicate names ignoring case - we check .some(p => p.name.toLowerCase()=== raw.toLowerCase()).

Potential issue: Person name "   " trimmed -> empty, error.

Potential issue

: The 'expense-split' checkboxes each have unique IDs based on name. Names might contain spaces; IDs must be valid no spaces? ID attribute can contain spaces? Actually

ID must not contain spaces. Using name directly may cause issues for names with spaces. Could replace spaces with underscores for ID

. Let's adjust: const checkboxId = `split-${p.name.replace(/\s+/g, '_')}`.

That's not mandatory for

spec, but safe.

Potential issue: People names may contain characters that are not valid in ID attributes (like quotes). Simpler to just

encode base64? but not needed.

We can just use index: const checkboxId = `split-${index}`. To avoid issues. Use

index.

Update to use index.

In renderExpenseFormOptions, we can iterate with forEach((p,i)=> ...).

Then assign id `split-${i}`; but value attribute still p.name.

Update code accordingly.

Also ensure each checkbox has correct value,

will be used.

Now review code for that.

Currently code uses:

people.forEach(p => {
        const checkboxId = `split-${p.name}`;
        const label = document.createElement('label');
        label.html

For = checkboxId;
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.id = checkboxId;
        cb.value = p.name;
        cb.checked = true;

Potentially invalid IDs. Let's modify to use

index.

We'll adjust code accordingly before final output.

Also ensure each expense item includes data-testid="expense". Already set on li.

Double-check: The li

has dataset.testid = 'expense' in renderExpenses.

Now check event listeners: On delete expense button, we direct call deleteExpense(exp.id). That works.

Now check that data-testid for delete

button is within each expense li. Yes.

Now check for each balance element: li.dataset.testid = 'balance'; li.dataset.person = p.name; li.dataset.cents = bal.toString(). Works

.

Now ensure each transfer element: li.dataset.testid = 'transfer'; plus dataset.from, to, cents. Works.

Now verify form error elements: In person-form,

querySelector('[data-testid="form-error"]') returns the first error div inside the form. However there is also an error div in expense form. So each form has its own error div.

Now ensure that

we hide error on input events.

This is fine.

Now let's rework the code where we defined `renderExpenseFormOptions` to use index for checkbox IDs.

Also check that

we set `max-width: 800px` for main; it will fit 360px width.

Add some CSS for responsive

: Not necessary because we used grid for form.

Now final code: We'll adjust the script accordingly.

Write final HTML

now.