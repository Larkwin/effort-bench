We need to output a single HTML file satisfying requirements. Must include data-testid attributes as described.

Functionalities: adding people, uniqueness case insensitive, messages. Expenses: description,

amount, payer select, split checkboxes. Splitting logic: equal division integer cents; leftover cents go to selected people in order they were added to trip. So need to maintain order of people addition. When

expense added, compute shares per person. Store expenses with needed data: description, amountCents, payerName, splitNames (array). Need to compute balances: for each person totalPaid sum of expense amounts

where payer=person, and totalShare sum of share from each expense (we can compute per expense shares). Then balance = paid - share (cents). Show list.

Settle

up algorithm: we need to generate transfers with at most N-1 where N number of non-zero balances. Classic algorithm: sort creditors (positive) and debtors (negative) and match. We'll

produce transfers until balances zero.

localStorage: store arrays of people (objects with name) and expenses (with fields). Also maybe order. On load, retrieve.

UI: sections: People, Expenses, Balances, Settle up.

Accessibility: labels, etc.

Styling with anchor colors, responsive.

Implement validation errors with inline messages data-testid="form-error".

Also

each expense listing includes delete button data-testid="delete-expense". Use data-testid for expense container with data-testid="expense". Probably also include data-id attribute for

internal index.

Balance elements: each with data-testid="balance" plus data-person and data-cents.

Transfer elements: data-testid="transfer" with attributes.

Make sure to use proper number formatting using Intl

.NumberFormat.

Let's outline the script:

- const STORAGE_KEY = 'evenKeelData';
- loadData() returns {people: [], expenses: []}
- saveData.

People

UI:

- Input text with data-testid=person-name, button data-testid=add-person.
- On add, trim, check not empty, unique case-insensitive (people map). If error display message using a

<div class="error" data-testid="form-error"> message.

- List <ul id="people-list"> each li with data-testid="person" text.

When people changed, update payer select options, split checkboxes.

Expenses UI:

- Input description data

-testid=expense-desc
- Input amount data-testid=expense-amount (type="number" step="0.01")
- Select payer data-testid=expense-payer
- Container checkboxes data-testid=expense-split (div)
- Add button data

-testid=add-expense

Validation: description non-empty, amount > 0, parse to number, max two decimals, payer selected, at least one split selected.

On add expense: compute amountCents = Math.round(amount*100). Since at

most 2 decimals it's exact.

Split count = splitNames.length. baseShare = Math.floor(amountCents / splitCount). leftover = amountCents % splitCount. For leftover distribution: we need order of selected people as they appear in

people list (order added). We'll order splitNames according to people order. Then assign share = baseShare + (i < leftover ? 1 : 0). For each person, we may store share per expense?

Not needed; for balance we recompute per expense: we can add shares when calculating balances.

Store expense object: {id: Date.now() + Math.random(), desc, amountCents, payer, split: splitNames

}. Save.

Display expenses: newest first => render reversed.

Each expense element data-testid="expense". Include delete button data-testid="delete-expense". When delete clicked, remove from data and save.

Balances UI:

- For each

person compute totalPaid and totalShare. Need to compute share for each expense for each person as described (use same logic). We'll produce a map of balances per person.

Display each line: Person name: formatted balance (positive show

+, negative show -). Use data-testid="balance" with attributes.

Settle up UI:

- Get balances map, filter non-zero. Use array of creditors (positive) sorted descending, debtors (negative) sorted ascending

(more negative). While both arrays not empty, do transfer amount = min(creditor.amount, -debtor.amount). Update amounts, push transfer record {from: debtor.name, to: creditor.name

, cents: amount}. Continue.

Render each transfer as line "Debtor pays Creditor $X". data-testid="transfer" attributes.

All updates triggered after any change (add/remove person

or expense). Also need to handle person removal? Not required; only expense removal.

Edge Cases: When a person is removed (not part of spec). So we ignore.

LocalStorage: store JSON string of {people: [], expenses

: []}. On load, validate.

Responsive CSS.

Now implement HTML skeleton:

<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Even Keel</title>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght

@400;600&family=Roboto:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{
--navy:#1F3A4D;
--red:#C2462B;
--bg:#f5f8fa;
--text:#212529

;
--white:#fff;
}
*{box-sizing:border-box;}
body{margin:0;font-family:'Roboto',sans-serif;background:var(--bg);color:var(--text);}
header{background:var(--navy);color:var(--white);

padding:1rem;text-align:center;}
h1{margin:0;font-family:'Montserrat',sans-serif;font-weight:600;font-size:1.8rem;}
main{padding:1rem;max-width:800px;margin:auto;}
section{margin-bottom:2rem;}
label{display:block;margin-bottom:.3rem

;font-weight:500;}
input, select, button{font:inherit;padding:.5rem;}
input, select{width:100%;margin-bottom:.5rem;}
button{background:var(--red);color:#fff;border:none;border-radius:4px;cursor:pointer;}
button:disabled

{background:#aaa;cursor:not-allowed;}
ul{list-style:none;padding:0;margin:0;}
li{padding:.5rem 0;border-bottom:1px solid #ddd;}
.error{color:#b00020;margin-top:-.

5rem;margin-bottom:.5rem;font-size:.9rem;}
.expense{background:#fff;padding:1rem;border-radius:4px;margin-bottom:.5rem;box-shadow:0 1px 3px rgba(0,0,0,.1);}
.expense-header{display

:flex;justify-content:space-between;align-items:center;}
.expense-desc{font-weight:600;}
.balance-positive{color:#0a7a0a;}
.balance-negative{color:#b00020;}
.transfer{background:#

e9f5ff;padding:.5rem;border-radius:4px;margin-bottom:.5rem;}
@media (max-width:480px){
button{width:100%;}
}
</style>
</head>
<body>
<header><h1>Even Keel</h1></header>
<main data-testid="

app">
  <section id="people-section">
    <h2>People</h2>
    <div>
      <label for="person-name-input">Name</label>
      <input type="text" id="person-name-input" data-testid="person-name" autocomplete="off">
      <div class="error" data-testid="form-error" style="display:none

;"></div>
      <button type="button" data-testid="add-person">Add Person</button>
    </div>
    <ul id="people-list"></ul>
  </section>

  <section id="expenses-section">
    <h2>Expenses</h2>
    <div id="expense-form">
      <label for="expense-desc-input">Description</label>
      <input type

="text" id="expense-desc-input" data-testid="expense-desc">
      <label for="expense-amount-input">Amount (CAD)</label>
      <input type="number" id="expense-amount-input" data-testid="expense-amount" step="0.01" min="0">
      <label for="expense-payer-select">Paid by

</label>
      <select id="expense-payer-select" data-testid="expense-payer"></select>
      <fieldset>
        <legend>Split between</legend>
        <div id="expense-split-container" data-testid="expense-split"></div>
      </fieldset>
      <div class="error" data-testid="form-error" style="display:none;"></div>
      <button type="button" data-testid="add-exp

ense">Add Expense</button>
    </div>
    <div id="expenses-list"></div>
  </section>

  <section id="balances-section">
    <h2>Balances</h2>
    <ul id="balances-list"></ul>
  </section>

  <section id="settle-section">
    <h2>Settle Up</h2>

<div id="settle-list"></div>
  </section>
</main>
<script>
(() => {
  const STORAGE_KEY = 'evenKeelData';
  const moneyFmt = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

  const state = { people: [], expenses: [] };

  // Load from

localStorage
  function load() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const obj = JSON.parse(saved);
        state.people =

obj.people || [];
        state.expenses = obj.expenses || [];
      } catch (e) {}
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify

(state));
  }

  // DOM refs
  const personInput = document.querySelector('[data-testid="person-name"]');
  const addPersonBtn = document.querySelector('[data-testid="add-person"]');

const personError = document.querySelectorAll('[data-testid="form-error"]')[0];
  const peopleList = document.getElementById('people-list');

  const descInput = document.querySelector

('[data-testid="expense-desc"]');
  const amountInput = document.querySelector('[data-testid="expense-amount"]');
  const payerSelect = document.querySelector('[data-testid="expense-payer"]');
  const splitContainer =

document.querySelector('[data-testid="expense-split"]');
  const addExpenseBtn = document.querySelector('[data-testid="add-expense"]');
  const expenseError = document.querySelectorAll('[data-testid="form-error"]')[1];
  const expenses

ListDiv = document.getElementById('expenses-list');

  const balancesList = document.getElementById('balances-list');
  const settleDiv = document.getElementById('settle-list');

  // Helper
  function showError(elem

, msg) {
    elem.textContent = msg;
    elem.style.display = 'block';
  }
  function hideError(elem) {
    elem.textContent = '';
    elem.style.display = '

none';
  }

  // People handling
  function renderPeople() {
    // List
    peopleList.innerHTML = '';
    state.people.forEach(p => {
      const li = document.createElement('li');

li.setAttribute('data-testid', 'person');
      li.textContent = p;
      peopleList.appendChild(li);
    });
    // Payer select
    payerSelect.innerHTML = '';
    state.people

.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p;
      opt.textContent = p;
      payerSelect.appendChild(opt);
    });
    // Split checkboxes
    splitContainer.innerHTML = '';

state.people.forEach(p => {
      const id = `split-${p}`;
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.id = id;
      chk.value =

p;
      chk.checked = true;
      const label = document.createElement('label');
      label.htmlFor = id;
      label.textContent = p;
      const wrapper = document.createElement('div');
      wrapper.appendChild

(chk);
      wrapper.appendChild(label);
      splitContainer.appendChild(wrapper);
    });
  }

  addPersonBtn.addEventListener('click', () => {
    const nameRaw = personInput.value.trim();

if (!nameRaw) {
      showError(personError, 'Name cannot be empty.');
      return;
    }
    const duplicate = state.people.some(p => p.toLowerCase() === nameRaw.toLowerCase());
    if

(duplicate) {
      showError(personError, 'This name is already added.');
      return;
    }
    hideError(personError);
    state.people.push(nameRaw);
    personInput.value = '';
    save();
    renderPeople();

renderAll();
  });

  // Expenses handling
  function getSelectedSplits() {
    const checked = Array.from(splitContainer.querySelectorAll('input[type="checkbox"]:checked'));
    return checked.map(chk => chk.value);
  }

addExpenseBtn.addEventListener('click', () => {
    const desc = descInput.value.trim();
    const amountStr = amountInput.value.trim();
    const payer = payerSelect.value;
    const splits = getSelectedSplits();

    // validation
    if (!desc) {
      showError(expense

Error, 'Description is required.');
      return;
    }
    const amountNum = Number(amountStr);
    if (!amountStr || isNaN(amountNum) || amountNum <= 0) {
      showError(expenseError, 'Enter a valid amount > 0.');
      return;
    }
    // max two

decimals check
    if (!/^\d+(\.\d{1,2})?$/.test(amountStr)) {
      showError(expenseError, 'Amount can have at most two decimals.');
      return;
    }
    if (!payer) {

showError(expenseError, 'Select who paid.');
      return;
    }
    if (splits.length === 0) {
      showError(expenseError, 'Select at least one person to split.');
      return;
    }

    hideError(expenseError);
    const amountCents =

Math.round(amountNum * 100);
    const expense = {
      id: Date.now() + Math.random(),
      desc,
      amountCents,
      payer,
      split: splits
    };
    state.expenses.push(expense);
    // clear inputs
    descInput.value = '';
    amountInput.value = '';

// keep defaults for payer and splits (they update automatically when people list changes)
    save();
    renderExpenses();
    renderAll();
  });

  function renderExpenses()

{
    expensesListDiv.innerHTML = '';
    const reversed = [...state.expenses].reverse();
    reversed.forEach(exp => {
      const div = document.createElement('div');
      div.className = 'expense';
      div.setAttribute('data-testid', 'expense');

      const header =

document.createElement('div');
      header.className = 'expense-header';

      const title = document.createElement('div');
      title.className = 'expense-desc';
      title.textContent = `${exp.desc} – ${moneyFmt.format(exp.amountCents/100)}`;

      const delBtn = document.createElement

('button');
      delBtn.type = 'button';
      delBtn.textContent = 'Delete';
      delBtn.setAttribute('data-testid', 'delete-expense');
      delBtn.addEventListener('click', () => {
        state.expenses = state.expenses.filter(e => e.id !== exp.id);
        save();
        renderExpenses();
        renderAll

();
      });

      header.appendChild(title);
      header.appendChild(delBtn);

      const details = document.createElement('div');
      details.innerHTML = `<strong>Payer:</strong> ${exp.payer}<br><strong>

Split between:</strong> ${exp.split.join(', ')}`;

      div.appendChild(header);
      div.appendChild(details);
      expensesListDiv.appendChild(div);
    });
  }

  // Balance computation
  function computeBalances() {
    const balances = {};

state.people.forEach(p => {
      balances[p] = { paid: 0, share: 0 };
    });
    state.expenses.forEach(exp => {
      const { amountCents, payer, split } = exp;
      balances[payer].

paid += amountCents;

      const count = split.length;
      const base = Math.floor(amountCents / count);
      const leftover = amountCents %

count;
      // order split according to people order
      const ordered = state.people.filter(p => split.includes(p));
      ordered.forEach((person

, idx) => {
        const share = base + (idx < leftover ? 1 : 0);
        balances[person].share += share;
      });
    });
    const result = {};
    Object.entries(bal

ances).forEach(([person, {paid, share}]) => {
      result[person] = paid - share; // signed cents
    });
    return result;
  }

  function renderBalances

() {
    const balMap = computeBalances();
    balancesList.innerHTML = '';
    state.people.forEach(p => {
      const cents = balMap[p] || 0;
      const li = document

.createElement('li');
      li.setAttribute('data-testid', 'balance');
      li.setAttribute('data-person', p);
      li.setAttribute('data-cents', cents);
      const cls = cents >= 0 ? 'balance

-positive' : 'balance-negative';
      const sign = cents >= 0 ? '+' : '-';
      li.innerHTML = `<strong>${p}:</

strong> <span class="${cls}">${sign}${moneyFmt.format(Math.abs(cents)/100)}</span>`;
      balancesList.appendChild(li);
    });
  }

  // Settle up algorithm
  function computeTransfers() {
    const balances = computeBalances();
    const creditors = [];
    const debtors

= [];
    Object.entries(balances).forEach(([person, cents]) => {
      if (cents > 0) creditors.push({person, cents});
      else if (cents < 0) debtors.push({person, cents: -cents}); // positive debt amount

});
    // sort not necessary but deterministic
    creditors.sort((a,b)=>b.cents-a.cents);
    debtors.sort((a,b)=>b.cents

-a.cents);
    const transfers = [];
    let i=0, j=0;
    while (i<creditors.length && j<debtors.length) {
      const cred = creditors

[i];
      const debt = debtors[j];
      const amount = Math.min(cred.cents, debt.cents);
      transfers.push({from: debt.person, to: cred.person, cents: amount});
      cred.cents -= amount

;
      debt.cents -= amount;
      if (cred.cents===0) i++;
      if (debt.cents===0) j++;
    }
    return transfers;
  }

  function renderTransfers() {
    const transfers

= computeTransfers();
    settleDiv.innerHTML = '';
    if (transfers.length===0) {
      settleDiv.textContent = 'All settled!';
      return;
    }
    transfers.forEach(t => {
      const div = document.createElement

('div');
      div.className = 'transfer';
      div.setAttribute('data-testid', 'transfer');
      div.setAttribute('data-from', t.from);
      div.setAttribute('data-to', t.to);
      div.setAttribute('data-cents', t.cents);
      div.textContent = `${t.from} pays ${t.to} ${moneyFmt

.format(t.cents/100)}`;
      settleDiv.appendChild(div);
    });
  }

  function renderAll() {
    renderPeople();
    renderExpenses();
    renderBalances();
    renderTransfers();
  }

  // Initial load
  load();
  renderAll();

})();
</script>
</body>
</html

>

Need to ensure duplicate data-testid "form-error" usage: we have two error elements both with same attribute. In spec: "

Any inline validation message, while shown" has data-testid="form-error". It's okay to have multiple, they just test presence while shown.

However we used two separate error divs; both have same data-testid. Works.

Make sure IDs for people unique for

HTML. Person names could have spaces; ID like `split-${p}` may include spaces; not ideal but fine; we

can replace spaces. Not crucial.

Also ensure add person button only uses focus visible;

default outline visible.

Test: The payer select may be empty if no people, but okay.

Edge Cases

: expenses added when no people - they can't because select empty; but they could attempt; we validated

payer presence: payerSelect.value may be empty string if no options; we show error. Good.

Make sure expense split

checkboxes default all selected; they are all checked.

Attempt to compute balances with people order; leftover distribution uses ordered array filter based on people order.

Now

finalize output.