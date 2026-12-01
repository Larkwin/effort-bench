This is a comprehensive web app request for "Even Keel" - a trip expense splitter. Let me break down

all the requirements and build this systematically.

## Key Requirements:

### Functionality:
1. **People

Management**
   - Add people by name (trimmed, non-empty, unique ignoring case)
   - Show inline

error messages for rejected names
   - List all people

2. **Expenses**
   - Add

expenses with: description (required), amount in CAD (required, >0, max 2 decimals),

payer (one person), split between (one or more people, default all)
   - Split equally,

using integer cents, leftover cents go to people in order they were added
   - List expenses newest

first, each removable
   - Show inline validation errors

3. **Balances & Settling**

- Show each person's balance (paid - share)
   - Positive = owed money, negative =

owes
   - Settle up transfers (at most

n-1 transfers for n people with non-zero balance)

4. **General**
   - Format money

with Intl.NumberFormat
   - localStorage persistence
   - Empty states
   - Responsive 360px

to desktop
   - Accessible (labels, keyboard, focus, WCAG AA)

### Design

:
- Harbour #1F3A4D (deep navy)
- Signal #C246

2B (warm red-orange)
- Google Fonts
- Plain, calm, specific voice
- Not default

looking

### QA Hooks (data-testid):
- app, person-name, add-person, person

(each in list)
- expense-desc, expense-amount, expense-payer
- expense

-split (container with checkboxes)
- add-expense, expense (each), delete-expense
- balance (

with data-person and data-cents)
- transfer (with data-from, data-to

, data-cents)
- form-error

Let me design this:

**Typography**: Looking for something steady

, confident,

not playful. I'll use:
- Headlines: "DM Serif Display" or "Playfair Display

" - something with character but not overdone
- Actually, for a tool that's "

steady, honest and quietly confident

", maybe something like "Source Serif Pro" or "Libre Baskerville" for headlines, paired with "Source Sans

Pro" for body
- Or maybe "Inter" is too default... let me go

with "DM Sans" for UI and "Fraunces" or "Playfair Display" for

headlines
- Actually, "Outfit" is modern and clean. Let me use "Outfit

" - it's distinctive but not over the top
- I'll go with "Plus Jakarta Sans" for a

modern, friendly but professional feel

**Colors**:
- Harbour #1F3A

4D (deep navy) - primary
- Signal #C2462B (warm red-orange

) - accent/action
- Light backgrounds
- Transfers could use Signal for

amounts owed

**Layout**:
- Mobile-first
- Clean sections for People, Expenses, Balances

- Card-based design
- Subtle shadows on cards, no harsh borders

**Algorithm for

settle up**:
- Calculate balances (paid - share for each person)
- Separate into

creditors (positive) and debtors (negative)
- Greedy algorithm: take the person with the

largest debt and pay the person with the largest credit
- Repeat until all balances are zero

Let me

code this:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="

utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">

<title>Even Keel – Trip Expense Splitter</title>
  <link rel="preconnect

" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts

.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jak

arta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <!--

Tailwind -->
  <script src="https://cdn.tailwindcss.com"></script>
  ...

</head>
```

Wait, no external scripts except Google Fonts. Let me use vanilla CSS only

.

Let me write the complete solution:

```html
<!doctype html>
<html lang="en">
<head>

<meta charset="utf-8">
  <meta name="viewport" content="width=device-width

, initial-scale=1">
  <title>Even Keel – Trip Expense Splitter</title>

<link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect

" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css

2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"

rel="stylesheet">
  <style>
    :root {
      --harbour: #1F3A

;
      --harbour-light: #2A4E66;
      --signal: #C2462B;

--signal-light: #D65A40;
      --bg: #F7F8F9

;
      --card: #FFFFFF;
      --text: #1A1A1A;
      --

muted: #6B7280;
      --border: #E5E7EB;

--success: #10B981;
    }
    
    * {
      box-sizing: border

-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      font

-family: 'Plus Jakarta Sans', sans-serif;
      background: var(--bg);
      color: var(--

text);
      line-height: 1.6;
      min-height: 100vh;
    }

/* ... rest of CSS */
  </style>
</head>
<body>
  <main data-testid="

app">
    <!-- App content -->
  </main>
  <script>
    // JavaScript logic
  </

script>
</body>
</html>
```

Let me think about the settle up algorithm more carefully:

```
Greedy algorithm:
1. Calculate balances for each person
2. Separate into creditors

(positive balances) and debtors (negative balances)
3. Sort creditors descending, debt

ors ascending (most debt first)
4. While either list is non-empty:
   - Take the largest

debtor (most negative, i.e., owes the most)
   - Take the largest creditor (most positive

, i.e., is owed the most)
   - Transfer = min(abs(debtor balance), creditor

balance)
   - debtor pays creditor this amount
   - Update balances
   - If a

balance becomes 0, remove from the list

This results in at most n-1 transfers where

n is the number of people with non-zero balance.
```

For splitting expenses equally with

cents:
```javascript
function splitAmount(totalCents, people) {
  const n =

people.length;
  const baseShare = Math.floor(totalCents / n);
  const remainder = total

Cents % n;
  
  // Give leftover cents one each to the first 'remainder'

people (in order added)
  const shares = {};
  people.forEach((person, index) => {

shares[person] = baseShare + (index < remainder ?

;
}
```

Let me now write the complete HTML file:

Actually, I need to be careful about the expense split

. The spec says:
"The amount is split equally between the selected people. Work in integer cents.

When the cents don't divide evenly, give the leftover cents one each to the selected people in the order they

were added to the trip, so the shares always add up exactly to the amount."

So if

3 people are selected and the amount is

cents, 1 cent leftover
- The first person (in order added to trip

) gets the extra cent
- So: 34, 33, 33

But

wait, it says "in the order they were added to the trip", not the order in the split

selection. So I need to use the order from the people array, filtered by who's selected

.

Let me finalize the structure:

```html
<!doctype html>
<html lang="en">
<head>

<meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial

1">
  <title>

Even Keel – Trip Expense Splitter</title>
  <link rel="preconnect" href="https

://fonts.googleapis.com">
  <link rel="

=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>

<body>
  <main data-testid="app" class="app">
    <header class="header">

<h1>Even Keel</h1>
      <p class="tagline">Trip

expenses, settled fairly</p>

</header>

<section class="section people-section">
      <h2>People on the trip</h2>

<form class="add-person-form" data-testid="add-person-form">
        <input type

="text" data

-testid="person-name

</button>
      </form>
      <div class="person-error" data-testid="form-error" hidden></div>

<ul class="

"></ul>
    </section>
    
    <section class="section expenses-section">
      <h2>Expenses

</h2>
      <form class="add-expense-form">
        <input type="text" data

-testid="expense-desc" placeholder="Description" aria

-label="Expense description">
        <input type="number" data-testid="expense-amount" placeholder="0

.00" step="0

.01" min="0.01" aria-label="Amount in Canadian dollars">
        <select data

-testid="expense-payer" aria-label="Who paid"></select>
        <div data-testid="expense-split

" class="split-checkboxes" aria-label="Split between"></div>
        <div class="expense-error

" data-testid="form-error" hidden></div>
        <button type="submit" data-testid="add

-expense">Add expense</button>
      </form>
      <ul class="expenses-list" data-testid

="expenses-list"></ul>
    </section>
    
    <section class="section balances-section">
      <

h2>Balances</h2>
      <div class="balances-list" data-testid="balances-list

"></div>
      <div class="settle-up" data-testid="settle-up"></div>

</section>
  </main>
  
  <script>
    // All JavaScript
  </script

>
</body>
</html>
``

`

Wait, I notice the data-testid requirements more carefully:
- "Any inline validation message, while shown

" - data-testid="form-error"

So there could be multiple form-error elements (one per form),

and they should only have the attribute while shown. Let me handle this by adding/removing the

attribute dynamically.

Actually, re-reading: "Any inline validation message, while shown" - this means

when the error is visible/shown, it should have data-testid="form-error". The simplest

approach is to have a container for each form's errors that gets shown/hidden and

has the data-testid.

Let me structure it differently - each form can have its

own error container, and I'll show/hide it as needed.

Actually, to keep

it simple and match the spec, I'll have the error message container

exist but

be hidden when not shown. When shown, it has the data-testid. When hidden, no data-testid

(or hidden attribute

).

Let me write the final

form error, there could be multiple validation errors. I'll show one at a time, prioritized

.

Let me also make sure about the checkbox values - they should be the person's name.

And for the amounts: "at most 2 decimal places" - I need to validate this

. parseFloat and check if multiplying by 100 gives a clean integer.

Let me write the complete

solution:

```javascript

.trim() === '') {
    return { valid:

false, error: 'Enter an amount' };
  }
  const num = parseFloat(value);

if (isNaN(num) || num <= 0) {
    return { valid: false, error

: 'Enter an amount greater than $0' };

}
  // Check max 2 decimal places
  const str = value.trim();
  if (str

.includes('.')) {
    const

decimals = str.split('.')[1

];
    if (decimals && decimals.length > 2) {
      return { valid: false, error

: 'Enter an amount with at most 2 decimal places' };
    }
  }
  return { valid

: true, cents: Math.round(num * 100) };
}
```

For settling up,

let me verify the algorithm:

```javascript
function calculateSettlements(balances)

{
  // balances = { name: cents }
  
  // Separate creditors and debt

ors
  const

[]; // negative (owes money)
  
  for (const [name, balance] of Object.entries(balances))

{
    if (balance > 0) {
      creditors

balance });
    } else if (balance < 0) {
      debtors.push({ name, balance: Math.abs

});
    }

// Sort creditors descending (most owed first)
  creditors.sort((a, b) => b.balance -

a.balance);
  // Sort debtors descending (most owes first)
  debtors.sort((a, b

) => b.balance - a.balance);
  
  const transfers = [];
  
  let i = 0

, j = 0;
  while (i < debtors.length && j < creditors.length) {

const debtor = debtors[i];
    const creditor = creditors[j];
    
    const amount

: debtor.name,
      to: creditor.name,
      cents: amount
    });
    
    debtor.balance -= amount;
    creditor.balance -=

amount;
    
    if (debtor.balance === 0) i++;
    if (creditor.balance ===

0) j++;
  }
  
  return transfers;
}
```

This greedy algorithm produces at most

n-1 transfers for n people with non-zero balances.

Now let me write the complete HTML file with

all the styling and functionality.

For the design:
- Clean, card-based layout
-

Harbour (#1F3A4D) for headers and main text
- Signal (#C246

2B) for action buttons and accents
- Light gray background (#F7F8F9)
-

White cards with subtle shadows
- Rounded corners (not too much)
- Good spacing and

typography

Let me also make sure about the responsive design - works well from 360

px to desktop. I'll use CSS Grid and

with mobile-first approach.

For accessibility:
- All inputs have visible labels (using label elements or aria-label for inputs where

visible label might not make sense)
- Focus states are visible
- WCAG AA contrast

- Keyboard navigation works

Let me now write the final, complete HTML file.

Actually, I realize

I need to think about when to show the expense form. If there are no people, the expense

form should probably be disabled or hidden, since you need people to have expenses.

Let me

think about the flow:
1. First, add people
2. Then, add expenses
3

. See balances and settle up

When there are no people:
- Show "Add people to start

tracking expenses"

be visible but disabled

When there are people but no expenses:
- Show "No expenses yet" message
- Bal

ances section shows all at $0

Let me structure the JavaScript to:
1. Load from

localStorage
2. Render initial state
3. Handle interactions

I'll use

a state object:
```javascript
let state = {
  people: [], // Array of names

: [] // Array of expense objects

};
```

Each expense object:
```javascript
{
  id: timestamp or unique id,

description: string,
  amountCents: integer,
  payer: string,
  splitBetween: string[]

// array of names
}
```

Let me now write the complete solution. This will be

For the visual design, I want to avoid the "default" look:
- Use a distinctive

font pairing: Plus Jakarta Sans for UI, but maybe add a serif for headers?

Or use Plus Jakarta Sans with different weights
- Strong color confidently used (

Harbour for structure, Signal for actions)
- Generous whitespace
- Subtle but intentional

shadows
- Cards that feel solid

Let me also think about the "person" in

the people list. Should there be a remove button? The spec says expenses can be removed,

but doesn't mention removing people. I'll skip

that for now as it complicates balance calculations (what if an expense involved a removed person?).

Actually

, let me re-read the spec... It doesn't mention removing people, only removing expenses.

So I won't add that feature.

Alright, let me write the complete HTML now

.

One more consideration: The expense amount input. Should I use

issues with screen readers and

can behave oddly. But it's easier for validation. I'll use type="text" with input

mode="decimal" for mobile keyboards and manual validation.

Actually, I'll use type="

number" with step="0.01" and min="0.01" for simplicity, and handle validation

in JavaScript.

Let me finalize everything now and write the complete file.

For the CSS

animation requirement: "Subtle, meaningful motion that respects prefers-reduced-motion"

- I'll add entrance animations and micro-interactions.

For the balance color coding

:
- Positive (owed money) = good, maybe Signal/accent color

indicating they're "in the positive"
- Negative (owes money) = not bad, just neutral

- Actually, let me keep it neutral. Money between friends is normal, not a problem.

I'll use:
- Signal (#C2462B) for primary action buttons and positive/

owed amounts (as

Neutral grays for negative/owing amounts

Let me finalize and write the complete solution.