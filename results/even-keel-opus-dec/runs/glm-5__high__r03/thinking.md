This is a comprehensive web app for splitting trip expenses. Let me break down what

I need to build:

## Core Functionality:
1. **People Management**

- Add people (trimmed, unique case-insensitive names)

- List all people
   - Inline validation messages

2. **

Expense Management**
   - Add expenses with description, amount (CAD,

>0, max 2 decimals), payer, split between people

- Split equally, with leftover cents distributed to people in order they were added

- List expenses (newest first)
   - Remove expenses

- Inline validation

3. **Balance & Settlement**
   - Show each person

's balance (paid - share)
   - Calculate optimal transfers to settle up

## Technical Requirements:
- localStorage persistence
- Canadian dollar formatting with

Intl.NumberFormat
- Works from 360px to desktop
- Accessible

(labels, keyboard, focus visible, WCAG AA contrast)
- All

data-testid attributes as specified

## Design:
- Harbour #1F

3A4D (deep navy)
- Signal #C2462B

(warm red-orange)
- Google Fonts - need to choose appropriate

typefaces
- Steady, honest, quietly confident feel
- Not

a game, not a bank

Let me think about the design direction:
-

This is a utility tool for friends
- Should feel trustworthy and calm
-

Not flashy, but well-crafted
- Clear hierarchy and good

typography

For fonts, I'll choose:
- Display/Headline: Something

distinctive but not flashy - maybe "DM Serif Display" or "Fra

unces" or "Playfair Display"
- Body: Something clean and readable

- "DM Sans" or "Plus Jakarta Sans" or "Outfit"

Actually, for a calm, steady financial

Or "Libre Baskerville" - classic, steady
- Body:

"Source Sans 3" or "DM Sans" - clean,

modern, readable

Let me go with "DM Serif Display

" for headlines and "DM Sans" for body - they pair well and

have a modern but trustworthy feel.

Color palette:
- --

harbour: #1F3A4D (primary/nav

y)
- --signal: #C2462B (accent

/red-orange)
- Light backgrounds for cards
-

Maybe a warm off-white background

Let me build this step

by step:

1. HTML structure with all the test hooks

2. CSS with variables, responsive design
3. JavaScript for

all the functionality

For the split calculation with leftover

cents:
- If amount is $10.01 and split

between 3 people
- Base share = floor(100

1 / 3) = 333 cents = $3

3) = 2 cents
- Distribute 1 extra cent to first

2 people in order they were added
- So person 1

: $3.34, person 2: $3.34

, person 3: $3.33

For settling up algorithm

:
- Separate into creditors (positive balance) and debtors

(negative)
- Greedy algorithm: match largest debtor with largest

creditor

Let me code this now...

Actually, let

me reconsider the fonts

. For a tool about money between friends:
- Should feel approach

able (not corporate)
- Clear and readable
- Trust

worthy but not stuffy

I'll use "Fraunces

" for a distinctive headline feel - it has character without being too

playful. And "Inter" isn't allowed (it said

to avoid it), so let me use "Plus Jakarta Sans

" for body - it's modern, clean, and

friendly.

Wait, the instructions say to avoid Inter but they

're using Google Fonts... let me pick something more distinctive:

- Headline: "Fraunces" (has personality

, works for amounts/titles)
- Body: "

Plus Jakarta Sans" (clean, friendly, readable)

Or maybe:

- Headline: "Playfair Display" - very elegant

, trustworthy
- Body: "Plus Jakarta Sans"

Actually,

given this is a practical tool for splitting bills

, I want something that's:
- Highly readable for

numbers and names
- Distinctive without being distracting

Let me go with:
- Headlines: "DM Serif Display

" - elegant, trustworthy
- Body/UI: "DM Sans

" - clean, great for numbers, pairs perfectly

Now let me write the code:

```html
<!DOCTYPE

html>
<html lang="en">
<head>
  <meta charset="

UTF-8">
  <meta name="viewport" content="width

=device-width, initial-scale=1.0">
  <title>

Even Keel - Trip Expense Splitter</title>
  <link

rel="preconnect" href="https://fonts.googleapis.com">

<link rel="preconnect" href="https://fonts.gstatic.com

" crossorigin>
  <link href="https://fonts.googleapis.com/css

2?family=DM+Sans:wght@400;500;

600&family=DM+Serif+Display&display=swap"

rel="stylesheet">
  <script src="https://cdn.tailwind

css.com"></script>
  ...
</head>
```

Wait,

I shouldn't use Tailwind according to the requirements - it

says "No frameworks, build steps, or external scripts" and

"The only external resources allowed are Google Fonts stylesheets."

So I

need to write plain CSS. Let me do that properly.

Let me

structure my HTML:
- main[data-testid="app"]

- header section with title
  - People section
    -

Form with input and button
    - List of people

- Expenses section
    - Form with description, amount, payer

, split selection
    - List of expenses
  - Bal

ances section
    - Each person's balance
  - Settle

up section
    - List of transfers

For the expense

split checkboxes, I need to check the order they appear

in the DOM matches the order people were added, since leftover

cents are distributed in that order.

Let me write this out carefully

...

Actually, I realize the HTML structure for the split checkboxes needs

to be parent container with data-testid="expense-split",

then each checkbox inside with value = person's name.

For the payer select, option values should be the

person's name.

Let me also think about:
- Empty

states
- Focus styles
- Responsive layout
-

Animations/transitions (subtle, meaningful)

For animations

:
- Entrance animations for new people/expenses (

staggered)
- Smooth removal
- Maybe a

subtle hover effect on cards

Let me write the complete code now

:

```html
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta

name="viewport" content="width=device-width, initial-scale=1.0

">
  <title>Even Keel - Trip Expense Splitter</title>

<link rel="preconnect" href="https://fonts.googleapis.com">

<link rel="preconnect" href="https://fonts.gstatic.com"

crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=

DM+Sans:opsz,wght@9..40,400;

9..40,500;9..40,600&family=DM+

Serif+Display&display=swap" rel="stylesheet">
  <style>

:root {
      --harbour: #1F3A4D

;
      --harbour-light: #2A4F66;

--signal: #C2462B;
      --signal-light: #

D65A41;
      --bg: #F8F7F5

;
      --card: #FFFFFF;
      --fg: #1A

1A1A;
      --muted: #6B7280

;
      --border: #E5E5E5;
      --success

: #2D7D46;
      --negative: #C24

62B;
    }
    
    * {
      box-sizing: border-box

;
      margin: 0;
      padding: 0;
    }

body {
      font-family: 'DM Sans', sans-serif;
      background

: var(--bg);
      color: var(--fg);
      line-height:

1.6;
      min-height: 100vh;
    }

/* Focus styles */
    :focus-visible {
      outline: 2

harbour);
      outline-offset: 2px;
    }
    
    /* Typography

*/
    h1, h2, h3 {
      font-family: '

DM Serif Display', serif;
      font-weight: 400;
    }

/* ... more styles */
  </style>
</head>
<body>

<main data-testid="app">
    <!-- Content -->
  </main>

<script>
    // JavaScript code
  </script>
</body>

</html>
```

Let me write the full implementation now. I

'll be careful about:
1. All the data-testid attributes
2.

localStorage persistence
3. Proper cent-based calculations
4. Responsive

design
5. Accessibility

Here's my plan for the settle-up algorithm

:
1. Collect all non-zero balances
2. Separate into creditors (positive

) and debtors (absolute value of negative)
3. Sort creditors descending

, debtors descending
4. Match largest debtor with largest creditor
5.

Create transfer for the minimum of the two amounts
6. Update remaining amounts

and continue

Example:
- Alice: +$50,

Bob: +$30, Carol: -$40, Dave: -$40

- Pair Dave ($40) with Alice ($50) →

Dave pays Alice $40
- Alice now has $10 left
-

Pair Carol ($40) with Alice ($10) → Carol pays Alice $10

- Alice is settled
- Carol still owes $30, Bob

is owed $30
- Carol pays Bob $30
- Done with

3 transfers (4 people with balances, at most 3 transfers)

Let

me implement this...

Actually, I need to be careful about the surplus

distribution algorithm. Let me think through an example:

$10.

01 split between Alice, Bob, Carol (added in that order)
- Total

: 1001 cents
- Base share: floor(100

1 / 3) = 333 cents
- 3 * 333

= 999
- Leftover: 1001 - 999 =

2 cents
- Alice gets 1 extra cent (first in order):

334 cents = $3.34
- Bob gets 1 extra

cent (second in order): 334 cents = $3.34

- Carol gets base share: 333 cents = $3.33

- Total: 334 + 334 + 333 = 100

1 ✓

Now, if the split checkboxes are in a certain

order in the DOM, and I need to distribute in order of when

people were added to the trip, I need to maintain that order in

the UI.

Actually, looking at the requirements again: "give the leftover

cents one each to the selected people in the order they were added to the trip

"

So I need to track the order people were added, and when calculating

shares, use that order (not the checkbox order in DOM).

Let

me structure my data:
```javascript
{
  people: ['Alice',

'Bob', 'Carol'], // Order maintained
  expenses: [

{
      id: 'uuid',
      description: 'Dinner',
      amount

Cents: 1001,
      payer: 'Alice',
      split

Between: ['Alice', 'Bob', 'Carol']
    }

]
}
```

Alright, let me write the complete solution:

For the error message, I need `data-testid="form-error"`

on the element that shows the message.

For balances: `data

-testid="balance"` with `data-person="<name>"` and `data

-cents="<signed integer cents>"`

For transfers: `data-testid="transfer

"` with `data-from="<name>"`, `data-to="<name>"`,

`data-cents="<positive integer cents>"`

Let me make sure I

handle all edge cases:
- Empty people list before adding expenses
-

Remove all people (should clear expenses too?)
- Amount validation (

max 2 decimal places)
- Case-insensitive duplicate names

For the amount with max 2 decimal places, I'll

validate like this:
```javascript
function validateAmount(value) {

const match = value.match(/^\d+(\.\d{0,2

})?$/);
  if (!match) return false;
  const num =

parseFloat(value);
  return num > 0;
}
```

Let me write everything

out now. This is going to be a long file...