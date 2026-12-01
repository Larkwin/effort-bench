Let me build this expense splitter app called "Even Keel". I need to carefully

follow all the requirements:

1. **People Management**
   - Add

people by name (trimmed, not empty, unique case-insensitive

)
   - Show rejection messages inline
   - List everyone

2

. **Expenses**
   - Description (required)
   - Amount in

CAD (required, > 0, max 2 decimals)
   - P

ayer (one person)
   - Split between (one or more people, everyone

by default)
   - Split equally, work in integer cents,

leftover cents go to people in order added
   - List expenses newest first

- Can remove expenses
   - Show inline validation errors

3. **

Balances and Settling**
   - Show each person's balance (

paid - share)
   - Show settle-up transfers (minimize transfers)

4

. **General**
   - Format as CAD with Intl.NumberFormat
   -

localStorage persistence
   - Empty states
   - Responsive 360px

to desktop
   - Accessible (labels, keyboard, focus, WC

AG AA contrast)
   - Single HTML file, no frameworks

5. **

QA hooks** - specific data-testid attributes

6. **Design**
   -

Harbour #1F3A4D (deep navy)
   - Signal #

C2462B (warm red-orange)
   - Google Fonts

- Steady, honest, quietly confident feel

Let me think about the

structure:

**Color Palette:**
- Harbour (primary): #

1F3A4D - deep navy, main brand color

- Signal (accent): #C2462B - warm red-orange for

actions/alerts
- Background: something light and calm,

maybe #F7F5F2 (warm off-white)
- Cards

: white or slightly off-white
- Text: dark gray

/navy for readability
- Muted text: medium gray
- Success

/positive: maybe a teal or green
- Border: light

gray

**Typography:**
- For a calm, trustworthy feel -

" for readability
- Let me pick something distinctive but readable
- "

Libre Franklin" for headers (sturdy, confident)

- "Inter" is overused... let me try "Outfit"

or "Space Grotes

this "quietly confident" vibe, I'll use:
  - Head

lines: "Outfit" - modern, geometric but warm

- Body: can use the same or a complementary sans

Let

me structure the HTML:

```html
<!doctype html>
<html lang="en

">
<head>
  <meta charset="utf-8">
  <meta name

="viewport" content="width=device-width, initial-scale=1">
  <

title>Even Keel - Trip Expense Splitter</title>
  <!--

Google Fonts -->
  <link rel="preconnect" href="https://fonts

.googleapis.com">
  <link rel="preconnect" href="https://fonts

.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css

2?family=Outfit:wght@400;500;600;700&display

=swap" rel="stylesheet">
  <style>
    /* CSS Variables

and styles */
  </style>
</head>
<body>
  <main

data-testid="app">
    <!-- Header -->
    <!-- People section -->

<!-- Expenses section -->
    <!-- Balances section -->
    <!-- Settle up section

-->
  </main>
  <script>
    // JavaScript logic
  </

script>
</body>
</html>
```

Now let me implement the full

app:

**Key functions needed:**
- `addPerson(name

)` - validates and adds
- `removePerson(name)` - removes

person and their expenses? Or just person?
- `addExpense(desc

, amount, payer, splitBetween)` - validates and adds
- `

removeExpense(id)` - removes expense
- `calculateBalances()` - returns

each person's balance
- `calculateTransfers()` - returns minimal

transfers to settle up
- `formatCents(cents)` - formats

as CAD
- `saveToStorage()` / `loadFromStorage()

`

**Split logic:**
- Convert amount to cents
- Divide by number

of people
- Distribute leftover cents one each to people in order

added

**Settle up logic:**
- Find all people with positive

balances (owed)
- Find all people with negative balances (owe)
-

Match them up, minimizing transfers

Let me think about the settle-up

algorithm:
- Sort debtors (negative) by amount owed (

ascending)
- Sort creditors (positive) by amount owed (ascending)
- Gre

edy approach: match the largest debtor with largest creditor
- Or better

: match in a way that minimizes total transfers

Actually, the requirement

says "at most one fewer transfer than the number of people with a non-zero

balance". So if there are N people with non-zero balances, we need

at most N-1 transfers.

The simplest settling algorithm:
1.

Calculate all balances
2. Separate into creditors (positive) and debtors

(negative)
3. While both lists have people:
   - Take

first from each
   - Transfer the minimum of creditor's amount

and |debtor's amount|
   - Update both
   -

If someone is settled, remove them
   - Record transfer

This naturally produces at most N-1 transfers.

Let me code

this now:

```javascript
function calculateSettlements(balances

) {
  const creditors = [];
  const debtors = [];

for (const [name, cents] of Object.entries(balances)) {

if (cents > 0) creditors.push({ name, amount: cents

});
    else if (cents < 0) debtors.push({ name,

amount: -cents });
  }
  
  // Sort by amount (largest

first for efficiency)
  creditors.sort((a, b) => b.amount -

a.amount);
  debtors.sort((a, b) => b.amount -

a.amount);
  
  const transfers = [];
  
  while (creditors.length

> 0 && debtors.length > 0) {
    const creditor =

creditors[0];
    const debtor = debtors[0];
    
    const

amount = Math.min(creditor.amount, debtor.amount);
    
    transfers

.push({
      from: debtor.name,
      to: creditor.name,
      cents

: amount
    });
    
    creditor.amount -= amount;
    debtor.amount -=

amount;
    
    if (creditor.amount === 0) creditors.shift();

if (debtor.amount === 0) debtors.shift();
  }

return transfers;
}
```

Now let me write the full HTML file

...

I need to be careful about:
1. Using `data-testid

` attributes exactly as specified
2. The split checkbox container needs

`data-testid="expense-split"` with checkboxes inside
3. Each balance needs

`data-testid="balance"` plus `data-person` and `data-cents

`
4. Each transfer needs `data-testid="transfer"` plus `data-from

`, `data-to`, `data-cents`
5. Form errors need

`data-testid="form-error"`

Let me also think about the UI:
-

Mobile-first design
- Clear hierarchy: App title, then

sections for People, Add Expense, Expenses list, Balances, Settle

Up
- Clean forms with visible labels
- Good empty states

- Smooth interactions

I'll use a card-based layout with the

main brand color as accent, the navy for primary actions,

and the red-orange sparingly for the "add" buttons

or highlights.

Actually, let me reconsider colors:
- Harbour #1

F3A4D (primary) - use for main actions

, headers
- Signal #C2462B (accent) - use

for primary action buttons, positive balance indicators
- Background: off

-white like #FAF9F7
- Cards: white
- Text

: natural dark like #2D3748
- Muted: #

718096
- Borders: #E2E8F0

- Negative balance: maybe a muted blue or just show

as minus

For typography, I'll use "Outfit" as

a distinctive choice:
- Weights: 400 (regular

), 500 (medium), 600 (semibold), 700 (bold

)
- Use 600/700 for headings,

/500 for body

Let me now write the complete code:

Actually, looking

at the requirements again:
- The amount input needs to accept "$

1,234.50" format but I should let the user type

naturally
- Validation for amount: required, > 0, at

most 2 decimal places

For the amount input, I'll use `

type="text"` and parse/validate manually, or use `type

="number"` with `step="0.01"`. Let me use

text for better control and display formatting.

Wait, the

requirement says "at most 2 decimal places" - I should validate this.

internally.

Let me handle the amount input carefully:
1. Accept user input

as string
2.

Parse to float
3. Validate: not NaN, >

0, max 2 decimals
4. Convert to cents (Math.round

(float * 100))
5. Store in cents
6.

Display formatted

For the split logic:
```javascript
function splitExpense

(totalCents, people) {
  const numPeople = people.length;

const baseShare = Math

/ numPeople);
  const

remainder = totalCents % numPeople;
  
  const shares = [];

for (let i = 0; i < numPeople; i++) {

// People in order added get extra cents first
    shares[i

] = baseShare

+ (i < remainder ? 1 : 0);
  }
  
  return shares

;
}
```

Now let me write the complete solution:

```html
<!doctype html>
<html lang="en

1">
  <title>Even Keel - Trip Expense Splitter</title>
  <link

rel="preconnect" href="https://fonts.googleapis.com">
  <link

rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

<link href="https://fonts.googleapis.com/css2?family=Outfit:w

ght@400;500;600;700&display=swap" rel="stylesheet

">
  <style>
    /* Reset and base */
    *, *

::before, *::after {
      box-sizing: border-box;
      margin

: 0;
      padding: 0;
    }

:root {
      --colour-harbour: #1F3A4

D;
      --colour-signal: #C2462B;

--colour-bg: #F8F7F5;

--colour-card: #FFFFFF;
      --colour-text: #2D37

48;
      --colour-text-muted: #64748B

;
      --colour-border: #E2E8F0;
      --

colour-positive: #059669;
      --colour-negative:

#DC2626;
      --shadow: 0

1px 3px rgba(31, 58, 77

, 0.08);
      --shadow-lg: 0 4px

12px rgba(31, 58, 77,

0.12);
      --radius: 8px;
      --radius-sm

: 4px;
    }
    
    body {
      font-family

: 'Outfit', system-ui, sans-serif;
      background-color: var

color: var(--colour-text);
      line-height: 1.5

;
      min-height: 100vh;
    }
    
    /* ...

more styles */
  </style>
</head>
<body>
  <

main data-testid="app">
    <!-- Content -->
  </main>

<script>
    // JavaScript
  </script>
</body>
</

html>
```

Let me now write the complete implementation. This

is going to be quite long but I need to get all

the details right.

Key things to remember:
1. Initialize

all variables before they're used
2. Handle localStorage gracefully (

might not exist)
3. Validate all inputs
4. Use

the exact data-testid attributes
5. Make it responsive
6

it accessible
7. Add meaningful interactions and animations

Let me start

writing the full code now...

I realize I need to be very careful about the

structure. Let me plan it out:

1. **State**:

people array, expenses array, each expense has id, description

, amountCents, payer, splitBetween

2. **People Section

**:
   - Input with label
   - Add button

- Error message container
   - List of people (with remove?

Not specified, but should

- Payer select dropdown
   - Split checkboxes
   - Add button

- Error message container

4. **Expenses List**

:
   - Each expense card with delete button
   - Newest first

5. **Balances Section**:
   - Each person

's balance
   
6. **Settle Up Section**:

- List of transfers

Let me write it all out now.

I'll be

thorough with the CSS and JS.

For animations, I

'll add:
- Subtle fade-in for new items
-

Smooth transitions for focus states
- Perhaps a subtle entrance animation

For the design:
- Clean, card-based layout
-

Harbour navy as primary