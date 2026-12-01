This is a comprehensive trip expense splitter web app called "Even Keel". Let

me break down what I need to build:

**Core Features:**
1.

Add people with validation (unique names, case-insensitive)
2

. Add expenses with description, amount, payer, and split selection
3

. Calculate balances and show settle-up transfers
4. LocalStorage persistence

5. Responsive design (360px to desktop)
6. Accessibility

**Design Requirements:**
- Harbor color: #1F3A

4D (deep navy)
- Signal color: #C2462B

(warm red-orange)
- Not a game, not a bank - steady

, honest, quietly confident
- Type from Google Fonts
- Plain,

calm voice

**Technical Requirements:**
- All in cents for precision

- Split leftover cents by order added
- Money formatting with Intl

.NumberFormat
- QA hooks with data-testid attributes

Let me design

this thoughtfully:

**Typography:**
- I'll use something clean

but not boring - maybe "DM Sans" for UI and "Play

fair Display" or "Fraunces" for headlines? Actually, given

the "steady, honest, quietly confident" vibe, I think "Lib

re Franklin" or "Source Sans 3" could work well. Let

me go with "Libre Franklin" for body and perhaps "Play

fair Display" for a touch of elegance in the title. Actually

, "DM Serif Display" could give it that trustworthy, established

feel.

Actually, let me think about this more carefully. The brand is

supposed to feel like a well-made tool, trustworthy, not

a game. I think:
- Headline: "Playfair Display" -

classic, trustworthy, has some character
- Body: "Inter

" or "DM Sans" - clean, readable

Wait, I shouldn

't use Inter as it's "overused". Let me go with "

DM Sans" for body text and "DM Serif Display" for headlines - they

pair nicely and give a professional but approachable feel.

**Color Palette:**
- Harbor #1F3A4D - primary

, backgrounds, text
- Signal #C2462B - accents

, CTAs, errors
- I'll build around these:

- Light background: maybe a warm off-white #F8F6

F3
  - Card background: white

- Muted text: #6B7280 or similar

- Border: #E5E7EB or similar

**Layout:

**
- Mobile-first
- Clean cards for sections
- Good

whitespace
- Clear hierarchy

**Interactions:**
- Smooth transitions

- Focus states
- Hover effects on interactive elements
- Maybe a subtle

entrance animation

Let me start coding:

```html
<!doctype html>
<html

lang="en">
<head>
  <meta charset="UTF-8

">
  <meta name="viewport" content="width=device-width, initial-scale

=1.0

">
  <title>Even Keel - Trip Expense Splitter</title>

<link rel="preconnect" href="https://fonts.googleapis.com">

<link rel="preconnect" href="https://fonts.gstatic.com"

crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=

DM+Sans:wght@400;500;600&family=DM+

Serif+Display&display=swap" rel="stylesheet">
  <style>

/* CSS Variables */
    :root {
      --color-harbor:

#1F3A4D;
      --color-signal: #C

2462B;
      --color-bg: #F8F6F

3;
      --color-card: #FFFFFF;
      --color-text: #

1F3A4D;
      --color-muted: #6

B7B8A;
      --color-border: #E2E

4E8;
      --color-success: #2D8A

5F;
      --color-error: #C2462B;

--font-display: 'DM Serif Display', serif;
      --

font-body: 'DM Sans', sans-serif;
      --radius: 8

px;
      --radius-lg: 12px;
      --shadow:

0 1px 3px rgba(31, 58,

77, 0.08), 0 4px 12px rgba

(31, 58, 77, 0.04);
      --

shadow-lg: 0 4px 12px rgba(31,

58, 77, 0.1), 0 8px

24px rgba(31, 58, 77, 0.06

);
    }
    
    * {
      box-sizing: border-box;
      margin

: 0;
      padding: 0;
    }
    
    body {

font-family: var(--font-body);
      background: var(--color-bg

);
      color: var(--color-text);
      line-height: 1.

6;
      min-height: 100vh;
    }
    
    /* Typography

*/
    h1

, h2, h3 {
      font-family: var(--font-display);

font-weight: 400;
      line-height: 1.3

;
    }
    
    h1 {
      font-size: 2rem;

margin-bottom: 0.25rem;
    }
    
    h

2 {
      font-size: 1.25rem;
      margin-bottom:

1rem;
      color: var(--color-text);
    }

.tagline {
      color: var(--color-muted);

}
    
    /* Layout */
    main {
      max-width: 600px;

margin: 0 auto;
      padding: 1.5rem;

}
    
    header {
      text-align: center;
      margin-bottom:

2rem;
      padding: 1.5rem 0;

}
    
    .card {
      background: var(--color-card);

border-radius: var(--radius-lg);
      padding: 1.5

rem;
      margin-bottom: 1.5rem;
      box-shadow:

var(--shadow);
    }
    
    /* Form Elements */
    label {

display: block;
      font-weight:

0.5rem;
      color: var(--color-text);
    }
    
    input[type

="text"],
    input[type="number"],
    select {
      width:

100%;
      padding: 0.75rem 1rem;
      font

-size: 1rem;
      font-family: var(--font-body);

border: 1.5px solid var(--color-border);

.2s, box-shadow 0.2s;
    }
    
    input:focus,

select:focus {
      outline: none;
      border-color: var(--

color-harbor);
      box-shadow: 0 0

0 3px rgba(31, 58, 77,

0.12);
    }
    
    input::placeholder {

color: var(--color-muted);
    }
    
    button {

font-family: var(--font-body);
      font-weight: 600

;
      cursor: pointer;
      transition: all 0.2

s;
    }
    
    .btn-primary {
      background: var

(--color-harbor);
      color: white;
      border:

none;
      padding: 0.75rem 1.5

rem;
      border-radius: var(--radius);
      font-size:

1rem;
    }
    
    .btn-primary:hover {

background: #2A4D63;
    }

.btn-primary:focus-visible {
      outline: 2px solid

var(--color-signal);
      outline-offset: 2px;

}
    
    .btn-secondary {
      background: transparent;

color: var(--color-muted);
      border: 1.5

px solid var(--color-border);
      padding: 0.5

rem 1rem;
      border-radius: var(--radius);

font-size: 0.875rem;
    }

.btn-secondary:hover {
      border-color: var(--color-h

arbor);
      color: var(--color-harbor);

}
    
    .btn-danger {
      background: transparent;
      color

: var(--color-signal);
      border: 1px

solid var(--color-signal);
      padding: 0.3

75rem 0.75rem;
      border-radius: var(--

radius);
      font-size: 0.75rem;
    }

.btn-danger:hover {
      background: var(--color-s

ignal);
      color: white;
    }
    
    /* Inline

Form */
    .inline-form {
      display: flex;
      gap

: 0.75rem;
      flex-wrap: wrap;

}
    
    .inline-form input {
      flex: 1

;
      min-width: 150px;
    }
    
    /*

Error Messages */
    .form-error {
      color: var(--color

-signal);
      font-size: 0.875rem;

margin-top: 0.5rem;
      display: flex

;
      align-items: center;
      gap: 0.5

rem;
    }
    
    /* People List */
    .people-list

{
      display: flex;
      flex-wrap: wrap;
      gap

: 0.5rem;
      margin-top: 1rem

;
    }
    
    .person-tag {
      display: inline

-flex;
      align-items: center;
      gap: 0.

5rem;
      background: var(--color-bg);
      padding:

0.5rem 0.875rem;
      border

-radius: 20px;
      font-size: 0.9

rem;
    }
    
    .person-tag button {
      background:

none;
      border: none;
      color: var(--color-muted

);
      padding: 0;
      font-size: 1

rem;
      line-height: 1;
    }

.person-tag button:hover {
      color: var(--color-signal

);
    }
    
    /* Expense Form */
    .expense-form-grid

{
      display: grid;
      gap: 1rem;

}
    
    .form-row {
      display: grid;
      gap

: 1rem;
    }
    
    @media (min-width

: 400px) {
      .form-row-2 {

grid-template-columns: 1fr 1fr;
      }

}
    
    .split-checkboxes {
      display: flex;

flex-wrap: wrap;
      gap: 0.5rem;

}
    
    .split-checkboxes label {
      display: inline

-flex;
      align-items: center;
      gap: 0.

375rem;
      padding: 0.375rem

0.75rem;
      background: var(--color-bg);

border-radius: 20px;
      font-weight: 400

;
      margin-bottom: 0;
      cursor: pointer;

transition: background 0.2s;
    }
    
    .

split-checkboxes input:checked + span,
    .split-checkboxes label

:has(input:checked) {
      background: rgba(31,

58, 77, 0.1);
      font-weight

: 500;
    }
    
    .split-checkboxes input {

width: auto;
      opacity: 0;
      position

: absolute;
    }
    
    .split-checkboxes input:focus-visible

+ span {
      outline: 2px solid var(--color-h

arbor);
      outline-offset: 2px;
      border-radius

: 4px;
    }
    
    /* Expense List */

.expense-list {
      display: flex;
      flex-direction:

column;
      gap: 0.75rem;
    }

.expense-item {
      background: var(--color-bg);

padding: 1rem;
      border-radius: var(--radius

);
      display: flex;
      justify-content: space-between;

align-items: flex-start;
      gap: 1rem;

}
    
    .expense-info h3 {
      font-family

: var(--font-body);
      font-weight: 600;

;
      margin-bottom: 0.25rem;
    }
    
    .expense-meta

{
      font-size: 0.8rem;
      color: var(--

color-muted);
    }
    
    .expense-amount {
      font-weight

: 600;
      font-size: 1.1rem;
      color

: var(--color-text);
      white-space: nowrap;
    }

/* Balances */
    .balance-list {
      display: flex;

flex-direction: column;
      gap: 0.75rem;
    }

.balance-item {
      display: flex;
      justify-content: space

-between;
      align

center;
      padding: 0.75rem 1rem;
      background

: var(--color-bg);
      border-radius: var(--radius);
    }

.balance-positive {
      color: var(--color-success);
    }

*/
    .transfer-list {
      display: flex;
      flex-direction: column;

gap: 0.5rem;
    }
    
    .transfer-item {

display: flex;
      align-items: center;
      gap:

0.5rem;
      padding: 0.75rem 1

rem;
      background: var(--color-bg);
      border-radius: var(--

radius);
      font-size: 0.95rem;
    }

.transfer-arrow {
      color: var(--color-muted);
    }

margin-left: auto;
      font-weight: 600;
    }
    
    /* Empty

States */
    .empty-state {
      text-align: center;
      padding:

2rem 1rem;
      color: var(--color-muted);

}
    
    .empty-state svg {
      width: 48px;

height: 48px;
      stroke: var(--color-border);
      margin

-bottom: 0.75rem;
    }
    
    /* Animations */

@keyframes fadeIn {
      from { opacity: 0; transform:

translateY(8px); }
      to { opacity: 1; transform:

translateY(0); }
    }
    
    .animate-in {
      animation

: fadeIn 0.3s ease-out;
    }
    
    @media

(prefers-reduced-motion: reduce) {
      .animate-in {

animation: none;
      }
    }
    
    /* Utility */
    .sr

-only {
      position: absolute;
      width: 1px;
      height

: 1px;
      padding: 0;
      margin: -1

px;
      overflow: hidden;
      clip: rect(0, 0

, 0, 0);
      border: 0;
    }

</style>
</head>
<body>
  <main data-testid="app">

<header>
      <h1>Even Keel</h1>

<p class="tagline">Split expenses fairly, settle

up simply</p>
    </header>
    
    <!-- People Section -->

<section class="card">
      <h2>People on this

trip</h2>
      <div class="inline-form" id="

add-person-form">
        <label class="sr-only" for="

person-name">Person name</label>
        <input type="text" id

="person-name" data-testid="person-name" placeholder="Enter a name

" autocomplete="off">
        <button class="btn-primary" data-testid="

add-person" type="button">Add</button>
      </div>

<div id="person-error" class="form-error" data-testid="

form-error" style="display: none;"></div>
      <div id="

people-list" class="people-list"></div>
    </section>

<!-- Expense Section -->
    <section class="card" id="expense-section

" style="display: none;">
      <h2>Add an expense

</h2>
      <form class="expense-form-grid" id="expense

-form">
        <div>
          <label for="expense-desc">Description</

label>
          <input type="text" id="expense-desc" data-testid

="expense-desc" placeholder="What was it for?" required>
        </div

>
        <div class="form-row form-row-2">
          <div

>
            <label for="expense-amount">Amount (CAD)</label>

<input type="number" id="expense-amount" data-testid="

expense-amount" placeholder="0.00" min="0.01

" step="0.01" required>
          </div>
          <div

>
            <label for="expense-payer">Paid by</label>

<select id="expense-payer" data-testid="expense-payer" required

></select>
          </div>
        </div>
        <div>

<label>Split between</label>
          <div class="split-checkboxes

" data-testid="expense-split" id="expense-split"></div>
        </

div>
        <div id="expense-error" class="form-error" data

-testid="form-error" style="display: none;"></div>
        <button

type="submit" class="btn-primary" data-testid="add-expense">

Add expense</button>
      </form>
    </section>
    
    <!--

Expenses List -->
    <section class="card" id="expenses-list-section"

style="display: none;">
      <h2>Expenses</h2

>
      <div id="expenses-list" class="expense-list"></div>

</section>
    
    <!-- Balances -->
    <section class="card

" id="balances-section" style="display: none;">
      <h2

>Balances</h2>
      <p class="tagline" style

="margin-bottom: 1rem;">Positive = owed money. Negative =

owes money.</p>
      <div id="balance-list" class="

balance-list"></div>
    </section>
    
    <!-- Settle Up -->

<section class="card" id="settle-section" style="display

: none;">
      <h2>Settle up</h2>

<div id="settle-list" class="transfer-list"></div>

</section>
  </main>
  
  <script>
    // Initialize

data
    const STORAGE_KEY = 'even_keel_data';
    let people

= [];
    let expenses = [];
    
    // Load from localStorage

function loadData() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY

);
        if (saved) {
          const data = JSON.parse(saved

} catch (e) {
        console.error('Failed to load data:', e);
      }

}
    
    // Save to localStorage
    function saveData() {

try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ people, expenses }));

} catch (e) {
        console.error('Failed to save data:',

e);
      }
    }
    
    // Format money in CAD

function formatMoney(cents) {
      return new Intl.NumberFormat('

en-CA', {
        style: 'currency',
        currency: 'CAD

'
      }).format(cents / 100);
    }
    
    // Parse

amount to cents
    function parseCents(str) {
      const num

= parseFloat(str);
      if (isNaN(num) || num <= 0)

return null;
      return Math.round(num * 100);
    }

// Show error message
    function showError(container, message) {
      const error

El = container.querySelector('[data-testid="form-error"]') || 
                      container

.nextElementSibling;
      if (errorEl && errorEl.hasAttribute('

data-testid')) {
        errorEl.textContent = message;
        errorEl.style

.display = 'flex';
      }
    }
    
    // Hide error message

function hideError(container) {
      const errorEl = container.querySelector('[data

-testid="form-error"]') ||
                      container.nextElementSibling;
      if (error

El && errorEl.hasAttribute('data-testid')) {
        errorEl.style.display

= 'none';
      }
    }
    
    // Add person
    function

addPerson(name) {
      const trimmed = name.trim();
      if (!trimmed

) {
        showError(document.getElementById('add-person-form'), 'Enter a name

.');
        return false;
      }
      
      // Check for duplicates (case

-insensitive)
      const lowerName = trimmed.toLowerCase();
      if (people.some

(p => p.toLowerCase() === lowerName)) {
        showError(document.getElementById('add

-person-form'), `"${trimmed}" is already on this trip.`);
        return false

;
      }
      
      hideError(document.getElementById('add-person-form'));
      people

.push(trimmed);
      saveData();
      renderPeople();
      renderExpenseForm

();
      renderAll();
      document.getElementById('person-name').value

= '';
      return true;
    }
    
    // Remove person
    function

removePerson(name) {
      people = people.filter(p => p !== name);

// Remove expenses involving this person
      expenses = expenses.filter(e => {

return e.payer !== name && !e.split.includes(name);
      });

saveData();
      renderPeople();
      renderExpenseForm();
      renderAll

();
    }
    
    // Add expense
    function addExpense(desc, amount

Cents, payer, split) {
      if (!desc.trim()) {

showError(document.getElementById('expense-form'), 'Enter a description.');
        return false;

}
      
      if (!amountCents || amountCents <= 0

) {
        showError(document.getElementById('expense-form'), 'Enter a valid amount.');

return false;
      }
      
      if (!payer) {
        showError(document

.getElementById('expense-form'), 'Select who paid.');
        return false;
      }

if (split.length === 0) {
        showError(document.getElementById('

expense-form'), 'Select at least one person to split with.');
        return false

;
      }
      
      hideError(document.getElementById('expense-form'));
      
      expenses

.push({
        id: Date.now(),
        description: desc.trim(),

amountCents,
        payer,
        split: [...split]
      });

saveData();
      renderExpenses();
      renderBalances();
      render

Settle();
      
      // Reset form
      document.getElementById('expense-desc').

value = '';
      document.getElementById('expense-amount').value = '';
      select

AllSplit();
      return true;
    }
    
    // Remove expense

function removeExpense(id) {
      expenses = expenses.filter(e => e.id !==

id);
      saveData();
      renderExpenses();
      renderBalances();

renderSettle();
    }
    
    // Select all people in

split
    function selectAllSplit() {
      document.querySelectorAll('#expense-split

input').forEach(cb => {
        cb.checked = true;
      });
    }

// Render people list
    function renderPeople() {
      const container

= document.getElementById('people-list');
      
      if (people.length === 0

) {
        container.innerHTML = `
          <div class="empty-state" style

="width: 100%; padding: 1.5rem 0

;">
            <p>No one on this trip yet. Add the first person

above.</p>
          </div>
        `;
        return;
      }

container.innerHTML = people.map(person => `
        <div class="person

-tag animate-in" data-testid="person">
          <span>${escapeHtml(person

)}</span>
          <button type="button" onclick="removePerson('${escape

Html(person)}')" aria-label="Remove ${escapeHtml(person)}">×</button>

</div>
      `).join('');
    }
    
    // Render expense

form
    function renderExpenseForm() {
      const expenseSection = document.getElementById

('expense-section');
      const payerSelect = document.getElementById('expense-payer');

const splitContainer = document.getElementById('expense-split');
      
      if (people

.length === 0) {
        expenseSection.style.display = 'none';

return;
      }
      
      expenseSection.style.display = 'block';

// Populate payer select
      payerSelect.innerHTML = people.map(p =>

`<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`

).join('');
      
      // Populate split checkboxes
      splitContainer.innerHTML = people

.map(p => `
        <label>
          <input type="checkbox" value

="${escapeHtml(p)}" checked>
          <span>${escapeHtml(p)}</

span>
        </label>
      `).join('');
    }
    
    //

Render expenses list
    function renderExpenses() {
      const section = document

.getElementById('expenses-list-section');
      const container = document.getElementById('expenses-list');

if (expenses.length === 0) {
        section.style.display =

'none';
        return;
      }
      
      section.style.display = 'block

';
      
      // Newest first
      const sorted = [...expenses].reverse();

container.innerHTML = sorted.map(exp => `
        <div class="expense

-item animate-in" data-testid="expense">
          <div class="expense-info

">
            <h3>${escapeHtml(exp.description)}</h3>
            <

p class="expense-meta">${escapeHtml(exp.payer)} paid · Split

by ${exp.split.join(', ')}</p>
          </div>

<div class="expense-amount">${formatMoney(exp.amountCents)}</div

>
          <button class="btn-danger" data-testid="delete-expense

" onclick="removeExpense(${exp.id})" aria-label="Remove ${escape

Html(exp.description)}">Remove</button>
        </div>
      `).

join('');
    }
    
    // Calculate balances
    function calculateBalances()

// Payer paid the full amount
        balances[exp.payer] += exp

.amountCents;
        
        // Split among selected people
        const

splitPeople = exp.split;
        const baseShare = Math.floor(exp.amountC

ents / splitPeople.length);
        const remainder = exp.amountCents % split

People.length;
        
        // Find order of people in the original list

splitPeople.forEach((person, idx) => {
          // Each person owes

baseShare + 1 extra cent if they're in the first '

remainder' positions
          // based on when they were added to

the trip
          let share = baseShare;
          
          // Handle

remainder - give one extra cent to people in order they were added

to trip

) => people.indexOf(a) - people.indexOf(b));
          const positionInSorted = sorted

Split.indexOf(person);
          
          if (positionInSorted < remainder) {

share += 1;
          }
          
          balances[person] -= share;

});
      });
      
      return balances;

}
    
    // Render balances
    function render

Balances() {
      const section = document.getElementById('balances-section');
      const

container = document.getElementById('balance-list');
      
      if (people.length ===

0 || expenses.length === 0) {
        section.style.display = 'none

';
        return;
      }
      
      section.style.display = 'block';

const balances = calculateBalances();
      
      container

people.map(person => {
        const cents = balances[person];
        constcls

= cents > 0 ? 'balance-positive' : cents < 0 ?

'balance-negative' : '';
        return `
          <div class="balance-item

">
            <span>${escapeHtml(person)}</span>
            <span class

="${cls}" data-testid="balance" data-person="${escapeHtml(person)}"

data-cents="${cents}">
              ${formatMoney(Math.abs(cents))

}${cents < 0 ? ' owed' : cents > 0 ?

' owed to you' : ''}
            </span>
          </div>

`;
      }).join('');
    }
    
    // Calculate settle up transfers

function calculateTransfers() {
      const balances = calculateBalances();

// Separate into debtors and creditors
      const debtors = []; //

negative balance (owes money)
      const creditors = []; //

positive balance (owed money)
      
      people.forEach(person => {
        const balance

= balances[person];
        if (balance < 0) {
          debt

ors.push({ name: person, amount: -balance });
        }

else if (balance > 0) {
          creditors.push({ name: person

, amount: balance });
        }
      });
      
      // Simple greedy algorithm

to minimize transfers
      const transfers = [];
      
      let i =

0, j = 0;
      while (i < debtors.length

&& j < creditors.length) {
        const debtor = debtors[i];

const creditor = creditors[j];
        
        const amount = Math.min(debtor

.amount, creditor.amount);
        if (amount > 0) {
          transfers

.push({
            from: debtor.name,
            to: creditor.name,
            cents

: amount
          });
        }
        
        debtor.amount -= amount;
        creditor

.amount -= amount;
        
        if (debtor.amount === 0) i

++;
        if (creditor.amount === 0) j++;

}
      
      return transfers;
    }
    
    // Render settle up
    function render

Settle() {
      const section = document.getElementById('settle-section');

const container = document.getElementById('settle-list');
      
      if (people.length

=== 0 || expenses.length === 0) {
        section.style.display =

();
      
      if (transfers.length === 0) {
        section.style.display =

'block';
        container.innerHTML = `
          <div class="empty-state"

style="padding: 1rem 0;">
            <p>Everyone's

settled up.</p>
          </div>
        `;
        return;

}
      
      section.style.display = 'block';
      
      container.innerHTML =

transfers.map(t => `
        <div class="transfer-item animate-in" data

-testid="transfer" data-from="${escape

ents}">
          <span>${escapeHtml(t.from)}</span>
          <span class="transfer-arrow

">→</span>
          <span>${escapeHtml(t.to)}</span>

<span class="transfer-amount">${formatMoney(t.cents)}</span

>
        </div>
      `).join('');
    }
    
    // Render

all
    function renderAll() {
      renderExpenses();
      renderBal

ances();
      renderSettle();
    }
    
    // Escape HTML

function escapeHtml(str) {
      const div = document.createElement('div');

;
      return div.innerHTML;
    }
    
    // Event listeners
    document.addEventListener('

DOMContentLoaded', () => {
      loadData();
      renderPeople();
      renderExpenseForm

const input = document.getElementById('person-name');
        addPerson(input.value);
      });

// Enter key on person input
      document.getElementById('person-name').

addEventListener('keypress', (e) => {
        if (e.key === '

Enter') {
          e.preventDefault();
          addPerson(e.target.value);
        }

});
      
      // Expense form submit
      document.getElementById('expense-form').

addEventListener('submit', (e) => {

const desc = document.getElementById('expense-desc').value;
        const amountStr = document

.getElementById('expense-amount').value;
        const amountCents = parseC

ents(amountStr);
        const payer = document.getElementById('expense-payer').value

;
        
        const split = [];
        document.querySelectorAll('#expense-split input:checked').

forEach(cb => {
          split.push(cb.value);
        });
        
        addExpense

(desc, amountCents, payer, split);
      });
    });
  </

script>
</body>
</html>
```

Wait, let me review

my code for issues:

1. I need to handle the balance

display more carefully - the spec says `data-cents` should show signed

integer cents
2. The transfer should show positive integer cents

3. I need to properly

signs

Let me also make sure the split logic follows the spec exactly:

"give the leftover cents one each to the selected people in the order they were

added to the trip"

Let me revise the code:

Actually, looking at my

code more carefully, there are several issues:
1. The balance formatting

is confusing - I should show the actual signed value

settle up calculation seems right but let me verify
3. I need to

check the expense form error handling

Let me also add some

more polish to the design and make sure it follows the accessibility

requirements better.

I'll also add better empty states and make sure the responsive

design works well.

Let me rewrite this more carefully: