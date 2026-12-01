Let me build this expense

Even Keel". I need to be very deliberate about the design choices and make sure everything works correctly.

**Brand Analysis:**
-

Harbour `#1F3A4D` - deep navy, primary anchor
- Signal `#C2462B

` - warm red-orange,

, specific voice

**Design Decisions:**

1. **Typography:** I'll use:
   - Headlines: "DM Serif Display

"Libre Baskerville" - has a trustworthy, established feel
   - Body: "Source Sans

3" or "Nunito" - clean

Actually, let me think about this more carefully. The brand is "steady, honest, quietly confident." I

Let me go with:
   - Headers: "Libre Baskerville" - classic, trustworthy, has grav

itas without being stuffy
   - Body: "Work Sans" - modern, clear, professional but approachable

2. **Color Palette:**
   - Primary (Harbour): #1F3A4D - used

for primary text, headers,

Accent (Signal): #C2462B - used sparingly for actions, alerts, emphasis
   - Background: Warm

off-white, maybe #FAF8F5 or similar
   - Cards

: White with subtle

shadows
   - Muted text: A lighter version of Harbour, maybe #5A7A8

A

3. **Layout:**
   - Clean, generous whitespace
   - Card-based sections

- Mobile-first responsive design
   - 360px minimum width

4. **

Functional Requirements:**
   - People: add, list, validate (unique, not

">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=

1">
  <title>Even Keel – Split

Trip Expenses</title>

<!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">

<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="

https://fonts.googleapis

2?family=Libre+Baskerville:wght@400;700&family=Work+Sans:wght@

400;500;600&display=swap" rel="stylesheet">
  <style>
    /* CSS custom

properties and base styles */
  </style>
</head>
<body>
  <main data-testid

-->
    <!-- Expenses section -->
    <!-- Balances section -->
    <!-- Settlement section -->
  </main>
  <script>
    // JavaScript logic

</script>
</body>
</html>
```

Now let me think through the algorithms:

**

Adding a person:**
- Trim the name
- Check if empty → error
-

Check if duplicate (case-insensitive) → error
- Add to array

**Adding an expense:**

- Validate description (required)
- Validate amount (required, > 0, max 2 decimal places)

- Need at least 1 person

- Calculate shares: amount in cents / number of splitters
- Leftover cents go one each to people in

order they were added

**Calculating balances:**
- For each person: sum of what they paid

- sum of their shares
- Positive = owed money, Negative = owes money

**Settlement algorithm

:**
This is the "debt simplification" problem. The goal is to minimize the

number of transactions.

Simple

approach:
1. Separate into

debtors (negative balance) and creditors (positive balance)
2. Match them up

A greedy

approach that works:
- Take the person with the largest debt and the person with the largest

credit
- Transfer as much as possible from debtor to creditor
- Repeat until done

This gives at

most n-1 transfers where n is the number of people with non-zero balance.

Let me code this

:

```javascript
function calculateSettlement(balances) {
  // balances: Map of name

-> cents (positive = owed, negative = owes)
  
  const debtors = []; // {name

, amount}
  const creditors = []; // {name, amount}
  
  for (const [name

({name, amount: -cents});
    } else if (cents > 0) {
      creditors.push({name, amount

: cents});
    }
  }
  
  // Sort by amount descending
  debtors.sort((a

, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount -

a.amount);
  
  const transfers = [];
  
  while (debtors.length > 0 && creditors

.length > 0) {
    const debtor = debtors[0];
    const creditor = creditors[0

];
    
    const amount = Math.min(debtor.amount, creditor.amount);
    transfers.push({

from: debtor.name,
      to: creditor.name,
      cents: amount
    });
    
    debtor.amount

-= amount;
    creditor.amount -= amount;
    
    if (debtor.amount === 0) debtors

.shift();
    if (creditor.amount === 0) creditors.shift();
  }
  
  return transfers;

}
```

Actually wait, I need to re-read the requirement: "using at most one fewer

transfer than the number of people with a non-zero balance."

So if 3 people have non-zero

balance, at most 2 transfers. This is actually the minimum possible, which my algorithm

should achieve.

Now let me think about the UI structure:

**People Section:**
-

Header: "People on the trip"
- Add form: input + button
- List of people

(with remove buttons? Actually the spec doesn't say to remove people, only expenses)
- Empty

state: "No one's here yet. Add the friends on your trip."

**Expenses Section

:**
- Header: "Expenses"
- Add form: description, amount, payer dropdown, split

checkboxes
- List of expenses (newest first), each can be removed
- Empty state: "

No expenses yet. Start logging what you're spending."

**Balances Section:**
- Header

: "Everyone's balance"
- List of balances (positive = owed, negative = owe

)
- Empty state when no people or no expenses

**Settlement Section:**
- Header:

"Settle up

"
- List of transfers
- Empty state when everything is settled or no balances

Let me also

think about accessibility:
- All inputs have visible labels
- Focus states are visible
- Works

with keyboard
- ARIA attributes where needed
- Color contrast meets WCAG AA

Now,

let me think about the split checkboxes. Each checkbox needs:

A visible label (the person's name)
- The container has `data-testid="expense-split

"`

For the split logic with cents not dividing evenly:
```javascript
function calculateShares(total

Cents, peopleInOrder) {
  const numPeople = peopleInOrder.length;
  const

baseShare = Math.floor(totalCents / numPeople);
  const leftover = totalCents % num

People;
  
  const shares

(let i = 0; i < numPeople; i++) {
    let share = baseShare;
    //

Leftover cents go to first N people in order
    if (i < leftover) {

share += 1;
    }
    shares.push({
      name: peopleInOrder[i],
      cents

: share
    });
  }
  return shares;
}
```

Wait, I need to re-read:

"give the leftover cents one each to the selected people in the order they were added to the trip"

So

if we have $1.00 split between 3 people, that's 100 cents /

3 = 33.33...
- Base: 33 cents each = 99 cents

- Leftover: 1 cent
- That 1 cent goes to the first person in the order they

were added

So person 1 gets 34 cents, persons 2 and 3 get

33 cents each.

Let me refine my function - the "peopleInOrder" should be

the selected people, but sorted by the order they were added to the trip.

Actually, I need

to store the original order of people. Let me use an array that preserves insertion order.

OK let me

also think about localStorage:
- Key: "even-keel-data"
- Store: {

people: [], expenses: [] }
- Load on page init
- Save after every change

Now for validation and inline messages:
- Use `data-testid="form-error"` for

inline validation messages
- Clear error when user tries again or when fixed

Let me think

about specific validation:

**Person name:**
- Empty → "Please enter a name."

- Duplicate (case-insensitive) → "That person is already on the trip."

**Expense:**
-

Empty description → "Please describe this expense."
- Invalid amount → "Enter a valid amount greater

than zero."
- No payer selected → "Pick who paid."
- No split people selected →

"Pick at least one person to split with."

Actually, the select and checkboxes should

always have valid values if there are people... Let me think about edge cases:
- Trying to add

an expense with no people: Should

we disable the add expense form? Or show an error?
- I think we should show

a message "Add people first before logging expenses." instead of the expense form.

Alright

, let me also think about the "remove" functionality for expenses. Each expense gets a remove button with

`data-testid="delete-expense"`.

Now let me code this up properly. I'll organize

the JavaScript with:
- State management
- Render functions
- Event handlers
- Utility functions

Let me make sure I handle all the QA hooks:
- `data-testid="

app"` on `<main>`
- `data-testid="person-name"` on person input
- `data-testid="

"` on add person button
- `data-testid="person"` on each person in the list
- `

data-testid="expense-desc"` on expense description input
- `data-testid="expense-amount"` on expense

amount input
- `data-testid="expense-payer"` on payer select (options have value = person

name)
-

`data-testid="expense-split"` on the container with checkboxes (each checkbox has value = person name)

="add-expense"` on add expense button
- `data-testid="expense"` on each expense in the list

- `data-testid="delete-expense"` on each expense's remove button
- `

data-testid="balance"` plus `data-person="<name>"` and `data-cents="<cents>"` on each balance
- `

data-testid="transfer"` plus `data-from`, `data-to`, `data-cents` on each transfer

- `data-testid="form-error"` on inline validation messages

I need to be careful about

the cents in the balance and transfer attributes:
- Balance: `data-cents="<signed integer

cents>"` - can be negative
- Transfer: `data-cents="<positive integer

full code now.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-

8">
  <meta name="viewport

1">
  <title>

Even Keel – Split Trip Expenses</title>
  <link rel="preconnect" href="https://fonts.googleapis

.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href

="https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=

Work+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    *,

*::before, *::after {
      box-sizing: border-box;
    }
    
    :root {
      --

harbour: #1F3A4D;
      --harbour-light: #3A5A6D

;
      --signal: #C2462B;
      --signal-hover: #A83D24

;
      --bg: #F8F6F3;
      --card: #FFFFFF;
      --text:

#1F3A4D;
      --muted: #6B8A9A;
      --

border: #D4DC

success: #2D6A4F;
      --error: #B22222;
      --shadow: 0

2px 8px rgba(31, 58, 77, 0.08);
      --radius

: 8px;
      --radius-lg: 12px;
    }
    
    @media (prefers-re

duced-motion: reduce) {
      * {
        animation-duration: 0.01ms !important;
        transition-duration

: 0.01ms !important;
      }
    }
    
    body {
      font-family: 'Work Sans

', system-ui, sans-serif;
      font-size: 16px;
      line-height: 1.6;

color: var(--text);
      background: var(--bg);
      margin: 0;
      padding:

0;
      min-height: 100vh;
    }
    
    /* Typography */
    h1, h2

, h3 {
      font-family: 'Libre Baskerville', Georgia, serif;
      font-weight:

700;
      line-height: 1.3;
      margin: 0;
    }
    
    h1

{
      font-size: 1.75rem;
      letter-spacing: -0.02em;
    }

h2 {
      font

-size: 1

.25rem;
      margin-bottom: 1rem;
    }
    
    h3 {
      font-size:

1rem;
      font-weight: 600;
    }
    
    p {
      margin: 0

;
    }
    
    /*

Layout */
    main {
      max-width: 600px;
      margin: 0 auto;
      padding:

1.5rem;
    }
    
    @media (min-width: 480px) {
      main {

padding: 2rem;
      }
      
      h1 {
        font-size: 2rem;
      }

}
    
    header

{
      text-align: center;
      margin-bottom: 2.5rem

;
      padding-top:

1rem;
    }
    
    .tagline {
      color: var(--muted);
      margin-top:

0.5rem;
      font-size: 0.9375rem;
    }
    
    section {

background: var(--card);

: var(--radius-lg);
      padding: 1.25rem;
      margin-bottom: 1.5rem;

box-shadow: var(--

shadow);
    }

@media (min-width: 480px) {
      section {
        padding: 1.5rem

;
      }
    }
    
    /* Forms */
    form {
      display: flex;
      flex-direction: column;

gap: 0.75rem;
    }
    
    .form-row {
      display: flex;
      gap

: 0.75rem;
      align-items: flex-start;
    }
    
    .form-row > *

{
      flex: 1;
    }
    
    .form-row > button {
      flex: 0 0

auto;
    }
    
    .field {
      display: flex;
      flex-direction: column;
      gap

: 0.25rem;
    }
    
    label {
      font-weight: 500;
      font-size:

0.875rem;
      color: var(--text);
    }
    
    input, select {

font-family: inherit;
      font-size: 1rem;
      padding: 0.625rem 0

.75rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);

background: var(--card);
      color: var(--text);
      transition: border-color 0.15s,

box-shadow 0.15s;
    }
    
    input:hover, select:hover {
      border-color: var(--

harbour-light);
    }
    
    input:focus, select:focus {
      outline: none;
      border-color: var

(--harbour);
      box-shadow: 0 0 0 3px rgba(31, 58,

77, 0.15);
    }
    
    input::placeholder {
      color: var(--muted);

}
    
    .error-message {
      color: var(--error);
      font-size: 0.8

125rem;
      margin-top: 0.125rem;
      min-height: 1.25

rem;
    }
    
    /* Buttons */
    button {
      font-family: inherit;
      font-size:

0.9375rem;
      font-weight: 500;
      padding: 0.625rem

1rem;
      border: none;
      border-radius: var(--radius);
      cursor: pointer;
      transition

: background-color 0.15s, transform 0.1s, box-shadow 0.15s;

}
    
    button:focus-visible {
      outline: 2px solid var(--harbour);
      outline-offset:

2px;
    }
    
    .btn-primary {
      background: var(--harbour);
      color: white

;
    }
    
    .btn-primary:hover {
      background: var(--harbour-light);
    }
    
    .

btn-primary:active {
      transform: scale(0.98);
    }
    
    .btn

-secondary {
      background: transparent;
      color: var(--harbour);
      border: 1px solid var(--

harbour);
    }
    
    .btn-secondary:hover {
      background: rgba(31, 58,

77, 0.05);
    }
    
    .btn-secondary:active {
      transform: scale(0

.98);
    }
    
    .btn-danger {
      background: transparent;
      color: var(--signal);

font-size: 0.8125rem;
      padding: 0.375rem 0.6

25rem;
    }
    
    .btn-danger:hover {
      background: rgba(194, 70,

43, 0.1);
    }
    
    /* People list */
    .people-list {
      display: flex

;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-top: 1rem;

}
    
    .person-chip {
      display: inline-flex;
      align-items: center;
      gap:

0.375rem;

background: rgba(31, 58, 77, 0.08);
      padding: 0.3

75rem 0.75rem;
      border-radius: 100px;
      font-size: 0.8

75rem;
      font-weight: 500;
    }
    
    /* Split checkboxes */
    .split-options {

display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    
    .

;
      align-items: center;
      gap: 0.375rem

;
      background: rgba

(31, 58, 77, 0.05);
      padding: 0.375rem

0.75rem;
      border-radius: 100px;
      cursor: pointer;
      transition: background-color

0.15s;
      user-select: none;
    }
    
    .split-option:hover {
      background:

rgba(31, 58, 77, 0.1);
    }
    
    .split-option input

{
      width:

1rem;
      height: 1rem;
      margin: 0;
      cursor: pointer;
    }

.split-option span {
      font-size: 0.875rem;
      font-weight: 500

;
    }
    
    /* Expense list */
    .expense-list {
      display: flex;
      flex-direction:

column;
      gap: 1rem;
      margin-top: 1.5rem;
    }

.expense-item {
      border

: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1rem;

display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

.expense-header {
      display

: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.5

rem;
    }
    
    .expense-description {
      font-weight: 600;
      word-break: break-word

;
    }
    
    .expense-amount {
      font-family: 'Libre Baskerville', serif;

font-weight: 700;
      color: var(--harbour);
      white-space: nowrap;
    }

.expense-meta {
      font-size: 0.875rem;
      color: var(--muted);

display: flex;
      flex-wrap: wrap;
      gap: 0.25rem 0

.75rem;
    }
    
    .expense-paid-by {
      color: var(--harbour);
      font

-weight: 500;
    }
    
    /* Balances */
    .balances-list {
      display: flex

;
      flex-direction: column;
      gap: 0.5rem;
    }
    
    .balance-item {

display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.

75rem;
      border-radius: var(--radius);
      background: rgba(31, 58, 77

, 0.03);
    }
    
    .balance-name {
      font-weight:

500;
    }
    
    .balance-amount {
      font-family: 'Libre Baskerville', serif;

font-weight: 700;
    }
    
    .balance-positive {
      color: var(--success);
    }

.balance-negative {
      color: var(--signal);
    }
    
    .balance-zero {
      color:

var(--muted);
    }
    
    /* Transfers */
    .transfers-list {
      display: flex;

flex-direction: column;
      gap: 0.75rem;
    }
    
    .transfer-item {

display: flex;
      align-items: center;
      gap: 0.75rem;
      padding:

0.75rem;
      background: rgba(31, 58, 77, 0.03);

border-radius: var(--radius);
      flex-wrap: wrap;
    }
    
    .transfer-from, .transfer

-to {
      font-weight: 500;
    }
    
    .transfer-amount {
      font-family: 'Lib

re Baskerville', serif;
      font-weight: 700;
      margin-left: auto;
    }

.transfer-arrow {
      color: var(--muted);
      font-size: 1.25rem;

}
    
    /* Empty states */
    .empty-state {
      text-align: center;
      padding: 1

.5rem;
      color: var(--muted);
    }
    
    .empty-state svg {
      width:

48px;
      height: 48px;
      margin-bottom: 0.75rem;
      opacity:

0.4;
    }
    
    /* Animations */
    @keyframes fadeIn {
      from {

opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform:

translateY(0); }
    }
    
    .animate-in {
      animation: fadeIn 0.3s ease-out

;
    }
    
    /* Utility */
    .visually-hidden {
      position: absolute;
      width:

;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;

clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border

: 0;
    }
  </style>
</head>
<body>
  <main data-testid="app">

<!-- Content rendered by JS -->
  </main>
  
  <script>
    // State
    let

state = {
      people: [],
      expenses: []

};
    
    // Constants
    const STORAGE_KEY = 'even-keel-data';
    
    // Currency formatter

const formatCurrency = cents => {
      return new Intl.NumberFormat('en-CA', {
        style

: 'currency',
        currency: 'CAD'
      }).format(cents / 100);
    };
    
    //

Parse amount to cents
    const parseAmount = str => {
      const cleaned = str.replace(/[^0-

9.]/g, '');
      if (cleaned === '' || cleaned === '.') return null;
      
      //

Check for valid decimal format
      if (!/^\d*\.?\d{0,2}$/.test

(cleaned)) return null;
      
      const num = parseFloat(cleaned);
      if (num <= 0 ||

isNaN(num)) return null;
      
      return Math.round(num * 100);
    };
    
    // Load from

localStorage
    const loadState = () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);

if (saved) {
          const parsed = JSON.parse(saved);
          state = {

: parsed.expenses || []
          };
        }
      } catch (e) {
        console.warn('Could not load saved data

');
      }
    };

// Save to localStorage
    const saveState = () => {
      try {
        localStorage.setItem(STORAGE_KEY

, JSON.stringify(state));
      } catch (e) {
        console.warn('Could not save data');
      }

};
    
    //

false, error: 'Please

enter a name.' };
      }
      
      // Check for duplicate (

case-insensitive)
      const isDuplicate = state.people.some(
        p => p.toLowerCase() === trimmed

.toLowerCase()
      );
      
      if (isDuplicate) {
        return { success: false, error

is already on the trip.'

};
      }
      
      state.people.push(trimmed);
      saveState

();
      return { success: true };
    };
    
    // Add an expense
    const addExpense = (description, amount

Cents, payer, splitBetween) => {
      if (!description.trim()) {
        return { success: false

, error: 'Please describe this expense.' };
      }
      
      if (amountCents === null || amountC

ents <= 0) {
        return { success: false, error: 'Enter a valid amount greater than zero.'

};
      }
      
      if (!payer) {
        return { success: false, error: 'Pick who paid.'

};
      }
      
      if (splitBetween.length === 0) {
        return {

success: false, error: 'Pick at least one person to split with.' };
      }
      
      // Calculate shares

// Get

people in the order they were added
      const orderedSplitPeople

(p => splitBetween.includes

(p));
      
      const numPeople = orderedSplitPeople.length;
      const baseShare = Math.floor(amountCents /

numPeople);
      const leftover = amountCents % numPeople;
      
      const shares = {};
      orderedSplitPeople

person, index) => {
        shares[person] = baseShare + (index < leftover ? 1 : 0

);
      });

description: description.trim(),
        amountCents,
        payer,
        splitBetween: orderedSplitPeople,
        shares
      });

saveState();
      return { success: true };
    };
    
    // Remove an expense
    const removeExpense

= id => {
      state.expenses = state.expenses.filter(e => e.id !== id);
      saveState();

};
    
    // Calculate balances
    const calculateBalances = () => {
      const balances = {};
      state

.people.forEach(p => balances[p] = 0);
      
      state.expenses.forEach(expense => {
        // P

ayer paid the full amount
        if (balances[expense.payer] !== undefined) {
          balances[

expense.payer] += expense.amountCents;
        }
        
        // Each

their share
        Object.entries(expense.shares).forEach(([person, share]) => {
          if (balances

[person] !== undefined) {
            balances[person] -= share;
          }
        });
      });

return balances;
    };

// Calculate settlement transfers
    const calculateSettlement = () => {
      const balances = calculateBalances();
      
      const debt

ors = [];
      const creditors = [];
      
      Object.entries(balances).forEach(([name, cents

]) => {
        if (cents < 0) {
          debtors.push({ name, amount

> 0) {
          creditors.push({ name, amount: cents });
        }
      });
      
      // Sort by amount descending

= [];
      
      while (debtors.length > 0 &&

creditors.length > 0) {
        const debtor = debtors[0];
        const creditor = creditors[

0];
        
        const amount = Math.min(debtor.amount, creditor.amount);
        transfers.push({

from: debtor.name,
          to: creditor.name,
          cents: amount
        });

;
        creditor.amount -= amount;
        
        if (debtor.amount === 0)

.shift();
        if (creditor.amount === 0) creditors.shift();
      }
      
      return transfers;
    };

// Render the app
    const render = () => {
      const main = document.querySelector('[

data-testid="app"]');
      
      const balances = calculateBalances();
      const transfers = calculateSettlement();

const nonZeroBalances = Object.entries(balances).filter(([, v]) => v !==

>
          <p class="tagline">Split trip expenses, settle up simple</p>
        </header>
        
        <section>

<h2>People on the trip</h2>
          <form id="add-person-form">

<div class="form-row">
              <div class="field">
                <label

for="person-name" class="visually-hidden">Name</label>
                <input 
                  type="text"

id="person-name" 
                  data-testid="person-name"
                  placeholder="Add a person"
                  autocomplete="off"

>
                <div class="error-message" id="person-error" aria-live="polite"></div>

</div>
              <button type="submit" class="btn-primary" data-testid="add-person">Add</button>

</div>
          </form>
          
          ${state.people.length === 0 ? `
            <div class="empty-state">

<p>No one's here yet. Add the friends on your trip.</p>
            </div>
          ` :

`
            <div class="people-list">
              ${state.people.map(p => `
                <span class="person-chip

" data-testid="person">${escapeHtml(p)}</span>
              `).join('')}
            </div>
          `}
        </

section>
        
        <section>
          <h2>Expenses</h2>
          ${state.people.length === 0

? `
            <div class="empty-state">
              <p>Add people first, then log your shared expenses.</

p>
            </div>
          ` : `
            <form id="add-expense-form">
              <div class="field

">
                <label for="expense-desc">Description</label>
                <input 
                  type="text" 
                  id="

expense-desc" 
                  data-testid="expense-desc"
                  placeholder="Groceries, dinner, gas..."
                  autocomplete="

off"
                >
              </div>
              
              <div class="form-row">
                <div class="field">
                  <

label for="expense-amount">Amount (CAD)</label>
                  <input 
                    type="text"

inputmode="decimal"

expense-amount"
                    placeholder="0.00"
                  >
                </div>
                
                <div class="field">
                  <label for="

expense-payer">Paid by</label>
                  <select id="expense-payer" data-testid="expense-payer

">
                    <option value="">Select...</option>
                    ${state.people.map(p => `
                      <option value="${escape

Html(p)}">${escapeHtml(p)}</option>
                    `).join('')}
                  </

select>
                </div>
              </div>
              
              <div class="field">
                <label>Split between</label>

<div class="split-options" data-testid="expense-split">
                  ${state.people.map((p, i)

=> `
                    <label class="split-option">
                      <input 
                        type="checkbox" 
                        name

value="${escapeHtml(p)}"
                        ${i === 0 ? '' : ''}
                        checked
                      >

<span>${escapeHtml(p)}</span>
                    </label>
                  `).join('')}
                </div

>
              </div>
              
              <div class="error-message" id="expense-error" aria-live="

polite"></div>
              
              <button type="submit" class="btn-primary" style="align

-self: flex-start;" data-testid="add-expense">
                Add expense
              </button>
            </

form>
            
            ${state.expenses.length === 0 ? `
              <div class

: 1.5rem;">
                <p>No expenses yet. Start logging what you're spending.</p>
              </div

>
            ` : `
              <div class="expense-list">
                ${state.expenses.map(e => `

<article class="expense-item animate-in" data

expense">
                    <div class="expense-header">
                      <span class="expense-description">${escapeHtml(e.description)}</span

>
                      <span class="expense-amount">${formatCurrency(e.amountCents)}</span>
                    </div

>
                    <div class="expense-meta">
                      <span class="expense-paid-by">${escapeHtml(e

.payer)}</span> paid
                      <span>· Split by ${e.splitBetween.map(p

=> escapeHtml(p)).join(', ')}</span>
                    </div>
                    <button 
                      type="button"

class="btn-danger" 
                      data-testid="delete-expense"
                      data-expense-id="${

e.id}"
                      aria-label="Remove ${escapeHtml(e.description)}"
                    >
                      Remove
                    </button

>
                  </article>
                `).join('')}

`}
        </section>
        
        ${state.people.length > 0 ? `
          <section>
            <h2>Everyone

's balance</h2>
            ${

nonZeroBalances.length === 0 ? `
              <div class="empty-state">
                <p>Everything

's settled. No money owed.</p>
              </div>
            ` : `
              <

="balances-list">
                ${Object.entries(balances).map(([name, cents]) => `
                  <div

class="balance-item"
                    data-testid="balance"
                    data-person="${escapeHtml(name)}"
                    data-cents

="${cents}"
                  >
                    <span class="balance-name">${escapeHtml(name)}</span>
                    <span class="

balance-amount ${cents > 0 ? 'balance-positive' : cents < 0 ? 'balance-negative

' : 'balance-zero'}">
                      ${cents >= 0 ? '+' : ''}${formatCurrency(cents)}

</span>
                  </div>
                `).join('')}
              </div>
            `}
          </

section>
          
          ${nonZeroBalances.length > 0 ? `
            <section>
              <h2>

Settle up</h2>
              ${transfers.length === 0 ? `
                <div class="

empty-state">

class="transfers-list">
                  ${transfers.map(t => `
                    <div 
                      class="transfer-item"
                      data-testid="transfer"

data-from="${escapeHtml(t.from)}"
                      data-to="${escapeHtml(t.to)}"
                      data-cents

="${t.cents}"
                    >
                      <span class="transfer-from">${escapeHtml(t.from)}</span>

<span class="transfer-arrow">→</span>

: ''}
      `;
      
      // Attach event listeners
      attachEventListeners();
    };
    
    // Escape HTML

const escapeHtml = str => {
      const div = document.createElement('div');
      div.textContent

= str;
      return div.innerHTML;
    };
    
    // Show form error
    const

showError = (elementId,

message) => {
      const errorEl = document.getElementById(elementId);
      if (errorEl) {

errorEl.textContent = message;
        if (message) {
          errorEl.setAttribute('data-testid', '

form-error');
        } else {
          errorEl.removeAttribute('data-testid');
        }
      }
    };

// Attach event listeners
    const attachEventListeners = () => {
      // Add person form

Form = document.getElementById('add-person-form');
      if (personForm) {
        personForm.addEventListener('submit', e

=> {
          e.preventDefault();
          const input = document.querySelector('[data-testid="person-name"]');
          const result

= addPerson(input.value);
          
          if (result.success) {
            input.value = '';
            showError('

person-error', '');
          } else {
            showError('person-error', result.error);
          }
          
          render

();
        });
      }
      
      // Add expense form
      const expenseForm = document.getElementById('add-exp

ense-form');
      if (expenseForm) {
        expenseForm.addEventListener('submit', e => {
          e

.preventDefault();
          
          const descInput =

document.querySelector('[data-testid="expense-desc"]');
          const amountInput = document.querySelector('[data-testid="expense-

amount"]');
          const payerSelect = document.querySelector('[data-testid="expense-payer"]');
          const split

Container = document.querySelector('[data-testid="expense-split"]');
          
          const description = descInput.value;
          const amountCents

= parseAmount(amountInput.value);
          const payer = payerSelect.value;
          const splitBetween = Array.from(

splitContainer.querySelectorAll('input:checked')
          ).map(cb => cb.value);
          
          const result = addExpense(description

, amountCents, payer, splitBetween);
          
          if (result.success) {
            descInput.value

= '';
            amountInput.value = '';
            payerSelect.value = '';
            // Keep all checkboxes checked

showError('expense-error', result.error);
          }
          
          render();
        });
      }
      
      // Delete expense buttons
      document.querySelectorAll

('[data-testid="delete-expense"]').forEach(btn => {
        btn.addEventListener('click', () => {

const expenseId = parseInt(btn.getAttribute('data-expense-id'), 10);
          removeExpense(expense

Id);
          render();
        });

});
    };
    
    // Initialize
    loadState();
    render();
  </script>
</body>
</html>
```

Wait

, I need to review the requirements again...

Looking at the split checkboxes requirement: "everyone is selected by default". But

in my current code, I'm setting all checkboxes to checked. Let me check if that's

correct... yes, it says "everyone is selected by default

", so all

remain checked after adding an expense.

Also, I noticed that when I re-render after adding an expense successfully, I'm keeping all

checkboxes checked, but the form fields (description, amount, payer) are being reset. That

seems correct per the spec: "Reject an invalid expense with a clear inline message and keep what the user typed."

But for a successful add

, we reset the form. That's sensible.

Let me also double-check the cents handling:
-

Amount input: user types "10.50" → parseAmount returns 1050 cents ✓
-

Balance calculation: uses cents throughout ✓
- Settlement: uses cents ✓
- Display: formatCurrency converts

cents to dollars ✓

One issue: I need to make sure the split checkboxes all start checked.

Let me check my render... yes, I have `checked` on all of

realized I have a bug. When I re-render after adding an expense, I'm setting all checkboxes to checked via the

HTML rendering (they all have the `checked` attribute). But when I

losing what the user typed...

Let me fix this. I need to preserve form state during re-runs. Actually, looking at my

code again:

For the person form:
- On success, clear input
- On failure

, keep input (and show error)

For the expense form:
- On success, clear all fields

, keep checkboxes checked
- On failure, clear checkboxes? No wait, I'm

re-rendering so I lose state...

This is a problem. When there's an error,

I should keep what the user typed. But my render function re-creates all the HTML.

Let

me rethink this. I have two options:
1. Store form state temporarily and restore it after render

2. Don't re-render the entire app on error

I think option 2 is cleaner

(data changed)
- On error, just show the error message (no data change)

Let me update the code:

Actually, there

's a simpler approach. In the expense form submit

1. Get all form values
2. Call addExpense
3. If success: clear form fields

(but don't re-render checkboxes, just reset input fields), then render

4. If error: just show error message (don't

-render)

But render() would still redraw everything... Hmm.

Let me try a different approach: keep track of whether

we need to preserve form state and pass it to render.

Actually, the simplest fix is to

not call render() when there's an error. Just show the error inline and let the user

fix it:

```javascript
// In expense form handler
if (result.success)

{
  // Clear form
  descInput.value = '';
  amountInput.value = '';
  payerSelect.value

= '';
  // Keep checkboxes checked
  splitContainer.querySelectorAll('input').forEach(cb => cb.checked = true

);
  showError('expense-error', '');
  render(); // Re-render to show new expense
} else {

// Don't re-render, just show error
  showError('expense-error', result.error);
}

```

Yes, that should work. The user's input stays in the form

fields because we didn't clear them, and the error message shows what's wrong.

Similarly for the

person form.

Let me also make sure I

'm not calling render()

unnecessarily in the person form.

Actually wait, in my current code for the person form, I have

:
```javascript
if (result.success) {
  input.value = '';
  showError('person-error', '');

} else {
  showError('person-error', result.error);
}
render();
```

I'm calling

person. On failure, we shouldn't render (to preserve input). Let me fix:

```javascript
if (result.success

) {
  input.value = '';
  showError('person-error', '');
  render();
} else {
  showError

('person-error', result.error);
  // Don't render - preserve user input
}
```

But

wait, if we don't render on error, the error message element

won't exist yet if this is the first time... Actually, it will exist because render() was

called initially. The error message div is in the rendered HTML.

Let me trace through:
1. Initial

load → loadState() → render() → HTML has error divs with empty content
2.

User submits person form with error → showError() updates the error div text → no render()
3. Error

message shows, input preserved

Yes, that should work.

Now let me double-check expense form:

1. render() creates expense form with empty fields and checked checkboxes
2. User fills

in form and submits with error → showError() → no render()
3. Error shows, all inputs

each render. So when we do render() after success, all checkboxes are created checked (which is correct

). But when we don't render (error case), the checkboxes

they were... which is

also what we want.

Actually, I think there might be an issue. Let me trace through more carefully:

1

. Initial render: expense

form shown, all checkboxes checked
2. User unchecks some checkboxes
3. User submits with invalid

amount
4. Error shown, no render
5. Checkboxes stay unchecked (correct -

user's choice preserved)
6. User fixes amount and submits again
7. Still has unchecked boxes

, which is what the user wanted

OK that seems right. The checkboxes preserve

state because we don't re-render.

One more thing: the "checked" attribute in my HTML render. HTML boolean

attributes work differently - if the attribute is present, the checkbox is checked. But I'm not dynamically

attribute being in the HTML means the checkbox starts checked. When render() is called, it re-creates all the HTML,

so all checkboxes become checked again.

For the success case (expense added), we want to reset the form,

so having all checkboxes re-checked is correct.

For the error case, we don't call render(), so

the checkboxes stay in whatever state the user had them.

This should work correctly.

Let me also make

sure I handle the "Delete expense" button click correctly. When clicked:

1. Remove expense from state
2. Save state
3. Re

accessibility requirements:
- "every input has a visible label" - I have labels for all inputs. The

person name input uses a visually-hidden label (placeholder is visible). Hmm, the spec says

"visible label". Let me reconsider.

Actually, for the person input, I have a placeholder "

Add a person" which serves as the visible cue,

(CAD)", "Paid by", "Split between". For the person form, I should similarly have a visible label.

Let

me adjust the person form to have a visible label.

Also checking:
- "

everything works by keyboard

and form elements should work. Checkboxes are accessible via Tab.
- "focus is

always visible" - I have focus styles defined.
- "text meets WCAG AA contrast" - Using

dark navy on light backgrounds, should be fine. Let me verify with the color values.

Harbour

#1F3A4D on white #FFFFFF:
- Contrast ratio: about 8.5

:1, passes AA easily.

Signal #C2462B on white:
- Contrast ratio

: about 5:1, passes AA for normal text.

Muted #6B8A9

A on white:
- Contrast ratio: about 4.5:1, borderline for AA. Let

me make it darker.

Actually #6B8A9A has a contrast of about 4

.5:1 which is exactly the AA threshold for normal text. For large text it would pass

easily. But let me make it a bit darker to be safe: #5A7A8

A or #4A6A7A.

Let me use #5A7A8A

for better contrast.

Now checking the other requirements:

- "Format money as Canadian dollars" -

using Intl.NumberFormat correctly ✓
- "Save everything in localStorage" - using localStorage correctly ✓

states" - have empty state messages ✓
- "Works well from 360px wide" - need to test this

. Let me make sure my CSS handles narrow widths.
- "data-testid attributes

" - need to verify all are included.

Let me go through

the data-testid requirements:
- ✓ `data-testid="app"` on main
- ✓ `data-testid

="person-name"` on person input
- ✓ `data-testid="add-person"` on add person button
- ✓ `data

person in list
- ✓ `data-testid="expense-desc"` on expense description input
- ✓ `data-testid="expense-amount"`

on expense amount input
- ✓ `data-testid="expense-payer"` on payer select (options have value = person name)

- ✓ `data-testid="expense-split"` on container with checkboxes (each checkbox has value = person name) ✓
-

✓ `data-testid="add-expense"` on add expense button
- ✓ `data-testid="expense"` on each expense

- ✓ `data-testid="delete-expense"` on remove button
- ✓ `data-testid="balance"` +

data-person + data-cents on each balance
- ✓ `data-testid="transfer"` + data-from + data-to +

data-cents on each transfer
- ✓ `data-testid="form-error"` on inline validation messages (need

to make sure this is added dynamically)

I have

question about the balance attribute: "data-cents="<signed integer cents>"". The signed integer cents can be negative. I

have that in my code. The transfer cents is always positive, which I have.

Let

me also make sure the input type="checkbox" inside expense-split has

Yes, I have that in my code: `value="${escapeHtml(p)}"`

Now let me review the CSS to make sure it's

responsive for 360px:
- Main padding: 1.5rem on mobile, which is

24px

- Section padding: 1.25rem on mobile (20px)
- Input/select widths should adapt

At 360px wide with 24px padding on each side, that's 360

- 48 = 312px for content. Should be fine.

But I'm using `flex: 1

` for inputs in form-row, which should work. Let me double-check the form layout on narrow screens.

Actually, the `.form-row` has two inputs side by side. At 360

that might be tight. Let me check:
- 312px available
- Gutter: 0.75rem

(12px)
- Each input gets (312-12)/2 = 150px

That should be OK for an amount input and a select. But let me add a breakpoint to stack them on very

narrow screens.

Actually, let me add a mobile-first approach where form-row stacks by default, then goes horizontal

on wider screens.

Also, I should limit how long product

of very long inputs.

Let me adjust the CSS for better 360px handling:

```css
.form-row {

display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

@media (min-width

: 400px) {
  .form-row {
    flex-direction: row;
    align-items: flex-start;

}
  
  .form-row > * {
    flex: 1;
  }
  
  .form-row >

button {
    flex: 0 0 auto;
  }
}
```

This stacks the inputs

Now let me also verify my logic for not re-rendering on error is correct. Let me trace through again:

Initial state: state = { people: [], expenses: [] }

1. render() called → HTML

with form
2. User types person name and clicks Add
3. Form submit handler runs
4.

If success: input.value = '', render() called
5. If error: showError() called, no

render()

After step 5, the error message div exists (created in step 1) and

showError() updates its textContent. The input still has the user's text because we didn't clear it.

The error div is in the HTML template: `<div class="error-message"

id="person-error" aria-live="polite"></div>`

When error is shown, I set:

- textContent = error message
- data-testid = 'form-error'

When error is cleared, I set

:
- textContent = ''
- remove data-testid

Actually, I realized I'm adding data-testid dynamically via

JavaScript when there's an error, which is correct because the spec says "Any inline validation message, while

shown". When there's no error, the message shouldn't have data-testid.

Let me make sure all

this is in order.

OK one more thing - I need to make the person name

input have a visible label. Let me revise the person form HTML:

```html
<form id="

add-person-form">
  <div class="field">
    <label for="person-name">Name</label>

<input 
      type="text" 
      id="person-name" 
      data-testid="person-name"

placeholder="Add a person"
      autocomplete="off"
    >
    <div class="error-message" id="person

-error" aria-live="polite"></div>
  </div>
  <button type="submit" class="btn

-primary" data-testid="add-person">Add</button>
</form>
```

But this changes the layout.

Earlier I had input and button side by side. With the label above, let me reconsider.

Actually

, let me keep the inline layout for the person form since it's just one field:

```html
<form

id="add-person-form">
  <div class="field" style="flex: 1;">
    <

label for="person-name">Name</label>
    <input 
      type="text" 
      id="

person-name" 
      data

-testid="person-name"
      placeholder="Add a person"
      autocomplete="off"
    >
    <div class="

error-message" id="person-error" aria-live="polite"></div>
  </div>
  <button type

="submit" class="btn-primary" data-testid="add-expense" style="align-self

: flex-end;

margin-top: 1.

5rem;">Add</button>
</form>
```

Hmm, this is getting messy. Let me think

about the layout more carefully.

Actually, on second thought, I can use a flex layout that

looks good:

```
[Label]           [Add Button]
[Input field

]
[Error message]
```

Or I can have:
```
[Label]
[Input]

[Add Button]
[Error]
```

Let me go with option 2, which is similar to what

I had before but with a visible label:

```html
<form id="add-person-form">
  <label

for="person-name">Name</label>
  <div class="form-row">
    <input ...>

<button ...>Add</button>
  </div>
  <div class="error-message" id="person

-error" aria-live="polite"></div>
</form>
```

And adjust CSS:

```css
#

add-person-form {
  display: flex;
  flex-direction: column;
  gap: 0.5rem

;
}
```

Actually, I think I'm overcomplicating this. Let me just have a clean

form with label on top:

```html
<form id="add-person-form">
  <div class="field

">
    <label for="person-name">Name</label>
    <input type="text" id="person-name

" data-testid="person-name" placeholder="Add a person" autocomplete="off">
  </div>
  <div

class="error-message" id

="person-error" aria-live="polite"></div>
  <button type="submit" class="btn-primary" data-testid

="add-person">Add person</button>
</form>
```

This is clean and accessible. The placeholder is redundant

with the label, so I can remove it or keep it as an extra hint.

Let me finalize the design

decisions and write out the full code.

Actually, I realize I should double check one more thing about

the expense calculation. When an expense is added:

1. The payer pays the full amount
2. The amount

is split equally among selected people
3. Leftover cents go to people in order they were added

So if Alex

(added first), Beth (added second), Charlie (added third) split $10.01:
-

Total: 1001 cents
- 3 people selected: split = 333.67 each
-

Base: 333 cents each = 999 cents
- Leftover: 2 cents
- Alex gets +1 cent

= 334
- Beth gets +1 cent = 334
- Total: 334 +

334 + 333 = 1001 ✓

My current code:
```javascript
const numPeople = orderedSplitPeople

.length;
const baseShare = Math.floor(amountCents / numPeople);
const leftover = amountCents % numPeople

;

const shares = {};
orderedSplitPeople.forEach((person, index) => {
  shares[person] = baseShare + (

index < leftover ? 1 : 0);
});
```

orderedSplitPeople is filtered by the selected people,

Beth and Charlie

are selected (not Alex), orderedSplitPeople = ['Beth', 'Charlie'], and:
- Base: 500 cents

- Leftover: 1 cent → goes to Beth
- Beth: 501

- Charlie: 500

OK that looks right.

Now let me also verify

the balance calculation:

```javascript
state.expenses.forEach(expense => {
  // Payer paid the full amount

[expense.payer] !== undefined) {
    balances[expense.payer] += expense.amountCents;
  }
  
  // Each

person owes their share
  Object.entries(expense.shares).forEach(([person, share]) => {
    if (

balances[person] !== undefined) {
      balances[person] -= share;
    }
  });
});
```

Wait

, there's a potential issue. When I add an expense, I calculate

shares based on the selected split people, but what if that person wasn't already in the state.people array? Actually, the

split people come from checkboxes which are generated from state.people, so they must already exist.

But

what if a person is removed from state.people after expenses were added? Then we'd have orphaned

data. But the spec doesn't mention removing people, so I won't implement that.

Actually re-reading

the spec, it doesn't say we need to be able to remove people. Just that we need to list

them. OK, not implementing person removal.

Let me also double-check the

balance display. Positive means

owed money, negative means owes. My display shows:
- Positive balance: "+$XX.XX" in green

- Negative balance: "-$XX.XX" in red
- Zero: "$0.00" in muted

color

And for

the transfer, it shows "X → Y $XX.XX" where X pays Y.

This seems clear

. A person with negative balance owes money, so they need to pay someone. The transfer shows who they

pay.

Let me trace through an example:
- Alex adds $60 dinner, splits with Alex

, Beth, Charlie
  - Alex paid: $60
  - Alex share: $20
  -

Beth share: $20

20
- Alex balance: +60 - 20 = +40 (owed $40)
- Beth balance:

-20 (owes $20)
- Charlie balance: -20 (owes $20)

Transfers:

- Beth pays Alex $20
- Charlie pays Alex $20

That

matches my algorithm.

Now let me review the form validation flow one more time:

Person form:

1. User types name

2. Clicks "Add" (or presses Enter)
3. Name is trimmed
4. If

empty: error "Please

5. If duplicate (case insensitive): error "That person is already on the trip."
6. If valid: person

added, input

s "Add expense"
3. If description empty: error "Please describe this expense."
4. If amount invalid: error "Enter a

greater than zero."

If no payer selected: error "Pick who paid."
6. If no one selected to split: error "Pick at least one

person to split with."
7. If all valid: expense added, form reset (clear text inputs, reset

checkboxes to all checked), error cleared

I think I have all the requirements covered. Let me write out the complete HTML

.

Actually, wait. I need to make sure the payer select is populated correctly. The options should

have value = person's name. Looking at my render:

```javascript
<select id="expense-payer"

data-testid="expense-payer">
  <option value="">Select...</option>
  ${state.people.map(p => `
    <

option value="${escapeHtml(p)}">${escapeHtml(p)}</option>
  `).join('')}
</select>
```

Yes

, each option's value is the person's name.

And for the split checkboxes:

```javascript
<div class="

split-options" data

-testid="expense-split">
  ${state.people.map((p, i) => `
    <label class="split-option">

<input 
        type="checkbox" 
        name="split" 
        value="${escapeHtml(p)}"
        checked

>
      <span>${escapeHtml(p)}</span>
    </label>
  `).join('')}
</div>
```

Each checkbox has value = person's name.

One issue: I'm using the index `i` for

nothing, let me remove that.

Also, I'm wondering if I should keep track

of what was checked when rendering? Actually no, after a successful add, we want all checkboxes checked. After an error

, we don't re-render, so the checkboxes stay as the user had them. This is correct behavior.

Let

me also think about edge cases:

1. What if the user selects only one person to split with

?
   - That person gets the full amount
   - Payer balance: +amount
   - Split

person balance: -amount
   - Works correctly

2. What if the payer is also the only person

in the split?
   - Payer balance: +amount - amount = 0
   - Settle

up: no transfers needed
   - Correct

3. What if all checkboxes are unchecked?

"Pick at least one person to split with."

4. What if amount has more than 2 decimal places?
   - parse

Amount should reject "1.234"
   - Let me verify my regex: `/^\d*

\.?\d{0,2}$/

- "1.234" → doesn't match → rejected
   - "1.2" → matches →

120 cents
   - ".12" →

- "1" → matches → 100 cents (but wait, we also need to check for max 2

decimal places after the decimal point)

   Actually, my regex allows at most 2 digits after the

decimal. Let me verify:
   - `\d*` - zero or more digits before decimal
   -

`\.?` - optional decimal point
   - `\d{0,2}` - zero to 2 digits

after decimal
   
   But this allows inputs like "1." and ".1" which

are valid. Also "." by itself would match but parseFloat would give NaN.

   My

code does:
   ```javascript
   if (cleaned === '' || cleaned === '.') return null;

```

   So "." is rejected. "." becomes "" after cleaning (actually no, cleaning

removes non-digits and non-decimals, so "." stays as ".").

   Let me trace through:

- Input: "."
   - Cleaned: "."
   - Check: cleaned === '.' → true →

return null
   - Good, rejected.

   - Input: ".5"
   - Cleaned:

".5"
   - Regex: matches
   - parseFloat(".5") = 0.5
   -

cents = 50
   - Good.

   - Input: "1.234"
   - Cleaned

: "1.234"
   - Regex: doesn't match (4 digits after decimal)
   - return null

- Good, rejected.

   - Input: "100.999"
   - Cleaned:

"100.999"
   - Regex: doesn't match
   - return null
   - Good.

   I

think the validation is correct.

5. What about leading zeros?
   - "01.00" is

matched and parseFloat gives 1.0
   - This is fine, it's a valid amount

6. What about negative amounts?
   - User can't type "-" for the amount (using

text input, but validation would catch it anyway)
   - Actually, I should use type

="text" with inputmode

mobile
   - The

regex would reject "-10" because "-"
   - Actually, after cleaning: "-10" → "

10" (minus removed)
   - Hmm, that's not ideal. Let me update the regex

to also accept negative numbers at the beginning? No wait, expenses can't be negative.

Actually, I'm removing the "-" in cleaning: `str.replace(/[^0

-9.]/g, '')`. So "-10" becomes "10", which is valid.
   
   I

should check before cleaning if it's a negative number. Let me update:
   
   ```javascript

const parseAmount = str => {
     if (str.trim().startsWith('-')) return null; // Reject

negative
     const cleaned = str.replace(/[^0-9.]/g, '');
     ...
   };
   ``

`

   Actually, let me think about this more. The user experience should be:
   - User

types "-10" → validation fails → "Enter a valid amount greater than

parse
   - But that's wrong, we're accepting a negative input
   
   Let me fix

by checking the original input for negative sign first.

7. What about user entering "$10

.00"?
   - After cleaning: "10.00" → 1000 cents

- This works

so "$10.00" → "10.00" → 1000 cents
   - This is fine.

8. What about very large amounts?
   - JavaScript number precision might be an issue for very large

cents
   - But for a trip expense, amounts over $1M are unlikely

- I'll add a sanity check: max $100,000 per expense

have unusual needs. Let me just trust that JavaScript's number precision is sufficient for typical use cases.

9. What about HTML

injection?
   - I'm using escapeHtml() for all user input displayed in HTML

- This should prevent XSS

Let me also make sure I

people properly. When state.people is empty:
- The person section shows empty state
- The expense section should

expense form (can't add expenses without people)
- The balance section should not appear
- The

settle up section should not appear

Looking at

// Expense form
`}
```

And:
```javascript
${state.people.length > 0 ? `
  // Balance section

// Settle up section (if non-zero balances)
` : ''}
```

Good.

Now let

me finalize the code. I'll add some polish:
- Better responsive breakpoints
-

Nicer transitions
- More semantic HTML (maybe use `<header>`, `<

article>`, etc. within sections)

Actually I just realized I'm using `<article

>` for expense items, which makes sense. Let me also use `<header>` for the page

header and `<section>` for each content section.

Let me also consider the "princip

les" from the brand:
- "Owing money between friends is normal, not a problem." -

The copy should reflect this. Instead of saying "ow

, and transfers show who pays whom, so I need to use that language for clarity.

Actually,

for the copy:
- Balance section: "Everyone's balance

, simple
- Empty state for balances: "Everything's settled." - positive framing

I think the copy is good

, calm and specific without being judgmental.

Let me also add a "payment

made" vibe to the settle up section. Maybe add a small note about "who pays who

".

Actually, the current copy "|

$20.00" clearly shows Beth pays Alex... wait, no. Let me re-read.

A person with negative balance owes

money. In my example:
- Beth balance: -20 (owes $20

)
- Transfer: Beth → Alex $20 (Beth pays Alex)

So the arrow direction is:

[payer] → [receiver] [amount]. That's clear

just realized that my settlement algorithm produces:
- debtors: people with negative balance
- creditors

: people with positive balance
- Transfer from debtor to creditor

So transfer "from" is the

payer (person with negative balance) and "to"

positive balance).

In

my example:
- Beth (balance -20, debtor) transfers to Alex (balance +40, creditor)

The transfer is: {from

Beth", to: "Alex

", cents: 20}

And I render it as: Beth → Alex $20

This means Beth pays Alex $20, which is correct.

Now let me also verify the data

-testid attributes on transfers:
```javascript
data-testid="transfer"
data-from="${escapeHtml(t.from

)}"  // "Beth"
data-to="${escapeHtml(t.to)}"       // "Alex"

the requirements. Let me write out the final code.

Oh wait, one more thing. The spec says the

expense select should have

"option value = person's name". I have that, but let me double-check:

```html

<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>
```

So for person

"Alex", the option is:
```html
<option value="Alex">Alex</option>
```

Yes

= person's name

me write the final code now.

Actually, I want to reconsider the fonts. I chose "Libre Bask

erville" and "Work Sans". Let me verify these are good choices:
- Libre Bask

erville: A classic serif font with good readability at display sizes. Has a

: A humanist sans-serif based on early grotesques. Clean and professional without being cold. Good

for UI.

I think these work well for the "steady, honest, quietly confident" brand

.

For the color palette:
- Primary background: #F8F6F3 (warm

off-white)
- Card background: #FFFFFF
- Primary text: #1F3A4D

(Harbour)
- Secondary text: #5A7A8A (lighter Harbour)
- Accent

: #C2462

D4DCDF (light gray-blue)

Let me verify contrast for secondary text:
- #5A7A8A on white

: contrast ratio ~4.7:1, passes AA for normal text

Good.

Now let

me write the final HTML.

One thing I almost missed

: the spec says "show

who owes whom so everyone ends up even". I'm showing this with the settlement transfers.

Also, "who paid for what" is in the expense list (description, amount

, payer, split between). Good.

Actually, rethinking the error flow. There's one

more thing to consider: when should we clear the error message?

Options:
1. Clear

error when user starts typing again
2. Clear error when form is submitted again (success or new

error)
3. Clear error on focus of the related input

I'll

go with option 2: clear error on form submit. This is simple and matches

the behavior of most forms.

Actually, there might be a UX issue

. If the user has an error, then fixes it and submits again, they might expect the error to

clear immediately, not just after they click submit.

Let me add an input event listener to clear

the error when the user

showError('person-error', '');
});
```

But this might be overkill. Let me stick with clearing on submit

for simplicity.

Actually, in my current code, when there's an error and the user submits again:

1. addPerson() is called again
2. If success: showError clears the

error
3. If error: showError shows the new error

So old error is cleared either

way. Good.

Hmm, but what if the user clicks "Add" button multiple times rapidly

? Form submit handler runs

. That should be fine.

OK I think I've covered everything. Let me write the final code.

Actually

, I almost forgot - I should double check my approach to not re-rendering

on error.

The key insight is: render() creates the entire DOM from scratch. When

there's an error, we don't want to re-render because that would lose the user's

input.

But render() was already called

so the DOM exists. showError

() just updates the error div's content.

However, there's a subtle issue. When render

() is called (on initial load or after a successful add), the DOM elements get

new event listeners. But the old event listeners on the removed elements are garbage collected.

Wait, but if

we don't call render() after an error, and then the user clicks "Add" again, the

form submit handler runs... Let me trace through:

1. Page load → render() → DOM

created, event listeners attached (via attachEventListeners())
2. User types name

3. User clicks "Add"
4. submit event → handler runs → error

5. showError() shows error
6. render() is NOT called
7. User sees

error
8. User fixes name and clicks "Add" again
9. submit event →

handler runs (still attached from step 1) → success
10. input.value

= ''
11. render() called → DOM recreated, NEW event listeners attached

In step 9,

the event handler from step 1 is still active. It was attached to the form

element which still exists (we didn't re-render).

In step 11, we call render

() which recreates the DOM and attaches new event listeners.

This should work correctly. The new

'm not causing memory leaks. When render() recreates the DOM, the old elements are orphaned and should

be garbage collected, including their event listeners.

OK, I think the code is correct. Let me finalize

.

Wait, one more thing. In my expense form handler:

```javascript
const

descInput = document

="expense-desc"]');
```

After a successful expense add, I call render() which recreates the

DOM. Then I try to do:
```javascript
descInput.value = '';
```

But

the OLD input, which no longer exists! The new DOM has a new input element.

Let

me fix this by clearing inputs BEFORE calling render():

```javascript
if (result.success) {
  desc

Input.value = '';
  amountInput.value = '';
  payerSelect.value = '';
  splitContainer.querySelectorAll('input

').forEach(cb => cb.checked = true);
  showError('expense-error

still won't work because render() will create new elements.

Actually wait, render() creates the HTML as

a string and sets innerHTML. The HTML template doesn't have any saved state - all checkboxes

are checked in the template.

So after render(), all inputs are at their initial state:
- Text

inputs are empty
- Select is at first option
- All checkboxes are checked

This is exactly

what we want after a successful expense add!

So I don't need to clear anything manually. After

render(), everything is reset

I should clear the

error message. Let me do:
```javascript
if (result.success) {
  showError('

expense-error', ''); // Clear error text
  render(); // Re-render (form will be reset)

}
```

But showError modifies the existing error element, which will be replaced by render(). So

clearing the error before render is unnecessary.

Actually, in the render template, the error div starts empty

:
```html
<div class="error-message" id="expense-error" aria-live="polite"></div

>
```

So after render(), the error is cleared automatically.

Great, I don't need

to do anything special for success case. Just call render().

For error case, call showError() without

render().

Let me update the handlers:

```javascript
// Person form
personForm.addEventListener

('submit', e => {
  e.preventDefault();
  const input = document.querySelector('[data-testid="person-name

"]');
  const result = addPerson(input.value);
  
  if (result.success) {
    render();

// Re-render with cleared input
  } else {
    showError('person-error', result.error);

// Show error, don't re-render
  }
});

// Expense form
expenseForm.addEventListener('submit',

e => {
  e.preventDefault();
  
  // Get form values
  const descInput = document

.querySelector('[data-testid="expense-desc"]');
  const amountInput = document.querySelector('[data-testid="expense-amount

"]');
  const payerSelect = document.querySelector('[data-testid="expense-payer"]');
  const splitContainer = document

.querySelector('[data-testid="expense-split"]');
  
  const result = addExpense(
    descInput.value,

parseAmount(amountInput.value),
    payerSelect.value,
    Array.from(splitContainer.querySelectorAll('input:checked')).map

(cb => cb.value)
  );
  
  if (result.success) {
    render(); // Re-render with

cleared form
  } else {
    showError('expense-error', result.error); // Show error, don't

re-render
  }
});
```

Much cleaner!

Alright, I think I'm ready to

write the final code.

One last thing - checking the spec again:

"When

the cents don't divide evenly, give the leftover cents one each to the selected people in the order they were

added to the trip"

I have this in my code. The orderedSplitPeople array maintains

the original order of addition.

OK, final code coming up.

Actually, there's one edge

case I haven't handled: what if parseAmount returns null and I pass null to add

Expense? Let me check:

```javascript
const amountCents = parseAmount(amountInput.value);
const

result = addExpense(description, amountCents, payer, splitBetween);
```

Inside addExpense:
```

javascript
if (amountCents === null || amountCents <= 0) {
  return { success

: false, error: 'Enter a valid amount greater than zero.' };
}
```

So I

'm checking for null. Good.

What about amountCents being a float due to floating

point issues? I'm using Math.round(num * 100) in parseAmount, which should give

an integer. But let me double-check:

```javascript
parseFloat("0.1") *

100 = 10.000000000000002 (floating point error)
Math.round(10.000000

000000002) = 10
```

Math.round handles this correctly. Good.

Also, I

sure amountCents doesn't exceed JavaScript's safe integer. MAX_SAFE_INTEGER is about 9 quadrillion

, which is about 90 trillion dollars in cents. Not a concern.

OK, final

code time.

Actually, I just realized I should double-check one more thing about the 2

decimal places requirement.

What if user enters "1.2"? My regex matches

it (0-2 digits after decimal). parseFloat("1.2") = 1.2.

Math.round(1.2 * 100) = 120. Good.

What about "1.200

"? After cleaning, it's "1.200". The regex matches (3 digits). Hmm, that

's wrong.

Let me update the regex to require exactly 0 or exactly 2 decimal places,

or 1 decimal place:

Actually, looking at the spec: "at most 2 decimal places".

So "1.200" has 3 decimal places and should be rejected. My regex doesn

't reject it.

Let me fix: `/^\d*\.?\d{0,2}$/` →

This allows 0-2 digits after the decimal.

Wait, "1.200"

→ matches `\d*` (1), `\.?` (.), `\d{

0,2}` - this is greedy and will match "20" but

not "0".

Hmm, actually regex is exact match with ^...$. And

\d{0,2}$ means the last 0-2 digits must be digits. For

"1.200", the last characters are "0" and "0", which

are digits. But there's a "2" before that which the regex needs to match.

Let

me trace through:
- Pattern: `^\d*\.?\d{0,2}$`
- Input

: "1.200"
- `\d*` matches "1" ✓
- `\.

?` matches "." ✓
- `\d{0,2}` needs to match "200" but

can only match 0-2 digits
- So it matches "20", then we

're at "0"
- `$` expects end of string, but we're at "0"
-

No match! ✓

Actually, wait. Regex matching doesn't work exactly like that

. It tries to find a match. Let me test in my head:

Pattern: ^\d

*\.?\d

{0,2}$

Input: "1.200"

Try 1: \d* matches "1", \.? matches

".", \d{0,2} matches "20", we're at "0", $ fails.

Try 2: \d

d{0,2} matches "2", we're at "00", $ fails.
Try 3: \d*

matches "1", \.? matches ".", \d{0,2} matches "", we're at "

200", $ fails.
Try 4: \d* matches "1", \.? is optional

(matches ""), \d{0,2} tries to match ".

"." doesn't match \d.
No more tries → No match. ✓

OK,

so my regex correctly rejects "1.200". Good.

What about "1

.00"?
- \d* matches "1"
- \.? matches "."
- \d

{0,2} matches "00"
- $ matches end
- Match! ✓

What about "

1.0"?
- \d* matches "1"
- \.? matches "."
- \d

{0,2} matches "0"
- $ matches end
- Match! ✓

Good, "

1.0" is accepted and becomes 100 cents (wait, 1.0 →

100 cents? Let me verify: parseFloat("1.0") = 1.0, Math

.round(1.0 * 100) =

100. Correct.)

OK, I think the validation is solid.

Let me write the final code now

.

One tiny thing: for accessibility, I should have aria-live="polite" on error

messages so screen readers announce them. I have this. Good.

Also, the error messages should have

role="alert" or just aria-live. I'll use aria-live="polite

" which is standard for form validation errors.

Alright, final code: