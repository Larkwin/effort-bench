I'm working out the visual design for a single HTML file, picking a palette of Harbour #1F3A4D and Signal #C2462B on a warm off-white background. I'm also checking whether the Signal red holds enough contrast against white text.

I'm checking the contrast numbers for the Signal red on white and on the paper background, and it comes out just under the threshold on the paper. So I'll use a darker red for text and keep the brighter Signal for the primary buttons. For the balances I'm avoiding red as an alarm colour, using a neutral split with a centre line and small bars running left or right.

I'm settling on the layout: a two-column desktop view with people and adding expenses on the left, and balances, settling up and expenses on the right, stacking into one column on mobile. For the people form, I'm planning an inline error that only appears while it's showing, and clearing any error once an add succeeds.

I'm deciding to skip person removal to keep things simple, and to include a "Start over" reset button that asks for confirmation before clearing the trip. For the amount field, I'll use a plain text input with a decimal keypad hint, so I can parse and validate the entry myself instead of relying on a number input.

I'm writing the amount parser: stripping "$" and commas, accepting up to two decimals, and converting to cents by string rather than float. I'm also capping the whole-dollar part at nine digits, and splitting each expense evenly among the selected people, with leftover cents going one each to the first people in trip order.

I'm working out how the payer dropdown behaves when there are no people yet, and keeping the chosen payer steady across re-renders. For the expense form, I'm planning an empty-state hint and an error on submit if no one has been added, while keeping the fields visible.

I'm working out the settle-up logic now: balances are signed integers in cents, and I'm pairing the largest debtor with the largest creditor so that each transfer clears at least one of them.

I'm settling the settle-up step: I'll sort debtors and creditors by amount, with ties going to trip order, then repeatedly match the largest of each and transfer the smaller of their two amounts. I'm saving the trip to local storage under a versioned key, wrapped in a try/catch with light validation on load. Expenses will show newest first, with each line listing the payer and everyone it's split between.

I'm wiring up the delete button for each expense, labelled "Remove" with an aria-label naming the expense, and moving focus to the next remove button or the expenses heading after a deletion. I'm also planning to format money with a CAD currency formatter and show balances as "is owed" or "owes" with the absolute amount, plus a small trip summary with the total and expense count in the header.

I'm laying out the balance rows next, with a name, a status line, and a bar that grows left for what someone owes and right for what they're owed, using a calm sand tone for debts rather than red. Then I'll list the settle-up transfers as "from pays to" rows, and add empty-state messages for when there are no people or no expenses yet.

I'm settling the visual details now: the copy for the settle-up section, a CSS setup with white cards on the paper background and a 10px radius, and a harbour-coloured header band so the reset button needs a light focus outline.

I'm settling the CSS details now: 16px inputs to avoid zoom on iOS, a 44px minimum tap height, and a mid-grey border that should still clear 3:1 against white. I'm also checking that the muted text colour reads clearly on the paper background, and that error messages get a tinted box with a left border and role="alert" so they announce when they appear. For the people list, I'm planning simple named items with wrapping for long names.

Still writing the JavaScript for the app...

Still writing the settle-up and balance logic...

I'm writing the HTML structure and the script for the app now, with a header band and the main sections laid out. Still writing the code for the form handling and the delete flow...

I'm putting together the header with a small keel-line glyph in SVG, then the "Even Keel" title and section headings. I'm placing the trip total in the header, and moving the "Start a new trip" reset button into the footer with a note that the trip is saved on this device.

